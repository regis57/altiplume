import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findCompanyByPlayer } from '../src/db/repos/companies.ts';
import { dispatch, planDispatch, WEATHER_DELAY_MIN } from '../src/game/sim.ts';
import { findDestination, localizeWorld, WORLD } from '../src/world/index.ts';
import type { ContractCard } from '../src/world/types.ts';
import { sessionCookie, testApp } from './helpers.ts';

/**
 * Les contrats urgents (27 décembre 2026, décision de Régis). Tous les délais étaient larges :
 * aucun vol ne les manquait, et la prime tombait à chaque fois. Dix contrats ont maintenant un
 * délai court, que leur texte annonce : l'avion choisi, le temps ou un incident décident de la
 * prime. Il se compte toujours depuis le décollage : une carte attend en main sans rien perdre.
 */
interface Client {
  crewProblem(world: unknown, company: unknown, plane: string, reach: number, stop: unknown): string | null;
  pilotReach(world: unknown, company: unknown, pilot: string): number;
  crewEstimate(world: unknown, company: unknown, plane: string, pilot: string, stop: unknown): { durationMs: number } | null;
  bonusOutlook(durationMs: number, hazard: string, deadlineMin: number): 'inTime' | 'weather' | 'late';
}
const { crewProblem, pilotReach, crewEstimate, bonusOutlook } = (await import(new URL('../../client/src/envoi.ts', import.meta.url).href)) as Client;

const MIN = 60_000, JOUR = 86_400_000;
const CONTRATS = WORLD.cards.filter((c): c is ContractCard => c.kind === 'contract' && !c.standing);
const urgents = CONTRATS.filter((c) => c.urgent);
const monde = localizeWorld('fr');

/** L'aller de cet avion par temps clair, en minutes ; `null` s'il ne peut pas y aller. `pieces` : moteur réalésé et réservoir d'aile. */
function aller(card: ContractCard, model: string, { hiver = false, pieces = false, pilote = 'prosper' } = {}): number | null {
  const plane = WORLD.planes.find((p) => p.id === model)!, stop = findDestination(card.destination)!;
  const parts = pieces ? { speed: plane.speed * 1.1, range: plane.range * 1.2 } : {};
  const company = { planes: [{ id: 'a', model, busyUntil: null, ...parts }], pilots: [{ id: 'p', pilot: pilote, busyUntil: null, restedAt: null }], zones: { runway: 3, ponton: 3 }, season: { id: hiver ? 'hiver' : 'automne' } };
  if (crewProblem(monde, company, 'a', pilotReach(monde, company, 'p'), stop) !== null) return null;
  return crewEstimate(monde, company, 'a', 'p', stop)!.durationMs / MIN;
}
/** Le même aller, pour chaque avion qui peut le faire. */
const tous = (card: ContractCard, options = {}) => WORLD.planes.map((p) => aller(card, p.id, options)).filter((m) => m !== null);
const retard = (card: ContractCard) => (WEATHER_DELAY_MIN as Record<string, number>)[findDestination(card.destination)!.hazard] ?? 0;

/** Un délai comme on l'écrit dans une carte. */
const EN_TOUTES_LETTRES: Record<number, { fr: RegExp; en: RegExp }> = {
  15: { fr: /un quart d'heure/i, en: /a quarter of an hour/i },
  25: { fr: /vingt-cinq minutes/i, en: /twenty-five minutes/i },
  30: { fr: /une demi-heure/i, en: /half an hour/i },
  35: { fr: /trente-cinq minutes/i, en: /thirty-five minutes/i },
  40: { fr: /quarante minutes/i, en: /forty minutes/i },
  45: { fr: /trois quarts d'heure/i, en: /three quarters of an hour/i },
  60: { fr: /dans l'heure/i, en: /within the hour/i },
  75: { fr: /une heure et quart/i, en: /an hour and a quarter/i },
};

describe('les dix contrats urgents', () => {
  it('sont des plis et des remèdes, à un seul sac, avec une prime', () => {
    expect(urgents.map((c) => c.id).sort()).toEqual(['c-dispensaire', 'c-glace', 'c-medicaments', 'c-mineurs', 'c-quinine-lueur', 'c-receveur', 'c-sage-femme', 'c-urgent-combe', 'c-urgent-ferrand', 'c-urgent-port']);
    for (const c of urgents) expect([c.bags, ['urgent', 'medicine'].includes(c.cargo), c.bonus > 0], c.id).toEqual([1, true, true]);
  });

  it.each(urgents.map((c) => [c.id, c] as const))('%s : le texte annonce le délai de la règle, en français et en anglais', (_id, c) => {
    const mots = EN_TOUTES_LETTRES[c.deadlineMin];
    expect(mots, `un délai de ${c.deadlineMin} min ne sait pas encore s'écrire ici`).toBeDefined();
    expect(c.text.fr).toMatch(mots!.fr);
    expect(c.text.en).toMatch(mots!.en);
    // « Trois quarts d'heure » ne vaut pas « un quart d'heure » : aucun autre délai dans le texte.
    for (const [min, autre] of Object.entries(EN_TOUTES_LETTRES)) if (Number(min) !== c.deadlineMin) expect(`${c.text.fr} ${c.text.en}`).not.toMatch(new RegExp(`${autre.fr.source}|${autre.en.source}`, 'i'));
  });

  it.each(urgents.map((c) => [c.id, c] as const))("%s : la prime se gagne en toute saison, et peut se manquer", (_id, c) => {
    const normal = tous(c), hiver = tous(c, { hiver: true });
    expect(Math.min(...normal)).toBeLessThanOrEqual(c.deadlineMin);
    // L'hiver, il faut parfois un moteur réalésé (Haut-Ferrand, la Grive) ; il suffit toujours.
    expect(Math.min(...hiver, ...tous(c, { hiver: true, pieces: true }))).toBeLessThanOrEqual(c.deadlineMin);
    // Un avion plus lent, le temps qu'il fait ou un incident (un tiers de route en plus) la font manquer.
    expect((Math.max(...normal) + retard(c)) * 1.3).toBeGreaterThan(c.deadlineMin);
  });

  it('un délai large que le texte cite est aussi celui de la règle', () => {
    for (const [id, heures, fr, en] of [['c-urgent-pont', 2, 'deux heures', 'two hours'], ['c-lentille', 12, 'douze heures', 'twelve hours'], ['c-lunettes', 12, 'douze heures', 'twelve hours']] as const) {
      const c = CONTRATS.find((x) => x.id === id)!;
      expect([c.text.fr.includes(fr), c.text.en.includes(en), c.deadlineMin], id).toEqual([true, true, heures * 60]);
    }
  });

  it('les autres délais restent larges : aucun vol ne les manque, même le plus lent, par gros temps et avec un incident', () => {
    for (const c of CONTRATS.filter((x) => !x.urgent)) {
      // Hedda, « Longues routes », mène les avions plus loin, donc plus longtemps.
      const pire = [...tous(c, { hiver: true }), ...tous(c, { hiver: true, pilote: 'hedda' })];
      expect(pire.length, c.id).toBeGreaterThan(0);
      expect((Math.max(...pire) + retard(c)) * 1.3, c.id).toBeLessThan(c.deadlineMin / 2);
    }
  });
});

describe("l'aide dit la même règle", () => {
  it('le délai part du décollage, il est large sauf pour un contrat urgent, et le jeu prévient', () => {
    const aide = readFileSync(new URL('../../client/src/pages/aide.html', import.meta.url), 'utf8');
    expect(aide).toContain("Ce délai part du décollage : une carte qui attend dans votre main ne perd rien. Il est large, sauf pour <strong>un contrat urgent</strong>");
    expect(aide).toContain("Le jeu propose un avion qui arrivera à temps, s'il y en a un de libre, et dit avant l'envoi si la prime est à votre portée.");
    expect(aide).toContain('The clock starts at take-off, so a card waiting in your hand loses nothing. There is time to spare, except for <strong>an urgent contract</strong>');
    expect(aide).toContain('The game suggests a plane that will make it, if one is free, and tells you before you send it whether the bonus is within reach.');
  });
});

/** Une compagnie avec cet avion ; `envoyer` met la carte en main et la fait partir. */
async function compagnie(model: string) {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', { email: 'regis@example.test', nickname: 'Régis', locale: 'fr', ageConfirmed: true, acceptTerms: true });
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
  await t.json('POST', '/v1/company', { name: 'Les Ailes du Temps' }, cookie);
  const db = t.ctx.db;
  const player = (db.prepare('SELECT id FROM players').get() as { id: string }).id;
  const company = findCompanyByPlayer(db, player)!;
  db.prepare("INSERT INTO company_regions (company_id, region, opened_at) VALUES (?, 'saline', 0)").run(company.id);
  db.exec("UPDATE company_zones SET level = 3 WHERE zone = 'runway'; DELETE FROM company_planes");
  db.prepare("INSERT INTO company_planes (id, company_id, model, wear, wear_at, acquired_at) VALUES ('avion', ?, ?, 0, 0, 0)").run(company.id, model);
  const vue = async () => (await t.json('GET', '/v1/company', undefined, cookie)).json();
  const pilot = (await vue()).pilots[0].id as string;
  const envoyer = (card: string) => {
    db.exec('DELETE FROM flights; DELETE FROM company_hand; UPDATE companies SET francs = 900; UPDATE company_planes SET wear = 0; UPDATE company_pilots SET fatigue = 0, morale = 10');
    db.prepare('INSERT INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, 0)').run(company.id, card);
    const plan = planDispatch(db, company, card, 'avion', pilot, t.ctx.now());
    if (!plan.ok) throw new Error(plan.error);
    return dispatch(db, company, player, plan.plan, t.ctx.now());
  };
  /** Ce que dit le formulaire de la prime, avant l'envoi. */
  const annonce = async (card: ContractCard) => {
    const stop = findDestination(card.destination)!;
    return bonusOutlook(crewEstimate(monde, await vue(), 'avion', pilot, stop)!.durationMs, stop.hazard, card.deadlineMin);
  };
  /** Le vol arrive ; la nouvelle qu'en donne le serveur. */
  const arriver = async (dureeMs: number) => {
    t.advance(dureeMs);
    const c = await vue();
    return { c, nouvelle: c.news.find((n: { kind: string }) => n.kind === 'flight.arrived') };
  };
  const compteur = () => (db.prepare('SELECT deadlines_met AS n FROM companies').get() as { n: number }).n;
  return { ...t, db, envoyer, annonce, arriver, compteur };
}
const PREFET = urgents.find((c) => c.id === 'c-urgent-combe')!, ARMATEUR = urgents.find((c) => c.id === 'c-urgent-port')!;

describe("la prime d'un contrat urgent, du formulaire à l'arrivée", () => {
  it('trop lent : la récompense entière, sans la prime ni le moral du devoir accompli, et on le dit', async () => {
    const t = await compagnie('grive');
    expect(await t.annonce(PREFET)).toBe('late');
    const vol = t.envoyer(PREFET.id);
    t.db.exec('UPDATE flights SET incident = 0, duration_ms = 1800000');
    const { c, nouvelle } = await t.arriver(vol.duration_ms);
    expect(nouvelle).toMatchObject({ francs: PREFET.reward, bonus: false, late: true });
    expect([c.francs, c.pilots[0].morale, t.compteur()]).toEqual([900 - 14 + PREFET.reward, 10, 0]);
    await t.app.close();
  });

  it('assez vite : la prime aussi, et rien ne parle de retard', async () => {
    const t = await compagnie('martinet');
    expect(await t.annonce(PREFET)).toBe('inTime');
    const vol = t.envoyer(PREFET.id);
    t.db.exec('UPDATE flights SET incident = 0, duration_ms = 900000');
    const { nouvelle } = await t.arriver(vol.duration_ms);
    expect(nouvelle).toMatchObject({ francs: PREFET.reward + PREFET.bonus, bonus: true });
    expect(nouvelle).not.toHaveProperty('late');
    expect(t.compteur()).toBe(1);
    await t.app.close();
  });

  it("si le temps s'y prête : le vent de mer ou un incident décident, et rien d'autre", async () => {
    const t = await compagnie('pic');
    expect(await t.annonce(ARMATEUR)).toBe('weather');
    const clair = Math.round((findDestination('port-sel')!.distance / 13) * 60 * MIN);
    const vols = Array.from({ length: 60 }, () => t.envoyer(ARMATEUR.id));
    const aTemps = vols.map((v) => v.duration_ms <= ARMATEUR.deadlineMin * MIN);
    expect(aTemps).toEqual(vols.map((v) => v.duration_ms === clair));
    // Sur soixante départs, on voit les deux.
    expect(new Set(aTemps)).toEqual(new Set([true, false]));
    for (const v of vols) expect(v.deadline_at - v.departed_at).toBe(ARMATEUR.deadlineMin * MIN);
    await t.app.close();
  });

  it("une carte gardée trois jours en main vaut toujours sa prime : le délai part du décollage", async () => {
    const t = await compagnie('martinet');
    t.advance(3 * JOUR);
    const vol = t.envoyer(PREFET.id);
    expect(vol.deadline_at).toBe(t.ctx.now() + 25 * MIN);
    t.db.exec('UPDATE flights SET incident = 0, duration_ms = 900000');
    expect((await t.arriver(vol.duration_ms)).nouvelle).toMatchObject({ bonus: true });
    await t.app.close();
  });
});
