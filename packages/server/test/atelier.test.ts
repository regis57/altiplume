import { describe, expect, it } from 'vitest';
import { sessionCookie, testApp } from './helpers.ts';
import { MIGRATIONS } from '../src/db/migrations.ts';
import { canCarry, companyFleet, incidentRisk } from '../src/game/sim.ts';
import { equip, PARTS, partFits, partPrice } from '../src/world/pieces.ts';
import { findCard, findDestination, findPilot, findPlane, localizeWorld, WORLD } from '../src/world/index.ts';
import type { ContractCard } from '../src/world/types.ts';

/** L'atelier (26 décembre 2026) : quatre pièces par avion, et la remise en état tout de suite. */
async function compagnie({ francs = 50_000, atelier = 3 } = {}) {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', { email: 'regis@example.test', nickname: 'Régis', locale: 'fr', ageConfirmed: true, acceptTerms: true });
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
  await t.json('POST', '/v1/company', { name: 'Brume & Cie' }, cookie);
  const db = t.ctx.db;
  db.exec('DELETE FROM company_hand');
  db.prepare('UPDATE companies SET francs = ?').run(francs);
  db.prepare("UPDATE company_zones SET level = ? WHERE zone = 'atelier'").run(atelier);
  const id = (db.prepare('SELECT id FROM companies').get() as { id: string }).id;
  const plane = (db.prepare('SELECT id FROM company_planes').get() as { id: string }).id;
  const pilot = (db.prepare('SELECT id FROM company_pilots').get() as { id: string }).id;
  return {
    ...t, cookie, db, id, plane, pilot,
    state: async () => (await t.json('GET', '/v1/company', undefined, cookie)).json(),
    monter: async (part: string, on = plane) => t.json('POST', `/v1/company/planes/${on}/parts/${part}`, {}, cookie),
    reparer: async (wear: number, on = plane) => t.json('POST', `/v1/company/planes/${on}/repair`, { wear }, cookie),
    envoyer: async (card: string) => t.json('POST', '/v1/company/flights', { card, plane, pilot }, cookie),
    carte: (card: string) => { db.prepare('INSERT OR IGNORE INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, ?)').run(id, card, t.ctx.now()); },
  };
}

const GRIVE = findPlane('grive')!;

describe("les pièces de l'atelier", () => {
  it('font ce que leur texte dit, sur chaque avion', () => {
    for (const m of WORLD.planes) {
      const e = equip(m, PARTS.map((p) => p.id));
      expect(e.speed / m.speed, m.id).toBeCloseTo(1.1, 2); // « un dixième de vitesse en plus »
      expect(e.range / m.range, m.id).toBeCloseTo(1.2, 2); // « un cinquième de portée en plus »
      expect(e.capacity, m.id).toBe(m.capacity + 1); // « un sac de plus »
      expect(e.incidents, m.id).toBe(0.75); // « un quart d'incidents en moins »
      expect(e.weather, m.id).toBe(0.5); // « deux fois moins souvent »
      expect(equip(m, [])).toEqual(m);
    }
  });

  it("coûtent une part du prix de l'avion, et le catalogue dit le prix que la caisse paie", () => {
    const world = localizeWorld('fr');
    for (const m of WORLD.planes) for (const p of PARTS) expect(world.planes.find((x) => x.id === m.id)!.parts[p.id]).toBe(partFits(m, p) ? partPrice(m, p) : undefined);
    expect(PARTS.map((p) => partPrice(GRIVE, p))).toEqual([270, 450, 630, 180]);
    expect(PARTS.map((p) => partPrice(findPlane('goeland')!, p))).toEqual([1170, 1950, 2730, 780]);
  });

  it("se montent une fois chacune, au prix dit, et l'avion change de chiffres", async () => {
    const t = await compagnie();
    let francs = 50_000;
    for (const p of PARTS) {
      const r = await t.monter(p.id);
      expect(r.statusCode).toBe(200);
      francs -= partPrice(GRIVE, p);
      expect(r.json().francs).toBe(francs);
    }
    const s = await t.state();
    expect(s.planes[0]).toMatchObject({ parts: PARTS.map((p) => p.id), speed: 13.2, range: 9.6, capacity: 3 });
    expect(s.logbook[0]).toMatchObject({ kind: 'build.part', ref: 'instruments:grive', francs: -180 });
    expect(s.album.filter((a: { id: string }) => a.id === 's-atelier')).toHaveLength(1);
    expect((await t.monter('moteur')).json().error).toBe('part_fitted');
    expect((await t.state()).francs).toBe(francs);
    expect((await t.json('GET', '/v1/account/export', undefined, t.cookie)).json().game.parts).toHaveLength(4);
    await t.app.close();
  });

  it("attendent l'atelier qu'il leur faut, des francs, et un avion au sol", async () => {
    const t = await compagnie({ atelier: 1, francs: 260 });
    const niveau = (n: number) => t.db.prepare("UPDATE company_zones SET level = ? WHERE zone = 'atelier'").run(n);
    expect((await t.monter('reservoir')).json().error).toBe('workshop_needed');
    niveau(2);
    expect((await t.monter('soute')).json().error).toBe('workshop_needed');
    expect((await t.monter('moteur')).json().error).toBe('not_enough_francs'); // 270 F
    expect((await t.monter('licorne')).statusCode).toBe(404);
    expect((await t.monter('reservoir', 'pas-a-moi')).statusCode).toBe(404);
    t.carte('c-journal');
    expect((await t.envoyer('c-journal')).statusCode).toBe(201);
    expect((await t.monter('reservoir')).json().error).toBe('plane_busy');
    expect((await t.state()).planes[0].parts).toEqual([]);
    await t.app.close();
  });

  it("ne se montent pas sur l'avion d'un autre", async () => {
    const t = await compagnie();
    t.db.exec("INSERT INTO players (id, email, nickname, nickname_key, locale, age_confirmed, terms_version, terms_accepted_at, created_at, last_seen_at) VALUES ('autre', 'a@example.test', 'Autre', 'autre', 'fr', 1, 'x', 0, 0, 0)");
    t.db.exec("INSERT INTO companies (id, player_id, name, francs, stamps, founded_at) VALUES ('c2', 'autre', 'Autre', 0, 0, 0)");
    t.db.exec("INSERT INTO company_planes (id, company_id, model, wear, wear_at, acquired_at) VALUES ('p2', 'c2', 'grive', 50, 0, 0)");
    expect((await t.monter('moteur', 'p2')).statusCode).toBe(404);
    expect((await t.reparer(50, 'p2')).statusCode).toBe(404);
    await t.app.close();
  });
});

describe('un avion équipé vole avec ses pièces', () => {
  it("le moteur raccourcit le vol, le réservoir ouvre une escale, la soute porte seule le fret lourd", async () => {
    const t = await compagnie();
    t.db.prepare("INSERT OR IGNORE INTO company_regions (company_id, region, opened_at) VALUES (?, 'saline', 0)").run(t.id);
    const marais = WORLD.cards.find((c): c is ContractCard => c.kind === 'contract' && c.destination === 'marais-blanc' && c.bags <= 2 && !c.season)!;
    const pressoir = findCard('c-pressoir') as ContractCard;
    expect(canCarry(marais, companyFleet(t.db, t.id))).toBe(false);
    expect(canCarry(pressoir, companyFleet(t.db, t.id))).toBe(false);
    t.carte(marais.id); t.carte('c-pressoir');
    expect((await t.envoyer(marais.id)).json().error).toBe('out_of_range');
    expect((await t.envoyer('c-pressoir')).json().error).toBe('plane_too_small');
    for (const p of ['moteur', 'reservoir', 'soute']) await t.monter(p);
    expect(canCarry(marais, companyFleet(t.db, t.id))).toBe(true);
    expect(canCarry(pressoir, companyFleet(t.db, t.id))).toBe(true);
    expect((await t.envoyer(marais.id)).statusCode).toBe(201);
    // 9,6 lieues à 13,2 lieues à l'heure ; un aléa ne peut que rallonger le vol.
    const { duration_ms } = t.db.prepare('SELECT duration_ms FROM flights').get() as { duration_ms: number };
    const juste = Math.round((9.6 / 13.2) * 3_600_000);
    // Le tirage du départ peut ajouter vingt minutes de vent de mer ou de brume, puis un incident (× 1,3).
    const possibles = [juste, juste + 20 * 60_000].flatMap((d) => [d, Math.round(d * 1.3)]);
    expect(possibles).toContain(duration_ms);
    await t.app.close();
  });

  it("les instruments : un quart d'incidents en moins, quel que soit l'état de l'avion", () => {
    for (const wear of [0, 40, 100]) {
      const plan = {
        model: GRIVE, template: findPilot('prosper')!, plane: { id: 'p', model: 'grive', wear }, destination: findDestination('lanterne-du-val')!,
        pilot: { id: 'x', pilot: 'prosper', affinity: 0, morale: 10, fatigue: 0, fatigue_at: 0, scenes_seen: 0 },
      };
      const at = Date.UTC(2026, 11, 26, 23);
      expect(incidentRisk({ ...plan, model: equip(GRIVE, ['instruments']) }, at)).toBeCloseTo(0.75 * incidentRisk(plan, at), 10);
    }
  });
});

describe("la remise en état", () => {
  it("efface l'usure du moment, un franc le point, et jamais plus que ce qu'on a vu", async () => {
    const t = await compagnie({ atelier: 2, francs: 100 });
    const usure = (wear: number) => t.db.prepare('UPDATE company_planes SET wear = ?, wear_at = ?').run(wear, t.ctx.now());
    usure(40);
    expect((await t.reparer(30)).json().error).toBe('wear_changed');
    // Une heure au sol en efface dix : on n'en paie que trente.
    t.advance(3_600_000);
    const r = await t.reparer(40);
    expect(r.statusCode).toBe(200);
    expect(r.json().planes[0].wear).toBe(0);
    expect(r.json().francs).toBe(70);
    expect(r.json().logbook[0]).toMatchObject({ kind: 'plane.repaired', francs: -30, ref: 'grive' });
    expect((await t.reparer(40)).json().error).toBe('plane_fresh');
    usure(90);
    expect((await t.reparer(90)).json().error).toBe('not_enough_francs');
    expect((await t.state()).planes[0].wear).toBe(90);
    await t.app.close();
  });

  it("demande un atelier : la caisse à outils n'y suffit pas", async () => {
    const t = await compagnie({ atelier: 1 });
    t.db.prepare('UPDATE company_planes SET wear = 50, wear_at = ?').run(t.ctx.now());
    expect((await t.reparer(50)).json().error).toBe('workshop_needed');
    await t.app.close();
  });
});

describe("l'atelier : les compagnies d'avant", () => {
  it('reçoivent leur caisse à outils, sans rien perdre', async () => {
    const t = await compagnie();
    t.db.exec("DROP TABLE company_plane_parts; DELETE FROM company_zones WHERE zone = 'atelier'; UPDATE company_zones SET level = 3 WHERE zone = 'hangar'");
    t.db.exec(MIGRATIONS.find((m) => m.name === 'l-atelier')!.sql);
    const s = await t.state();
    expect(s.zones).toEqual({ runway: 1, hangar: 3, ponton: 1, tour: 1, cafe: 1, atelier: 1 });
    expect(s.planes[0].parts).toEqual([]);
    await t.app.close();
  });
});
