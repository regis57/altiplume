#!/usr/bin/env node
/**
 * Parcours de bout en bout de l'atelier : bâtir la remise, monter un réservoir d'aile et
 * voir les chiffres de l'avion changer, remettre l'avion en état, puis rallonger la soute
 * et porter seul un fret lourd, en français et en anglais.
 * Dans un vrai Chromium, contre un vrai serveur ; la caisse et l'usure sont posées en base.
 *
 *   node scripts/e2e-atelier.mjs [dossier-captures]
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { chromium } from 'playwright';

const PORT = 3982;
const ORIGIN = `http://localhost:${PORT}`;
const dbPath = join(mkdtempSync(join(tmpdir(), 'altiplume-atelier-')), 'jeu.db');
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
  page.on('pageerror', (e) => { throw new Error(`erreur de page : ${e.message}`); });
  await page.goto(`${ORIGIN}/`);
  await page.fill('#email', 'atelier@example.test');
  await page.fill('#nickname', 'Mécano');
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
  // L'heure du serveur de ce parcours : l'usure redescend avec elle.
  const user = (points) => db.prepare('UPDATE company_planes SET wear = ?, wear_at = (SELECT MAX(at) FROM ledger)').run(points);

  // Une caisse à outils : rien à monter, et l'écran dit où bâtir.
  db.exec('UPDATE companies SET francs = 5000; DELETE FROM company_hand');
  await recharger();
  assert((await page.locator('#avions .pieces').count()) === 0, 'pas de pièces sans atelier');
  assert((await texte('#atelier-aide')).includes("Vos avions peuvent devenir meilleurs, à l'atelier."), "l'écran dit où trouver l'atelier");
  assert((await page.getAttribute('#scene-atelier', 'data-niveau')) === '1', 'la caisse à outils est dans la scène');

  // La remise du mécano, bâtie par le bouton de la zone.
  await page.locator('#zones > li', { hasText: 'Une caisse à outils' }).locator('button').click();
  await page.waitForFunction(() => document.querySelector('#scene-atelier')?.dataset.niveau === '2');
  assert((await texte('#atelier-aide')) === '', "la phrase d'aide s'efface");
  const avion = page.locator('#avions > li').first();
  await avion.locator('.pieces summary').click();
  const pieces = (await avion.locator('.pieces').textContent()).replace(/\s+/g, ' ');
  assert(pieces.includes("À l'atelier : 0 pièce sur 4"), `le compte des pièces (${pieces})`);
  assert(pieces.includes('Monter · 450 F') && pieces.includes('Monter · 270 F'), `le prix des pièces de la Grive (${pieces})`);
  assert(pieces.includes("630 F, quand l'atelier aura son niveau « Le banc d'essai »."), `ce qui viendra au niveau suivant (${pieces})`);
  await photo('#avions', 'atelier-1-pieces');

  // Un réservoir d'aile : 8 lieues deviennent 9,6, et le volet reste ouvert.
  assert((await texte('#avions')).includes('· 8 '), 'la Grive porte à 8 lieues');
  await avion.locator('.pieces li', { hasText: "Un réservoir d'aile" }).locator('button').click();
  await message('La pièce est montée.');
  await page.waitForFunction(() => document.querySelector('#avions')?.textContent.includes('9,6'));
  assert(await avion.locator('.pieces').evaluate((d) => d.open), 'le volet reste ouvert après l\'achat');
  assert((await avion.locator('.pieces li', { hasText: "Un réservoir d'aile" }).textContent()).includes('✓ Montée'), 'la pièce est marquée');
  assert((await avion.locator('.pieces li', { hasText: "Un réservoir d'aile" }).locator('button').count()) === 0, 'elle ne se rachète pas');
  assert((await texte('#album')).includes('Première pièce'), "la page de l'album");
  assert((await texte('#francs')).replace(/\D/g, '') === '3350', `5 000 − 1 200 − 450 = 3 350 F (${await texte('#francs')})`);

  // La remise en état : un franc le point, tout de suite.
  user(40);
  await recharger();
  const reparer = avion.locator('button', { hasText: 'Remettre en état' });
  const points = Number((await reparer.textContent()).match(/· (\d+) F/)[1]);
  assert(points > 0 && points <= 40, `le prix suit l'usure (${points})`);
  await reparer.click();
  await message("L'avion est comme neuf");
  await page.waitForFunction(() => document.querySelector('#avions')?.textContent.includes('0/100'));
  assert((await reparer.count()) === 0, 'plus rien à remettre en état');
  assert((await texte('#aerodrome')).includes("À l'atelier : Un réservoir d'aile (Grive G-2)") && (await texte('#aerodrome')).includes('Remis en état : Grive G-2'), 'le carnet dit les deux');

  // Le fret lourd : deux avions, puis un seul avec la soute rallongée.
  db.exec("INSERT OR IGNORE INTO company_hand (company_id, card, drawn_at) SELECT id, 'c-pressoir', founded_at FROM companies");
  await recharger();
  const pressoir = page.locator('#main .carte', { hasText: 'pressoir' });
  assert((await pressoir.textContent()).includes('Fret lourd · deux avions'), 'le pressoir demande deux avions');
  db.exec("UPDATE company_zones SET level = 3 WHERE zone = 'atelier'");
  await recharger();
  await avion.locator('.pieces summary').click();
  await avion.locator('.pieces li', { hasText: 'Une soute rallongée' }).locator('button').click();
  await message('La pièce est montée.');
  await page.waitForFunction(() => document.querySelector('#main')?.textContent.includes('un de vos avions suffit'));
  await pressoir.locator('button', { hasText: 'Expédier' }).click();
  assert((await pressoir.locator('select[name=plane] option').first().textContent()) === 'Grive G-2 · 3 sacs', 'la Grive porte trois sacs');
  assert(!(await pressoir.locator('.expedition .aide').last().textContent()).includes('Convoi'), 'pas de convoi à former');
  if (shots) await page.screenshot({ path: join(shots, 'atelier-2-fret-lourd.png') });
  await pressoir.locator('button', { hasText: 'Envoyer' }).click();
  await page.waitForSelector('#vols .vol');
  assert(await avion.locator('.pieces li button').first().isDisabled(), "un avion en vol n'est pas à l'atelier");

  // En anglais.
  await Promise.all([page.waitForEvent('load'), page.click('[data-action=toggle-lang]')]);
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert((await texte('#avions')).includes('At the workshop: 2 parts of 4'), "l'atelier en anglais");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne déborde sur le côté');
  db.close();
  process.stdout.write('e2e atelier : tout est passé.\n');
} finally {
  await browser.close();
  stop();
}
