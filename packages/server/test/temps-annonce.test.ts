import { describe, expect, it } from 'vitest';
import { findCompanyByPlayer } from '../src/db/repos/companies.ts';
import { dispatch, planDispatch, WEATHER_DELAY_MIN } from '../src/game/sim.ts';
import { findDestination, localizeWorld } from '../src/world/index.ts';
import { sessionCookie, testApp } from './helpers.ts';

/**
 * La durée annoncée avant l'envoi est celle du vol (27 décembre 2026). Le temps qu'il fait se
 * tire au départ : l'écran donne la durée par temps clair, et ce que la brume, le vent de mer
 * ou la tempête peuvent y ajouter. Avant, il n'en disait rien : un saut de onze minutes en
 * prenait trente et une, une fois sur deux.
 */
interface Client {
  crewEstimate(world: unknown, company: unknown, plane: string, pilot: string, stop: unknown): { durationMs: number } | null;
  WEATHER_DELAY_MIN: Readonly<Record<string, number>>;
}
const client = async () => (await import(new URL('../../client/src/envoi.ts', import.meta.url).href)) as Client;

/** `n` vols de suite avec ce contrat, chacun son tirage ; l'avion et le pilote remis à neuf entre deux. */
async function vols(card: string, stop: string, model: string, n: number) {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', { email: 'regis@example.test', nickname: 'Régis', locale: 'fr', ageConfirmed: true, acceptTerms: true });
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
  await t.json('POST', '/v1/company', { name: 'Les Ailes du Temps' }, cookie);
  const db = t.ctx.db;
  const player = (db.prepare('SELECT id FROM players').get() as { id: string }).id;
  const company = findCompanyByPlayer(db, player)!;
  for (const r of ['saline', 'archipel', 'blanc']) db.prepare('INSERT INTO company_regions (company_id, region, opened_at) VALUES (?, ?, 0)').run(company.id, r);
  db.exec("UPDATE company_zones SET level = 3 WHERE zone = 'runway'; DELETE FROM company_planes");
  db.prepare('INSERT INTO company_planes (id, company_id, model, wear, wear_at, acquired_at) VALUES (?, ?, ?, 0, 0, 0)').run('avion', company.id, model);
  const vue = (await t.json('GET', '/v1/company', undefined, cookie)).json() as { pilots: { id: string }[] };
  const pilot = vue.pilots[0]!.id;
  const annonce = (await client()).crewEstimate(localizeWorld('fr'), vue, 'avion', pilot, findDestination(stop))!.durationMs;
  const faits = Array.from({ length: n }, () => {
    db.exec('DELETE FROM flights; DELETE FROM company_hand; UPDATE companies SET francs = 900; UPDATE company_planes SET wear = 0; UPDATE company_pilots SET fatigue = 0');
    db.prepare('INSERT INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, 0)').run(company.id, card);
    const plan = planDispatch(db, company, card, 'avion', pilot, t.ctx.now());
    if (!plan.ok) throw new Error(plan.error);
    const vol = dispatch(db, company, player, plan.plan, t.ctx.now());
    return { duree: vol.duration_ms, incident: vol.incident === 1 };
  });
  await t.app.close();
  return { annonce, sans: new Set(faits.filter((v) => !v.incident).map((v) => v.duree)), avec: new Set(faits.filter((v) => v.incident).map((v) => v.duree)) };
}

describe("la durée annoncée avant l'envoi", () => {
  it("dit les mêmes retards que le serveur", async () => {
    expect((await client()).WEATHER_DELAY_MIN).toEqual(WEATHER_DELAY_MIN);
  });

  it.each([
    ['c-journal', 'pont-de-brume', 'grive', undefined],
    ['c-meuniers', 'moulin-gris', 'grive', 'fog'],
    ['c-urgent-port', 'port-sel', 'martinet', 'seawind'],
    ['c-laine-rouge', 'les-cheminees', 'bernache', 'blizzard'],
  ] as const)('%s vers %s : la durée annoncée, plus ce que le temps y ajoute, et rien d\'autre', async (card, stop, model, hazard) => {
    const { annonce, sans, avec } = await vols(card, stop, model, 120);
    const retard = hazard ? WEATHER_DELAY_MIN[hazard] * 60_000 : 0;
    expect([...sans].sort((a, b) => a - b)).toEqual(hazard ? [annonce, annonce + retard] : [annonce]);
    // Un incident en route rallonge d'un tiers environ ; la tempête, elle, se passe au sol.
    const incidents = hazard === 'blizzard' ? [Math.round(annonce * 1.3), Math.round(annonce * 1.3) + retard] : [Math.round(annonce * 1.3), Math.round((annonce + retard) * 1.3)];
    for (const duree of avec) expect(incidents).toContain(duree);
  });
});
