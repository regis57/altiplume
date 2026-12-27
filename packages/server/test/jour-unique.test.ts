import { describe, expect, it } from 'vitest';
import { openDatabase } from '../src/db/database.ts';
import { findCompanyByPlayer, foundCompany } from '../src/db/repos/companies.ts';
import { HAND_SIZE, listHand, offDeck, settle } from '../src/game/sim.ts';
import { findCard, WORLD } from '../src/world/index.ts';
import type { ContractCard } from '../src/world/types.ts';

/**
 * Un jour unique ne revient pas (27 décembre 2026) : dans une partie de 240 jours, le même
 * marchand rendait dix-huit fois le même ocre rouge « avant la noce de sa fille », et la moufle
 * gauche retrouvait neuf fois la droite. Livrée, une telle carte ne se tire plus.
 */
const CONTRATS = WORLD.cards.filter((c): c is ContractCard => c.kind === 'contract');
const uniques = CONTRATS.filter((c) => c.once);
const JOUR = 86_400_000;

describe('les cartes qui racontent un jour unique', () => {
  it('ne sont ni la ligne régulière, ni une carte de saison', () => {
    expect(uniques).toHaveLength(20);
    expect(uniques.filter((c) => c.standing || c.season).map((c) => c.id)).toEqual([]);
  });

  it("une histoire qui se compte en années n'arrive qu'une fois", () => {
    const annees = CONTRATS.filter((c) => / ans\b/.test(c.text.fr) || / years\b/.test(c.text.en));
    expect(annees.map((c) => c.id)).toEqual(expect.arrayContaining(['c-registre', 'c-miroir', 'c-beau-fixe', 'c-moufle-gauche', 'c-trois-ans']));
    expect(annees.filter((c) => !c.once).map((c) => c.id)).toEqual([]);
  });

  it('une cargaison qui a sa propre page dans l\'album est de celles-là', () => {
    for (const c of CONTRATS.filter((x) => x.stamp || x.requires)) expect(c.once, c.id).toBe(true);
  });

  it('chaque escale garde du courrier toute l\'année, et le fret lourd revient', () => {
    const reste = CONTRATS.filter((c) => !c.once && !c.season && !c.standing);
    for (const d of WORLD.destinations) expect(reste.some((c) => c.destination === d.id), d.id).toBe(true);
    expect(reste.filter((c) => c.heavy).map((c) => c.id)).toEqual(['c-farine', 'c-sel-gris', 'c-treuil']);
  });
});

/** Une compagnie qui va partout, dont on vide la main chaque jour ; `jours` rend tout ce qui s'y est tiré. */
function compagnie() {
  const db = openDatabase({ path: ':memory:' });
  let now = Date.UTC(2026, 11, 27, 12);
  db.prepare("INSERT INTO players (id, email, nickname, nickname_key, locale, age_confirmed, terms_version, terms_accepted_at, created_at, last_seen_at) VALUES ('j', 'j@example.test', 'j', 'j', 'fr', 1, 'x', 0, 0, 0)").run();
  foundCompany(db, 'j', 'Brume & Cie', now);
  const company = findCompanyByPlayer(db, 'j')!;
  const run = (sql: string, ...args: (string | number)[]) => db.prepare(sql).run(...args);
  for (const { id } of WORLD.regions) run('INSERT OR IGNORE INTO company_regions (company_id, region, opened_at) VALUES (?, ?, 0)', company.id, id);
  for (const { id } of WORLD.stamps) run('INSERT OR IGNORE INTO company_stamps (company_id, stamp, earned_at) VALUES (?, ?, 0)', company.id, id);
  run("UPDATE company_zones SET level = 3 WHERE zone = 'runway'");
  for (const { id } of WORLD.planes) run('INSERT INTO company_planes (id, company_id, model, wear, acquired_at) VALUES (?, ?, ?, 0, 0)', `av-${id}`, company.id, id);
  const { id: pilote } = db.prepare('SELECT id FROM company_pilots').get() as { id: string };
  for (const { id } of WORLD.pilots) run('INSERT INTO company_pilots (id, company_id, pilot, hired_at) SELECT ?, ?, ?, 0 WHERE NOT EXISTS (SELECT 1 FROM company_pilots WHERE pilot = ?)', `pi-${id}`, company.id, id, id);
  /** Un vol rentré et encaissé, comme `settle` le laisse. */
  const livrer = (card: string) => run(`INSERT INTO flights (id, company_id, card, plane_id, pilot_id, destination, departed_at, duration_ms, deadline_at, reward, bonus, incident, settled_at)
    VALUES (?, ?, ?, 'av-bernache', ?, ?, 0, 60000, 60000, 0, 0, 0, 1)`, `v-${card}`, company.id, card, pilote, (findCard(card) as ContractCard).destination);
  const jours = (n: number) => Array.from({ length: n }, () => {
    run('DELETE FROM company_hand');
    now += JOUR;
    settle(db, company, 'j', now);
    return listHand(db, company.id).map((h) => h.card);
  }).flat();
  return { db, id: company.id, run, livrer, jours, now: () => now };
}

describe('dans le jeu', () => {
  it("une fois livrées, elles ne se tirent plus ; celles qu'on n'a pas livrées passent encore", () => {
    const t = compagnie();
    const vues = (n: number) => { const tirees = new Set(t.jours(n)); return uniques.filter((c) => tirees.has(c.id)).map((c) => c.id); };
    // Sans les livrer, en huit mois, presque toutes passent.
    expect(vues(240).length).toBeGreaterThanOrEqual(15);
    const [livrees, restent] = [uniques.slice(0, 10), uniques.slice(10)];
    for (const c of livrees) t.livrer(c.id);
    const apres = vues(240);
    expect(apres.filter((id) => livrees.some((c) => c.id === id))).toEqual([]);
    expect(apres.length).toBeGreaterThanOrEqual(restent.length - 3);
  });

  it('une carte en vol ne se tire pas, unique ou non ; livrée, celle qui recommence revient', () => {
    const t = compagnie();
    t.livrer('c-balais'); t.livrer('c-piano');
    expect(offDeck(t.db, t.id)).toEqual(['c-piano']);
    t.run('UPDATE flights SET settled_at = NULL, departed_at = ?', t.now());
    expect(offDeck(t.db, t.id).sort()).toEqual(['c-balais', 'c-piano']);
  });

  it('toutes livrées, le tirage reste plein : quatre cartes par jour', () => {
    const t = compagnie();
    for (const c of uniques) t.livrer(c.id);
    const vues = t.jours(40);
    expect(vues.length).toBeGreaterThanOrEqual(40 * 4);
    expect(vues.length).toBeLessThanOrEqual(40 * HAND_SIZE);
    expect(vues.filter((c) => uniques.some((u) => u.id === c))).toEqual([]);
  });
});
