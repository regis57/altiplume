import { describe, expect, it } from 'vitest';
import { openDatabase } from '../src/db/database.ts';
import { findCompanyByPlayer, foundCompany } from '../src/db/repos/companies.ts';
import { DAILY_DRAW, drawCards, HAND_SIZE, listHand, planesAwaited, settle, type Fleet } from '../src/game/sim.ts';
import { makeRng } from '../src/sim/rng.ts';
import { cardRegion, findCard, findPlane, localizeWorld, WORLD } from '../src/world/index.ts';
import { equip, PARTS, partFits } from '../src/world/pieces.ts';
import type { RegionId } from '../src/world/types.ts';
import { sessionCookie, testApp } from './helpers.ts';

/**
 * La place attend son avion (27 décembre 2026) : l'avion que demande « Le cap » se présente
 * au tirage qui suit, dès que sa place et sa piste sont prêtes. Avant, il ne venait que par
 * chance : l'argent et la place prêts, le Milan se faisait attendre un mois en moyenne.
 */
const GRAINES = 400;
const TOUTES: RegionId[] = WORLD.regions.map((r) => r.id);
const livrees = (...regions: RegionId[]) => WORLD.destinations.filter((d) => regions.includes(d.region)).map((d) => `s-${d.id}`);
const vendu = (id: string) => { const c = findCard(id); return c?.kind === 'opportunity' && c.offer.type === 'plane' ? c.offer.model : null; };

/** Une flotte comme `companyFleet` la rend : les places libres et la piste se lisent dans les niveaux. */
function flotte(avions: readonly string[], niveaux: Record<string, number> = {}, { pilots = avions.length, reach = 1, pieces = [] as readonly (readonly string[])[] } = {}): Fleet {
  const planes = avions.map((id, k) => equip(findPlane(id)!, pieces[k] ?? []));
  const niveau = (zone: string) => WORLD.zones.find((z) => z.id === zone)!.levels.find((l) => l.level === (niveaux[zone] ?? 1));
  const surEau = planes.filter((m) => m.runway === 'water').length;
  return {
    planes, pilots, reach, levels: niveaux, home: niveau('runway')!.runway!,
    noRoom: { hangar: planes.length - surEau >= (niveau('hangar')?.planes ?? 0), ponton: surEau >= (niveau('ponton')?.seaplanes ?? 0) },
  };
}
const tirages = (f: Fleet, regions: RegionId[], album: readonly string[] = [], main: readonly string[] = []) =>
  Array.from({ length: GRAINES }, (_, graine) => drawCards(makeRng(graine), main, 1, DAILY_DRAW, regions, album, 'automne', f));
const part = (tous: string[][], model: string) => tous.filter((t) => t.some((c) => vendu(c) === model)).length / GRAINES;

describe('la place attend son avion', () => {
  it("une seule Grive, une place libre au hangar : la Grive d'occasion est de chaque tirage", () => {
    expect(part(tirages(flotte(['grive'], { hangar: 2 }), ['brume']), 'grive')).toBe(1);
    // Sans la place, elle ne vient pas du tout ; à deux avions, elle redevient une carte ordinaire.
    expect(part(tirages(flotte(['grive']), ['brume']), 'grive')).toBe(0);
    expect(planesAwaited(flotte(['grive', 'grive'], { hangar: 3 }), ['brume'], [], [])).toEqual([]);
    const ordinaire = part(tirages(flotte(['grive', 'grive'], { hangar: 3 }), ['brume']), 'grive');
    expect(ordinaire).toBeGreaterThan(0.05);
    expect(ordinaire).toBeLessThan(0.25);
  });

  it("chaque avion d'une région se présente dès que sa place et sa piste sont prêtes, pas avant", () => {
    const cas: [string, string[], Record<string, number>, RegionId[], RegionId[]][] = [
      ['sterne', ['grive', 'grive'], { ponton: 2 }, ['brume', 'saline'], []],
      ['pic', ['grive', 'grive'], { hangar: 3 }, ['brume', 'cuivre'], []],
      ['goeland', ['grive', 'grive', 'sterne'], { ponton: 3 }, ['brume', 'saline', 'archipel'], ['saline']],
      ['milan', ['grive', 'grive', 'pic'], { hangar: 4 }, ['brume', 'cuivre', 'ocre'], ['cuivre']],
      ['bernache', ['grive', 'heron'], { hangar: 3, runway: 3, atelier: 3 }, ['brume', 'cuivre', 'ocre', 'verre'], ['cuivre', 'ocre']],
    ];
    for (const [model, avions, niveaux, regions, faites] of cas) {
      const album = livrees('brume', ...faites);
      expect(part(tirages(flotte(avions, niveaux), regions, album), model), model).toBe(1);
      // Sans sa place, sa carte ne vient jamais ; en main, il n'en vient pas d'autre d'office.
      const zone = findPlane(model)!.runway === 'water' ? 'ponton' : 'hangar';
      expect(part(tirages(flotte(avions, { ...niveaux, [zone]: niveaux[zone]! - 1 }), regions, album), model), `${model}, sans place`).toBe(0);
      const carte = WORLD.cards.find((c) => vendu(c.id) === model)!.id;
      expect(planesAwaited(flotte(avions, niveaux), regions, album, [carte]), `${model}, en main`).toEqual([]);
    }
    // La Bernache a besoin de la grande piste : sur la piste roulée, elle peut venir par chance, pas d'office.
    expect(planesAwaited(flotte(['grive', 'heron'], { hangar: 3, runway: 2, atelier: 3 }), ['brume', 'cuivre', 'ocre', 'verre'], livrees('brume', 'cuivre', 'ocre'), [])).toEqual([]);
  });

  it("une fois ses escales livrées, l'avion n'est plus attendu", () => {
    const f = flotte(['grive', 'grive'], { ponton: 2 });
    expect(planesAwaited(f, ['brume', 'saline'], livrees('brume'), [])).toEqual(['sterne']);
    expect(planesAwaited(f, ['brume', 'saline'], livrees('brume', 'saline'), [])).toEqual([]);
  });

  it("un réservoir d'aile moins cher qu'un avion : aucun avion n'est attendu", () => {
    // Marais-Blanc, hors de portée de la Grive : l'atelier et un réservoir coûtent moins qu'un Martinet.
    const reste = livrees('brume', 'saline').filter((s) => s !== 's-marais-blanc');
    expect(planesAwaited(flotte(['grive', 'grive'], { hangar: 3, runway: 2 }), ['brume', 'saline'], reste, [])).toEqual([]);
  });

  it("deux avions attendus : un par tirage, chacun a sa chance, et l'autre vient quand le premier est en main", () => {
    const f = flotte(['grive', 'grive'], { hangar: 3, ponton: 2 });
    const regions: RegionId[] = ['brume', 'saline', 'cuivre'];
    const album = livrees('brume');
    expect(planesAwaited(f, regions, album, [])).toEqual(['pic', 'sterne']);
    const tous = tirages(f, regions, album);
    expect(tous.every((t) => ['pic', 'sterne'].includes(vendu(t[0]!)!))).toBe(true);
    const pic = tous.filter((t) => vendu(t[0]!) === 'pic').length / GRAINES;
    expect(pic).toBeGreaterThan(0.42);
    expect(pic).toBeLessThan(0.58);
    expect(tirages(f, regions, album, ['o-pic']).every((t) => vendu(t[0]!) === 'sterne')).toBe(true);
  });

  it("le pilote attendu passe devant, l'avion vient juste après, et le tirage garde ses quatre cartes", () => {
    for (const t of tirages(flotte(['grive', 'grive'], { hangar: 3 }, { pilots: 1 }), ['brume', 'cuivre'], livrees('brume'))) {
      expect(t).toHaveLength(DAILY_DRAW);
      const [pilote, avion] = t.map((id) => findCard(id)!);
      expect(pilote?.kind === 'opportunity' && pilote.offer.type).toBe('pilot');
      expect(vendu(avion!.id)).toBe('pic');
    }
  });

  it('sans les niveaux des zones (anciens appels), rien ne change', () => {
    const { planes, pilots, reach } = flotte(['grive'], { hangar: 2 });
    expect(planesAwaited({ planes, pilots, reach }, ['brume'], [], [])).toEqual([]);
    expect(planesAwaited(undefined, ['brume'], [], [])).toEqual([]);
  });
});

describe('la place attend son avion, au tirage du jour', () => {
  const DAY = 86_400_000;
  const T0 = Date.UTC(2026, 11, 27, 17, 0);

  /** Une compagnie neuve : une Grive, Prosper, la main vide, et la deuxième place du hangar si on veut. */
  function compagnie(joueur: string, hangar = 2) {
    const db = openDatabase({ path: ':memory:' });
    db.prepare('INSERT INTO players (id, email, nickname, nickname_key, locale, age_confirmed, terms_version, terms_accepted_at, created_at, last_seen_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .run(joueur, `${joueur}@example.test`, joueur, joueur, 'fr', 1, 'x', T0, T0, T0);
    const id = foundCompany(db, joueur, 'Les Deux Places', T0).id;
    settle(db, findCompanyByPlayer(db, joueur)!, joueur, T0);
    db.prepare('DELETE FROM company_hand WHERE company_id = ?').run(id);
    db.prepare("UPDATE company_zones SET level = ? WHERE company_id = ? AND zone = 'hangar'").run(hangar, id);
    const main = () => listHand(db, id).map((h) => h.card);
    return { db, id, main, settle: (now: number) => settle(db, findCompanyByPlayer(db, joueur)!, joueur, now) };
  }

  it("la place bâtie, la carte de la Grive est là le lendemain, pour tout le monde", () => {
    for (let n = 0; n < 30; n += 1) {
      const c = compagnie(`patiente-${n}`);
      c.settle(T0 + DAY);
      expect(c.main(), `joueuse ${n}`).toContain('o-grive');
      // Sans la place, personne ne la voit passer.
      const sans = compagnie(`sans-place-${n}`, 1);
      sans.settle(T0 + DAY);
      expect(sans.main(), `joueuse ${n}, sans place`).not.toContain('o-grive');
    }
  });

  it("une main pleine ne reçoit toujours rien ; la première place libérée est pour l'avion", () => {
    const c = compagnie('main-pleine');
    const contrats = WORLD.cards.filter((k) => k.kind === 'contract' && !k.standing && !k.heavy && !k.season && cardRegion(k) === 'brume').map((k) => k.id).slice(0, HAND_SIZE);
    for (const card of contrats) c.db.prepare('INSERT INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, ?)').run(c.id, card, T0);
    c.settle(T0 + DAY);
    expect(c.main()).not.toContain('o-grive');
    c.db.prepare('DELETE FROM company_hand WHERE company_id = ? AND card = ?').run(c.id, contrats[0]!);
    c.settle(T0 + 2 * DAY);
    expect(c.main()).toHaveLength(HAND_SIZE);
    expect(c.main()).toContain('o-grive');
  });

  it("le navigateur reçoit les avions attendus, et ce qu'il annonce arrive", async () => {
    const t = await testApp();
    await t.json('POST', '/v1/auth/register', { email: 'attente@example.test', nickname: 'Attente', locale: 'fr', ageConfirmed: true, acceptTerms: true });
    const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
    await t.json('POST', '/v1/company', { name: 'La Place Libre' }, cookie);
    const vue = async () => (await t.json('GET', '/v1/company', undefined, cookie)).json() as { awaitedPlanes: string[]; hand: { card: string }[] };
    expect((await vue()).awaitedPlanes).toEqual([]);
    t.ctx.db.exec('UPDATE companies SET francs = 700; DELETE FROM company_hand');
    const bati = await t.json('POST', '/v1/company/zones/hangar/upgrade', { level: 2 }, cookie);
    expect(bati.statusCode, bati.body).toBe(200);
    expect((await vue()).awaitedPlanes).toEqual(['grive']);
    t.advance(DAY);
    const demain = await vue();
    expect(demain.hand.map((h) => h.card)).toContain('o-grive');
    expect(demain.awaitedPlanes).toEqual([]);
    await t.app.close();
  });
});

describe('le bronze et la cloche attendent leur page', () => {
  it("tout livré, la cloche vient presque trois fois plus souvent tant que sa page manque", () => {
    // La Sterne n'atteint Sainte-Lueur qu'avec un pilote de Longues routes ; à deux avec le Goéland, elles portent la cloche.
    const f = flotte(['grive', 'heron', 'pic', 'sterne', 'goeland', 'bernache'], { hangar: 4, ponton: 3, runway: 3 }, { reach: 1.2 });
    const album = [...livrees(...TOUTES), 's-fonderie'];
    // Une carte rare : deux mille tirages, pour que la mesure tienne.
    const jours = (a: readonly string[]) => Array.from({ length: 5 * GRAINES }, (_, graine) => drawCards(makeRng(graine), [], 1, DAILY_DRAW, TOUTES, a, 'automne', f)).filter((t) => t.includes('c-cloche')).length;
    const avant = jours([...album, 's-cloche']);
    const pendant = jours(album);
    expect(avant).toBeGreaterThan(20);
    expect(pendant / avant).toBeGreaterThan(2);
  });
});

describe("l'écran et le serveur attendent le même avion", () => {
  /** `blockers` : absent quand tout est livré (`done`). */
  interface Cap { kind: string; blockers?: { plane: string | null; works: { work: string }[] }[] }
  it('sur des milliers de compagnies tirées au hasard', async () => {
    const { nextCap } = (await import(new URL('../../client/src/cap.ts', import.meta.url).href)) as { nextCap: (world: unknown, company: unknown) => Cap };
    const w = localizeWorld('fr');
    const rng = makeRng(27122026);
    const un = (n: number) => Math.floor(rng() * n);
    let attendus = 0;
    for (let n = 0; n < 3000; n += 1) {
      const regions = n % 4 === 0 ? TOUTES : TOUTES.filter((r) => r === 'brume' || rng() < 0.6);
      const niveaux = Object.fromEntries(WORLD.zones.map((z) => [z.id, 1 + un(z.levels.length)]));
      const album = WORLD.destinations.filter((d) => regions.includes(d.region) && rng() < 0.6).map((d) => `s-${d.id}`);
      const modeles = Array.from({ length: 1 + un(7) }, () => WORLD.planes[un(WORLD.planes.length)]!);
      const pieces = modeles.map((m) => PARTS.filter((p) => partFits(m, p) && rng() < 0.2).map((p) => p.id));
      const pilotes = WORLD.pilots.filter(() => rng() < 0.15);
      const longues = pilotes.some((p) => p.traits.includes('longhaul'));
      const main = WORLD.cards.filter((c) => vendu(c.id) !== null && rng() < 0.05).map((c) => c.id);
      const fleet = flotte(modeles.map((m) => m.id), niveaux, { reach: longues ? WORLD.traits.find((x) => x.id === 'longhaul')!.effects.range! : 1, pieces });

      // Le cap ne regarde qu'une région, celle qui ouvre la prochaine route ; toutes les routes
      // ouvertes, il les liste toutes ensemble. Sans route à ouvrir, il fait de même : on lui
      // montre donc chaque région seule, ou toutes, comme le serveur les compte.
      const compagnie = {
        stamps: 0, regions, album: album.map((id) => ({ id })), zones: niveaux, pilots: pilotes.map((p) => ({ pilot: p.id })),
        planes: fleet.planes.map((m, k) => ({ model: m.id, range: m.range, parts: pieces[k] })),
      };
      const groupes = regions.length === TOUTES.length ? [regions] : regions.map((r) => [r]);
      const blocages = groupes.flatMap((g) => nextCap({ ...w, regions: w.regions.filter((r) => g.includes(r.id)).map((r) => ({ id: r.id, page: r.page })) }, compagnie).blockers ?? []);
      const pret = (b: NonNullable<Cap['blockers']>[number]) => b.plane !== null && b.works.every((x) => x.work === 'workshop');
      const prets = blocages.filter(pret).map((b) => b.plane!);
      if (modeles.length === 1 && !fleet.noRoom!.hangar) prets.push('grive');
      const ecran = [...new Set(prets)].filter((m) => !main.some((id) => vendu(id) === m)).sort();
      const serveur = planesAwaited(fleet, regions, album, main);
      const cas = JSON.stringify({ regions, niveaux, avions: modeles.map((m) => m.id), pieces, longues, main, album });
      expect([...serveur].sort(), cas).toEqual(ecran);
      // Et la fiche telle que l'écran la calcule, sur le vrai monde : aucun avion qu'elle demande n'est oublié.
      for (const b of (nextCap(w, compagnie).blockers ?? []).filter(pret)) expect([...serveur, ...main.map((id) => vendu(id))], cas).toContain(b.plane);
      // Et ce que le serveur attend, le tirage l'apporte : sa carte est toujours dans le paquet.
      if (serveur.length > 0) {
        attendus += 1;
        const [carte] = drawCards(makeRng(n), main, 1, DAILY_DRAW, regions, album, 'automne', { ...fleet, pilots: modeles.length });
        expect(serveur, `${carte}`).toContain(vendu(carte!));
      }
    }
    expect(attendus).toBeGreaterThan(300);
  });
});
