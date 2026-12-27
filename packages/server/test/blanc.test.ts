import { describe, expect, it } from 'vitest';
import { sessionCookie, testApp } from './helpers.ts';
import { canLand, dispatch, planDispatch, settle } from '../src/game/sim.ts';
import { findCompanyByPlayer } from '../src/db/repos/companies.ts';
import { MIGRATIONS } from '../src/db/migrations.ts';
import { equip } from '../src/world/pieces.ts';
import { cardRegion, findCard, findPilot, findPlane, localizeWorld, regionDestinations, WORLD } from '../src/world/index.ts';
import type { ContractCard } from '../src/world/types.ts';

/** Le Grand Blanc (27 décembre 2026) : la dernière région, ses tempêtes, et les vingt pilotes. */
async function compagnie({ blanc = true } = {}) {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', { email: 'regis@example.test', nickname: 'Régis', locale: 'fr', ageConfirmed: true, acceptTerms: true });
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
  await t.json('POST', '/v1/company', { name: 'Les Ailes du Nord' }, cookie);
  const db = t.ctx.db;
  db.exec("DELETE FROM company_hand; UPDATE companies SET francs = 20000; UPDATE company_zones SET level = 3 WHERE zone = 'runway'");
  const { id, player_id: joueur } = db.prepare('SELECT id, player_id FROM companies').get() as { id: string; player_id: string };
  for (const r of ['archipel', ...(blanc ? ['blanc'] : [])]) db.prepare('INSERT OR IGNORE INTO company_regions (company_id, region, opened_at) VALUES (?, ?, 0)').run(id, r);
  const state = async () => (await t.json('GET', '/v1/company', undefined, cookie)).json();
  const envoyer = async (card: string, plane: string, pilot: string, wing?: { plane: string; pilot: string }) => {
    db.exec('DELETE FROM company_hand');
    db.prepare('INSERT INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, ?)').run(id, card, t.ctx.now());
    return t.json('POST', '/v1/company/flights', { card, plane, pilot, ...(wing ? { wingPlane: wing.plane, wingPilot: wing.pilot } : {}) }, cookie);
  };
  return {
    ...t, cookie, db, state, envoyer,
    pilote: (pilot: string) => {
      db.prepare('INSERT INTO company_pilots (id, company_id, pilot, affinity, morale, fatigue, fatigue_at, scenes_seen, hired_at) VALUES (?, ?, ?, 0, 10, 0, 0, 0, 0)').run(pilot, id, pilot);
      return pilot;
    },
    avion: (plane: string, model = plane, ...parts: string[]) => {
      db.prepare('INSERT INTO company_planes (id, company_id, model, wear, wear_at, acquired_at) VALUES (?, ?, ?, 0, 0, 0)').run(plane, id, model);
      for (const p of parts) db.prepare('INSERT INTO company_plane_parts (plane_id, part, fitted_at) VALUES (?, ?, 0)').run(plane, p);
      return plane;
    },
    page: (stamp: string) => db.prepare('INSERT OR IGNORE INTO company_stamps (company_id, stamp, earned_at) VALUES (?, ?, 0)').run(id, stamp),
    ouvrirRoute: () => t.json('POST', '/v1/company/regions/blanc/open', {}, cookie),
    /** Un aller-retour avec un pilote et un avion remis à neuf : ce que le départ a tiré, et ce que le retour a donné. */
    vol: async (card: string, plane: string, pilot: string) => {
      db.exec('UPDATE company_pilots SET fatigue = 0, morale = 10; UPDATE company_planes SET wear = 0; UPDATE companies SET francs = 20000');
      // Sans passer par le réseau : cent vingt départs d'affilée se feraient refuser, à raison.
      const now = t.ctx.now(); const company = findCompanyByPlayer(db, joueur)!;
      db.exec('DELETE FROM company_hand');
      db.prepare('INSERT INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, ?)').run(id, card, now);
      const plan = planDispatch(db, company, card, plane, pilot, now);
      if (!plan.ok) throw new Error(plan.error);
      const f = dispatch(db, company, joueur, plan.plan, now);
      const fatigue = (db.prepare('SELECT fatigue FROM company_pilots WHERE id = ?').get(pilot) as { fatigue: number }).fatigue;
      t.advance(8 * 60 * 60_000);
      const news = settle(db, company, joueur, t.ctx.now()).find((n) => n.kind === 'flight.arrived')!;
      const morale = (db.prepare('SELECT morale FROM company_pilots WHERE id = ?').get(pilot) as { morale: number }).morale;
      const album = (db.prepare('SELECT stamp FROM company_stamps WHERE company_id = ?').all(id) as { stamp: string }[]).map((s) => s.stamp);
      return { ...f, fatigue, morale, news, album, onTime: f.departed_at + f.duration_ms <= f.deadline_at };
    },
  };
}

const GOELAND = findPlane('goeland')!; const BERNACHE = findPlane('bernache')!;
const contrat = (id: string) => findCard(id) as ContractCard;
const DEMI_HEURE = 30 * 60_000;

describe('le Grand Blanc — ce que la région contient', () => {
  it('un port et cinq grandes pistes de glace, quatre postes à tempête, 12+1+2+3 cartes, une route depuis l\'Archipel à 24 cachets', () => {
    const blanc = WORLD.cards.filter((c) => cardRegion(c) === 'blanc');
    const postes = regionDestinations('blanc');
    expect(postes.map((d) => d.runway)).toEqual(['water', 'long', 'long', 'long', 'long', 'long']);
    expect(postes.filter((d) => d.hazard === 'blizzard').map((d) => d.id)).toEqual(['les-cheminees', 'la-glaciere', 'veille-au-loin', 'la-poste-restante']);
    expect(blanc.filter((c) => c.kind === 'contract' && !c.heavy)).toHaveLength(12);
    expect(blanc.filter((c) => c.kind === 'contract' && c.heavy).map((c) => c.id)).toEqual(['c-piano']);
    expect(blanc.filter((c) => c.kind === 'event')).toHaveLength(2);
    expect(blanc.filter((c) => c.kind === 'opportunity')).toHaveLength(3);
    expect(WORLD.regions.find((r) => r.id === 'blanc')!.route).toEqual({ requires: 's-archipel', cost: 24 });
    for (const id of ['s-route-blanc', 's-tempete', 's-blanc']) expect(WORLD.stamps.some((s) => s.id === id), id).toBe(true);
    // Le Goéland, qui a fait tout l'Archipel, ouvre la région ; la Bernache fait le reste, sans réservoir ni « Longues routes ».
    expect(postes.filter((d) => canLand(GOELAND, d) && d.distance <= GOELAND.range).map((d) => d.id)).toEqual(['l-eau-libre']);
    expect(postes.filter((d) => canLand(BERNACHE, d) && d.distance <= BERNACHE.range)).toHaveLength(5);
  });

  it('ferme la carte : sept régions, quarante-deux escales, huit avions, vingt pilotes, dix femmes et dix hommes', () => {
    expect(WORLD.regions).toHaveLength(7);
    expect(WORLD.destinations).toHaveLength(42);
    expect(WORLD.planes).toHaveLength(8);
    expect(WORLD.pilots.map((p) => p.gender).sort().join('')).toBe('f'.repeat(10) + 'm'.repeat(10));
    // Deux pilotes n'ont jamais les deux mêmes traits.
    expect(new Set(WORLD.pilots.map((p) => [...p.traits].sort().join('+'))).size).toBe(20);
  });

  it('vingt prénoms différents, et aucun déjà pris par Bastien ou par le frère Anselme, le fondeur de Sonnefeuille', () => {
    for (const lang of ['fr', 'en'] as const) {
      const prenoms = WORLD.pilots.map((p) => p.name[lang].split(' ')[0]!);
      expect(new Set([...prenoms, 'Bastien', 'Anselme', 'Anselm']).size).toBe(23);
    }
  });

  it('la Bernache se vend au même prix aux deux bouts du monde', () => {
    const prix = WORLD.cards.flatMap((c) => (c.kind === 'opportunity' && c.offer.type === 'plane' && c.offer.model === 'bernache' ? [[cardRegion(c), c.offer.price]] : []));
    expect(prix).toEqual([['verre', 8300], ['blanc', 8300]]);
  });

  it('noue ce que les îles avaient laissé ouvert : la lettre de trois ans, et celle posée à côté', () => {
    expect(JSON.stringify(findPilot('teodor')!.story)).toContain("Et j'en ai mis une à côté");
    expect(contrat('c-lettre-grand-blanc').destination).toBe('ile-du-bout');
    expect(contrat('c-trois-ans').text.fr).toContain('trois ans sous la dernière lanterne');
    expect(JSON.stringify(findPilot('maud')!.story)).toContain('trois ans, sous la lanterne');
    const cote = WORLD.evenings.find((e) => e.id === 'so-celle-d-a-cote')!;
    expect(cote.pilots).toEqual(['maud', 'teodor']);
    expect(JSON.stringify(cote.lines)).toContain('Le vent ne repose pas les pierres');
  });
});

describe('le Grand Blanc — la route', () => {
  it("s'ouvre contre vingt-quatre cachets, une fois tout l'Archipel livré", async () => {
    const t = await compagnie({ blanc: false });
    t.db.exec('UPDATE companies SET stamps = 40');
    expect((await t.ouvrirRoute()).json().error).toBe('route_requires');
    t.page('s-archipel'); t.db.exec('UPDATE companies SET stamps = 23');
    expect((await t.ouvrirRoute()).json().error).toBe('not_enough_stamps');
    t.db.exec('UPDATE companies SET stamps = 24');
    const r = await t.ouvrirRoute();
    expect(r.statusCode).toBe(200);
    expect(r.json().regions).toContain('blanc');
    expect(r.json().stamps).toBe(1); // 24 − 24, plus la page « La route du nord »
    await t.app.close();
  });
});

describe('le Grand Blanc — la tempête', () => {
  it("se lève une fois sur deux : une demi-heure de plus à l'aller, pas de fatigue de plus, un point de moral", async () => {
    const t = await compagnie();
    const bernache = t.avion('bernache'); const maud = t.pilote('maud');
    const vols: Awaited<ReturnType<typeof t.vol>>[] = [];
    for (let i = 0; i < 120; i += 1) vols.push(await t.vol('c-un-metre-de-plus', bernache, maud));
    const tempetes = vols.filter((v) => v.storm === 1); const calmes = vols.filter((v) => v.storm === 0);
    expect(tempetes.length).toBeGreaterThan(35); expect(tempetes.length).toBeLessThan(85);
    for (const v of vols) {
      // Le temps en l'air fatigue ; celui passé au coin du poêle, non.
      expect(v.fatigue).toBe(Math.round(((2 * (v.duration_ms - v.storm * DEMI_HEURE)) / 60_000) * 0.85));
      expect(v.morale).toBe(10 + (v.onTime ? 1 : 0) - v.incident + v.storm);
      expect(v.news.storm).toBe(v.storm === 1 ? true : undefined);
    }
    // Un vol gardé au chaud dure exactement une demi-heure de plus qu'un vol sans tempête.
    const sansIncident = (l: typeof vols) => [...new Set(l.filter((v) => v.incident === 0).map((v) => v.duration_ms))].sort((a, b) => a - b);
    expect(sansIncident(tempetes)).toEqual(sansIncident(calmes).map((ms) => ms + DEMI_HEURE));
    // La page « Au coin du poêle » vient avec la première tempête, pas avant.
    const premiere = vols.findIndex((v) => v.storm === 1);
    for (const [i, v] of vols.entries()) expect(v.album.includes('s-tempete')).toBe(i >= premiere);
    await t.app.close();
  });

  it('deux fois moins souvent avec « Météo dans la peau » ; jamais là où elle ne se lève pas', async () => {
    const t = await compagnie();
    const bernache = t.avion('bernache'); const evert = t.pilote('evert'); const maud = t.pilote('maud');
    let tempetes = 0;
    for (let i = 0; i < 120; i += 1) tempetes += (await t.vol('c-un-metre-de-plus', bernache, evert)).storm;
    expect(tempetes).toBeGreaterThan(8); expect(tempetes).toBeLessThan(54);
    for (let i = 0; i < 30; i += 1) expect((await t.vol('c-huile-du-nord', bernache, maud)).storm).toBe(0);
    await t.app.close();
  });

  it("se dit au joueur : l'aide, les traits, la tour et le tableau de bord parlent tous de la tempête", () => {
    for (const [lang, mot] of [['fr', 'tempête'], ['en', 'storms']] as const) {
      const w = localizeWorld(lang);
      expect(w.traits.find((x) => x.id === 'weathersense')!.description).toContain(mot);
      expect(w.parts.find((x) => x.id === 'instruments')!.description).toContain(mot);
      expect(w.zones.find((x) => x.id === 'tour')!.levels[1]!.description).toContain(mot);
    }
  });

  it("l'export du compte la contient, et un vol d'avant la mise à jour n'en a pas eu", async () => {
    const t = await compagnie();
    await t.vol('c-un-metre-de-plus', t.avion('bernache'), t.pilote('maud'));
    const vols = (await t.json('GET', '/v1/account/export', undefined, t.cookie)).json().game.flights as { storm: number }[];
    expect([0, 1]).toContain(vols[0]!.storm);
    t.db.exec('ALTER TABLE flights DROP COLUMN storm');
    t.db.exec(MIGRATIONS.find((m) => m.name === 'la-tempete')!.sql);
    expect((t.db.prepare('SELECT storm FROM flights').get() as { storm: number }).storm).toBe(0);
    await t.app.close();
  });
});

describe('le Grand Blanc — le piano', () => {
  it("cinq sacs : trop pour une Bernache, pas pour deux, ni pour une Bernache à la soute rallongée", async () => {
    expect(contrat('c-piano').bags).toBe(BERNACHE.capacity + 1);
    expect(equip(BERNACHE, ['soute']).capacity).toBe(5);
    const t = await compagnie();
    const une = t.avion('b-1', 'bernache'); const deux = t.avion('b-2', 'bernache'); const rallongee = t.avion('b-3', 'bernache', 'soute');
    const liv = t.pilote('liv'); const evert = t.pilote('evert'); const maud = t.pilote('maud');
    expect((await t.envoyer('c-piano', une, liv)).json().error).toBe('plane_too_small');
    expect((await t.envoyer('c-piano', une, liv, { plane: deux, pilot: evert })).statusCode).toBe(201);
    // Une seule tempête pour tout le convoi : on attend ensemble.
    const convoi = t.db.prepare('SELECT storm, duration_ms FROM flights').all() as { storm: number; duration_ms: number }[];
    expect(convoi).toHaveLength(2);
    expect(convoi[0]).toEqual(convoi[1]);
    expect((await t.envoyer('c-piano', rallongee, maud)).statusCode).toBe(201);
    await t.app.close();
  });
});
