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
REMPLACEMENT=packages/server/src/db/remplacer.ts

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
# /data est donné à l'utilisateur du jeu : le Docker du NAS ne suit pas « mode=1777 ».
essayer() { # <copie>
  $DOCKER run -d --name altiplume-essai --network none --read-only --tmpfs /tmp --tmpfs /data:mode=1777,uid=1000,gid=1000 \
    -v "$DEST/$1:/copie.db:ro" -e PUBLIC_ORIGIN=https://essai.invalid -e MAIL_API_KEY=essai "$IMAGE" sh -c '
    cp /copie.db /data/altiplume.db && node --no-warnings=ExperimentalWarning -e "
      const { DatabaseSync } = require(\"node:sqlite\");
      const etat = new DatabaseSync(\"/data/altiplume.db\").prepare(\"PRAGMA integrity_check\").get().integrity_check;
      if (etat !== \"ok\") throw new Error(\"copie abîmée : \" + etat);
    " && exec timeout 600 $1' -- "$DEMARRER" >/dev/null
}

# Échange la copie et la base du jeu, d'un coup. Le code est dans l'image du jeu : DSM refuse
# un script de plus de 8192 caractères.
remplacer() { # <copie> <nom sous lequel garder la base actuelle>
  $DOCKER run --rm -u 0 --network none -v "$VOLUME:/data" -v "$DEST:/s" "$IMAGE" \
    node --no-warnings=ExperimentalWarning "$REMPLACEMENT" "$1" "$2"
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
  $DOCKER exec altiplume-essai test -f "$REMPLACEMENT" ||
    erreur "cette version du jeu est trop ancienne pour cette tâche. Lancer d'abord « Altiplume - redéployer »."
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
