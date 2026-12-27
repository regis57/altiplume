import { describe, expect, it } from 'vitest';
import { sessionCookie, testApp } from './helpers.ts';
import { canLand, resaleValue } from '../src/game/sim.ts';
import { findPlane, regionDestinations, WORLD } from '../src/world/index.ts';

/**
 * Le hangar ne ferme plus aucune région (26 décembre 2026). Il s'arrêtait à trois places et
 * un avion ne se cédait pas : rempli sans Pic, il ne finissait jamais la Forêt de Cuivre.
 */
async function compagnie({ hangar = 3, runway = 3, ponton = 1 } = {}) {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', { email: 'regis@example.test', nickname: 'Régis', locale: 'fr', ageConfirmed: true, acceptTerms: true });
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
  await t.json('POST', '/v1/company', { name: 'Les Ailes du Hangar' }, cookie);
  const db = t.ctx.db;
  db.exec('DELETE FROM company_hand; UPDATE companies SET francs = 5000');
  for (const [zone, level] of Object.entries({ hangar, runway, ponton })) db.prepare('UPDATE company_zones SET level = ? WHERE zone = ?').run(level, zone);
  const id = (db.prepare('SELECT id FROM companies').get() as { id: string }).id;
  const state = async () => (await t.json('GET', '/v1/company', undefined, cookie)).json();
  const main = (card: string) => { db.exec('DELETE FROM company_hand'); db.prepare('INSERT INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, ?)').run(id, card, t.ctx.now()); };
  return {
    ...t, cookie, db, state,
    grive: (await state()).planes[0].id as string,
    avion: (model: string, n = 1) => { const plane = `${model}-${n}`; db.prepare('INSERT INTO company_planes (id, company_id, model, wear, wear_at, acquired_at) VALUES (?, ?, ?, 0, 0, 0)').run(plane, id, model); return plane; },
    ceder: (plane: string) => t.json('POST', `/v1/company/planes/${plane}/cede`, {}, cookie),
    acheter: async (card: string) => { main(card); return t.json('POST', `/v1/company/cards/${card}/play`, {}, cookie); },
    envoyer: async (card: string, plane: string) => { main(card); return t.json('POST', '/v1/company/flights', { card, plane, pilot: (await state()).pilots[0].id }, cookie); },
  };
}

const places = (zone: 'hangar' | 'ponton') => Math.max(...WORLD.zones.find((z) => z.id === zone)!.levels.map((l) => (zone === 'ponton' ? l.seaplanes : l.planes) ?? 0));

describe('le hangar — une place pour chaque avion du jeu', () => {
  it('au dernier niveau, tous les avions de terre y tiennent, et tous les hydravions au ponton', () => {
    // Un avion ajouté au monde sans sa place refermerait une région : ce test le dira.
    expect(places('hangar')).toBeGreaterThanOrEqual(WORLD.planes.filter((p) => p.runway !== 'water').length);
    expect(places('ponton')).toBeGreaterThanOrEqual(WORLD.planes.filter((p) => p.runway === 'water').length);
  });

  it('le quatrième niveau : six places, 2 800 F, le même entretien', () => {
    const levels = WORLD.zones.find((z) => z.id === 'hangar')!.levels;
    expect(levels.map((l) => [l.cost, l.planes])).toEqual([[0, 1], [700, 2], [1400, 3], [2800, 6]]);
    expect(levels[3]!.maintenance).toBe(levels[2]!.maintenance);
  });

  it('un hangar plein sans Pic : la carte est refusée, puis passe une fois un avion cédé', async () => {
    const t = await compagnie();
    const deuxieme = t.avion('grive'); t.avion('martinet');
    // La Forêt demande le Pic : trois de ses escales sont des clairières, où lui seul se pose.
    const clairieres = regionDestinations('cuivre').filter((d) => d.runway === 'clearing');
    expect(clairieres.every((d) => WORLD.planes.filter((p) => canLand(p, d)).map((p) => p.id).join() === 'pic')).toBe(true);
    expect((await t.acheter('o-pic')).json().error).toBe('hangar_full');
    expect((await t.ceder(deuxieme)).statusCode).toBe(200);
    expect((await t.acheter('o-pic')).statusCode).toBe(200);
    expect((await t.state()).planes.map((p: { model: string }) => p.model).sort()).toEqual(['grive', 'martinet', 'pic']);
    await t.app.close();
  });

  it('un ponton tenu par deux Sternes : en céder une laisse venir le Goéland', async () => {
    const t = await compagnie({ ponton: 3 });
    t.db.exec('UPDATE companies SET francs = 9000');
    const une = t.avion('sterne', 1); t.avion('sterne', 2);
    expect((await t.acheter('o-goeland')).json().error).toBe('no_pontoon');
    expect((await t.ceder(une)).statusCode).toBe(200);
    expect((await t.acheter('o-goeland')).statusCode).toBe(200);
    await t.app.close();
  });
});

describe('céder un avion', () => {
  it("rapporte la moitié du prix neuf, l'écrit au livre de bord, et ne paie qu'une fois", async () => {
    const t = await compagnie();
    const heron = t.avion('heron');
    expect((await t.state()).planes.find((p: { id: string }) => p.id === heron).resale).toBe(3250);
    const r = await t.ceder(heron);
    expect(r.statusCode).toBe(200);
    expect(r.json().francs).toBe(8250);
    expect(r.json().planes).toHaveLength(1);
    expect(r.json().logbook[0]).toMatchObject({ kind: 'cede.plane', francs: 3250, ref: 'heron' });
    // La même requête, rejouée : l'avion n'est plus là, la caisse ne bouge pas.
    expect((await t.ceder(heron)).statusCode).toBe(404);
    expect((await t.state()).francs).toBe(8250);
    await t.app.close();
  });

  it("compte aussi la moitié du prix de ses pièces, qui partent avec lui", async () => {
    const t = await compagnie();
    const heron = t.avion('heron');
    // Une soute de Héron : 35 % de 6 500 F, soit 2 280 F à dix francs près.
    t.db.prepare("INSERT INTO company_plane_parts (plane_id, part, fitted_at) VALUES (?, 'soute', 0)").run(heron);
    expect((await t.state()).planes.find((p: { id: string }) => p.id === heron).resale).toBe(4390);
    expect((await t.ceder(heron)).json().francs).toBe(5000 + 4390);
    expect((t.db.prepare('SELECT COUNT(*) AS n FROM company_plane_parts').get() as { n: number }).n).toBe(0);
    await t.app.close();
  });

  it("n'enrichit jamais : aucune carte d'occasion ne coûte moins que ce qu'on en tirerait", () => {
    const cartes = WORLD.cards.flatMap((c) => (c.kind === 'opportunity' && c.offer.type === 'plane' ? [c.offer] : []));
    expect(cartes.length).toBeGreaterThanOrEqual(6);
    for (const o of cartes) expect(resaleValue(findPlane(o.model)!), o.model).toBeLessThan(o.price);
  });

  it("garde toujours un avion pour la ligne régulière : une compagnie n'est jamais clouée au sol", async () => {
    const t = await compagnie();
    // La seule Grive : le bouton n'est pas proposé, et le serveur refuse.
    expect((await t.state()).planes[0].resale).toBeNull();
    expect((await t.ceder(t.grive)).json().error).toBe('last_plane');
    // Un Héron ne se pose pas sur la piste courte de Pont-de-Brume : la Grive reste, lui peut partir.
    const heron = t.avion('heron');
    const resale = async () => Object.fromEntries((await t.state()).planes.map((p: { model: string; resale: number | null }) => [p.model, p.resale]));
    expect(await resale()).toEqual({ grive: null, heron: 3250 });
    expect((await t.ceder(t.grive)).json().error).toBe('last_plane');
    // Avec un Pic, qui s'y pose, la Grive peut partir à son tour ; puis le Pic devient le dernier.
    t.avion('pic');
    expect(await resale()).toEqual({ grive: 900, heron: 3250, pic: 1840 });
    expect((await t.ceder(t.grive)).statusCode).toBe(200);
    expect(await resale()).toEqual({ heron: 3250, pic: null });
    expect((await t.ceder(heron)).statusCode).toBe(200);
    await t.app.close();
  });

  it("ne cède pas un avion en vol ; une fois rentré, si — et le vol reste au livre de bord", async () => {
    const t = await compagnie();
    const pic = t.avion('pic');
    expect((await t.envoyer('c-journal', pic)).statusCode).toBe(201);
    expect((await t.ceder(pic)).json().error).toBe('plane_busy');
    t.advance(4 * 60 * 60_000);
    const r = await t.ceder(pic);
    expect(r.statusCode).toBe(200);
    // L'arrivée, encaissée au passage, dit encore quel avion l'a faite.
    expect(r.json().news.find((n: { kind: string }) => n.kind === 'flight.arrived')).toMatchObject({ plane: 'pic' });
    expect(r.json().logbook.some((l: { kind: string }) => l.kind === 'flight.arrived')).toBe(true);
    expect((await t.state()).planes).toHaveLength(1);
    await t.app.close();
  });

  it("ne touche pas à l'avion d'une autre compagnie", async () => {
    const t = await compagnie();
    const pic = t.avion('pic');
    await t.json('POST', '/v1/auth/register', { email: 'autre@example.test', nickname: 'Garance', locale: 'fr', ageConfirmed: true, acceptTerms: true });
    const autre = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
    await t.json('POST', '/v1/company', { name: 'Une Autre Compagnie' }, autre);
    expect((await t.json('POST', `/v1/company/planes/${pic}/cede`, {}, autre)).statusCode).toBe(404);
    expect((await t.json('POST', `/v1/company/planes/${pic}/cede`, {})).statusCode).toBe(401);
    expect((await t.state()).planes).toHaveLength(2);
    await t.app.close();
  });
});
