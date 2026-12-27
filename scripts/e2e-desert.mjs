#!/usr/bin/env node
/**
 * Parcours de bout en bout du Désert de Verre : ouvrir la route depuis les plateaux, acheter
 * la Bernache, lire que le bidon du retour prend la place d'un sac, monter un réservoir
 * d'aile qui la rend, et voler jusqu'au phare, en français et en anglais.
 * Dans un vrai Chromium, contre un vrai serveur ; les plateaux livrés sont posés en base.
 *
 *   node scripts/e2e-desert.mjs [dossier-captures]
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { chromium } from 'playwright';

const PORT = 3980;
const ORIGIN = `http://localhost:${PORT}`;
const dbPath = join(mkdtempSync(join(tmpdir(), 'altiplume-desert-')), 'jeu.db');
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
  await page.fill('#email', 'desert@example.test');
  await page.fill('#nickname', 'Balayeuse');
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

  // La route est fermée tant que les plateaux ne sont pas tous livrés.
  const verre = page.locator('#routes > li', { hasText: 'Désert de Verre' });
  assert((await verre.textContent()).includes('Tous les plateaux'), 'la route dit la page qui manque');
  assert(await verre.locator('button').isDisabled(), 'la route est fermée');

  // Les plateaux livrés, vingt cachets : elle s'ouvre.
  pages('s-vallee', 's-foret', 's-route-cuivre', 's-route-ocre', 's-pied-du-col', 's-roussiere', 's-auberge-du-col', 's-champ-des-vents', 's-haute-bergerie', 's-table-aux-etoiles', 's-corniche', 's-ocre');
  for (const r of ['cuivre', 'ocre']) db.prepare('INSERT OR IGNORE INTO company_regions (company_id, region, opened_at) SELECT id, ?, founded_at FROM companies').run(r);
  db.exec("UPDATE companies SET stamps = 20, francs = 12000; UPDATE company_zones SET level = 4 WHERE zone = 'hangar'; UPDATE company_zones SET level = 3 WHERE zone = 'runway'; UPDATE company_zones SET level = 2 WHERE zone = 'atelier'; DELETE FROM company_hand");
  await recharger();
  await verre.locator('button', { hasText: 'Ouvrir la route' }).click();
  await message('La route est ouverte');
  assert((await texte('#album')).includes('La route du verre'), "la page de la route est dans l'album");
  await photo('#routes', 'desert-1-routes');

  // La Bernache : le prix d'occasion, sa place au hangar, son dessin sur le terrain.
  main('o-bernache'); main('c-verre-casse'); main('c-qui-compte');
  await recharger();
  await page.locator('#main .carte', { hasText: 'Bernache B-6' }).locator('button', { hasText: 'Acheter · 8\u202f300 F' }).click();
  await page.waitForSelector('#place-b[data-modele=bernache]');
  assert(await page.locator('#place-b .modele-bernache').isVisible(), 'le long-courrier est dessiné sur le terrain');
  await photo('.scene', 'desert-2-scene');

  // La Soufflerie n'a pas de pompe : quatre sacs de soute, trois avec le bidon, et la page dit pourquoi.
  const four = page.locator('#main .carte', { hasText: 'Le verre cassé' });
  const bidon = "le bidon du retour prend la place d'un sac";
  const expedier = async (carte, avion) => {
    if (!(await carte.locator('select[name=plane]').isVisible())) await carte.locator('button', { hasText: 'Expédier' }).click();
    await carte.locator('select[name=plane]').selectOption({ label: avion });
    return (await carte.locator('.expedition .aide').last().textContent()).replace(/\s+/g, ' ');
  };
  const avant = await expedier(four, 'Bernache B-6 · 3 sacs');
  assert(avant.includes(bidon) && avant.includes('52 min aller simple'), `le bidon est annoncé, avec la durée (${avant})`);
  await photo('#main', 'desert-3-bidon');

  // Un réservoir d'aile, monté à l'atelier, rend la place.
  const bernache = page.locator('#avions > li', { hasText: 'Bernache B-6' });
  await bernache.locator('summary').click();
  await bernache.locator('.pieces > ul > li', { hasText: "Un réservoir d'aile" }).locator('button').click();
  await page.waitForFunction(() => document.querySelector('#avions')?.textContent.includes('38,4 lieues'));
  const apres = await expedier(four, 'Bernache B-6 · 4 sacs');
  assert(!apres.includes(bidon), `plus de bidon à loger (${apres})`);

  // Vingt-deux lieues et demie, jusqu'au phare : la page des longs trajets.
  await expedier(page.locator('#main .carte', { hasText: "De la part de quelqu'un qui compte" }), 'Bernache B-6 · 4 sacs');
  await page.locator('#main .carte', { hasText: "De la part de quelqu'un qui compte" }).locator('button', { hasText: 'Envoyer' }).click();
  await page.waitForSelector('#vols .vol');
  db.exec('UPDATE flights SET departed_at = departed_at - MAX(60 * 60 * 1000, duration_ms + 60 * 1000)');
  await recharger();
  const nouvelles = await texte('#nouvelles');
  assert(nouvelles.includes('Phare-des-Sables') && nouvelles.includes('Au long cours'), `les pages du phare et du long cours (${nouvelles})`);

  // En anglais.
  await Promise.all([page.waitForEvent('load'), page.click('[data-action=toggle-lang]')]);
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert((await texte('#routes')).includes('Glass Flats') && (await texte('#avions')).includes('Brent B-6'), 'la région et le long-courrier en anglais');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne déborde sur le côté');
  await photo('#album', 'desert-4-album-en');
  db.close();
  process.stdout.write('e2e désert : tout est passé.\n');
} finally {
  await browser.close();
  stop();
}
