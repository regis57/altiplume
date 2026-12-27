import { describe, expect, it } from 'vitest';
import { sessionCookie, testApp } from './helpers.ts';
import { FATIGUE_MAX_MIN } from '../src/game/sim.ts';
import { WORLD } from '../src/world/index.ts';

/**
 * Les imprévus se passent à l'aérodrome, avant un départ (règle du 14/10). « Attendre »
 * ferme vraiment la piste le temps annoncé ; « y aller quand même » la laisse ouverte.
 * Le cas réel : « Dormir sur place » choisi, et un vol expédié dans la foulée.
 *
 * Depuis le 26/12, un vol se prépare piste fermée : il décolle à la réouverture, pas avant.
 */
const signup = { email: 'toto@example.test', nickname: 'Toto', locale: 'fr', ageConfirmed: true, acceptTerms: true };

async function company() {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', signup);
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
  await t.json('POST', '/v1/company', { name: 'Toto & Cie' }, cookie);
  const state = async () => (await t.json('GET', '/v1/company', undefined, cookie)).json();
  const give = (card: string) => {
    t.ctx.db.prepare('DELETE FROM company_hand').run();
    t.ctx.db.prepare('INSERT INTO company_hand (company_id, card, drawn_at) VALUES ((SELECT id FROM companies), ?, ?)').run(card, t.ctx.now());
  };
  const play = (card: string, choice: string) => t.json('POST', `/v1/company/cards/${card}/play`, { choice }, cookie);
  const send = async () => {
    const s = await state();
    return t.json('POST', '/v1/company/flights', { card: 'c-ligne-reguliere', plane: s.planes[0].id, pilot: s.pilots[0].id }, cookie);
  };
  return { ...t, cookie, state, give, play, send };
}

describe('les imprévus, au sol', () => {
  it("« attendre » ferme la piste le temps annoncé, puis elle rouvre", async () => {
    const t = await company();
    t.give('e-brume');
    expect((await t.play('e-brume', 'wait')).statusCode).toBe(200);
    const s = await t.state();
    expect(s.runwayClosedUntil).toBe(t.ctx.now() + 2 * 3_600_000);
    t.advance(2 * 3_600_000 - 60_000);
    expect((await t.state()).runwayClosedUntil).toBe(t.ctx.now() + 60_000);
    t.advance(60_001);
    expect((await t.state()).runwayClosedUntil).toBeNull();
    const sent = await t.send();
    expect(sent.statusCode).toBe(201);
    expect(sent.json().flights[0]).toMatchObject({ status: 'en_route', departedAt: t.ctx.now() });
  });

  it("piste fermée, le vol se prépare : l'équipage est retenu, rien ne vole avant la réouverture, et il part sans qu'on revienne", async () => {
    const t = await company();
    t.give('e-brume');
    await t.play('e-brume', 'wait');
    const reopens = t.ctx.now() + 2 * 3_600_000;
    const sent = (await t.send()).json();
    const f = sent.flights[0];
    expect(f).toMatchObject({ status: 'waiting', departedAt: reopens, progress: 0 });
    expect(sent.planes[0].busyUntil).toBe(f.busyUntil);
    expect((await t.send()).json().error).toBe('plane_busy');
    // Une minute avant la réouverture, il est encore au sol.
    t.advance(2 * 3_600_000 - 60_000);
    expect((await t.state()).flights[0].status).toBe('waiting');
    // Personne ne revient avant l'atterrissage : le vol est parti à l'heure, et il est payé.
    t.advance(60_000 + (f.arrivesAt - reopens));
    const s = await t.state();
    expect(s.news.map((n: { kind: string }) => n.kind)).toContain('flight.arrived');
    expect(s.flights[0].status).toBe('returning');
    await t.app.close();
  });

  it("le délai, la fatigue et l'usure se comptent depuis le décollage, pas depuis l'envoi", async () => {
    const t = await company();
    t.give('e-brume');
    await t.play('e-brume', 'wait');
    t.ctx.db.prepare("INSERT INTO company_hand (company_id, card, drawn_at) VALUES ((SELECT id FROM companies), 'c-journal', 0)").run();
    const s0 = await t.state();
    const reopens = t.ctx.now() + 2 * 3_600_000;
    const sent = (await t.json('POST', '/v1/company/flights', { card: 'c-journal', plane: s0.planes[0].id, pilot: s0.pilots[0].id }, t.cookie)).json();
    const f = sent.flights[0];
    expect(f.deadlineAt).toBe(reopens + 4 * 3_600_000); // « si livré en moins de 4 h »
    const plane = t.ctx.db.prepare('SELECT wear_at FROM company_planes').get() as { wear_at: number };
    const pilot = t.ctx.db.prepare('SELECT fatigue_at FROM company_pilots').get() as { fatigue_at: number };
    expect([plane.wear_at, pilot.fatigue_at]).toEqual([f.busyUntil, f.busyUntil]);
    await t.app.close();
  });

  it("un pilote fatigué, reposé avant la réouverture, peut prendre le vol ; reposé après, non", async () => {
    const t = await company();
    t.give('e-brume');
    await t.play('e-brume', 'wait'); // 2 h
    const tire = (minutes: number) => t.ctx.db.prepare('UPDATE company_pilots SET fatigue = ?, fatigue_at = ?').run(minutes, t.ctx.now());
    tire(FATIGUE_MAX_MIN); // dix heures de vol : 1 h 01 de repos avant de repasser sous huit
    expect((await t.send()).statusCode).toBe(201);
    t.ctx.db.prepare('DELETE FROM flights').run();
    t.ctx.db.prepare('UPDATE companies SET runway_closed_until = ?').run(t.ctx.now() + 3_600_000);
    tire(FATIGUE_MAX_MIN);
    expect((await t.send()).json().error).toBe('pilot_tired');
    await t.app.close();
  });

  it("un second imprévu qui fait attendre encore : le vol retenu au sol attend d'autant, délai, repos et usure compris", async () => {
    const t = await company();
    t.give('e-brume');
    await t.play('e-brume', 'wait'); // 2 h
    const before = (await t.send()).json().flights[0];
    t.give('e-vent');
    const after = (await t.play('e-vent', 'wait')).json(); // 3 h de plus
    const longer = 3 * 3_600_000;
    expect(after.runwayClosedUntil).toBe(before.departedAt + longer);
    expect(after.flights[0]).toMatchObject({
      status: 'waiting', departedAt: before.departedAt + longer, arrivesAt: before.arrivesAt + longer,
      busyUntil: before.busyUntil + longer, deadlineAt: before.deadlineAt + longer,
    });
    const at = t.ctx.db.prepare('SELECT (SELECT wear_at FROM company_planes) AS w, (SELECT fatigue_at FROM company_pilots) AS f').get() as { w: number; f: number };
    expect([at.w, at.f]).toEqual([before.busyUntil + longer, before.busyUntil + longer]);
    await t.app.close();
  });

  it("un vol déjà en l'air ne bouge pas quand on choisit d'attendre", async () => {
    const t = await company();
    // Le tirage du jour a pu poser un imprévu : il bloquerait la piste.
    t.ctx.db.prepare('DELETE FROM company_hand').run();
    const f = (await t.send()).json().flights[0];
    t.advance(60_000);
    t.give('e-brume');
    const s = (await t.play('e-brume', 'wait')).json();
    expect(s.flights[0]).toMatchObject({ status: 'en_route', departedAt: f.departedAt, arrivesAt: f.arrivesAt });
    await t.app.close();
  });

  it('« y aller quand même » laisse la piste ouverte', async () => {
    const t = await company();
    t.give('e-brume');
    await t.play('e-brume', 'go');
    expect((await t.state()).runwayClosedUntil).toBeNull();
    expect((await t.send()).statusCode).toBe(201);
  });

  it("chaque imprévu ne dit que ce qu'il fait : pas de vol en l'air, l'attente écrite sur le bouton", () => {
    const events = WORLD.cards.filter((c) => c.kind === 'event');
    expect(events.map((e) => e.id)).not.toContain('e-nuit');
    for (const e of events) {
      for (const ch of e.choices) {
        expect(Object.keys(ch.effects).every((k) => ['francs', 'waitHours', 'wear', 'morale', 'stamps'].includes(k)), `${e.id}/${ch.id}`).toBe(true);
        // L'attente annoncée est celle qui est appliquée : « (2 h) » sur le bouton.
        if (ch.effects.waitHours) {
          expect(ch.label.fr, `${e.id}/${ch.id}`).toContain(`${ch.effects.waitHours} h)`);
          expect(ch.label.en, `${e.id}/${ch.id}`).toContain(`${ch.effects.waitHours} h)`);
        }
      }
      // Rien qui suppose un avion déjà parti, ni une heure du jour qui pourrait mentir.
      for (const txt of [e.text.fr, ...e.choices.map((c) => c.outcome.fr)]) {
        expect(txt, e.id).not.toMatch(/en route|a pris du retard|\bce matin\b|\bce soir\b|l'aube|dans la nuit|cette nuit/i);
      }
    }
  });

  it("un imprévu ou une occasion ne suppose ni un vol déjà fait, ni ce qui s'achète", () => {
    // La carte vient dès que la route est ouverte : aucun avion n'est peut-être encore allé là-bas.
    // Et l'enseigne, le pommier, le comptoir, la porte du hangar qui ferme mal dépendent de ce que
    // le joueur a bâti (le 27 décembre 2026, sept cartes en parlaient comme s'ils étaient là).
    const suppose = {
      fr: /(est|sont) rentrée?s? d|à force de voler|vous remercie|l'enseigne|au comptoir|\b(au|du|le) pommier\b|ferme mal|la lanterne du ponton/i,
      en: /came back from|after all that flying|sent its thanks|\bthe sign\b|at the counter|\bthe apple tree\b|door doesn't shut|the pontoon lantern/i,
    };
    for (const c of WORLD.cards.filter((x) => x.kind !== 'contract')) {
      for (const lang of ['fr', 'en'] as const) expect(c.text[lang], `${c.id} ${lang}`).not.toMatch(suppose[lang]);
    }
    const issues = WORLD.cards.flatMap((c) => (c.kind === 'event' ? c.choices.map((ch) => ({ id: `${c.id}/${ch.id}`, t: ch.outcome })) : []));
    for (const { id, t } of issues) {
      expect(t.fr, id).not.toMatch(/l'enseigne|au comptoir/i);
      expect(t.en, id).not.toMatch(/\bthe sign\b|at the counter/i);
    }
  });
});
