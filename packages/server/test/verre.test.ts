import { describe, expect, it } from 'vitest';
import { sessionCookie, testApp } from './helpers.ts';
import { canCarry, canLand } from '../src/game/sim.ts';
import { bagsTo, equip } from '../src/world/pieces.ts';
import { cardRegion, findCard, findDestination, findPilot, findPlane, localizeWorld, regionDestinations, WORLD } from '../src/world/index.ts';
import type { ContractCard } from '../src/world/types.ts';

/** Le Désert de Verre (26 décembre 2026) : tout y est piste, l'essence manque, et la Bernache y dort. */
async function compagnie({ verre = true } = {}) {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', { email: 'regis@example.test', nickname: 'Régis', locale: 'fr', ageConfirmed: true, acceptTerms: true });
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
  await t.json('POST', '/v1/company', { name: 'Les Ailes de Verre' }, cookie);
  const db = t.ctx.db;
  // La grande piste : ni le Héron ni la Bernache ne décollent d'un pré.
  db.exec("DELETE FROM company_hand; UPDATE companies SET francs = 20000; UPDATE company_zones SET level = 3 WHERE zone = 'runway'");
  const id = (db.prepare('SELECT id FROM companies').get() as { id: string }).id;
  for (const r of ['ocre', ...(verre ? ['verre'] : [])]) db.prepare('INSERT OR IGNORE INTO company_regions (company_id, region, opened_at) VALUES (?, ?, 0)').run(id, r);
  const pilote = (pilot: string) => {
    db.prepare('INSERT INTO company_pilots (id, company_id, pilot, affinity, morale, fatigue, fatigue_at, scenes_seen, hired_at) VALUES (?, ?, ?, 0, 7, 0, 0, 0, 0)').run(pilot, id, pilot);
    return pilot;
  };
  const state = async () => (await t.json('GET', '/v1/company', undefined, cookie)).json();
  return {
    ...t, cookie, db, state, pilote,
    avion: (model: string, ...parts: string[]) => {
      db.prepare('INSERT INTO company_planes (id, company_id, model, wear, wear_at, acquired_at) VALUES (?, ?, ?, 0, 0, 0)').run(model, id, model);
      for (const p of parts) db.prepare('INSERT INTO company_plane_parts (plane_id, part, fitted_at) VALUES (?, ?, 0)').run(model, p);
      return model;
    },
    page: (stamp: string) => db.prepare('INSERT OR IGNORE INTO company_stamps (company_id, stamp, earned_at) VALUES (?, ?, 0)').run(id, stamp),
    envoyer: async (card: string, plane: string, pilot: string, wing?: { plane: string; pilot: string }) => {
      db.exec('DELETE FROM company_hand');
      db.prepare('INSERT INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, ?)').run(id, card, t.ctx.now());
      return t.json('POST', '/v1/company/flights', { card, plane, pilot, ...(wing ? { wingPlane: wing.plane, wingPilot: wing.pilot } : {}) }, cookie);
    },
    rentrer: async () => { t.advance(4 * 60 * 60_000); return state(); },
    ouvrirRoute: () => t.json('POST', '/v1/company/regions/verre/open', {}, cookie),
  };
}

const HERON = findPlane('heron')!; const BERNACHE = findPlane('bernache')!; const MILAN = findPlane('milan')!;
const contrat = (id: string) => findCard(id) as ContractCard;

describe('le Désert de Verre — ce que la région contient', () => {
  it('six escales en grande piste dont quatre sans pompe, la Bernache, 12+1+2+3 cartes, une route depuis les plateaux à 20 cachets', () => {
    const verre = WORLD.cards.filter((c) => cardRegion(c) === 'verre');
    const escales = regionDestinations('verre');
    expect(escales).toHaveLength(6);
    expect(escales.every((d) => d.runway === 'long')).toBe(true);
    expect(escales.filter((d) => d.hazard === 'dry').map((d) => d.id)).toEqual(['la-soufflerie', 'grand-miroir', 'les-ecritoires', 'puits-qui-chante']);
    expect(verre.filter((c) => c.kind === 'contract' && !c.heavy)).toHaveLength(12);
    expect(verre.filter((c) => c.kind === 'contract' && c.heavy).map((c) => c.id)).toEqual(['c-four']);
    expect(verre.filter((c) => c.kind === 'event')).toHaveLength(2);
    expect(verre.filter((c) => c.kind === 'opportunity')).toHaveLength(3);
    expect(WORLD.regions.find((r) => r.id === 'verre')!.route).toEqual({ requires: 's-ocre', cost: 20 });
    for (const id of ['s-route-verre', 's-long-cours', 's-verre']) expect(WORLD.stamps.some((s) => s.id === id), id).toBe(true);
    // Le long-courrier va partout ; le Héron, trois escales, et tout avec un réservoir et un pilote de Longues routes.
    for (const d of escales) expect(canLand(BERNACHE, d) && d.distance <= BERNACHE.range, d.id).toBe(true);
    expect(escales.filter((d) => d.distance <= HERON.range).map((d) => d.id)).toEqual(['derniere-fontaine', 'la-soufflerie']);
    for (const d of escales) expect(d.distance, d.id).toBeLessThanOrEqual(equip(HERON, ['reservoir']).range * 1.2);
  });

  it('tisse les histoires : trois chiffres au crayon, un homme qui compte, une bulle dans le verre', () => {
    expect(findDestination('phare-des-sables')!.description.fr).toContain('trois chiffres');
    expect(JSON.stringify(findPilot('teodor')!.story)).toContain('trois chiffres sur sa manche');
    expect(contrat('c-qui-compte').title.fr).toContain("quelqu'un qui compte");
    expect(JSON.stringify(findPilot('corentin')!.story)).toContain('Il comptait ses pas');
    expect(JSON.stringify(findPilot('zelie')!.story)).toContain('En bas, à gauche');
    const defaut = WORLD.evenings.find((e) => e.id === 'so-le-defaut')!;
    expect(JSON.stringify(defaut.lines)).toContain('En bas, à gauche');
    expect(['zelie', 'idriss', 'colombe', 'corentin'].map((p) => findPilot(p)!.gender)).toEqual(['f', 'm', 'f', 'm']);
  });
});

describe('le Désert de Verre — la route', () => {
  it("s'ouvre contre vingt cachets, une fois tous les plateaux livrés", async () => {
    const t = await compagnie({ verre: false });
    t.db.exec('UPDATE companies SET stamps = 40');
    expect((await t.ouvrirRoute()).json().error).toBe('route_requires');
    t.page('s-ocre'); t.db.exec('UPDATE companies SET stamps = 19');
    expect((await t.ouvrirRoute()).json().error).toBe('not_enough_stamps');
    t.db.exec('UPDATE companies SET stamps = 20');
    const r = await t.ouvrirRoute();
    expect(r.statusCode).toBe(200);
    expect(r.json().regions).toContain('verre');
    expect(r.json().stamps).toBe(1); // 20 − 20, plus la page « La route du verre »
    await t.app.close();
  });
});

describe('le Désert de Verre — le bidon du retour', () => {
  const soufflerie = findDestination('la-soufflerie')!; const fontaine = findDestination('derniere-fontaine')!;

  it("prend la place d'un sac là où il n'y a pas de pompe ; ni avec un réservoir d'aile, ni sans moteur, ni ailleurs", () => {
    expect(bagsTo(HERON, soufflerie)).toBe(4);
    expect(bagsTo(HERON, fontaine)).toBe(5);
    expect(bagsTo(equip(HERON, ['reservoir']), soufflerie)).toBe(5);
    expect(bagsTo(equip(HERON, ['soute']), soufflerie)).toBe(5);
    expect(bagsTo(MILAN, soufflerie)).toBe(1);
    for (const d of WORLD.destinations.filter((x) => x.hazard !== 'dry')) for (const p of WORLD.planes) expect(bagsTo(p, d), `${p.id} à ${d.id}`).toBe(p.capacity);
  });

  it("l'écran compte les mêmes sacs que le serveur, pour chaque avion à chaque escale, avec et sans réservoir", async () => {
    const client = (await import(new URL('../../client/src/envoi.ts', import.meta.url).href)) as { bagsTo: typeof bagsTo };
    for (const p of WORLD.planes) for (const parts of [[], ['reservoir'], ['soute'], ['reservoir', 'soute']]) for (const d of WORLD.destinations) {
      const avion = equip(p, p.engineless ? parts.filter((x) => x !== 'reservoir') : parts);
      expect(client.bagsTo(avion, d), `${p.id} (${parts.join('+')}) à ${d.id}`).toBe(bagsTo(avion, d));
    }
  });

  it('le four de la Soufflerie : trop lourd pour un Héron seul, pas pour deux avions, ni pour un Héron passé par l\'atelier', async () => {
    const t = await compagnie();
    const heron = t.avion('heron'); const bernache = t.avion('bernache');
    const prosper = (await t.state()).pilots[0].id as string; const zelie = t.pilote('zelie');
    expect((await t.envoyer('c-four', heron, prosper)).json().error).toBe('plane_too_small');
    expect((await t.envoyer('c-four', heron, prosper, { plane: bernache, pilot: zelie })).statusCode).toBe(201);
    await t.app.close();

    const u = await compagnie();
    const equipe = u.avion('heron', 'reservoir'); const seul = (await u.state()).pilots[0].id as string;
    expect((await u.state()).planes.find((p: { id: string }) => p.id === equipe)).toMatchObject({ capacity: 5, tank: true });
    expect((await u.envoyer('c-four', equipe, seul, { plane: u.avion('bernache'), pilot: u.pilote('zelie') })).json().error).toBe('convoy_not_needed');
    expect((await u.envoyer('c-four', equipe, seul)).statusCode).toBe(201);
    await u.app.close();
  });

  it("le tirage en tient compte : il ne donne pas un contrat que le bidon rend trop lourd", () => {
    const flotte = (...planes: ReturnType<typeof equip>[]) => ({ planes, pilots: 1, reach: 1 });
    expect(canCarry(contrat('c-four'), flotte(equip(HERON, [])))).toBe(false);
    expect(canCarry(contrat('c-four'), flotte(equip(HERON, ['reservoir'])))).toBe(true);
    expect(canCarry(contrat('c-acacias'), flotte(equip(BERNACHE, [])))).toBe(true); // 4 sacs, moins le bidon : 3
  });
});

describe('le Désert de Verre — au long cours', () => {
  it('colle la page à la première livraison de plus de vingt lieues, pas avant', async () => {
    const t = await compagnie();
    const bernache = t.avion('bernache'); const prosper = (await t.state()).pilots[0].id as string;
    const album = async () => (await t.rentrer()).album.map((a: { id: string }) => a.id);
    expect((await t.envoyer('c-trois-mots', bernache, prosper)).statusCode).toBe(201);
    expect(await album()).not.toContain('s-long-cours');
    t.db.exec('UPDATE company_pilots SET fatigue = 0');
    expect((await t.envoyer('c-collyre', bernache, prosper)).statusCode).toBe(201);
    expect(await album()).toEqual(expect.arrayContaining(['s-puits-qui-chante', 's-long-cours']));
    await t.app.close();
  });

  it("dit au joueur ce que fait le réservoir d'aile, dans les deux langues", () => {
    expect(localizeWorld('fr').parts.find((p) => p.id === 'reservoir')!.description).toContain("plus de bidon à emporter là où il n'y a pas de pompe");
    expect(localizeWorld('en').parts.find((p) => p.id === 'reservoir')!.description).toContain('no more can to carry where there is no pump');
  });
});
