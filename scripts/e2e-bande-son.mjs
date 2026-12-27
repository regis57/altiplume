#!/usr/bin/env node
/**
 * Parcours de bout en bout de la bande-son : rien ne sonne avant un geste ; la musique suit
 * la saison puis les vols ; on choisit son disque ; les deux volumes sont séparés et
 * retenus ; les bruitages, coupés au départ, doublent ce que l'écran dit déjà.
 * Dans un vrai Chromium, contre un vrai serveur. On n'écoute pas : on note chaque son que
 * la page commande au navigateur, avec sa hauteur.
 *
 *   node scripts/e2e-bande-son.mjs [dossier-captures]
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { chromium } from 'playwright';

const PORT = 3978;
const ORIGIN = `http://localhost:${PORT}`;
const dbPath = join(mkdtempSync(join(tmpdir(), 'altiplume-son-')), 'jeu.db');
const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });
function assert(cond, message) { if (!cond) throw new Error(`échec : ${message}`); }

const server = spawn(process.execPath, ['--no-warnings=ExperimentalWarning', '--import', './scripts/e2e-horloge-automne.mjs', 'packages/server/src/server.ts'], {
  env: { ...process.env, NODE_ENV: 'development', PORT: String(PORT), PUBLIC_ORIGIN: ORIGIN, DATABASE_PATH: dbPath },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let logs = '';
server.stdout.on('data', (d) => { logs += d; });
server.stderr.on('data', (d) => { logs += d; });
const stop = () => { if (!server.killed) server.kill('SIGTERM'); };
process.on('exit', stop);
for (let i = 0; i < 50; i += 1) {
  try { if ((await fetch(`${ORIGIN}/healthz`)).ok) break; } catch { /* pas encore */ }
  await new Promise((r) => setTimeout(r, 200));
}
async function lastLink() {
  for (let i = 0; i < 20; i += 1) {
    const all = [...logs.matchAll(/jeton=([A-Za-z0-9_%-]+)/g)];
    if (all.length) return decodeURIComponent(all.at(-1)[1]);
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('aucun lien dans les journaux');
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium' });
try {
  const page = await (await browser.newContext({ locale: 'fr-FR', viewport: { width: 420, height: 900 } })).newPage();
  page.setDefaultTimeout(8000);
  // Chaque oscillateur et chaque souffle passent par ici, avec leur hauteur.
  await page.addInitScript(() => {
    window.sons = []; window.hautParleurs = 0; window.volumes = [];
    const Vrai = window.AudioContext;
    window.AudioContext = class extends Vrai { constructor(...a) { super(...a); window.hautParleurs += 1; } };
    const poser = AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime = function (v, at) { if (v > 20) window.sons.push(Math.round(v)); return poser.call(this, v, at); };
    const glisser = AudioParam.prototype.setTargetAtTime;
    AudioParam.prototype.setTargetAtTime = function (v, at, c) { window.volumes.push(Number(v.toFixed(2))); return glisser.call(this, v, at, c); };
  });
  page.on('pageerror', (e) => { throw new Error(`erreur de page : ${e.message}`); });
  await page.goto(`${ORIGIN}/`);
  await page.fill('#email', 'son@example.test');
  await page.fill('#nickname', 'Fanfare');
  await page.check('#age'); await page.check('#terms');
  await page.click('#signup button[type=submit]');
  await page.waitForSelector('#signup-message.ok');
  await page.goto(`${ORIGIN}/verifier?jeton=${encodeURIComponent(await lastLink())}`);
  await page.click('#verify button[type=submit]');
  await page.waitForURL(`${ORIGIN}/aerodrome`);
  await page.waitForSelector('.choix-nom');
  await page.fill('#nom-perso', 'Les Ailes de la Croisette');
  await page.click('#fonder button[type=submit]');
  await page.waitForSelector('#aerodrome:not(.cache)');

  const db = new DatabaseSync(dbPath);
  const photo = async (selector, name) => { if (shots) await page.locator(selector).screenshot({ path: join(shots, `${name}.png`) }); };
  const attendre = (fn, arg) => page.waitForFunction(fn, arg);
  const titre = (texte) => attendre((x) => document.querySelector('#musique-titre')?.textContent.replace(/\s+/g, ' ').includes(x), texte);
  const bouton = page.locator('[data-action=toggle-music]');
  const entendu = async (hz) => { await attendre((x) => window.sons.includes(x), hz); await page.evaluate(() => { window.sons = []; }); };
  const reglages = async () => { if (!(await page.locator('#reglages-son').evaluate((d) => d.open))) await page.click('#reglages-son summary'); };

  // La main tirée au hasard peut contenir un imprévu, qui bloquerait la piste : on la vide.
  db.exec('DELETE FROM company_hand');
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');

  // Au premier lancement : aucun haut-parleur, musique et bruitages coupés.
  assert(await page.evaluate(() => window.hautParleurs) === 0, "aucun son avant qu'on le demande");
  assert(await bouton.getAttribute('aria-pressed') === 'false', 'la musique est coupée');
  await reglages();
  assert(!(await page.isChecked('#bruitages')), 'les bruitages sont coupés');
  await titre('La musique est coupée');

  // La saison d'abord ; la pile ne montre que les disques gagnés.
  await bouton.click();
  await titre("On entend : La berceuse d'automne");
  assert(await bouton.getAttribute('aria-pressed') === 'true', 'le bouton dit que la musique joue');
  const pile = async () => (await page.locator('#musique-disque option').allTextContents()).map((s) => s.replace(/\s+/g, ' '));
  assert((await pile()).join(' / ') === "Au fil du courrier / La berceuse d'automne / « Le chemin de la Croisette » · Vallées de Brume", `la pile de départ (${(await pile()).join(' / ')})`);

  // Les bruitages : une cloche dès qu'on les allume, le moteur au départ.
  await page.evaluate(() => { window.sons = []; });
  await page.check('#bruitages');
  await entendu(660);
  const carte = page.locator('#main .carte.reguliere').first();
  await carte.locator('button', { hasText: 'Expédier' }).click();
  await carte.locator('button', { hasText: 'Envoyer' }).click();
  await page.waitForSelector('#vols .vol');
  await entendu(52);

  // Un avion vole vers les Vallées de Brume : au fil du courrier, leur thème vient à son tour.
  await page.selectOption('#musique-disque', 'automne');
  await titre("La berceuse d'automne");
  await page.selectOption('#musique-disque', 'auto');
  await titre('On entend : « Le chemin de la Croisette » · Vallées de Brume');
  await photo('.entete-page', 'son-1-reglages');

  // Deux volumes : couper la musique ne touche pas aux bruitages.
  await page.evaluate(() => { window.volumes = []; });
  await page.fill('#musique-volume', '0');
  await attendre(() => window.volumes.length >= 2);
  assert((await page.evaluate(() => window.volumes.slice(-2))).join('/') === '0/0.36', 'la musique à zéro, les bruitages où ils étaient');

  // L'avion se pose pendant qu'on regarde : la cloche, puis le tampon de la première page.
  db.exec('UPDATE flights SET departed_at = departed_at - 2 * duration_ms - 60 * 1000 WHERE settled_at IS NULL');
  await page.waitForTimeout(5200);
  await page.evaluate(() => { window.sons = []; document.dispatchEvent(new Event('visibilitychange')); });
  await attendre(() => document.querySelector('#nouvelles')?.textContent.includes('Premier vol'));
  await attendre(() => window.sons.includes(660) && window.sons.includes(130));

  // Au retour : les réglages sont là, et rien ne sonne avant un geste.
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  await reglages();
  assert(await page.inputValue('#musique-volume') === '0', 'le volume de la musique est retenu');
  assert(await page.isChecked('#bruitages'), 'les bruitages restent allumés');
  await titre('On entend');
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert(await page.evaluate(() => window.hautParleurs) === 0, 'au rechargement, aucun son avant un geste');
  // Un geste n'importe où relance ce qu'on avait laissé.
  await page.click('#t-compagnie');
  await attendre(() => document.querySelector('[data-action=toggle-music]')?.getAttribute('aria-pressed') === 'true');
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  // Le premier geste est le bouton lui-même : il allume, il n'allume pas pour éteindre.
  await bouton.click();
  await attendre(() => document.querySelector('[data-action=toggle-music]')?.getAttribute('aria-pressed') === 'true');
  await bouton.click();
  await attendre(() => document.querySelector('[data-action=toggle-music]')?.getAttribute('aria-pressed') === 'false');

  // En anglais, et sur le plus petit téléphone : tout tient dans la largeur.
  await page.goto(`${ORIGIN}/aerodrome?lang=en`);
  await page.waitForSelector('#aerodrome:not(.cache)');
  await reglages();
  await page.fill('#musique-volume', '60');
  await bouton.click();
  await titre('Now playing: The autumn lullaby');
  assert((await pile()).at(-1) === '“Crosslet Lane” · Mistvale', `la pile en anglais (${(await pile()).at(-1)})`);
  for (const largeur of [420, 320]) {
    await page.setViewportSize({ width: largeur, height: 900 });
    const trop = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(trop <= 0, `à ${largeur} px, rien ne dépasse (${trop} px)`);
  }
  await photo('.entete-page', 'son-2-anglais');

  db.close();
  process.stdout.write('e2e bande-son : tout est passé.\n');
} finally {
  await browser.close();
  stop();
}
