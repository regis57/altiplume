#!/usr/bin/env node
/**
 * Parcours de bout en bout du Grand Blanc : ouvrir la route depuis l'Archipel, livrer le port
 * au Goéland, acheter la Bernache vendue au nord, essuyer une tempête et la lire dans les
 * nouvelles, puis trouver la soirée de Maud et de Teodor au café, en français et en anglais.
 * Dans un vrai Chromium, contre un vrai serveur ; l'Archipel livré est posé en base.
 *
 *   node scripts/e2e-blanc.mjs [dossier-captures]
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { chromium } from 'playwright';

const PORT = 3979;
const ORIGIN = `http://localhost:${PORT}`;
const dbPath = join(mkdtempSync(join(tmpdir(), 'altiplume-blanc-')), 'jeu.db');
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
  page.on('pageerror', (e) => { throw new Error(`erreur de page : ${e.message}`); });
  await page.goto(`${ORIGIN}/`);
  await page.fill('#email', 'blanc@example.test');
  await page.fill('#nickname', 'Ramoneuse');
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
  const recharger = async () => { await page.reload(); await page.waitForSelector('#aerodrome:not(.cache)'); };
  const photo = async (selector, name) => { if (shots) await page.locator(selector).screenshot({ path: join(shots, `${name}.png`) }); };
  const message = (texte) => page.waitForFunction((x) => document.querySelector('#jeu-message')?.textContent.includes(x), texte);
  const texte = async (selector) => (await page.textContent(selector)).replace(/\s+/g, ' ');
  const pages = (...ids) => { for (const s of ids) db.prepare('INSERT OR IGNORE INTO company_stamps (company_id, stamp, earned_at) SELECT id, ?, founded_at FROM companies').run(s); };
  const main = (carte) => db.prepare('INSERT OR IGNORE INTO company_hand (company_id, card, drawn_at) SELECT id, ?, founded_at FROM companies').run(carte);

  // La route est fermée tant que l'Archipel n'est pas tout entier livré.
  const blanc = page.locator('#routes > li', { hasText: 'Grand Blanc' });
  assert((await blanc.textContent()).includes("Tout l'Archipel"), 'la route dit la page qui manque');
  assert(await blanc.locator('button').isDisabled(), 'la route est fermée');

  // L'Archipel livré, vingt-quatre cachets : elle s'ouvre.
  pages('s-vallee', 's-cote', 's-route-saline', 's-route-archipel', 's-hydravion', 's-ile-aux-fanaux', 's-grand-recif', 's-sainte-lueur', 's-le-rocher-noir', 's-anse-des-lanternes', 's-ile-du-bout', 's-archipel');
  for (const r of ['saline', 'archipel']) db.prepare('INSERT OR IGNORE INTO company_regions (company_id, region, opened_at) SELECT id, ?, founded_at FROM companies').run(r);
  db.prepare("INSERT INTO company_planes (id, company_id, model, wear, wear_at, acquired_at) SELECT 'goeland', id, 'goeland', 0, 0, founded_at FROM companies").run();
  db.exec("UPDATE companies SET stamps = 24, francs = 12000; UPDATE company_zones SET level = 2 WHERE zone IN ('hangar', 'ponton', 'cafe'); UPDATE company_zones SET level = 3 WHERE zone = 'runway'; DELETE FROM company_hand");
  await recharger();
  await blanc.locator('button', { hasText: 'Ouvrir la route' }).click();
  await message('La route est ouverte');
  assert((await texte('#album')).includes('La route du nord'), "la page de la route est dans l'album");
  await photo('#routes', 'blanc-1-routes');

  const expedier = async (titre, avion) => {
    const carte = page.locator('#main .carte', { hasText: titre });
    if (!(await carte.locator('select[name=plane]').isVisible())) await carte.locator('button', { hasText: 'Expédier' }).click();
    await carte.locator('select[name=plane]').selectOption({ label: avion });
    const estimation = (await carte.locator('.expedition .aide').last().textContent()).replace(/\s+/g, ' ');
    await carte.locator('button', { hasText: 'Envoyer' }).click();
    await page.waitForSelector('#vols .vol');
    return estimation;
  };
  const rentrer = async (tempete) => {
    // Une tempête se lève une fois sur deux : le parcours décide laquelle, il ne la tire pas.
    db.prepare('UPDATE flights SET storm = ? WHERE settled_at IS NULL').run(tempete);
    db.exec('UPDATE flights SET departed_at = departed_at - 2 * duration_ms - 60 * 1000 WHERE settled_at IS NULL; UPDATE company_pilots SET fatigue = 0');
    await recharger();
    return texte('#nouvelles');
  };

  // Le premier poste est un port : le Goéland de l'Archipel y va.
  main('c-treize-oranges'); main('c-un-metre-de-plus'); main('o-bernache-nord');
  await recharger();
  await photo('#main', 'blanc-2-main');
  await expedier('Treize oranges', 'Goéland G-4 · 4 sacs');
  const port = await rentrer(0);
  assert(port.includes("est rentré de l'Eau-Libre") && !port.includes('tempête'), `le port, sans tempête (${port})`);

  // Les autres sont des pistes de glace : la Bernache, achetée au nord, et une tempête en route.
  await page.locator('#main .carte', { hasText: 'Bernache B-6' }).locator('button', { hasText: 'Acheter · 8\u202f300 F' }).click();
  await page.waitForSelector('[data-modele=bernache]');
  const estimation = await expedier('Un mètre de plus', 'Bernache B-6 · 4 sacs');
  assert(estimation.includes('1 h 18 min aller simple'), `la durée annoncée ne compte pas la tempête (${estimation})`);
  const tempete = await rentrer(1);
  assert(tempete.includes('une tempête, passée au coin du poêle') && tempete.includes('des Cheminées'), `la tempête est dite au retour (${tempete})`);
  assert((await texte('#album')).includes('Au coin du poêle'), "la page de la tempête est dans l'album");
  await photo('#nouvelles', 'blanc-3-nouvelles');

  // Maud et Teodor au café : la lettre posée à côté de l'autre.
  for (const p of ['maud', 'teodor']) db.prepare('INSERT INTO company_pilots (id, company_id, pilot, affinity, morale, fatigue, fatigue_at, scenes_seen, hired_at) SELECT ?, id, ?, 7, 10, 0, 0, 0, founded_at FROM companies').run(p, p);
  await recharger();
  assert((await texte('#soirees')).includes("Celle d'à côté"), 'la soirée de Maud et de Teodor est au café');
  await photo('#soirees', 'blanc-4-soirees');

  // En anglais.
  await Promise.all([page.waitForEvent('load'), page.click('[data-action=toggle-lang]')]);
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert((await texte('#routes')).includes('Great White') && (await texte('#avions')).includes('Brent B-6'), 'la région et le long-courrier en anglais');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne déborde sur le côté');
  await photo('#album', 'blanc-5-album-en');
  db.close();
  process.stdout.write('e2e grand blanc : tout est passé.\n');
} finally {
  await browser.close();
  stop();
}
