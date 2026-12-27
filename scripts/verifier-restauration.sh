#!/usr/bin/env bash
# Une sauvegarde jamais restaurée n'est qu'une hypothèse : celle-ci l'est à chaque image.
#
# On joue ici les deux scripts du NAS, nas-backup.sh et nas-restaurer.sh, avec le jeu qu'on
# s'apprête à publier : seuls les chemins changent. Appelé par .github/workflows/release.yml ;
# utilisable aussi à la main, là où Docker tourne et où aucun « altiplume-api » n'existe.
#
# Usage : scripts/verifier-restauration.sh <image>
set -euo pipefail

image="$1"
ici=$(cd "$(dirname "$0")" && pwd)
if docker inspect altiplume-api >/dev/null 2>&1; then
  echo "Un conteneur altiplume-api existe déjà ici : rien n'est essayé."; exit 1
fi

travail=$(mktemp -d)
volume="altiplume-verif-$$"
copies="$travail/sauvegardes"
mkdir "$copies"
racine=""; [ "$(id -u)" = "0" ] || racine="sudo" # sur le NAS, les tâches tournent en root
nettoyer() {
  docker rm -f -v altiplume-api altiplume-essai >/dev/null 2>&1 || true
  docker volume rm "$volume" >/dev/null 2>&1 || true
  $racine rm -rf "$travail"
}
trap nettoyer EXIT

rate() { echo "ÉCHEC : $1"; [ ! -s "$travail/sortie" ] || cat "$travail/sortie"; exit 1; }
egal() { [ "$2" = "$3" ] || rate "$1 : « $3 », attendu « $2 »"; echo "   ✓ $1"; }
dit() { grep -qF -- "$1" "$travail/sortie" || rate "la sortie ne dit pas « $1 »"; }
tait() { ! grep -qF -- "$1" "$travail/sortie" || rate "la sortie dit « $1 »"; }

# tache <script> [réglages sed…] : le texte exact du dépôt, avec les chemins d'ici.
tache() {
  local script="$1"; shift
  sed -E -e "s#^DOCKER=.*#DOCKER=${docker_nas:-$(command -v docker)}#" -e "s#^DEST=.*#DEST=$copies#" \
    -e "s#ghcr.io/regis57/altiplume:latest#$image#" "$@" "$ici/$script" > "$travail/tache.sh"
  $racine sh "$travail/tache.sh" > "$travail/sortie" 2>&1
}
# remplacer <COPIE> <REMPLACER> [réglages] : la tâche, ses deux lignes changées comme dans DSM.
remplacer() {
  local copie="$1" valeur="$2"; shift 2
  tache nas-restaurer.sh -e "s/^COPIE=.*/COPIE=$copie/" -e "s/^REMPLACER=.*/REMPLACER=$valeur/" "$@"
}
jour() { date +%Y%m%d; }
gardees() { find "$copies" -name '*-avant-restauration.db' -printf '%f\n'; }

demarrer() {
  docker run -d --name altiplume-api --read-only --tmpfs /tmp -v "$volume:/data" \
    -e PUBLIC_ORIGIN=https://altiplume.test -e MAIL_API_KEY=factice-pour-le-test "$image" >/dev/null
  repond || rate "le jeu ne démarre pas"
}
repond() {
  for _ in $(seq 1 30); do
    docker exec altiplume-api wget -qO- http://127.0.0.1:3000/v1/world/stats >/dev/null 2>&1 && return 0
    sleep 1
  done
  return 1
}
dans_le_volume() { docker run --rm -u 0 --network none -v "$volume:/data" "$image" sh -c "$1"; }

# jeu <code> : agit dans la base du jeu comme le serveur le fait, journal d'audit compris.
jeu() { docker exec -i altiplume-api node --no-warnings=ExperimentalWarning - <<< "
  const db = new (require('node:sqlite').DatabaseSync)('/data/altiplume.db'), t = Date.now();
  const faire = (sql, ...valeurs) => db.prepare(sql).run(...valeurs);
  const noter = (quoi, qui) => faire(\"INSERT INTO audit (at, event, player_id, meta) VALUES (?, ?, ?, '{}')\", t, quoi, qui);
  const inscrire = (nom) => {
    faire(\"INSERT INTO players (id, email, nickname, nickname_key, locale, age_confirmed, terms_version, terms_accepted_at, created_at, last_seen_at) VALUES (?, ?, ?, ?, 'fr', 1, 'test', ?, ?, ?)\", nom, nom + '@example.test', nom, nom, t, t, t);
    faire('INSERT INTO companies (id, player_id, name, francs, founded_at) VALUES (?, ?, ?, 300, ?)', 'cie-' + nom, nom, nom, t);
    noter('player.registered', nom);
  };
  const effacer = (nom) => { faire('DELETE FROM players WHERE id = ?', nom); noter('player.deleted', nom); };
  const connecter = (nom) => {
    faire('INSERT INTO sessions (id, player_id, created_at, expires_at, last_used_at) VALUES (?, ?, ?, ?, ?)', 's-' + nom, 'restee', t, t + 9e8, t);
    faire(\"INSERT INTO passkeys (id, player_id, public_key, device_type, name, created_at) VALUES (?, 'restee', x'00', 'singleDevice', 'clef', ?)\", 'p-' + nom, t);
    noter('player.login', 'restee');
  };
  const retirer = (nom) => { faire('DELETE FROM sessions WHERE id = ?', 's-' + nom); faire('DELETE FROM passkeys WHERE id = ?', 'p-' + nom); };
  const noms = (table) => db.prepare('SELECT id FROM ' + table + ' ORDER BY id').all().map((l) => l.id).join(' ');
  const etat = () => console.log(['players', 'companies', 'sessions', 'passkeys'].map(noms).join(' / '));
  $1"; }

echo "== Un jeu, deux copies, puis des joueuses qui retirent des choses"
demarrer
jeu "inscrire('partie'); inscrire('restee'); connecter('ancienne'); connecter('retiree')"
tache nas-backup.sh || rate "nas-backup.sh"
ancienne=altiplume-20200101-0300.db
$racine sh -c "mv '$copies'/*.db '$copies/$ancienne'"
jeu "inscrire('arrivee')"
tache nas-backup.sh || rate "nas-backup.sh, la deuxième fois"
jeu "effacer('partie'); effacer('arrivee'); retirer('retiree'); connecter('nouvelle')"
maintenant="restee / cie-restee / s-ancienne s-nouvelle / p-ancienne p-nouvelle"
egal "le jeu, avant toute restauration" "$maintenant" "$(jeu 'etat()')"

echo "== La tâche telle qu'elle est écrite ne fait qu'un essai"
tache nas-restaurer.sh || rate "l'essai"
dit "la copie → joueurs : 3, compagnies : 3"; dit "Essai réussi"; dit "== OK — exit 0"
egal "le jeu n'a pas bougé" "$maintenant" "$(jeu 'etat()')"
egal "rien ne reste de l'essai" "" "$(docker ps -aq --filter name=altiplume-essai)"
tache nas-restaurer.sh -e "s/mode=1777/mode=755/" || rate "l'essai, avec un Docker qui ne suit pas mode=1777, comme sur le NAS"
dit "Essai réussi"
remplacer derniere 20200101 || rate "l'essai, avec une vieille date"
dit "REMPLACER=20200101 ne remplace rien"
egal "une date passée ne remplace rien" "$maintenant" "$(jeu 'etat()')"
docker run -d --name altiplume-essai "$image" sleep 60 >/dev/null
if remplacer derniere "$(jour)"; then rate "deux tâches en même temps"; fi
dit "la tâche tourne déjà"
egal "un deuxième clic ne fait rien" "$maintenant" "$(jeu 'etat()')"
docker rm -f altiplume-essai >/dev/null

echo "== Une copie abîmée est refusée avant de toucher au jeu"
$racine cp "$copies/$ancienne" "$copies/altiplume-20200101-0000.db"
$racine dd if=/dev/urandom of="$copies/altiplume-20200101-0000.db" bs=4096 seek=2 count=8 conv=notrunc 2>/dev/null
if remplacer altiplume-20200101-0000.db "$(jour)"; then rate "une copie abîmée a été acceptée"; fi
dit "copie abîmée"; dit "Rien n'a été changé"
egal "le jeu n'a pas bougé" "$maintenant" "$(jeu 'etat()')"
$racine rm "$copies/altiplume-20200101-0000.db"

echo "== Un jeu trop ancien pour la tâche est refusé avant d'être arrêté"
if remplacer derniere "$(jour)" -e "s#^REMPLACEMENT=.*#REMPLACEMENT=absent.ts#"; then rate "un jeu trop ancien a été accepté"; fi
dit "Lancer d'abord « Altiplume - redéployer »"
egal "le jeu n'a pas bougé" "$maintenant" "$(jeu 'etat()')"

echo "== Si le jeu ne répond pas sur la copie, la base d'avant revient"
printf '#!/bin/sh\ncase "$*" in "exec altiplume-api wget"*) exit 1 ;; esac\nexec %s "$@"\n' "$(command -v docker)" > "$travail/docker-en-panne"
chmod +x "$travail/docker-en-panne"
if docker_nas="$travail/docker-en-panne" remplacer derniere "$(jour)" -e "s/-gt 30/-gt 2/"; then rate "une panne est passée inaperçue"; fi
dit "La base d'avant est remise en place"; dit '"remoteAddress":"masquée"'
egal "aucune adresse IP dans la sortie" "" "$(grep -oE '"remoteAddress":"[0-9][^"]*"' "$travail/sortie" || true)"
repond || rate "le jeu n'est pas reparti"
egal "le jeu a retrouvé sa base" "$maintenant" "$(jeu 'etat()')"
$racine sh -c "rm '$copies'/*-avant-restauration.db"

echo "== La copie prend la place de la base"
remplacer "$ancienne" "$(jour)" || rate "la restauration"
dit "effacés de nouveau : 1"; tait "ATTENTION"; dit "== OK — exit 0"
egal "ce qui a été retiré depuis la copie ne revient pas" "restee / cie-restee / s-ancienne / p-ancienne" "$(jeu 'etat()')"
egal "l'adresse effacée n'est plus dans le fichier" "0" "$(dans_le_volume 'cat /data/altiplume.db*' | grep -c partie@example.test || true)"
egal "rien ne traîne dans le volume" "altiplume.db" "$(dans_le_volume 'ls -A /data' | grep -vE '^altiplume\.db-(wal|shm)$')"
avant=$(gardees)
jeu "connecter('depuis')"
remplacer "$ancienne" "$(jour)" || rate "la tâche relancée"
dit "Pour remplacer aujourd'hui : REMPLACER=$(jour)-2"
egal "relancée, la tâche ne remplace pas une deuxième fois" "restee / cie-restee / s-ancienne s-depuis / p-ancienne p-depuis" "$(jeu 'etat()')"

echo "== Une autre copie, plus récente : les comptes effacés ne reviennent toujours pas"
remplacer derniere "$(jour)-2" || rate "la deuxième restauration"
dit "effacés de nouveau : 2"; dit "ATTENTION"
egal "les deux comptes restent effacés" "restee / cie-restee / s-ancienne s-retiree / p-ancienne p-retiree" "$(jeu 'etat()')"

echo "== Retour en arrière : la base d'avant la première restauration"
remplacer "$avant" "$(jour)-3" || rate "le retour en arrière"
egal "tout est revenu, l'appareil et la passkey les plus récents aussi" "$maintenant" "$(jeu 'etat()')"
tache nas-backup.sh -e "s/^GARDER=.*/GARDER=1/" || rate "nas-backup.sh, après les restaurations"
egal "la sauvegarde de la nuit efface les bases gardées" "" "$(gardees)"

echo "== La base du jeu est abîmée : c'est là qu'on en a besoin"
docker stop altiplume-api >/dev/null
dans_le_volume 'dd if=/dev/urandom of=/data/altiplume.db bs=4096 count=4 conv=notrunc 2>/dev/null'
docker start altiplume-api >/dev/null
remplacer derniere "$(jour)" || rate "la restauration d'une base abîmée"
dit "arrêté, ou sa base ne se lit pas"; dit "la base actuelle est abîmée"; dit "ATTENTION"; dit "== OK — exit 0"
egal "le jeu est revenu, tel que dans la copie" "$maintenant" "$(jeu 'etat()')"

echo "== Un NAS neuf : le jeu démarre vide, les copies reviennent du disque USB"
$racine sh -c "rm '$copies'/*-avant-restauration.db; chown 0:0 '$copies'/*.db" # elles ne sont plus à l'utilisateur du jeu
docker rm -f altiplume-api >/dev/null
docker volume rm "$volume" >/dev/null
demarrer
egal "le jeu est vide" " /  /  / " "$(jeu 'etat()')"
remplacer derniere "$(jour)" || rate "la restauration sur un NAS neuf"
dit "ATTENTION"
egal "comptes, appareils et passkeys sont revenus" "$maintenant" "$(jeu 'etat()')"
echo "== La sauvegarde se remet en place."
