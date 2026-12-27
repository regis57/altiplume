/**
 * Remplace la base du jeu par une copie. Le jeu est arrêté pendant ce temps.
 *
 * Lancé dans un conteneur jetable par `scripts/nas-restaurer.sh`, et par lui seul : ce code est
 * ici, dans l'image, parce que DSM refuse un script de plus de 8 192 caractères.
 *
 * Usage : node remplacer.ts <copie> <nom sous lequel garder la base actuelle>
 * avec la base dans /data et les copies dans /s.
 *
 * La copie est préparée à côté de la base du jeu, puis les deux sont échangées d'un coup. Un
 * échec avant l'échange laisse la base comme elle était.
 */
import fs from 'node:fs';
import { DatabaseSync, backup } from 'node:sqlite';

const BASE = '/data/altiplume.db';
const NEUVE = '/data/.restauration.db';

const dire = (texte: string): void => {
  process.stdout.write(`   ${texte}\n`);
};
const effacer = (fichier: string): void => {
  for (const s of ['', '-wal', '-shm']) fs.rmSync(fichier + s, { force: true });
};
const message = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/** Garde la base actuelle avec les copies. Dit si elle était saine, et si elle a pu être gardée. */
async function garder(garde: string): Promise<{ saine: boolean; gardee: boolean }> {
  // La base actuelle rejoint les autres copies : la sauvegarde de la nuit l'effacera à son
  // tour. Saine, elle est gardée ou rien n'est remplacé ; abîmée, on garde ce qui se lit.
  const { uid, gid } = fs.statSync('/data');
  let actuelle: DatabaseSync | undefined;
  let saine = false;
  try {
    actuelle = new DatabaseSync(BASE);
    const etat = actuelle.prepare('PRAGMA integrity_check').get()?.integrity_check;
    if (etat !== 'ok') throw new Error(String(etat));
    actuelle.prepare('SELECT count(*) FROM audit').get();
    saine = true;
  } catch (e) {
    dire(`la base actuelle est abîmée : ${message(e)}`);
  }
  if (actuelle && saine) await backup(actuelle, garde);
  actuelle?.close(); // ses dernières écritures, encore à part, rejoignent le fichier
  if (!saine) {
    try {
      fs.copyFileSync(BASE, garde);
    } catch {
      effacer(garde);
    }
  }
  const gardee = fs.existsSync(garde);
  if (gardee) {
    fs.chownSync(garde, uid, gid);
    fs.chmodSync(garde, 0o600);
  }
  return { saine, gardee };
}

/** Prépare la copie. Dit combien de comptes ont été effacés de nouveau, et si l'on peut en être sûr. */
function preparer(copie: string, saine: boolean): { retires: number; suite: boolean } {
  const { uid, gid } = fs.statSync('/data');
  effacer(NEUVE);
  fs.copyFileSync(copie, NEUVE);
  const db = new DatabaseSync(NEUVE);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON');
  const joueurs = (): number => Number(db.prepare('SELECT count(*) AS n FROM players').get()?.n);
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
    suite =
      saine &&
      !!db
        .prepare('SELECT 1 FROM actuelle.audit WHERE id = ? AND at = ?')
        .get(dernier?.id ?? null, dernier?.at ?? null);
    if (suite) {
      for (const table of ['sessions', 'passkeys']) {
        db.exec(`DELETE FROM ${table} WHERE id NOT IN (SELECT id FROM actuelle.${table})`);
      }
    }
  } catch (e) {
    if (saine) throw e;
  }
  const retires = avant - joueurs();
  db.exec('VACUUM');
  db.close();
  fs.chownSync(NEUVE, uid, gid);
  return { retires, suite };
}

const [nomCopie, nomGarde] = process.argv.slice(2);
if (!nomCopie || !nomGarde) {
  dire('usage : remplacer.ts <copie> <nom sous lequel garder la base actuelle>');
  process.exit(1);
}
const garde = `/s/${nomGarde}`;
try {
  const { saine, gardee } = await garder(garde);
  const { retires, suite } = preparer(`/s/${nomCopie}`, saine);

  for (const s of ['-wal', '-shm']) fs.rmSync(BASE + s, { force: true });
  fs.renameSync(NEUVE, BASE);
  dire(
    gardee
      ? `la base d'avant est gardée avec les copies : ${nomGarde}`
      : "la base d'avant ne se lit plus : elle n'a pas pu être gardée.",
  );
  if (retires) dire(`comptes effacés depuis la copie, effacés de nouveau : ${retires}`);
  if (!suite) {
    dire("ATTENTION : la base d'avant n'est pas la suite de cette copie. Un compte effacé, un appareil");
    dire('déconnecté ou une passkey retirée depuis la copie a pu revenir.');
  }
} catch (e) {
  effacer(NEUVE);
  effacer(garde);
  dire(message(e));
  process.exit(1);
}
