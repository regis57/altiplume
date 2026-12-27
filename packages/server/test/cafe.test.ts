import { describe, expect, it } from 'vitest';
import { sessionCookie, testApp } from './helpers.ts';
import { MIGRATIONS } from '../src/db/migrations.ts';
import { findPilot, localizeWorld, stampValue, WORLD } from '../src/world/index.ts';
import { EVENING_AFFINITY } from '../src/world/soirees.ts';

/**
 * Le café (26 décembre 2026) : on y choisit qui on embauche, on s'y remet d'un mauvais
 * vol, et le soir, les pilotes s'y parlent.
 */
async function compagnie() {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', { email: 'regis@example.test', nickname: 'Régis', locale: 'fr', ageConfirmed: true, acceptTerms: true });
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
  await t.json('POST', '/v1/company', { name: 'Brume & Cie' }, cookie);
  const db = t.ctx.db;
  const id = (db.prepare('SELECT id FROM companies').get() as { id: string }).id;
  return {
    ...t, cookie, db, id,
    state: async () => (await t.json('GET', '/v1/company', undefined, cookie)).json(),
    cafe: (level: number) => { db.prepare("UPDATE company_zones SET level = ? WHERE zone = 'cafe'").run(level); },
    carte: (card: string) => { db.prepare('INSERT OR IGNORE INTO company_hand (company_id, card, drawn_at) VALUES (?, ?, ?)').run(id, card, t.ctx.now()); },
    jouer: async (card: string, body: Record<string, string> = {}) => t.json('POST', `/v1/company/cards/${card}/play`, body, cookie),
    embaucher: (pilot: string, affinity = 0) => { db.prepare('INSERT INTO company_pilots (id, company_id, pilot, affinity, morale, fatigue, hired_at) VALUES (?, ?, ?, ?, 10, 0, ?)').run(`x-${pilot}`, id, pilot, affinity, t.ctx.now()); },
    soiree: async (evening: string, locale = 'fr') => t.json('GET', `/v1/company/evenings/${evening}?locale=${locale}`, undefined, cookie),
  };
}

const LISTE = WORLD.pilots.map((p) => p.id);

describe('le café : qui on embauche', () => {
  it('fait passer un pilote, puis deux, puis trois, dans l\'ordre de la liste', async () => {
    const t = await compagnie();
    for (const [level, count] of [[1, 1], [2, 2], [3, 3]] as const) {
      t.cafe(level);
      expect((await t.state()).candidates).toEqual(LISTE.slice(1, 1 + count));
    }
    await t.app.close();
  });

  it('embauche le pilote choisi, et lui seul ; les autres repassent', async () => {
    const t = await compagnie();
    t.cafe(3); t.carte('o-pilote');
    const r = await t.jouer('o-pilote', { choice: LISTE[3]! });
    expect(r.statusCode).toBe(200);
    expect(r.json().ref).toBe(LISTE[3]);
    expect(r.json().pilots.map((p: { pilot: string }) => p.pilot).sort()).toEqual(['prosper', LISTE[3]].sort());
    expect(r.json().candidates).toEqual([LISTE[1], LISTE[2], LISTE[4]]);
    await t.app.close();
  });

  it('refuse un pilote qui ne passe pas, garde la carte, et sans choix prend le premier', async () => {
    const t = await compagnie();
    t.cafe(2); t.carte('o-pilote');
    for (const choice of [LISTE[3]!, 'prosper', 'licorne']) {
      const r = await t.jouer('o-pilote', { choice });
      expect(r.statusCode).toBeGreaterThanOrEqual(400);
      expect(r.json().error).toBe('pilot_gone');
    }
    const s = await t.state();
    expect(s.pilots).toHaveLength(1);
    expect(s.hand.map((h: { card: string }) => h.card)).toContain('o-pilote');
    expect((await t.jouer('o-pilote')).json().ref).toBe(LISTE[1]);
    await t.app.close();
  });

  it('quand tout le monde est engagé, il n\'y a plus personne au café', async () => {
    const t = await compagnie();
    t.cafe(3);
    for (const id of LISTE.slice(1)) t.embaucher(id);
    expect((await t.state()).candidates).toEqual([]);
    t.carte('o-pilote');
    expect((await t.jouer('o-pilote')).json().error).toBe('no_pilot_available');
    await t.app.close();
  });
});

describe('le café : le moral', () => {
  /** Un vol rentré, avec ou sans incident, à l'heure ou en retard ; rend le moral d'après. */
  async function retour(level: number, morale: number, { incident = 0, late = false } = {}): Promise<number> {
    const t = await compagnie();
    t.cafe(level);
    const now = t.ctx.now();
    const plane = (t.db.prepare('SELECT id FROM company_planes').get() as { id: string }).id;
    const pilot = (t.db.prepare('SELECT id FROM company_pilots').get() as { id: string }).id;
    t.db.prepare('UPDATE company_pilots SET morale = ?').run(morale);
    t.db.prepare(`INSERT INTO flights (id, company_id, card, plane_id, pilot_id, destination, departed_at, duration_ms, deadline_at, reward, bonus, incident)
      VALUES ('v', ?, 'c-journal', ?, ?, 'pont-de-brume', ?, 60000, ?, 10, 0, ?)`).run(t.id, plane, pilot, now - 600_000, late ? now - 590_000 : now + 600_000, incident);
    const s = await t.state();
    await t.app.close();
    expect(s.pilots[0].affinity).toBe(1);
    return s.pilots[0].morale;
  }

  it('la cafetière ne console personne : la règle d\'avant', async () => {
    expect(await retour(1, 5, { late: true })).toBe(5);
    expect(await retour(1, 5)).toBe(6);
    expect(await retour(1, 5, { incident: 1, late: true })).toBe(4);
  });

  it('au comptoir, un point de plus au retour, jusqu\'à 12 ; dans la salle du soir, jusqu\'à 16', async () => {
    expect(await retour(2, 5, { late: true })).toBe(6);
    expect(await retour(2, 5, { incident: 1, late: true })).toBe(5);
    expect(await retour(2, 11, { late: true })).toBe(12);
    expect(await retour(2, 12, { late: true })).toBe(12);
    expect(await retour(3, 12, { late: true })).toBe(13);
    expect(await retour(3, 16, { late: true })).toBe(16);
    expect(await retour(3, 20)).toBe(20);
  });
});

describe('le café : les soirées', () => {
  it('chacune réunit des pilotes de la liste, un homme et une femme quand ils sont deux, et fait parler tout le monde', () => {
    expect(new Set(WORLD.evenings.map((e) => e.id)).size).toBe(WORLD.evenings.length);
    for (const e of WORLD.evenings) {
      const pilots = e.pilots.map((id) => findPilot(id)!);
      expect(pilots.every(Boolean), e.id).toBe(true);
      if (pilots.length === 2) expect(pilots.map((p) => p.gender).sort(), e.id).toEqual(['f', 'm']);
      expect(e.crew, e.id).toBeGreaterThanOrEqual(e.pilots.length);
      expect(e.lines.length, e.id).toBeGreaterThanOrEqual(7);
      const voices = new Set(e.lines.map((l) => l.who));
      for (const id of e.pilots) expect(voices.has(id), `${id} parle dans ${e.id}`).toBe(true);
      for (const who of voices) expect(['narrator', 'you', ...e.pilots]).toContain(who);
      expect(WORLD.zones.find((z) => z.id === 'cafe')!.levels.some((l) => l.level === e.level && l.level > 1), e.id).toBe(true);
    }
    // Chaque pilote a la sienne.
    for (const p of WORLD.pilots) expect(WORLD.evenings.some((e) => e.pilots.includes(p.id)), p.id).toBe(true);
  });

  it('le catalogue public dit qui et quand, jamais ce qui s\'y dit', () => {
    const world = localizeWorld('fr');
    expect(world.evenings).toHaveLength(WORLD.evenings.length);
    for (const e of world.evenings) expect(Object.keys(e).filter((k) => k !== 'after').sort()).toEqual(['affinity', 'crew', 'id', 'level', 'pilots', 'title']);
    const text = JSON.stringify(world);
    for (const e of WORLD.evenings) for (const l of e.lines) if (l.text.fr.length > 25) expect(text).not.toContain(JSON.stringify(l.text.fr).slice(1, -1));
  });

  it('s\'ouvre quand le comptoir est là, que les deux sont engagés, et qu\'on a assez volé avec chacun', async () => {
    const t = await compagnie();
    expect((await t.soiree('so-licorne')).statusCode).toBe(404);
    const fermee = async () => { const r = await t.soiree('so-sur-dix'); expect(r.statusCode).toBe(403); expect(r.json().error).toBe('evening_locked'); };
    t.db.prepare('UPDATE company_pilots SET affinity = ?').run(EVENING_AFFINITY);
    t.cafe(2); await fermee(); // Garance n'est pas là.
    t.embaucher('garance', EVENING_AFFINITY - 1); await fermee(); // Un vol de moins.
    t.db.prepare('UPDATE company_pilots SET affinity = ?').run(EVENING_AFFINITY);
    t.cafe(1); await fermee(); // Pas de comptoir.
    t.cafe(2);
    const stamps = (await t.state()).stamps;
    const fr = await t.soiree('so-sur-dix');
    expect(fr.statusCode).toBe(200);
    expect(fr.json().title).toBe('Sur dix');
    expect(fr.json().lines[1]).toEqual({ who: 'prosper', text: expect.stringContaining('gamine') });
    expect((await t.soiree('so-sur-dix', 'en')).json().title).toBe('Out of ten');
    // La première soirée colle une page, une seule fois.
    const s = await t.state();
    expect(s.evenings).toEqual(['so-sur-dix']);
    expect(s.album.filter((p: { id: string }) => p.id === 's-soiree')).toHaveLength(1);
    expect(s.stamps).toBe(stamps + stampValue('s-soiree'));
    expect((await t.json('GET', '/v1/account/export', undefined, t.cookie)).json().game.evenings).toHaveLength(1);
    await t.app.close();
  });

  it('la grande tablée veut la salle du soir et six pilotes', async () => {
    const t = await compagnie();
    t.db.prepare('UPDATE company_pilots SET affinity = ?').run(EVENING_AFFINITY);
    for (const id of LISTE.slice(1, 5)) t.embaucher(id);
    t.cafe(3);
    expect((await t.soiree('so-grande-tablee')).statusCode).toBe(403); // cinq pilotes
    t.embaucher(LISTE[5]!);
    t.cafe(2);
    expect((await t.soiree('so-grande-tablee')).statusCode).toBe(403); // pas de salle
    t.cafe(3);
    expect((await t.soiree('so-grande-tablee')).statusCode).toBe(200);
    const album = (await t.state()).album.map((p: { id: string }) => p.id);
    expect(album).toContain('s-soiree');
    expect(album).toContain('s-grande-tablee');
    await t.app.close();
  });
});

describe('le café : les compagnies d\'avant', () => {
  it('reçoivent leur cafetière, sans rien perdre', async () => {
    const t = await compagnie();
    t.db.exec("DROP TABLE company_evenings; DELETE FROM company_zones WHERE zone = 'cafe'; UPDATE company_zones SET level = 2 WHERE zone = 'hangar'");
    t.db.exec(MIGRATIONS.find((m) => m.name === 'le-cafe')!.sql);
    expect((await t.state()).zones).toEqual({ runway: 1, hangar: 2, ponton: 1, tour: 1, cafe: 1, atelier: 1 });
    await t.app.close();
  });
});
