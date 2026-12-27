#!/usr/bin/env node
/**
 * Parcours de bout en bout des Hauts-Plateaux d'Ocre : ouvrir la route depuis la forêt,
 * lire dans le cap qu'une corniche demande un planeur, acheter le Milan, l'envoyer au col
 * et coller les pages, en français et en anglais.
 * Dans un vrai Chromium, contre un vrai serveur ; la forêt livrée est posée en base.
 *
 *   node scripts/e2e-plateaux.mjs [dossier-captures]
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { chromium } from 'playwright';

const PORT = 3981;
const ORIGIN = `http://localhost:${PORT}`;
const dbPath = join(mkdtempSync(join(tmpdir(), 'altiplume-plateaux-')), 'jeu.db');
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
  await page.fill('#email', 'plateaux@example.test');
  await page.fill('#nickname', 'Muletier');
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

  // La route est fermée tant que la forêt n'est pas toute livrée.
  const ocre = page.locator('#routes > li', { hasText: "Hauts-Plateaux d'Ocre" });
  assert((await ocre.textContent()).includes('Toute la forêt'), 'la route dit la page qui manque');
  assert(await ocre.locator('button').isDisabled(), 'la route est fermée');

  // La vallée et la forêt livrées, dix-huit cachets : elle s'ouvre.
  pages('s-pont-de-brume', 's-les-tilleuls', 's-moulin-gris', 's-haut-ferrand', 's-combe-aux-rosees', 's-lanterne-du-val', 's-vallee',
    's-route-cuivre', 's-les-charbonnieres', 's-villechaudron', 's-les-scieries', 's-sonnefeuille', 's-vert-de-gris', 's-le-hetre-roi', 's-clairiere', 's-foret');
  db.exec("INSERT OR IGNORE INTO company_regions (company_id, region, opened_at) SELECT id, 'cuivre', founded_at FROM companies");
  db.exec("UPDATE companies SET stamps = 18, francs = 9000; UPDATE company_zones SET level = 2 WHERE zone = 'hangar'; DELETE FROM company_hand");
  await recharger();
  await ocre.locator('button', { hasText: 'Ouvrir la route' }).click();
  await message('La route est ouverte');
  assert((await ocre.textContent()).includes('Route ouverte'), 'la route est marquée ouverte');
  assert((await texte('#album')).includes('La route du col'), "la page de la route est dans l'album");
  await photo('#routes', 'plateaux-1-routes');

  // Le cap, avec une Grive seule : les corniches demandent un planeur, les autres un avion qui porte
  // plus loin — et c'est le même, le Milan : il ne s'achète qu'une fois, son prix ne se dit qu'une
  // fois. (La Côte livrée et l'Archipel ouvert le temps de la question : le cap vise alors le Désert.)
  const cote = ['s-port-sel', 's-les-oeillets', 's-marais-blanc', 's-anse-aux-goemons', 's-phare-de-brisant', 's-ile-sainte-ambre', 's-saline'];
  pages(...cote);
  db.exec("INSERT INTO company_regions (company_id, region, opened_at) SELECT id, 'saline', founded_at FROM companies UNION ALL SELECT id, 'archipel', founded_at FROM companies");
  await recharger();
  const cap = await texte('#cap');
  assert(cap.includes('Prochaine route : Désert de Verre.') && cap.includes("Pied-du-Col, Roussière et Le Champ-des-Vents : hors de portée de la flotte. Il y faut un avion qui porte plus loin (Milan V-0, 2 450 F d'occasion)."), `le cap dit l'avion et son prix (${cap})`);
  assert(cap.includes("L'Auberge du Col, La Haute-Bergerie et La Table-aux-Étoiles : sur une corniche. Le même avion y va aussi (Milan V-0).") && cap.split('2 450 F').length === 2, `et une seule fois (${cap})`);
  await photo('#cap', 'plateaux-2-cap');
  db.exec(`DELETE FROM company_regions WHERE region IN ('saline', 'archipel'); DELETE FROM company_stamps WHERE stamp IN (${cote.map((x) => `'${x}'`).join(', ')})`);

  // La carte du Milan : le prix d'occasion, et sa place au hangar.
  main('o-milan'); main('c-lampe-auberge');
  await recharger();
  const auberge = page.locator('#main .carte', { hasText: "L'Auberge du Col" });
  await auberge.locator('button', { hasText: 'Expédier' }).click();
  assert(await auberge.locator('button', { hasText: 'Envoyer' }).isDisabled(), "la Grive ne va pas au col");
  const offre = page.locator('#main .carte', { hasText: 'Milan V-0' });
  await offre.locator('button', { hasText: 'Acheter · 2\u202f450 F' }).click();
  await page.waitForSelector('#place-b[data-modele=milan]');
  assert(await page.locator('#place-b .modele-milan').isVisible(), 'le planeur est dessiné sur le terrain');
  assert((await texte('#avions')).includes('Milan V-0'), 'le planeur est au hangar');
  await photo('.scene', 'plateaux-2-scene');

  // Le col : une corniche, une heure de vol, sans l'air rare qui essouffle les moteurs.
  if (!(await auberge.locator('select[name=plane]').isVisible())) await auberge.locator('button', { hasText: 'Expédier' }).click();
  await auberge.locator('select[name=plane]').selectOption({ label: 'Milan V-0 · 1 sac' });
  const estimation = await auberge.locator('.expedition .aide').last().textContent();
  assert(estimation.includes('1 h 2 min aller simple'), `11,2 lieues à 11 lieues par heure, sans le quart d'heure de l'air rare (${estimation})`);
  if (shots) await page.screenshot({ path: join(shots, 'plateaux-3-expedier.png') });
  await auberge.locator('button', { hasText: 'Envoyer' }).click();
  await page.waitForSelector('#vols .vol');
  assert((await texte('#vols')).includes("L'Auberge du Col"), 'le vol vers le col est affiché');
  db.exec('UPDATE flights SET departed_at = departed_at - MAX(60 * 60 * 1000, duration_ms + 60 * 1000)');
  await recharger();
  const nouvelles = await texte('#nouvelles');
  assert(nouvelles.includes("L'Auberge du Col") && nouvelles.includes('Sur la corniche'), `les pages du col et de la corniche (${nouvelles})`);

  // En anglais.
  await Promise.all([page.waitForEvent('load'), page.click('[data-action=toggle-lang]')]);
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert((await texte('#routes')).includes('Ochre Reach') && (await texte('#avions')).includes('Kite V-0'), 'la région et le planeur en anglais');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne déborde sur le côté');
  await photo('#album', 'plateaux-4-album-en');
  db.close();
  process.stdout.write('e2e plateaux : tout est passé.\n');
} finally {
  await browser.close();
  stop();
}
