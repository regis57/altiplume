import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sessionCookie, testApp } from './helpers.ts';
import { canLand, incidentRisk } from '../src/game/sim.ts';
import { equip } from '../src/world/pieces.ts';
import { cardRegion, findDestination, findPilot, findPlane, flightDurationMs, localizeWorld, regionDestinations, WORLD } from '../src/world/index.ts';

/** Les Hauts-Plateaux d'Ocre (26 décembre 2026) : l'air rare, trois corniches, et le planeur. */
async function compagnie({ ocre = true } = {}) {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', { email: 'regis@example.test', nickname: 'Régis', locale: 'fr', ageConfirmed: true, acceptTerms: true });
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
  await t.json('POST', '/v1/company', { name: "Les Ailes d'Ocre" }, cookie);
  const db = t.ctx.db;
  db.exec('DELETE FROM company_hand; UPDATE companies SET francs = 20000');
  const id = (db.prepare('SELECT id FROM companies').get() as { id: string }).id;
  const ouvrir = (region: string) => db.prepare('INSERT OR IGNORE INTO company_regions (company_id, region, opened_at) VALUES (?, ?, 0)').run(id, region);
  for (const r of ['cuivre', ...(ocre ? ['ocre'] : [])]) ouvrir(r);
  const state = async () => (await t.json('GET', '/v1/company', undefined, cookie)).json();
  const carte = (card: string) => { db.exec('DELETE FROM company_hand'); db.prepare('INSERT INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, ?)').run(id, card, t.ctx.now()); };
  return {
    ...t, cookie, db, id, state, carte,
    avion: (model: string) => { db.prepare('INSERT INTO company_planes (id, company_id, model, wear, wear_at, acquired_at) VALUES (?, ?, ?, 0, 0, 0)').run(model, id, model); return model; },
    page: (stamp: string) => db.prepare('INSERT OR IGNORE INTO company_stamps (company_id, stamp, earned_at) VALUES (?, ?, 0)').run(id, stamp),
    envoyer: async (card: string, plane: string) => { carte(card); return t.json('POST', '/v1/company/flights', { card, plane, pilot: (await state()).pilots[0].id }, cookie); },
    rentrer: async () => { t.advance(3 * 60 * 60_000); db.exec('UPDATE company_pilots SET fatigue = 0'); return state(); },
    ouvrirRoute: () => t.json('POST', '/v1/company/regions/ocre/open', {}, cookie),
  };
}

const MILAN = findPlane('milan')!; const PIC = findPlane('pic')!;

describe("les Hauts-Plateaux d'Ocre — ce que la région contient", () => {
  it('six escales dont trois corniches, le Milan, 12+1+2+3 cartes, une route depuis la forêt à 18 cachets, deux pilotes', () => {
    const ocre = WORLD.cards.filter((c) => cardRegion(c) === 'ocre');
    const escales = regionDestinations('ocre');
    expect(escales).toHaveLength(6);
    expect(escales.filter((d) => d.runway === 'ledge').map((d) => d.id)).toEqual(['auberge-du-col', 'haute-bergerie', 'table-aux-etoiles']);
    expect(ocre.filter((c) => c.kind === 'contract' && !c.heavy)).toHaveLength(12);
    expect(ocre.filter((c) => c.kind === 'contract' && c.heavy).map((c) => c.id)).toEqual(['c-poele']);
    expect(ocre.filter((c) => c.kind === 'event')).toHaveLength(2);
    expect(ocre.filter((c) => c.kind === 'opportunity')).toHaveLength(3);
    expect(WORLD.regions.find((r) => r.id === 'ocre')!.route).toEqual({ requires: 's-foret', cost: 18 });
    for (const id of ['s-route-ocre', 's-corniche', 's-ocre']) expect(WORLD.stamps.some((s) => s.id === id), id).toBe(true);
    // Une escale se livre avec un avion de la vallée ; deux, avec le Pic et un peu d'allonge ; les corniches, au planeur seul.
    expect(escales.filter((d) => canLand(PIC, d) && d.distance <= PIC.range * 1.2).map((d) => d.id)).toEqual(['pied-du-col', 'roussiere', 'champ-des-vents']);
    for (const d of escales.filter((x) => x.runway === 'ledge')) expect(WORLD.planes.filter((p) => canLand(p, d)).map((p) => p.id), d.id).toEqual(['milan']);
    for (const d of escales) expect(d.distance, d.id).toBeLessThanOrEqual(MILAN.range);
  });

  it('tisse les histoires : le garçon à l\'écharpe rouge, l\'auberge du col, les onze moulins', () => {
    const story = (id: string) => JSON.stringify(findPilot(id)!.story);
    expect(story('basile')).toContain('écharpe rouge');
    expect(findPilot('ilias')!.portrait.fr).toContain('écharpe');
    expect(findDestination('auberge-du-col')!.description.fr).toContain("La mère d'Ilias");
    expect(story('nour')).toContain('onzième');
    expect(findDestination('champ-des-vents')!.description.fr).toContain('Onze moulins');
    expect([findPilot('nour')!.gender, findPilot('basile')!.gender]).toEqual(['f', 'm']);
  });
});

describe("les Hauts-Plateaux d'Ocre — la route", () => {
  it("s'ouvre contre dix-huit cachets, une fois toute la forêt livrée", async () => {
    const t = await compagnie({ ocre: false });
    t.db.exec('UPDATE companies SET stamps = 40');
    expect((await t.ouvrirRoute()).json().error).toBe('route_requires');
    t.page('s-foret'); t.db.exec('UPDATE companies SET stamps = 17');
    expect((await t.ouvrirRoute()).json().error).toBe('not_enough_stamps');
    t.db.exec('UPDATE companies SET stamps = 18');
    const r = await t.ouvrirRoute();
    expect(r.statusCode).toBe(200);
    expect(r.json().regions).toContain('ocre');
    expect(r.json().stamps).toBe(1); // 18 − 18, plus la page « La route du col »
    await t.app.close();
  });
});

describe("les Hauts-Plateaux d'Ocre — le planeur", () => {
  it('se pose sur une corniche, où aucun moteur ne va, et sur toutes les pistes ; ni sur l\'eau, ni dans une clairière', async () => {
    for (const d of WORLD.destinations) expect(canLand(MILAN, d), d.id).toBe(!['water', 'clearing'].includes(d.runway));
    const t = await compagnie();
    const pic = t.avion('pic'); const milan = t.avion('milan');
    expect((await t.envoyer('c-lampe-auberge', pic)).json().error).toBe('needs_glider');
    expect((await t.envoyer('c-garde', milan)).json().error).toBe('needs_clearing_plane');
    expect((await t.envoyer('c-lampe-auberge', milan)).statusCode).toBe(201);
    const album = (await t.rentrer()).album.map((a: { id: string }) => a.id);
    expect(album).toContain('s-corniche');
    expect(album).toContain('s-auberge-du-col');
    await t.app.close();
  });

  it("l'écran annonce les mêmes atterrissages que le serveur, pour chaque avion à chaque escale", async () => {
    // Le client a sa copie de la règle (`packages/client/src/piste.ts`) : on compare les deux.
    const { lands } = (await import(new URL('../../client/src/piste.ts', import.meta.url).href)) as { lands: typeof canLand };
    for (const p of WORLD.planes) for (const d of WORLD.destinations) expect(lands(p, d), `${p.id} à ${d.id}`).toBe(canLand(p, d));
  });

  it("n'a ni cylindres ni réservoir : l'atelier ne lui monte que la soute et le tableau de bord", async () => {
    expect(Object.keys(localizeWorld('fr').planes.find((p) => p.id === 'milan')!.parts)).toEqual(['soute', 'instruments']);
    const t = await compagnie();
    const milan = t.avion('milan');
    t.db.exec("UPDATE company_zones SET level = 3 WHERE zone = 'atelier'");
    const monter = (part: string) => t.json('POST', `/v1/company/planes/${milan}/parts/${part}`, {}, t.cookie);
    for (const part of ['moteur', 'reservoir']) expect((await monter(part)).statusCode, part).toBe(404);
    expect((await t.state()).francs).toBe(20000);
    expect((await monter('soute')).statusCode).toBe(200);
    // La soute rallongée porte seule le poêle, qui demandait deux planeurs.
    expect((await t.envoyer('c-poele', milan)).statusCode).toBe(201);
    await t.app.close();
  });

  it("ne craint pas l'humidité des sous-bois : pas de bougies à mouiller", () => {
    const plan = (model: typeof MILAN, destination: string) => ({
      model: equip(model, []), template: findPilot('prosper')!, plane: { id: 'p', model: model.id, wear: 0 }, destination: findDestination(destination)!,
      pilot: { id: 'x', pilot: 'prosper', affinity: 0, morale: 10, fatigue: 0, fatigue_at: 0, scenes_seen: 0 },
    });
    const midi = Date.UTC(2026, 11, 26, 12);
    const bois = WORLD.destinations.find((d) => d.hazard === 'canopy' && canLand(MILAN, d))!;
    expect(incidentRisk(plan(MILAN, bois.id), midi)).toBeCloseTo(1 - MILAN.reliability, 10);
    expect(incidentRisk(plan(PIC, bois.id), midi)).toBeCloseTo(1.5 * (1 - PIC.reliability), 10);
  });
});

describe("les Hauts-Plateaux d'Ocre — l'air rare", () => {
  it("rallonge d'un quart le vol d'un avion à moteur, pas celui du planeur", async () => {
    const roussiere = findDestination('roussiere')!;
    expect(roussiere.hazard).toBe('altitude');
    for (const [model, facteur] of [[PIC, 1.25], [MILAN, 1]] as const) {
      const t = await compagnie();
      expect((await t.envoyer('c-poulie', t.avion(model.id))).statusCode).toBe(201);
      const { duration_ms, incident } = t.db.prepare('SELECT duration_ms, incident FROM flights').get() as { duration_ms: number; incident: number };
      const juste = Math.round(flightDurationMs(roussiere, model) * facteur);
      expect(duration_ms, model.id).toBe(incident ? Math.round(juste * 1.3) : juste);
      await t.app.close();
    }
  });
});

describe('la scène — chaque avion du monde a son dessin', () => {
  const lire = (f: string) => readFileSync(new URL(`../../client/${f}`, import.meta.url), 'utf8');
  it("un avion acheté se voit sur le terrain : une silhouette par modèle, et la règle qui la montre", () => {
    const page = lire('src/pages/aerodrome.html'); const css = lire('public/styles.css');
    for (const p of WORLD.planes) {
      expect(page, p.id).toContain(`modele-${p.id}"`);
      expect(css, p.id).toContain(`.scene .place[data-modele='${p.id}'] .modele-${p.id}`);
    }
  });
});
