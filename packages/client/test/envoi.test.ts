import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ablePlanes, bagsTo, bonusOutlook, carriesAlone, carriesCan, crewEstimate, crewProblem, isResting, pickPilot, pickPlane, pilotReach, planeOf, type EnvoiCompany, type EnvoiWorld } from '../src/envoi.ts';
import { convoyState } from '../src/convoi.ts';

/** Le vrai monde (copie vérifiée par `packages/server/test/world.test.ts`). */
const world = JSON.parse(readFileSync(new URL('./monde-du-cap.json', import.meta.url), 'utf8')) as EnvoiWorld & { destinations: { id: string; distance: number; runway: string; hazard: string }[] };
const stop = (id: string) => world.destinations.find((d) => d.id === id)!;

const plane = (id: string, model: string, busyUntil: number | null = null) => ({ id, model, busyUntil });
const pilot = (id: string, tpl: string, restedAt: number | null = null, affinity = 0) => ({ id, pilot: tpl, affinity, busyUntil: null, restedAt });

describe("l'estimation avant l'envoi dit ce que le serveur fera", () => {
  // Le scénario de la revue : l'atelier (entretien ÷ 1,5), la grande piste, un Héron.
  const atelier: EnvoiCompany = {
    planes: [plane('p1', 'heron')],
    pilots: [pilot('a', 'ilias'), pilot('b', 'prosper')],
    zones: { hangar: 3, runway: 3 }, season: { id: 'automne' },
  };

  it('Ilias (Tête brûlée et Économe) : 16 F et ≈ 21 min 26 s, pas 18 F et 24 min', () => {
    const e = crewEstimate(world, atelier, 'p1', 'a', stop('combe-aux-rosees'))!;
    // checkCrew : round(7 + 16 × 0,85 ÷ 1,5) ; 6 / (15 × 1,12) heures.
    expect(e.cost).toBe(16);
    expect(e.durationMs).toBe(Math.round((6 / (15 * 1.12)) * 3_600_000));
  });

  it('Prosper, sans trait de vitesse ni de carburant : le calcul de base', () => {
    const e = crewEstimate(world, atelier, 'p1', 'b', stop('combe-aux-rosees'))!;
    // round(8 + 16 ÷ 1,5) ; 6 / 15 heures.
    expect(e.cost).toBe(19);
    expect(e.durationMs).toBe(24 * 60_000);
  });

  it("l'hiver rallonge, comme sur le serveur (arrondi après le facteur de saison)", () => {
    const e = crewEstimate(world, { ...atelier, season: { id: 'hiver' } }, 'p1', 'a', stop('combe-aux-rosees'))!;
    expect(e.durationMs).toBe(Math.round(Math.round((6 / (15 * 1.12)) * 3_600_000) * 1.15));
  });
});

describe("le formulaire choisit un avion qui peut s'y poser", () => {
  // Grive et Sterne, ponton ouvert ; « Lettres pour l'île » : 3 sacs, sur l'eau.
  const grand: EnvoiCompany = {
    planes: [plane('g', 'grive'), plane('s', 'sterne')],
    pilots: [pilot('a', 'prosper')],
    zones: { ponton: 2 }, season: { id: 'automne' },
  };
  const ile = stop('ile-sainte-ambre');

  it("présélectionne la Sterne, pas la Grive qui ne se pose pas sur l'eau", () => {
    expect(crewProblem(world, grand, 'g', 1, ile)).toBe('needs_seaplane');
    expect(crewProblem(world, grand, 's', 1, ile)).toBeNull();
    expect(pickPlane(world, grand, ile, 1)).toBe('s');
  });

  it("la Sterne porte les 3 sacs seule : ni convoi, ni « trop lourd »", () => {
    const capacity = crewEstimate(world, grand, 's', 'a', ile)!.capacity;
    expect(convoyState({ capacity, bags: 3, freePlanes: ablePlanes(world, grand, ile, 1), freePilots: 1 })).toBe('none');
    // La Grive ne compte pas pour un convoi vers l'eau.
    expect(ablePlanes(world, grand, ile, 1)).toBe(1);
  });

  it("propose un avion qui porte tous les sacs, même acheté après un plus petit : pas de convoi quand un seul suffit", () => {
    const flotte = { ...grand, zones: { runway: 3 }, planes: [plane('m', 'martinet'), plane('g', 'grive'), plane('h', 'heron')] };
    const propose = (wish: Parameters<typeof pickPlane>[4], c: EnvoiCompany = flotte) => pickPlane(world, c, stop('combe-aux-rosees'), 1, wish);
    expect([1, 2, 3, 5].map((bags) => propose({ bags }))).toEqual(['m', 'g', 'h', 'h']);
    // Aucun ne suffit : celui qui porte le plus en tête, puis une escorte qui prend le reste.
    expect(propose({ bags: 7 })).toBe('h');
    expect(propose({ bags: 7 - 5, exclude: 'h' })).toBe('g');
    expect(propose({ bags: 6 - 5, exclude: 'h' })).toBe('m');
    // Le Héron est en l'air : on prend ce qui porte le plus, le formulaire demandera l'escorte.
    expect(propose({ bags: 3 }, { ...flotte, planes: [plane('m', 'martinet'), plane('g', 'grive'), plane('h', 'heron', 5)] })).toBe('g');
  });

  it('dit les refus du serveur dans son ordre : se poser, la portée, décoller de chez soi', () => {
    const c: EnvoiCompany = { planes: [plane('m', 'martinet'), plane('g', 'grive'), plane('p', 'pic')], pilots: [], zones: {}, season: { id: 'automne' } };
    // Marais-Blanc : 9,6, piste moyenne. La Grive (8) n'y porte pas ; le Martinet ne décolle pas d'un pré.
    expect(crewProblem(world, c, 'g', 1, stop('marais-blanc'))).toBe('out_of_range');
    expect(crewProblem(world, c, 'g', 1.2, stop('marais-blanc'))).toBeNull();
    expect(crewProblem(world, c, 'm', 1, stop('marais-blanc'))).toBe('home_runway_too_short');
    expect(crewProblem(world, { ...c, zones: { runway: 2 } }, 'm', 1, stop('marais-blanc'))).toBeNull();
    // Combe-aux-Rosées : grande piste ; pas d'eau pour un avion à roues.
    expect(crewProblem(world, c, 'g', 1, stop('combe-aux-rosees'))).toBeNull();
    expect(crewProblem(world, { ...c, planes: [plane('s', 'sterne')] }, 's', 1, stop('combe-aux-rosees'))).toBe('needs_water');
    // À défaut d'avion qui convienne, le premier libre : le formulaire dira pourquoi.
    expect(pickPlane(world, { ...c, planes: [plane('g', 'grive', 5), plane('m', 'martinet')] }, stop('marais-blanc'), 1)).toBe('m');
  });
});

describe('le repos du pilote se compte à l\'horloge du serveur', () => {
  it("un pilote est de nouveau libre à l'heure dite, pas au rendu suivant", () => {
    expect(isResting({ restedAt: 1_000 }, 999)).toBe(true);
    expect(isResting({ restedAt: 1_000 }, 1_000)).toBe(false);
    expect(isResting({ restedAt: null }, 0)).toBe(false);
  });
});

describe("l'air rare et les corniches", () => {
  const c: EnvoiCompany = {
    planes: [plane('p1', 'pic'), plane('p2', 'milan')], pilots: [pilot('a', 'prosper')], zones: { hangar: 3 }, season: { id: 'automne' },
  };

  it("annonce un quart de plus pour un moteur dans l'air rare, et rien de plus pour le planeur", () => {
    const { distance } = stop('roussiere');
    expect(crewEstimate(world, c, 'p1', 'a', stop('roussiere'))!.durationMs).toBe(Math.round((distance / 13) * 3_600_000 * 1.25));
    expect(crewEstimate(world, c, 'p2', 'a', stop('roussiere'))!.durationMs).toBe(Math.round((distance / 11) * 3_600_000));
  });

  it('choisit le planeur pour une corniche, le Pic pour une clairière', () => {
    expect(crewProblem(world, c, 'p1', 1, stop('auberge-du-col'))).toBe('needs_glider');
    expect(crewProblem(world, c, 'p2', 1, stop('sonnefeuille'))).toBe('needs_clearing_plane');
    expect(pickPlane(world, c, stop('auberge-du-col'), 1)).toBe('p2');
    expect(pickPlane(world, c, stop('sonnefeuille'), 1)).toBe('p1');
  });
});

describe('le bidon du retour', () => {
  const c: EnvoiCompany = {
    planes: [plane('p1', 'bernache'), { ...plane('p2', 'bernache'), tank: true }, plane('p3', 'heron')], pilots: [pilot('a', 'prosper')], zones: { hangar: 4, runway: 3 }, season: { id: 'automne' },
  };
  const sacs = (id: string, ou: string) => bagsTo(planeOf(world, c, id)!, stop(ou));

  it("prend la place d'un sac là où il n'y a pas de pompe, sauf avec un réservoir d'aile", () => {
    expect([sacs('p1', 'la-soufflerie'), sacs('p2', 'la-soufflerie'), sacs('p1', 'phare-des-sables')]).toEqual([3, 4, 4]);
    expect(carriesCan(planeOf(world, c, 'p1')!, stop('la-soufflerie'))).toBe(true);
    expect(carriesCan(planeOf(world, c, 'p2')!, stop('la-soufflerie'))).toBe(false);
  });

  it("se lit dans l'estimation avant l'envoi, et dans la phrase du fret lourd", () => {
    expect(crewEstimate(world, c, 'p1', 'a', stop('la-soufflerie'))!.capacity).toBe(3);
    // Le cœur du four, cinq sacs : le Héron en porte cinq ailleurs, quatre ici ; il faut un convoi.
    expect(carriesAlone(world, c, 5, stop('la-soufflerie'))).toBe(false);
    expect(carriesAlone(world, c, 5, stop('derniere-fontaine'))).toBe(true);
  });
});

describe('un contrat urgent (27 décembre 2026)', () => {
  const MIN = 60_000;

  it("dit avant l'envoi si la prime se gagne : à la minute près, et selon le temps qu'il fait", () => {
    expect(bonusOutlook(30 * MIN, undefined, 30)).toBe('inTime');
    expect(bonusOutlook(30 * MIN + 1, undefined, 30)).toBe('late');
    // Le vent de mer peut ajouter un quart d'heure : à 20 minutes il ne change rien, à 21 il décide.
    expect(bonusOutlook(20 * MIN, 'seawind', 35)).toBe('inTime');
    expect(bonusOutlook(21 * MIN, 'seawind', 35)).toBe('weather');
    expect(bonusOutlook(36 * MIN, 'seawind', 35)).toBe('late');
    // La nuit et les sous-bois n'allongent pas la route.
    expect(bonusOutlook(35 * MIN, 'night', 35)).toBe('inTime');
  });

  it('propose un avion qui arrivera à temps, le premier acheté parmi ceux-là', () => {
    const c: EnvoiCompany = {
      planes: [plane('g', 'grive'), plane('p', 'pic'), plane('m', 'martinet')], pilots: [pilot('a', 'prosper')], zones: { runway: 3 }, season: { id: 'automne' },
    };
    const propose = (id: string, deadlineMin: number, planes = c.planes) => pickPlane(world, { ...c, planes }, stop(id), 1, { urgent: { pilotId: 'a', deadlineMin } });
    // Le pli du préfet, 25 minutes : la Grive en met 30, le Pic 28, le Martinet 15.
    expect(propose('combe-aux-rosees', 25)).toBe('m');
    // Les médicaments, 30 minutes : la Grive suffit.
    expect(propose('combe-aux-rosees', 30)).toBe('g');
    // Port-Sel, 35 minutes : le Pic y est si le vent de mer se tait, le Martinet dans tous les cas.
    expect(propose('port-sel', 35)).toBe('m');
    expect(propose('port-sel', 35, [plane('g', 'grive'), plane('p', 'pic')])).toBe('p');
    // Aucun n'y sera à temps : le premier qui peut y aller, comme d'habitude.
    expect(propose('combe-aux-rosees', 25, [plane('g', 'grive'), plane('p', 'pic')])).toBe('g');
    // Un contrat ordinaire ne regarde pas la montre.
    expect(pickPlane(world, c, stop('combe-aux-rosees'), 1)).toBe('g');
  });
});

describe('le pilote proposé (27 décembre 2026)', () => {
  const base: EnvoiCompany = { planes: [plane('g', 'grive')], pilots: [], zones: { runway: 3 }, season: { id: 'automne' } };
  const propose = (pilots: EnvoiCompany['pilots'], id = 'combe-aux-rosees', { planes = base.planes, at = 1_000, ...wish }: { planes?: EnvoiCompany['planes']; at?: number } & Parameters<typeof pickPilot>[4] = {}) => pickPilot(world, { ...base, planes, pilots }, stop(id), at, wish);

  it('est celui avec qui on a le moins volé, et le premier engagé à égalité', () => {
    expect(propose([pilot('a', 'prosper', null, 40), pilot('b', 'ilias', null, 3), pilot('c', 'garance', null, 3)])).toBe('b');
    expect(propose([pilot('a', 'prosper'), pilot('b', 'ilias')])).toBe('a');
  });

  it("n'est ni en vol, ni fatigué à l'heure du décollage", () => {
    const enVol = { ...pilot('b', 'ilias', null, 0), busyUntil: 5_000 };
    expect(propose([pilot('a', 'prosper', null, 40), enVol, pilot('c', 'garance', 1_001, 1)])).toBe('a');
    // Reposé à l'instant même où la piste rouvre : il est de nouveau proposé.
    expect(propose([pilot('a', 'prosper', null, 40), enVol, pilot('c', 'garance', 1_000, 1)])).toBe('c');
    expect(propose([enVol])).toBeNull();
  });

  it("peut faire ce vol : là où seule « Longues routes » mène la Grive, c'est Hedda, même si on vole surtout avec elle", () => {
    const pilots = [pilot('a', 'prosper', null, 0), pilot('b', 'hedda', null, 40)];
    expect(pilotReach(world, { ...base, pilots }, 'b')).toBe(1.2);
    expect(propose(pilots, 'marais-blanc')).toBe('b');
    expect(propose(pilots, 'combe-aux-rosees')).toBe('a');
    // Le Martinet y va avec n'importe qui : on revient au moins connu.
    expect(propose(pilots, 'marais-blanc', { planes: [plane('g', 'grive'), plane('m', 'martinet')] })).toBe('a');
    // Personne ne peut y aller : le moins connu, et le formulaire dira pourquoi il ne part pas.
    expect(propose([pilot('a', 'prosper', null, 5), pilot('c', 'garance', null, 2)], 'ile-sainte-ambre')).toBe('c');
  });

  it("porte tous les sacs avec un avion libre, si l'un d'eux le peut : pas de convoi quand un seul équipage suffit", () => {
    const pilots = [pilot('a', 'prosper', null, 0), pilot('b', 'hedda', null, 40), pilot('c', 'garance', null, 3)];
    const planes = [plane('m', 'martinet'), plane('g', 'grive')];
    // Au Marais-Blanc, Prosper n'irait qu'avec le Martinet, un sac. Hedda y mène la Grive, qui en porte deux.
    expect([1, 2].map((bags) => propose(pilots, 'marais-blanc', { planes, bags }))).toEqual(['a', 'b']);
    // Trois sacs : personne ne suffit. Hedda et la Grive en portent le plus, et il en reste un pour le Martinet.
    expect(propose(pilots, 'marais-blanc', { planes, bags: 3 })).toBe('b');
    expect(propose(pilots, 'marais-blanc', { planes, bags: 1, lead: { pilotId: 'b', planeId: 'g' } })).toBe('a');
    // Le Pic y va avec n'importe qui : on revient au moins connu.
    expect(propose(pilots, 'marais-blanc', { planes: [...planes, plane('p', 'pic')], bags: 2 })).toBe('a');
  });

  it("pour l'escorte, ce n'est ni le pilote de tête, ni un pilote que seul l'avion de tête mènerait là-bas", () => {
    const pilots = [pilot('a', 'prosper', null, 0), pilot('b', 'hedda', null, 40), pilot('c', 'garance', null, 3)];
    const planes = [plane('g', 'grive'), plane('m', 'martinet')];
    expect(propose(pilots, 'combe-aux-rosees', { planes, lead: { pilotId: 'a', planeId: 'g' } })).toBe('c');
    // Le Martinet est en tête : il reste la Grive, que seule Hedda mène au Marais-Blanc.
    expect(propose(pilots, 'marais-blanc', { planes, lead: { pilotId: 'a', planeId: 'm' } })).toBe('b');
  });
});
