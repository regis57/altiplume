#!/bin/sh
# Remettre une sauvegarde en place, en tâche planifiée DSM (root), sans ligne de commande.
# Mode d'emploi : docs/DEPLOIEMENT.md, « Restaurer ».
#
# Telle quelle, la tâche fait un ESSAI : elle démarre le jeu sur la copie, à part et sans
# réseau, regarde s'il répond, puis efface tout. Le jeu des joueurs n'est pas touché.
#
# Pour remplacer vraiment la base du jeu, changer ces deux lignes :
#   COPIE      le nom d'une copie (la tâche en donne la liste), ou « derniere » ;
#   REMPLACER  la date du jour, AAAAMMJJ. Elle ne sert qu'une fois : relancée, la tâche ne
#              refait qu'un essai.
COPIE=derniere
REMPLACER=non
set -eu

DOCKER=/usr/local/bin/docker
DEST=/volume1/docker/altiplume/sauvegardes

erreur() { echo "ERREUR : $1"; exit 1; }

# Quoi qu'il arrive, l'essai disparaît et le jeu tourne.
arrete=non
finir() {
  $DOCKER rm -f -v altiplume-essai >/dev/null 2>&1 || true
  [ "$arrete" = "non" ] || $DOCKER start altiplume-api >/dev/null
}

# Le jeu lit sa base et répond : on lui laisse une minute. Sinon, on montre la fin de son
# journal, sans l'adresse IP des visiteurs.
repond() { # <conteneur>
  essais=0
  until $DOCKER exec "$1" wget -qO- http://127.0.0.1:3000/v1/world/stats >/dev/null 2>&1; do
    essais=$((essais + 1))
    if [ "$essais" -gt 30 ] || [ "$($DOCKER inspect -f '{{.State.Running}}' "$1")" != "true" ]; then
      $DOCKER logs --since 2m "$1" 2>&1 | tail -n 20 | sed 's/"remoteAddress":"[^"]*"/"remoteAddress":"masquée"/'
      return 1
    fi
    sleep 2
  done
}

# Ce que contient une base, en nombres seulement : rien de personnel dans cette sortie.
contenu() { # <conteneur>
  $DOCKER exec -i "$1" node --no-warnings=ExperimentalWarning - <<'JS'
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('/data/altiplume.db', { readOnly: true });
const nombre = (table) => db.prepare('SELECT count(*) AS n FROM ' + table).get().n;
const { d } = db.prepare('SELECT max(departed_at) AS d FROM flights').get();
const quand = d ? new Date(d).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }) : 'aucun';
console.log(`joueurs : ${nombre('players')}, compagnies : ${nombre('companies')}, dernier départ : ${quand}`);
JS
}

# Démarre le jeu sur une copie. Elle est recopiée en mémoire : l'original reste intact, et
# rien ne reste après. Sans réseau, aucun courriel ni aucune notification ne peut partir.
# Au bout de dix minutes il s'arrête seul, si la tâche a été coupée net.
essayer() { # <copie>
  $DOCKER run -d --name altiplume-essai --network none --read-only --tmpfs /tmp --tmpfs /data:mode=1777 \
    -v "$DEST/$1:/copie.db:ro" -e PUBLIC_ORIGIN=https://essai.invalid -e MAIL_API_KEY=essai "$IMAGE" sh -c '
    cp /copie.db /data/altiplume.db && node --no-warnings=ExperimentalWarning -e "
      const { DatabaseSync } = require(\"node:sqlite\");
      const etat = new DatabaseSync(\"/data/altiplume.db\").prepare(\"PRAGMA integrity_check\").get().integrity_check;
      if (etat !== \"ok\") throw new Error(\"copie abîmée : \" + etat);
    " && exec timeout 600 $1' -- "$DEMARRER" >/dev/null
}

# Prépare la copie à côté de la base du jeu, puis échange les deux d'un coup. Un échec avant
# l'échange laisse la base comme elle était.
remplacer() { # <copie> <nom sous lequel garder la base actuelle>
  $DOCKER run -i --rm -u 0 --network none -v "$VOLUME:/data" -v "$DEST:/s" "$IMAGE" \
    node --no-warnings=ExperimentalWarning - "$1" "$2" <<'JS'
const fs = require('node:fs');
const { DatabaseSync, backup } = require('node:sqlite');
const [copie, garde] = process.argv.slice(2).map((nom) => '/s/' + nom);
const BASE = '/data/altiplume.db', NEUVE = '/data/.restauration.db';
const { uid, gid } = fs.statSync('/data');
const effacer = (fichier) => { for (const s of ['', '-wal', '-shm']) fs.rmSync(fichier + s, { force: true }); };

(async () => {
  // La base actuelle rejoint les autres copies : la sauvegarde de la nuit l'effacera à son
  // tour. Saine, elle est gardée ou rien n'est remplacé ; abîmée, on garde ce qui se lit.
  let actuelle, saine = false;
  try {
    actuelle = new DatabaseSync(BASE);
    const etat = actuelle.prepare('PRAGMA integrity_check').get().integrity_check;
    if (etat !== 'ok') throw new Error(etat);
    actuelle.prepare('SELECT count(*) FROM audit').get();
    saine = true;
  } catch (e) {
    console.log('   la base actuelle est abîmée : ' + e.message);
  }
  if (saine) await backup(actuelle, garde);
  if (actuelle) actuelle.close(); // ses dernières écritures, encore à part, rejoignent le fichier
  if (!saine) try { fs.copyFileSync(BASE, garde); } catch { effacer(garde); }
  const gardee = fs.existsSync(garde);
  if (gardee) {
    fs.chownSync(garde, uid, gid);
    fs.chmodSync(garde, 0o600);
  }

  effacer(NEUVE);
  fs.copyFileSync(copie, NEUVE);
  const db = new DatabaseSync(NEUVE);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON');
  const joueurs = () => db.prepare('SELECT count(*) AS n FROM players').get().n;
  const avant = joueurs();
  const dernier = db.prepare('SELECT max(id) AS id, at FROM audit').get();

  // Ce qu'un joueur a retiré depuis la copie ne revient pas. Un compte effacé : le journal de
  // la base actuelle le dit, par son numéro, et on y recopie cette trace. Un appareil
  // déconnecté, une passkey retirée : ils y manquent, ce qui ne prouve quelque chose que si
  // cette base est la suite de la copie, donc si son journal en contient le dernier événement.
  let suite = false;
  const effaces = "SELECT player_id FROM actuelle.audit WHERE event = 'player.deleted'";
  try {
    db.exec(`ATTACH '${BASE}' AS actuelle;
      DELETE FROM magic_links WHERE email IN (SELECT email FROM players WHERE id IN (${effaces}));
      DELETE FROM players WHERE id IN (${effaces});
      INSERT INTO audit (at, event, player_id, meta) SELECT at, event, player_id, meta FROM actuelle.audit
        WHERE event = 'player.deleted' AND player_id NOT IN (SELECT player_id FROM audit WHERE event = 'player.deleted');`);
    suite = saine && !!db.prepare('SELECT 1 FROM actuelle.audit WHERE id = ? AND at = ?').get(dernier.id, dernier.at);
    if (suite) for (const table of ['sessions', 'passkeys']) db.exec(`DELETE FROM ${table} WHERE id NOT IN (SELECT id FROM actuelle.${table})`);
  } catch (e) {
    if (saine) throw e;
  }
  const retires = avant - joueurs();
  db.exec('VACUUM');
  db.close();
  fs.chownSync(NEUVE, uid, gid);

  for (const s of ['-wal', '-shm']) fs.rmSync(BASE + s, { force: true });
  fs.renameSync(NEUVE, BASE);
  console.log(gardee ? '   la base d\'avant est gardée avec les copies : ' + garde.slice(3) : '   la base d\'avant ne se lit plus : elle n\'a pas pu être gardée.');
  if (retires) console.log('   comptes effacés depuis la copie, effacés de nouveau : ' + retires);
  if (!suite) console.log('   ATTENTION : la base d\'avant n\'est pas la suite de cette copie. Un compte effacé, un appareil\n   déconnecté ou une passkey retirée depuis la copie a pu revenir.');
})().catch((e) => {
  effacer(NEUVE);
  effacer(garde);
  console.log('   ' + e.message);
  process.exit(1);
});
JS
}

# Remet la base d'avant, gardée avec les copies.
revenir() { # <nom>
  $DOCKER run --rm -u 0 --network none -v "$VOLUME:/data" -v "$DEST:/s:ro" "$IMAGE" sh -c '
    cd /data && cp -p "/s/$1" .restauration.db && rm -f altiplume.db-wal altiplume.db-shm && mv .restauration.db altiplume.db' -- "$1"
}

restaurer() {
  echo "== Altiplume : restauration $(date '+%Y-%m-%d %H:%M:%S')"
  [ "$(id -u)" = "0" ] || erreur "la tâche doit être confiée à l'utilisateur root."
  $DOCKER inspect altiplume-api >/dev/null 2>&1 ||
    erreur "le jeu n'est pas installé ici. Lancer d'abord « Altiplume - redéployer »."
  IMAGE=$($DOCKER inspect -f '{{.Image}}' altiplume-api)
  DEMARRER=$($DOCKER inspect -f '{{join .Config.Cmd " "}}' altiplume-api)
  VOLUME=$($DOCKER inspect -f '{{range .Mounts}}{{if eq .Destination "/data"}}{{.Name}}{{end}}{{end}}' altiplume-api)
  [ -n "$VOLUME" ] || erreur "volume de données introuvable."

  echo "-- 1/4 les copies, de la plus ancienne à la plus récente"
  copies=$(cd "$DEST" && ls altiplume-*.db 2>/dev/null) || erreur "aucune copie dans $DEST."
  echo "$copies" | sed 's/^/   /'
  if [ "$COPIE" = "derniere" ]; then
    COPIE=$(echo "$copies" | grep -E '^altiplume-[0-9]{8}-[0-9]{4}\.db$' | tail -n 1)
  fi
  echo "$copies" | grep -qxF -- "$COPIE" || erreur "« $COPIE » n'est pas dans la liste ci-dessus."
  echo "   choisie : $COPIE"

  echo "-- 2/4 essai : le jeu démarre sur cette copie, à part et sans réseau"
  # Le conteneur d'essai sert aussi de verrou, jusqu'au bout : deux clics ne font pas deux tâches.
  [ "$($DOCKER inspect -f '{{.State.Running}}' altiplume-essai 2>/dev/null)" != "true" ] ||
    erreur "la tâche tourne déjà. Attendre qu'elle ait fini."
  $DOCKER rm -f -v altiplume-essai >/dev/null 2>&1 || true
  # Une copie revenue du disque USB n'appartient plus à l'utilisateur du jeu.
  chown 1000:1000 "$DEST/$COPIE"
  chmod 600 "$DEST/$COPIE"
  essayer "$COPIE"
  trap finir EXIT
  trap 'exit 1' HUP INT TERM
  repond altiplume-essai || erreur "le jeu ne démarre pas sur cette copie. Rien n'a été changé : essayer une autre copie."
  echo "   la copie → $(contenu altiplume-essai)"
  echo "   le jeu   → $(contenu altiplume-api 2>/dev/null || echo 'arrêté, ou sa base ne se lit pas')"

  # La date du jour, puis la date-2, la date-3… : une même valeur ne remplace qu'une fois.
  attendu=$(date '+%Y%m%d')
  deja=$(echo "$copies" | grep -c "^altiplume-$attendu-.*-avant-restauration\.db$" || true)
  [ "$deja" = "0" ] || attendu="$attendu-$((deja + 1))"
  if [ "$REMPLACER" != "$attendu" ]; then
    [ "$REMPLACER" = "non" ] || echo "   REMPLACER=$REMPLACER ne remplace rien. Pour remplacer aujourd'hui : REMPLACER=$attendu"
    echo "   Essai réussi. Le jeu n'a pas été touché."
    echo "== OK — exit 0"
    exit 0
  fi

  echo "-- 3/4 la copie prend la place de la base du jeu"
  garde="altiplume-$(date '+%Y%m%d-%H%M%S')-avant-restauration.db"
  arrete=oui
  $DOCKER stop altiplume-api >/dev/null
  remplacer "$COPIE" "$garde" || erreur "la base n'a pas été remplacée. Le jeu repart sur celle qu'il avait."

  echo "-- 4/4 le jeu repart"
  $DOCKER start altiplume-api >/dev/null
  if ! repond altiplume-api; then
    $DOCKER stop altiplume-api >/dev/null
    revenir "$garde" || erreur "le jeu ne répond pas sur la copie, et la base d'avant n'a pas pu revenir."
    erreur "le jeu ne répondait pas sur la copie. La base d'avant est remise en place."
  fi
  echo "   le jeu   → $(contenu altiplume-api)"
  echo "== OK — exit 0"
  exit 0
}

# Le départ est à la dernière ligne : un collage incomplet ne fait rien du tout.
restaurer
