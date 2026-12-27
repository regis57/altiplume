#!/usr/bin/env node
/**
 * Parcours de bout en bout du café : bâtir le comptoir, choisir entre deux pilotes de
 * passage, lire ce qu'il manque à une soirée, puis la passer, en français et en anglais.
 * Dans un vrai Chromium, contre un vrai serveur ; les vols sont comptés dans la base.
 *
 *   node scripts/e2e-cafe.mjs [dossier-captures]
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { chromium } from 'playwright';

const PORT = 3983;
const ORIGIN = `http://localhost:${PORT}`;
const dbPath = join(mkdtempSync(join(tmpdir(), 'altiplume-cafe-')), 'jeu.db');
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
  await page.fill('#email', 'cafe@example.test');
  await page.fill('#nickname', 'Comptoir');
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

  // Une cafetière : pas de soirée, et l'écran dit ce qu'il faut bâtir. La carte d'embauche
  // garde son seul bouton.
  db.exec('UPDATE companies SET francs = 5000; DELETE FROM company_hand');
  db.exec("INSERT INTO company_hand (company_id, card, drawn_at) SELECT id, 'o-pilote', 0 FROM companies");
  await recharger();
  assert((await page.textContent('#soirees')).includes("un comptoir où s'asseoir"), 'le café dit ce qui lui manque');
  assert((await page.getAttribute('#scene-comptoir', 'data-niveau')) === '1', 'la cafetière est dans la scène');
  const carte = page.locator('#main .carte', { hasText: 'Un pilote de passage' });
  assert((await carte.locator('.candidats').count()) === 0, "un seul pilote passe : pas de choix à l'écran");
  assert((await carte.locator('button', { hasText: 'Embaucher' }).count()) === 1, 'le bouton « Embaucher » de toujours');

  // Le comptoir, bâti par le bouton de la zone.
  await page.locator('button', { hasText: /600/ }).first().click();
  await page.waitForFunction(() => document.querySelector('#scene-comptoir')?.dataset.niveau === '2');
  assert((await carte.locator('.candidats li').count()) === 2, 'deux pilotes passent au comptoir');
  const fiches = await carte.locator('.candidats').textContent();
  assert(fiches.includes('Garance') && /F par vol/.test(fiches) && fiches.includes(' — '), `leurs traits et leur salaire (${fiches})`);
  await photo('#main', 'cafe-1-choix');

  // On choisit Garance, qui passait en second : c'est elle qui vient.
  await carte.locator('.candidats li button', { hasText: 'Embaucher Garance' }).click();
  await page.waitForFunction(() => document.querySelector('#jeu-message')?.textContent.includes('Garance Thuillier rejoint la compagnie.'));
  assert((await page.locator('#pilotes .fiche-pilote').count()) === 2, 'deux pilotes dans la compagnie');

  // Avec Garance, une soirée se dessine : elle dit combien de vols il manque.
  db.exec("UPDATE company_pilots SET affinity = 6 WHERE pilot = 'garance'");
  db.exec("UPDATE company_pilots SET affinity = 7 WHERE pilot = 'prosper'");
  await recharger();
  const soiree = page.locator('#soirees li', { hasText: 'Sur dix' });
  assert((await soiree.textContent()).includes('Encore 1 vol avec Garance.'), `ce qui manque (${await soiree.textContent()})`);
  assert(await soiree.locator('button').isDisabled(), 'la soirée attend');
  await photo('#soirees', 'cafe-2-attend');
  db.exec("UPDATE company_pilots SET affinity = 7 WHERE pilot = 'garance'");
  await recharger();
  await soiree.locator('button').click();
  await page.waitForSelector('#histoire[open]');
  const dit = await page.textContent('#histoire');
  assert(dit.includes('Un soir, au café') && dit.includes('Prosper') && dit.includes('Garance') && dit.includes('Sept. Souvent sept.'), `la soirée se lit (${dit})`);
  assert(await page.evaluate(() => document.activeElement?.id === 'histoire-titre' && document.querySelector('#histoire').scrollTop === 0), "la soirée s'ouvre à sa première ligne");
  if (shots) await page.screenshot({ path: join(shots, 'cafe-3-soiree.png') });
  await page.locator('#histoire button').last().click();
  await recharger();
  assert((await page.textContent('#album')).includes('Une soirée au café'), "la page de l'album");
  assert(await page.locator('#album .page.gagnee', { hasText: 'Une soirée au café' }).count() === 1, 'elle est gagnée');

  // Une histoire attend ce qu'elle raconte : sept vols avec Hedda ne suffisent pas, il faut l'île
  // d'où elle rentre, et Teodor pour l'écouter. L'écran dit les deux, et la scène s'ouvre ensuite.
  const engager = (pilote, vols) => db.prepare('INSERT INTO company_pilots (id, company_id, pilot, affinity, hired_at) SELECT ?, id, ?, ?, 0 FROM companies').run(`p-${pilote}`, pilote, vols);
  engager('hedda', 7);
  await recharger();
  const hedda = page.locator('#pilotes .fiche-pilote', { hasText: 'Hedda Vilmorin' });
  const scenes = async () => (await hedda.locator('.actions button').allTextContents()).join(' / ');
  assert((await scenes()) === 'Ce que le nord garde · 1 / Histoire · attend la page « Île-du-Bout » et Teodor Vashti / Histoire · après le vol 12', `la scène dit ce qu'elle attend (${await scenes()})`);
  assert(await hedda.locator('button', { hasText: 'attend la page' }).isDisabled(), 'et reste fermée');
  await hedda.scrollIntoViewIfNeeded();
  if (shots) await hedda.screenshot({ path: join(shots, 'cafe-4-histoire-attend.png') });
  engager('teodor', 0);
  await recharger();
  assert((await scenes()).includes('Histoire · attend la page « Île-du-Bout » /'), `Teodor est là : il ne manque que l'île (${await scenes()})`);
  db.exec("INSERT INTO company_stamps (company_id, stamp, earned_at) SELECT id, 's-ile-du-bout', 0 FROM companies");
  await recharger();
  await hedda.locator('button', { hasText: 'Ce que le nord garde · 2' }).click();
  await page.waitForSelector('#histoire[open]');
  assert((await page.textContent('#histoire')).includes('Au retour de l\'Île-du-Bout, Hedda pose une petite boîte'), 'la scène se lit');
  await page.locator('#histoire button').last().click();
  db.exec("UPDATE company_pilots SET affinity = 12 WHERE pilot = 'hedda'");
  // Et une histoire s'écoute dans l'ordre : la fin de Rosalie attend que son milieu puisse s'ouvrir.
  engager('rosalie', 12);
  await recharger();
  const rosalie = (await page.locator('#pilotes .fiche-pilote', { hasText: 'Rosalie Martel' }).locator('.actions button').allTextContents()).join(' / ');
  assert(rosalie.endsWith(' · 1 / Histoire · attend Solenn Darrieux / Histoire · après la scène 2'), `dans l'ordre (${rosalie})`);

  // Une soirée peut être la suite d'une histoire : Maud raconte ce qu'est devenue la lettre que
  // Teodor dépose dans sa dernière scène. Elle attend qu'il l'ait racontée.
  engager('yse', 0); engager('maud', 7);
  db.exec("UPDATE company_pilots SET affinity = 12 WHERE pilot = 'teodor'");
  await recharger();
  const suite = page.locator('#soirees li', { hasText: "Celle d'à côté" });
  assert((await suite.locator('p').allTextContents()).join(' / ') === 'Quand Teodor vous aura raconté toute son histoire.', `la soirée dit ce qu'elle attend (${await suite.textContent()})`);
  assert(await suite.locator('button').isDisabled(), 'et reste fermée');
  await suite.scrollIntoViewIfNeeded();
  if (shots) await suite.screenshot({ path: join(shots, 'cafe-5-soiree-attend.png') });
  await page.locator('#pilotes .fiche-pilote', { hasText: 'Teodor Vashti' }).locator('button', { hasText: 'Le compte des étoiles · 3' }).click();
  await page.waitForSelector('#histoire[open]');
  assert((await page.textContent('#histoire')).includes("Et j'en ai mis une à côté."), 'la dernière scène de Teodor');
  await page.locator('#histoire button').last().click();
  await suite.locator('button:enabled').click();
  await page.waitForSelector('#histoire[open]');
  assert((await page.textContent('#histoire')).includes('Le vent ne repose pas les pierres.'), 'la soirée la continue');
  await page.locator('#histoire button').last().click();

  // En anglais.
  await Promise.all([page.waitForEvent('load'), page.click('[data-action=toggle-lang]')]);
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert((await page.textContent('#soirees')).includes('Out of ten · Prosper and Garance'), 'la soirée en anglais');
  assert((await scenes()).endsWith('Story · waiting for the “Glimmerkirk” page and Solenn Darrieux'), `l'histoire qui attend, en anglais (${await scenes()})`);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne déborde sur le côté');

  // Le dernier pilote du pays engagé, une carte d'embauche peut rester en main : elle n'a plus
  // personne à présenter. Elle le dit, sans bouton « Embaucher », et se laisse passer.
  const { pilots } = await (await fetch(`${ORIGIN}/v1/world?locale=en`)).json();
  const completer = db.prepare('INSERT INTO company_pilots (id, company_id, pilot, hired_at) SELECT ?, id, ?, 0 FROM companies WHERE NOT EXISTS (SELECT 1 FROM company_pilots WHERE pilot = ?)');
  for (const { id } of pilots) completer.run(`tous-${id}`, id, id);
  db.exec("DELETE FROM company_hand; INSERT INTO company_hand (company_id, card, drawn_at) SELECT id, 'o-pilote-nord', 0 FROM companies");
  await recharger();
  const derniere = page.locator('#main .carte', { hasText: 'Someone stamping their boots' });
  assert((await derniere.textContent()).includes('there is nobody left to hire'), `la carte le dit (${await derniere.textContent()})`);
  assert((await derniere.locator('button').allTextContents()).join(' / ') === 'Let it go', `un seul bouton (${(await derniere.locator('button').allTextContents()).join(' / ')})`);
  await photo('#main', 'cafe-6-plus-personne');
  await derniere.locator('button').click();
  await derniere.waitFor({ state: 'detached' });
  db.close();
  process.stdout.write('e2e café : tout est passé.\n');
} finally {
  await browser.close();
  stop();
}
