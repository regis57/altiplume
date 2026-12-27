#!/usr/bin/env node
/**
 * Parcours de bout en bout du courrier : fonder la compagnie, expédier un
 * contrat, voir le vol avancer, encaisser à l'arrivée. Dans un vrai Chromium,
 * contre un vrai serveur. Le temps est avancé en reculant l'horodatage du vol
 * dans la base (le serveur n'a pas d'horloge truquée, et c'est très bien).
 *
 *   node scripts/e2e-courrier.mjs [dossier-captures]
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { chromium } from 'playwright';

const PORT = 3996;
const ORIGIN = `http://localhost:${PORT}`;
const shots = process.argv[2] ?? null;
if (shots) mkdirSync(shots, { recursive: true });
const dbPath = join(mkdtempSync(join(tmpdir(), 'altiplume-e2e-')), 'jeu.db');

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
  try { const r = await fetch(`${ORIGIN}/healthz`); if (r.ok) break; } catch { /* pas encore */ }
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
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'fr-FR' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { throw new Error(`erreur de page : ${e.message}`); });

  // Inscription et fondation.
  await page.goto(`${ORIGIN}/`);
  await page.fill('#email', 'pilote@example.test');
  await page.fill('#nickname', 'Pilote');
  await page.check('#age'); await page.check('#terms');
  await page.click('#signup button[type=submit]');
  await page.waitForSelector('#signup-message.ok');
  await page.goto(`${ORIGIN}/verifier?jeton=${encodeURIComponent(await lastLink())}`);
  await page.click('#verify button[type=submit]');
  await page.waitForURL(`${ORIGIN}/aerodrome`);
  await page.waitForSelector('.choix-nom');
  // Un second onglet, ouvert sur le même formulaire de fondation.
  const onglet = await ctx.newPage();
  await onglet.goto(`${ORIGIN}/aerodrome`);
  await onglet.waitForSelector('.choix-nom');
  await page.fill('#nom-perso', 'Les Ailes de la Croisette');
  await page.click('#fonder button[type=submit]');
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert((await page.textContent('#t-compagnie')) === 'Les Ailes de la Croisette', 'compagnie fondée');
  // Dans l'autre onglet, fonder encore : le serveur répond « déjà fondée » (409). Le jeu
  // montre la compagnie, au lieu de dire que le nom ne convient pas (revue du 18/10).
  await onglet.fill('#nom-perso', 'Un autre nom');
  await onglet.click('#fonder button[type=submit]');
  await onglet.waitForSelector('#aerodrome:not(.cache)');
  assert((await onglet.textContent('#t-compagnie')) === 'Les Ailes de la Croisette', "l'autre onglet affiche la compagnie déjà fondée");
  assert((await onglet.textContent('#nom-perso-erreur')) === '', "pas de « nom invalide » pour une compagnie déjà fondée");
  await onglet.close();
  // L'étiquette de version, en haut à droite de chaque page : le stade et ce qui tourne.
  // Un lecteur d'écran entend d'abord ce que c'est ; l'œil ne voit que le stade et le numéro.
  const etiquette = (await page.evaluate(() => [...document.querySelectorAll('.etiquette-stade, .etiquette-version')].map((e) => e.textContent).join(' '))).replace(/\s+/g, ' ').trim();
  assert(/^essai v\d+\.\d+\.\d+$/.test(etiquette), `étiquette de version (${etiquette})`);
  const lue = (await page.textContent('.etiquette')).replace(/\s+/g, ' ').trim();
  assert(lue === `Version et stade du projet : ${etiquette}`, `étiquette lue au lecteur d'écran (${lue})`);
  assert((await page.getAttribute('.etiquette', 'href')) === '/version', 'elle mène à la page « essai »');
  assert((await page.textContent('#francs')) === '300', '300 francs au départ');
  const drawn = await page.$$eval('#main .carte:not(.reguliere)', (c) => c.length);
  assert(drawn === 4, `quatre cartes du jour (${drawn})`);
  assert((await page.textContent('#nouvelles')).includes('Nouvelles cartes'), 'les nouvelles annoncent le tirage');

  // Le cap : dès la fondation, la fiche nomme la prochaine route et ce qui manque.
  const capDepart = (await page.textContent('#cap')).replace(/\s+/g, ' ');
  assert(capDepart.includes('Prochaine route : Côte de Saline'), `le cap nomme la Côte (${capDepart})`);
  assert(capDepart.includes('Toute la vallée') && capDepart.includes('Pont-de-Brume'), `le cap liste les escales à livrer (${capDepart})`);
  assert(/Gagner encore \d+ cachets \(\d+ en caisse sur 10\)/.test(capDepart), `le cap compte les cachets (${capDepart})`);
  assert(capDepart.includes("Grive d'occasion"), 'le cap signale le deuxième avion à qui n\'en a qu\'un');
  // Et le pilote qu'il faudra pour le mener (le 31/10 : deux Grives, un pilote, dix jours au sol).
  assert(capDepart.includes('un pilote pour le mener'), `le cap dit qu'il faudra un pilote (${capDepart})`);

  // On s'assure d'avoir un contrat précis en main : le journal pour Pont-de-Brume.
  const db = new DatabaseSync(dbPath);
  db.exec("INSERT OR IGNORE INTO company_hand (company_id, card, drawn_at) SELECT id, 'c-journal', founded_at FROM companies");
  // Un imprévu tiré bloquerait la piste : on le tranche d'office pour ce parcours.
  db.exec("DELETE FROM company_hand WHERE card LIKE 'e-%'");
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  if (shots) await page.screenshot({ path: join(shots, 'e2e-courrier-1-main.png'), fullPage: true });

  // Expédier.
  const journal = page.locator('#main .carte', { hasText: 'Le journal du matin' });
  await journal.locator('button', { hasText: 'Expédier' }).click();
  await journal.locator('.expedition');
  const estimate = await journal.locator('.expedition .aide').textContent();
  assert(/5 min/.test(estimate), `estimation « 5 min » (${estimate})`);
  if (shots) await page.screenshot({ path: join(shots, 'e2e-courrier-2-expedier.png'), fullPage: true });
  await journal.locator('button', { hasText: 'Envoyer' }).click();
  await page.waitForSelector('#jeu-message.ok');
  await page.waitForSelector('#vols .vol');
  assert((await page.textContent('#francs')) === '286', 'coût débité : 300 − 14');
  const vol = await page.textContent('#vols .vol');
  assert(vol.includes('Pont-de-Brume') && vol.includes('Prosper') && vol.includes('En route'), `vol affiché (${vol})`);
  assert(await page.$eval('#place-a', (e) => !e.dataset.modele), 'la Grive a quitté sa place au parking de la scène');
  assert((await page.textContent('#bord')).includes('Départ pour Pont-de-Brume'), 'livre de bord : départ');

  // La Grive est en l'air : la ligne régulière ne doit proposer ni avion d'escorte
  // ni départ. Défaut du 12/10 : sans avion choisi, le formulaire croyait la charge
  // trop lourde et montrait le convoi à qui n'a qu'un seul avion.
  const reguliere = page.locator('#main .carte.reguliere');
  await reguliere.locator('button', { hasText: 'Expédier' }).click();
  await reguliere.locator('.expedition');
  assert(await reguliere.locator('.expedition .convoi').evaluate((e) => e.classList.contains('cache')), 'convoi caché quand on n\'a qu\'un avion');
  assert(await reguliere.locator('.expedition button[type=submit]').evaluate((e) => e.disabled), 'bouton « Envoyer » fermé : aucun avion au sol');
  const sansAvion = await reguliere.locator('.expedition .aide').textContent();
  assert(/Aucun avion libre/.test(sansAvion), `message « aucun avion libre » (${sansAvion})`);
  await reguliere.locator('button', { hasText: 'Annuler' }).click();
  if (shots) await page.screenshot({ path: join(shots, 'e2e-courrier-3-en-vol.png'), fullPage: true });

  // Six minutes plus tard (dans la base) : arrivée, encaissement, cachets.
  // Au moins la durée réelle du vol, qu'un incident allonge de 30 % : un décalage fixe
  // laissait parfois le vol en l'air, et le parcours échouait au hasard.
  db.exec('UPDATE flights SET departed_at = departed_at - MAX(6 * 60 * 1000, duration_ms + 60 * 1000)');
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  const news = await page.textContent('#nouvelles');
  assert(news.includes('Prosper Chickenman s\'est posé à Pont-de-Brume') && news.includes('+51 F') && news.includes('délai tenu'), `nouvelles d'arrivée (${news})`);
  assert(news.includes('Premier vol') && news.includes('Pont-de-Brume'), 'deux nouvelles pages dans l\'album');
  assert((await page.textContent('#francs')) === '337', 'encaissé : 286 + 41 + 10');
  assert((await page.textContent('#vols .vol')).includes('Sur le retour'), 'avion sur le retour');
  const gagnees = await page.$$eval('#album .page.gagnee', (p) => p.length);
  // Fondation, Premier vol, Pont-de-Brume, et la première livraison de la saison en cours.
  assert(gagnees === 4, `quatre pages gagnées (${gagnees})`);
  // Le cap suit : Pont-de-Brume livré sort de la liste, Les Tilleuls y restent.
  const capApres = (await page.textContent('#cap')).replace(/\s+/g, ' ');
  assert(!capApres.includes('Pont-de-Brume') && capApres.includes('Les Tilleuls'), `le cap suit les livraisons (${capApres})`);
  if (shots) await page.screenshot({ path: join(shots, 'e2e-courrier-4-arrivee.png'), fullPage: true });
  // La page redemande l'état (ici : on revient sur l'onglet ; ailleurs, le filet de deux
  // minutes ou un envoi). La réponse n'a plus de nouvelles : celles de l'arrivée restent
  // à l'écran jusqu'au rechargement (revue du 18/10 : elles s'effaçaient).
  await page.waitForTimeout(5_200);
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/v1/company') && r.request().method() === 'GET'),
    page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))),
  ]);
  await page.waitForTimeout(300);
  assert((await page.textContent('#nouvelles')).includes('Prosper Chickenman s\'est posé à Pont-de-Brume'), 'les nouvelles restent après une resynchronisation');

  // Un imprévu se tranche.
  db.exec("INSERT OR IGNORE INTO company_hand (company_id, card, drawn_at) SELECT id, 'e-bougie', founded_at FROM companies");
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  const bougie = page.locator('#main .carte', { hasText: 'Moteur qui tousse' });
  await bougie.locator('button', { hasText: 'Changer la bougie' }).click();
  await page.waitForSelector('#jeu-message.ok');
  assert((await page.textContent('#jeu-message')).includes('ronronne'), 'le dénouement s\'affiche');
  assert((await page.textContent('#francs')) === '325', '12 F de bougie');

  // Trusted Types : la politique « altiplume » existe (on ne peut pas la recréer), une chaîne brute
  // est refusée dans un puits d'injection, et les textes à balises sont bien rendus par la politique.
  const tt = await page.evaluate(async () => {
    const out = { supported: typeof trustedTypes !== 'undefined', duplicate: null, rawRejected: null, html: document.querySelector('[data-i18n-html]')?.innerHTML ?? '' };
    if (!out.supported) return out;
    try { trustedTypes.createPolicy('altiplume', { createHTML: (s) => s }); out.duplicate = false; } catch { out.duplicate = true; }
    try { await navigator.serviceWorker.register('/sw.js'); out.rawRejected = false; } catch (e) { out.rawRejected = e instanceof TypeError; }
    return out;
  });
  assert(tt.supported, 'Chromium connaît les Trusted Types');
  assert(tt.duplicate === true, 'la politique altiplume est déjà créée par le client');
  assert(tt.rawRejected === true, 'une adresse brute de service worker est refusée');
  assert(tt.html.includes('<strong>'), `les textes à balises passent par la politique (${tt.html.slice(0, 40)})`);

  // Un écran qui ne ment pas : la page croit la Grive au hangar, un vol est pourtant
  // parti (réponse perdue en chemin, autre appareil…). Le refus du serveur doit
  // remettre la page d'aplomb : le vol s'affiche, avec sa jauge.
  // L'aller et le retour, même allongés par un incident.
  db.exec('UPDATE flights SET departed_at = departed_at - MAX(11 * 60 * 1000, 2 * duration_ms + 60 * 1000)');
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert(await page.$eval('#vols-vide', (e) => !e.classList.contains('cache')), 'au départ, personne en l\'air');
  const ligne = page.locator('#main .carte.reguliere');
  await ligne.locator('button', { hasText: 'Expédier' }).click();
  await ligne.locator('.expedition');
  // Un vol part sans que la page le sache.
  const parti = await page.evaluate(async () => {
    const plane = document.querySelector('.expedition select[name=plane]').value;
    const pilot = document.querySelector('.expedition select[name=pilot]').value;
    const r = await fetch('/v1/company/flights', {
      method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ card: 'c-ligne-reguliere', plane, pilot }),
    });
    return r.status;
  });
  assert(parti === 201, `le vol fantôme est bien parti (${parti})`);
  assert(await page.$eval('#vols-vide', (e) => !e.classList.contains('cache')), 'la page ne le sait pas encore');
  await ligne.locator('button', { hasText: 'Envoyer' }).click();
  await page.waitForSelector('#vols .vol');
  const dit = await page.textContent('#jeu-message');
  assert(/déjà pris par un vol/.test(dit), `le refus est dit (${dit})`);
  assert(await page.$eval('#vols-vide', (e) => e.classList.contains('cache')), 'la page s\'est remise d\'aplomb');
  assert(await page.$('#vols .vol .jauge'), 'la jauge du vol est revenue');

  // « Saisir » n'est pas un vol (le 14/10, deux cartes saisies, et on attendait un
  // décollage) : le bouton dit ce qu'on fait, la carte ce qu'on y gagne, le message ce
  // qui s'est passé.
  db.exec("DELETE FROM company_hand WHERE card LIKE 'e-%'");
  for (const c of ['o-carte', 'o-pilote']) db.prepare('INSERT OR IGNORE INTO company_hand (company_id, card, drawn_at) SELECT id, ?, 0 FROM companies').run(c);
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  const carte = page.locator('#main .carte', { hasText: 'La vieille carte de Bastien' });
  assert((await carte.textContent()).includes("Ce n'est pas un vol"), "l'opportunité dit qu'elle n'est pas un vol");
  const cachetsAvant = Number(await page.textContent('#cachets'));
  await carte.locator('button', { hasText: 'La prendre · +1 cachet' }).click();
  await page.waitForSelector('#jeu-message.ok');
  assert((await page.textContent('#jeu-message')) === '+1 cachet en caisse.', `le message dit ce qui s'est passé (${await page.textContent('#jeu-message')})`);
  assert(Number(await page.textContent('#cachets')) === cachetsAvant + 1, 'le cachet est en caisse');
  const passage = page.locator('#main .carte', { hasText: 'Un pilote de passage' });
  await passage.locator('button', { hasText: 'Embaucher' }).click();
  await page.waitForFunction(() => /rejoint la compagnie\.$/.test(document.querySelector('#jeu-message')?.textContent ?? ''));
  // Deux pilotes, un avion : le cap ne réclame plus de pilote, il attend l'avion.
  const capEquipage = (await page.textContent('#cap')).replace(/\s+/g, ' ');
  assert(capEquipage.includes('son pilote est déjà là') && !capEquipage.includes('un pilote pour le mener'), `le cap sait que le pilote est là (${capEquipage})`);

  // La place attend son avion (27/12) : la deuxième place du hangar bâtie, la fiche dit quand
  // vient la Grive d'occasion, et le tirage suivant l'apporte. Avant, elle passait « de temps en temps ».
  assert(capEquipage.includes("Bâtissez d'abord sa place au hangar (700 F) : une Grive d'occasion (1 500 F) viendra ensuite d'elle-même"), `le cap dit la place d'abord (${capEquipage})`);
  db.exec("UPDATE company_zones SET level = 2 WHERE zone = 'hangar'; DELETE FROM company_hand");
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  const capPlace = (await page.textContent('#cap')).replace(/\s+/g, ' ');
  assert(capPlace.includes("Sa place l'attend au hangar, pour une Grive d'occasion (1 500 F). Sa carte vient au prochain tirage, à "), `le cap dit quand vient la carte (${capPlace})`);
  db.exec('UPDATE companies SET last_draw_day = last_draw_day - 1');
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert((await page.textContent('#main')).includes('Une Grive à Moulin-Gris'), 'au tirage suivant, la carte de la Grive est là');
  assert((await page.textContent('#cap')).includes('Sa carte est dans votre main.'), 'et le cap le dit');
  db.exec("DELETE FROM company_hand WHERE card LIKE 'e-%'");

  // Neuf francs en caisse : « Y aller · 15 F » et « Changer la bougie (12 F) » sont grisés,
  // comme le serveur les refuserait ; « Partir comme ça », gratuit, reste ouvert.
  const francsAvant = db.prepare('SELECT francs FROM companies').get().francs;
  db.exec('UPDATE companies SET francs = 9');
  for (const c of ['o-fete', 'e-bougie']) db.prepare('INSERT OR IGNORE INTO company_hand (company_id, card, drawn_at) SELECT id, ?, 0 FROM companies').run(c);
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  const fete = page.locator('#main .carte', { hasText: 'Y aller' });
  assert(await fete.locator('button', { hasText: 'Y aller' }).isDisabled(), 'la fête est grisée sans ses 15 F');
  const bougie9 = page.locator('#main .carte', { hasText: 'Moteur qui tousse' });
  assert(await bougie9.locator('button', { hasText: 'Changer la bougie' }).isDisabled(), 'la bougie à 12 F est grisée avec 9 F');
  assert(!(await bougie9.locator('button', { hasText: 'Partir comme ça' }).isDisabled()), 'le choix gratuit reste ouvert');
  // « Laisser passer » une carte déjà partie ailleurs : le refus se dit, et la carte s'en va.
  db.exec("DELETE FROM company_hand WHERE card = 'o-fete'");
  await fete.locator('button', { hasText: 'Laisser passer' }).click();
  await page.waitForFunction(() => (document.querySelector('#jeu-message')?.textContent ?? '').includes("Cette carte n'est plus en main."));
  await page.waitForFunction(() => ![...document.querySelectorAll('#main .carte')].some((c) => c.textContent.includes('Y aller')));
  db.exec("DELETE FROM company_hand WHERE card LIKE 'e-%'");
  db.prepare('UPDATE companies SET francs = ?').run(francsAvant);

  // Un imprévu au sol : « attendre » ferme vraiment la piste, et la carte dit jusqu'à quand
  // (le 14/10, « Dormir sur place », puis un vol expédié dans la foulée).
  db.prepare('INSERT OR IGNORE INTO company_hand (company_id, card, drawn_at) SELECT id, ?, 0 FROM companies').run('e-brume');
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  await page.locator('#main .carte', { hasText: 'Brume tenace' }).locator('button', { hasText: 'Attendre que ça lève (2 h)' }).click();
  await page.waitForSelector('#jeu-message.ok');
  const ligneFermee = page.locator('#main .carte', { hasText: 'La ligne régulière' });
  assert((await ligneFermee.textContent()).includes("La piste est fermée jusqu'à"), 'la carte dit que la piste est fermée, et jusqu\'à quand');
  // Le vol se prépare quand même (26/12) : il est annoncé « au sol, prêt », l'avion reste sur
  // le terrain, et il décolle de lui-même à la réouverture.
  db.exec('DELETE FROM flights'); db.exec('UPDATE company_pilots SET fatigue = 0');
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  const surLeTerrain = await page.locator('.scene [id^=place-][data-modele]').count();
  await ligneFermee.locator('button', { hasText: 'Expédier' }).click();
  const envoi = await ligneFermee.locator('.expedition .aide').textContent();
  assert(/décolle à \d{2}:\d{2}/.test(envoi), `le formulaire dit l'heure du décollage (${envoi})`);
  await ligneFermee.locator('button', { hasText: 'Envoyer' }).click();
  await page.waitForFunction(() => (document.querySelector('#jeu-message')?.textContent ?? '').includes("C'est prêt. Le vol partira de lui-même"));
  const pret = await page.textContent('#vols .vol');
  assert(/Au sol, prêt · décolle dans (2 h|1 h 59)/.test(pret), `le vol attend au sol (${pret})`);
  assert((await page.locator('.scene [id^=place-][data-modele]').count()) === surLeTerrain, "l'avion est encore sur le terrain");
  // Deux heures passent : la piste a rouvert, le vol est en l'air.
  db.exec('UPDATE companies SET runway_closed_until = runway_closed_until - 7200000');
  db.exec('UPDATE flights SET departed_at = departed_at - 7200000');
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert((await page.textContent('#vols .vol')).includes('En route'), 'à la réouverture, il est parti');
  assert((await page.locator('.scene [id^=place-][data-modele]').count()) === surLeTerrain - 1, 'et sa place est vide');
  assert((await page.getAttribute('#scene-avion-vol', 'data-modele')) === 'grive', "c'est l'avion parti qu'on voit passer");
  db.exec('DELETE FROM flights'); db.exec('UPDATE companies SET runway_closed_until = 0');

  // Avant l'envoi, le formulaire dit tout (27/12) : ce que la brume de Moulin-Gris peut ajouter,
  // et, avec neuf francs, que la caisse ne couvre pas le départ — bouton fermé, comme le serveur
  // le refuserait. La ligne régulière, elle, part toujours.
  db.exec("UPDATE companies SET francs = 9; INSERT OR IGNORE INTO company_hand (company_id, card, drawn_at) SELECT id, 'c-meuniers', 0 FROM companies");
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  const meuniers = page.locator('#main .carte', { hasText: 'Les lettres des meuniers' });
  await meuniers.locator('button', { hasText: 'Expédier' }).click();
  const tropCher = await meuniers.locator('.expedition .aide').textContent();
  // Onze minutes ; dix avec Ilias, « Tête brûlée », proposé parce qu'il n'est encore jamais parti.
  assert(/≈ 10 min aller simple \(la brume peut ajouter 20 min\)/.test(tropCher), `la brume est annoncée (${tropCher})`);
  assert(tropCher.includes('Pas assez de francs en caisse.') && await meuniers.locator('button', { hasText: 'Envoyer' }).isDisabled(), `la caisse trop courte ferme le bouton (${tropCher})`);
  await meuniers.locator('button', { hasText: 'Annuler' }).click();
  await ligneFermee.locator('button', { hasText: 'Expédier' }).click();
  assert(!(await ligneFermee.locator('button', { hasText: 'Envoyer' }).isDisabled()), 'la ligne régulière part la caisse vide');
  db.prepare('UPDATE companies SET francs = ?').run(francsAvant);

  // Un contrat urgent (27/12) : la carte dit le délai, le formulaire si la prime est à portée, et
  // l'arrivée pourquoi elle manque. Le pli du préfet, vingt-cinq minutes : la Grive en met trente,
  // vingt-sept avec Ilias, « Tête brûlée » ; le Martinet quatorze. Le pilote proposé est celui avec
  // qui on a le moins volé : Ilias, qui n'est jamais parti, pas Prosper.
  const mainAvant = db.prepare('SELECT company_id, card, drawn_at FROM company_hand').all();
  const pisteAvant = db.prepare("SELECT level FROM company_zones WHERE zone = 'runway'").get().level;
  db.exec("DELETE FROM flights; DELETE FROM company_hand; UPDATE company_pilots SET fatigue = 0; INSERT INTO company_hand (company_id, card, drawn_at) SELECT id, 'c-urgent-combe', 0 FROM companies");
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  const prefet = page.locator('#main .carte', { hasText: 'Le pli du préfet' });
  const urgente = (await prefet.textContent()).replace(/\s+/g, ' ');
  assert(urgente.includes('Contrat urgent') && urgente.includes('Vingt-cinq minutes.') && urgente.includes('+63 F si livré en 25 min ou moins'), `la carte urgente dit son délai (${urgente})`);
  const formulaire = async () => {
    await prefet.locator('button', { hasText: 'Expédier' }).click();
    const choisi = (champ) => prefet.locator(`select[name=${champ}] option:checked`).textContent();
    return { avion: await choisi('plane'), pilote: await choisi('pilot'), dit: await prefet.locator('.expedition .aide').textContent() };
  };
  const seule = await formulaire();
  assert(seule.pilote === 'Ilias Ferrant', `le pilote avec qui on a le moins volé est proposé (${seule.pilote})`);
  assert(seule.avion.startsWith('Grive') && /≈ 27 min aller simple · trop lent pour la prime · coût/.test(seule.dit), `la Grive est trop lente, et c'est dit (${seule.dit})`);
  // Un Martinet au hangar : le formulaire le propose, alors que la Grive vient avant lui.
  db.exec("UPDATE company_zones SET level = 3 WHERE zone = 'runway'; INSERT INTO company_planes (id, company_id, model, wear, wear_at, acquired_at) SELECT 'martinet-essai', id, 'martinet', 0, 0, 9e12 FROM companies");
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  const deux = await formulaire();
  assert(deux.avion.startsWith('Martinet') && /≈ 14 min aller simple · à temps pour la prime · coût/.test(deux.dit), `le Martinet est proposé, à temps (${deux.avion}, ${deux.dit})`);
  if (shots) await page.screenshot({ path: join(shots, 'e2e-courrier-5-urgent.png'), fullPage: true });
  // Le joueur choisit : avec la Grive, le vol part quand même, et arrive sans la prime.
  await prefet.locator('select[name=plane]').selectOption({ label: seule.avion });
  assert((await prefet.locator('.expedition .aide').textContent()).includes('trop lent pour la prime'), 'changer d\'avion change ce que dit le formulaire');
  await prefet.locator('button', { hasText: 'Envoyer' }).click();
  await page.waitForSelector('#vols .vol');
  db.exec('UPDATE flights SET departed_at = departed_at - duration_ms - 60000, deadline_at = deadline_at - duration_ms - 60000');
  await page.reload();
  await page.waitForSelector('#aerodrome:not(.cache)');
  const tard = await page.textContent('#nouvelles');
  assert(tard.includes('à Combe-aux-Rosées') && tard.includes('trop tard pour la prime') && !tard.includes('délai tenu'), `l'arrivée dit pourquoi la prime manque (${tard})`);
  // Le hangar, la piste et la main comme avant.
  db.exec("DELETE FROM flights; DELETE FROM company_hand; DELETE FROM company_planes WHERE id = 'martinet-essai'");
  db.prepare("UPDATE company_zones SET level = ? WHERE zone = 'runway'").run(pisteAvant);
  for (const h of mainAvant) db.prepare('INSERT INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, ?)').run(h.company_id, h.card, h.drawn_at);

  // Trop de demandes, ou une panne : la page le dit, et ne renvoie pas à la connexion quelqu'un
  // qui est connecté (27/12).
  await page.route('**/v1/account', (route) => route.fulfill({ status: 429, contentType: 'application/json', body: '{"error":"too_many_requests"}' }));
  await page.reload();
  await page.waitForFunction(() => (document.querySelector('#jeu-message')?.textContent ?? '').includes('Trop de demandes en peu de temps.'));
  assert(new URL(page.url()).pathname === '/aerodrome', `on reste sur l'aérodrome (${page.url()})`);
  await page.goto(`${ORIGIN}/compte`);
  await page.waitForFunction(() => (document.querySelector('#account-message')?.textContent ?? '').includes('Trop de demandes en peu de temps.'));
  assert(new URL(page.url()).pathname === '/compte', `et sur son compte (${page.url()})`);
  await page.unroute('**/v1/account');
  await page.goto(`${ORIGIN}/aerodrome`);
  await page.waitForSelector('#aerodrome:not(.cache)');

  // Et le tout en anglais.
  // L'aérodrome se recharge de lui-même dans la nouvelle langue.
  await Promise.all([page.waitForEvent('load'), page.click('[data-action=toggle-lang]')]);
  await page.waitForSelector('#aerodrome:not(.cache)');
  assert((await page.textContent('#bord')).includes('Arrived at Mistbridge'), 'livre de bord en anglais');
  const capEn = (await page.textContent('#cap')).replace(/\s+/g, ' ');
  assert(capEn.includes('Next route: Saltshore') && capEn.includes('Its bay is waiting in the hangar, for a second-hand Thrush (1,500 F). Its card is in your hand.'), `le cap parle anglais aussi (${capEn})`);
  // Le gabarit aussi : pied de page et noms lus.
  assert((await page.textContent('footer.pied')).includes('Source code (AGPL-3.0)'), 'pied de page en anglais');
  assert((await page.getAttribute('a.marque', 'aria-label')) === 'Altiplume, home', 'nom lu du logo en anglais');

  // La page contact (sans adresse de destination ici : le serveur est simulé) : le cachet
  // « message parti » porte sa date, et l'erreur d'un envoi trop court ne revient pas au
  // changement de langue.
  await page.route('**/v1/contact', (route) => route.fulfill({
    status: route.request().method() === 'POST' ? 202 : 200,
    contentType: 'application/json',
    body: route.request().method() === 'POST' ? '{}' : '{"available":true}',
  }));
  await page.goto(`${ORIGIN}/contact`);
  await page.waitForSelector('#contact:not(.cache)');
  await page.fill('#contact-texte', 'hello');
  await page.click('#contact button[type=submit]');
  await page.waitForFunction(() => (document.querySelector('#contact-texte-erreur')?.textContent ?? '').length > 1);
  await page.fill('#contact-texte', 'A real message, long enough to leave.');
  await page.click('#contact button[type=submit]');
  await page.waitForSelector('#cachet:not(.cache)');
  const dateCachet = (await page.textContent('#cachet-date')).trim();
  assert(/\d{2} \w+\.? \d{4}/u.test(dateCachet), `le cachet porte sa date (${dateCachet})`);
  await page.click('[data-action=toggle-lang]');
  assert((await page.textContent('#contact-texte-erreur')) === '', "l'erreur effacée ne revient pas au changement de langue");
  await page.unroute('**/v1/contact');
  db.close();
  process.stdout.write('e2e courrier : tout est passé.\n');
} finally {
  await browser.close();
  stop();
}
