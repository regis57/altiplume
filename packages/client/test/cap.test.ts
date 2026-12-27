import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cedeFrees, nextCap, worksFirst, type CapCompany, type CapWorld, type RouteCap } from '../src/cap.ts';

/**
 * Le monde tel que le cap le voit, copié du vrai : `packages/server/test/world.test.ts`
 * vérifie qu'il n'a pas bougé (et sait le réécrire). Les chiffres sont donc ceux du jeu.
 */
const monde = JSON.parse(readFileSync(new URL('./monde-du-cap.json', import.meta.url), 'utf8')) as CapWorld;
/**
 * Le même monde, sans le réservoir d'aile : les cas d'avant l'atelier (26 décembre) disent
 * quel avion coûte le moins cher en tout. Le réservoir a ses propres cas, à la fin.
 */
const world: CapWorld = { ...monde, parts: [] };
/** Sans les routes d'après la forêt (les Plateaux, puis le Désert), pour les cas qui ne regardent que l'Archipel. */
const sansSuite = (w: CapWorld): CapWorld => ({ ...w, regions: w.regions.filter((r) => !['ocre', 'verre'].includes(r.id)) });

const VALLEE = ['s-pont-de-brume', 's-les-tilleuls', 's-moulin-gris', 's-haut-ferrand', 's-lanterne-du-val', 's-combe-aux-rosees'];
const pages = (...ids: string[]) => ids.map((id) => ({ id }));

/** Le premier jour : une Grive, Prosper, rien dans l'album. */
const debut: CapCompany = { stamps: 0, regions: ['brume'], album: [], planes: [{ model: 'grive' }], pilots: [{ pilot: 'prosper' }], zones: {} };

/**
 * La partie du 15 octobre, 09 h 16 : la vallée livrée, la Côte ouverte (10 cachets
 * payés, un rendu par la page « route »), 8 cachets en caisse, toujours une seule Grive.
 */
const quinzeOctobre: CapCompany = {
  ...debut,
  stamps: 8,
  regions: ['brume', 'saline'],
  album: pages('s-fondation', 's-premier-vol', ...VALLEE, 's-vallee', 's-route-saline'),
};

function route(c: CapCompany, w: CapWorld = world): RouteCap {
  const cap = nextCap(w, c);
  if (cap.kind !== 'route') throw new Error(`attendu une route, reçu ${cap.kind}`);
  return cap;
}

describe('le cap vise la route la plus proche', () => {
  it("le 15 octobre : la Forêt (page acquise, 8 cachets sur 12), pas l'Archipel", () => {
    // Le défaut : le cap suivait l'ordre de la liste et désignait l'Archipel, qui demande
    // toute la Côte (trois escales sur l'eau, une hors de portée) et 15 cachets.
    const cap = route(quinzeOctobre);
    expect(cap.region).toBe('cuivre');
    expect(cap.hasPage).toBe(true);
    expect(cap.enough).toBe(false);
    expect(cap.toDeliver).toEqual([]);
    expect(cap.blockers).toEqual([]);
  });

  it('au premier jour, rien ne change : la Côte, la moins chère des deux routes de la vallée', () => {
    const cap = route(debut);
    expect(cap.region).toBe('saline');
    expect(cap.toDeliver).toEqual(VALLEE.map((p) => p.slice(2)));
    expect(cap.blockers).toEqual([]);
  });

  it("ne vise jamais une route dont la région d'origine est fermée", () => {
    // La Forêt ouverte, la Côte non : l'Archipel (qui demande « Toute la Côte ») passe après.
    const cap = route({ ...quinzeOctobre, stamps: 40, regions: ['brume', 'cuivre'], album: pages(...VALLEE, 's-vallee') });
    expect(cap.region).toBe('saline');
  });

  it("l'album prend le relais quand toutes les routes sont ouvertes", () => {
    const all = world.regions.map((r) => r.id);
    expect(nextCap(world, { ...debut, regions: all })).toMatchObject({ kind: 'album', missing: world.stamps.length });
    expect(nextCap(world, { ...debut, regions: all, album: world.stamps })).toEqual({ kind: 'done' });
  });
});

describe('le cap dit ce qui manque à la flotte', () => {
  /** La Forêt ouverte à son tour : il ne reste que l'Archipel, et la Côte à livrer. */
  const apresForet: CapCompany = { ...quinzeOctobre, stamps: 1, regions: ['brume', 'saline', 'cuivre'] };

  it('avec une Grive seule : Marais-Blanc hors de portée, trois escales sur l\'eau', () => {
    const cap = route(apresForet);
    expect(cap.region).toBe('archipel');
    expect(cap.toDeliver).toEqual(['port-sel', 'les-oeillets', 'marais-blanc', 'anse-aux-goemons', 'phare-de-brisant', 'ile-sainte-ambre']);
    expect(cap.blockers).toEqual([
      // 9,6 lieues sur piste moyenne, la Grive en porte 8. Le Pic (3 150 F d'occasion, il
      // décolle du pré) et la deuxième place au hangar (700 F) : 3 850 F. Le Martinet
      // demanderait en plus la piste roulée : 2 600 + 700 + 900 = 4 200 F.
      { need: 'range', plane: 'pic', price: 3150, works: [{ work: 'hangar', cost: 700 }], tank: null, total: 3850, stops: ['marais-blanc'] },
      { need: 'water', plane: 'sterne', price: 3850, works: [{ work: 'pontoon', cost: 1500 }], tank: null, total: 5350, stops: ['anse-aux-goemons', 'phare-de-brisant', 'ile-sainte-ambre'] },
    ]);
  });

  it('un pilote de Longues routes au hangar suffit pour Marais-Blanc', () => {
    const cap = route({ ...apresForet, pilots: [{ pilot: 'prosper' }, { pilot: 'hedda' }] });
    expect(cap.blockers.map((b) => b.stops)).toEqual([['anse-aux-goemons', 'phare-de-brisant', 'ile-sainte-ambre']]);
  });

  it("ne réclame pas les travaux déjà faits, et le moins cher suit ce qui est bâti", () => {
    // La piste roulée et une place libre : le Martinet n'a plus besoin que de sa carte
    // (2 600 F), moins chère que celle du Pic (3 150 F).
    const cap = route({ ...apresForet, zones: { hangar: 2, runway: 2, ponton: 2 } });
    expect(cap.blockers.map((b) => b.works)).toEqual([[], []]);
    expect(cap.blockers.map((b) => [b.plane, b.total])).toEqual([['martinet', 2600], ['sterne', 3850]]);
  });

  it('un ponton déjà occupé par un hydravion trop court en demande une place de plus', () => {
    // Une Sterne amarrée (portée 14) : l'Archipel va jusqu'à 19 lieues.
    const w: CapWorld = { ...world, regions: [...world.regions, { id: 'essai', page: 's-essai', route: { requires: 's-archipel', cost: 1 } }] };
    const cap = route({ ...apresForet, regions: ['brume', 'saline', 'cuivre', 'archipel'], planes: [{ model: 'grive' }, { model: 'sterne' }], zones: { ponton: 2 } }, sansSuite(w));
    expect(cap.region).toBe('essai');
    const far = cap.blockers.find((b) => b.need === 'range')!;
    // Le Goéland (6 600 F d'occasion) et le double ponton (2 800 F).
    expect(far).toMatchObject({ plane: 'goeland', price: 6600, works: [{ work: 'pontoon', cost: 2800 }], tank: null, total: 9400 });
    expect(far.stops).toEqual(['grand-recif', 'sainte-lueur', 'le-rocher-noir', 'anse-des-lanternes', 'ile-du-bout']);
  });

  it("les clairières et Les Scieries demandent le Pic", () => {
    const w: CapWorld = { ...world, regions: [...world.regions, { id: 'essai', page: 's-essai', route: { requires: 's-foret', cost: 1 } }] };
    const cap = route({ ...apresForet, regions: ['brume', 'saline', 'cuivre', 'archipel'] }, w);
    const pic = { plane: 'pic', price: 3150, works: [{ work: 'hangar', cost: 700 }], tank: null, total: 3850 };
    expect(cap.blockers).toEqual([
      // 9 lieues, piste courte : le Martinet ne s'y pose pas ; le Pic, si.
      { need: 'range', ...pic, stops: ['les-scieries'] },
      { need: 'clearing', ...pic, stops: ['sonnefeuille', 'vert-de-gris', 'le-hetre-roi'] },
    ]);
  });

  it("un Martinet acheté sur le pré ne livre pas Marais-Blanc : il y faut une piste plus longue", () => {
    // Revue du 18 octobre : la carte d'offre permet d'acheter le Martinet avant la piste
    // roulée ; le serveur refuse alors chaque départ (« piste trop courte chez soi »). Le
    // cap comptait pourtant Marais-Blanc comme livrable, sans rien dire.
    // La piste roulée (900 F) coûte moins que le Pic et l'atelier (3 150 + 1 400 F).
    const cap = route({ ...apresForet, planes: [{ model: 'grive' }, { model: 'martinet' }], zones: { hangar: 2 } });
    expect(cap.blockers[0]).toEqual({ need: 'range', plane: null, price: 0, works: [{ work: 'runway', cost: 900 }], tank: null, total: 900, stops: ['marais-blanc'] });
    // La piste roulée : le Martinet décolle, Marais-Blanc n'est plus un obstacle.
    const roulee = route({ ...apresForet, planes: [{ model: 'grive' }, { model: 'martinet' }], zones: { hangar: 2, runway: 2 } });
    expect(roulee.blockers.flatMap((b) => b.stops)).not.toContain('marais-blanc');
  });

  it("une piste trop courte pour tous les avions de la flotte est dite comme telle", () => {
    // Un Héron seul (grande piste) : seule la Combe-aux-Rosées, en piste longue, l'accueille.
    const cap = route({ ...debut, planes: [{ model: 'heron' }], zones: { runway: 3 } });
    expect(cap.blockers).toEqual([
      { need: 'strip', plane: 'grive', price: 1500, works: [{ work: 'hangar', cost: 700 }], tank: null, total: 2200, stops: ['pont-de-brume', 'les-tilleuls', 'moulin-gris', 'haut-ferrand', 'lanterne-du-val'] },
    ]);
  });

  it('additionne chaque niveau à bâtir : le Héron, depuis le pré, demande la piste roulée puis la grande', () => {
    // Une escale d'essai à 15 lieues, en piste longue : seul le Héron y va. 5 600 F
    // d'occasion, la deuxième place au hangar 700 F, et la piste en deux temps, 900 puis 2 400 F.
    // Sur le pré, le serveur ne tire pas la carte du Héron (planeWithinReach) : elle vient
    // une fois la piste roulée bâtie, ce qui est déjà dans le chemin. Le total est juste ;
    // l'ordre, c'est la piste d'abord.
    const w: CapWorld = { ...world, destinations: [...world.destinations, { id: 'essai-loin', region: 'saline', distance: 15, runway: 'long' }] };
    const loin = route(apresForet, sansSuite(w)).blockers.find((b) => b.stops.includes('essai-loin'));
    expect(loin).toEqual({
      need: 'range', plane: 'heron', price: 5600, works: [{ work: 'hangar', cost: 700 }, { work: 'runway', cost: 3300 }], tank: null, total: 9600, stops: ['essai-loin'],
    });
  });

  const grives = (n: number) => Array.from({ length: n }, () => ({ model: 'grive' }));

  it("trois Grives au troisième niveau : le hangar peut encore grandir, le cap dit à quel prix", () => {
    // Jusqu'au 26 décembre, il s'arrêtait là : le cap ne promettait plus rien, et la région restait fermée.
    const cap = route({ ...apresForet, planes: grives(3), zones: { hangar: 3 } });
    expect(cap.blockers[0]).toEqual({ need: 'range', plane: 'pic', price: 3150, works: [{ work: 'hangar', cost: 2800 }], tank: null, total: 5950, stops: ['marais-blanc'] });
  });

  it("un hangar à son dernier niveau, et plein : il n'y a plus rien à bâtir, le cap dit de céder un avion", () => {
    const cap = route({ ...apresForet, planes: grives(6), zones: { hangar: 4 } });
    expect(cap.blockers[0]).toEqual({ need: 'range', plane: 'pic', price: 3150, works: [{ work: 'cede', cost: 0 }], tank: null, total: 3150, stops: ['marais-blanc'] });
    // La carte de l'avion ne vient qu'une fois sa place libre : le cap le rappelle aussi dans ce cas.
    expect(worksFirst(cap.blockers)).toBe('room');
  });
});

describe('le cap montre le chemin le moins cher, avec ses prix', () => {
  /**
   * La Croisette au 31 octobre : deux Grives et Prosper, le hangar à deux places (plein),
   * le pré fauché, la Côte et la Forêt ouvertes ; Port-Sel, les Œillets et les
   * Charbonnières livrés, 9 cachets.
   */
  const croisette: CapCompany = {
    stamps: 9,
    regions: ['brume', 'saline', 'cuivre'],
    album: pages(...VALLEE, 's-vallee', 's-route-saline', 's-route-cuivre', 's-port-sel', 's-les-oeillets', 's-les-charbonnieres'),
    planes: [{ model: 'grive' }, { model: 'grive' }],
    pilots: [{ pilot: 'prosper' }],
    zones: { hangar: 2 },
  };

  it('la Croisette, pour Marais-Blanc : le Pic, 4 550 F en tout — pas le Martinet, 4 900 F', () => {
    // Le défaut : le cap triait sur le prix de catalogue de l'avion seul (Martinet 3 200 F,
    // Pic 3 675 F), que personne ne paie, et désignait le Martinet : sa carte 2 600 F, la
    // piste roulée 900 F et l'atelier. Le Pic décolle du pré : sa carte 3 150 F et l'atelier
    // suffisent. (L'atelier coûtait alors 2 000 F, 1 400 F depuis le 26 décembre.)
    const cap = route(croisette);
    expect(cap.region).toBe('archipel');
    expect(cap.blockers).toEqual([
      { need: 'range', plane: 'pic', price: 3150, works: [{ work: 'hangar', cost: 1400 }], tank: null, total: 4550, stops: ['marais-blanc'] },
      { need: 'water', plane: 'sterne', price: 3850, works: [{ work: 'pontoon', cost: 1500 }], tank: null, total: 5350, stops: ['anse-aux-goemons', 'phare-de-brisant', 'ile-sainte-ambre'] },
    ]);
  });

  it("ne promet pas un avion dont la carte ne vient pas encore : sans la Forêt, pas de Pic", () => {
    // La carte du Pic ne se tire qu'une fois la Forêt ouverte. Dans le vrai monde, le cap
    // vise la Forêt avant l'Archipel ; on la retire ici pour ne regarder que cette règle.
    const w: CapWorld = { ...world, regions: world.regions.filter((r) => !['cuivre', 'ocre', 'verre'].includes(r.id)) };
    const cap = route({ ...croisette, regions: ['brume', 'saline'], album: pages(...VALLEE, 's-vallee', 's-route-saline', 's-port-sel', 's-les-oeillets') }, w);
    expect(cap.blockers[0]).toEqual({
      need: 'range', plane: 'martinet', price: 2600, works: [{ work: 'hangar', cost: 1400 }, { work: 'runway', cost: 900 }], tank: null, total: 4900, stops: ['marais-blanc'],
    });
    // La place et la piste : la carte ne vient d'elle-même qu'une fois les deux prêtes.
    expect(worksFirst(cap.blockers)).toBe('both');
    expect(worksFirst(cap.blockers.map((b) => ({ ...b, works: b.works.filter((x) => x.work === 'runway') })))).toBe('runway');
  });

  it("dit de bâtir la place d'abord : la carte d'un avion ne vient qu'une fois sa place libre", () => {
    // Depuis le 26 décembre, le serveur ne tire plus d'avion à vendre pour un hangar plein.
    expect(worksFirst(route(croisette).blockers)).toBe('room');
    // Le hangar et le ponton prêts : la carte vient d'elle-même, rien à bâtir avant elle.
    expect(worksFirst(route({ ...croisette, planes: [{ model: 'grive' }], zones: { hangar: 2, ponton: 2 } }).blockers)).toBeNull();
    // Un Martinet déjà là, sans sa piste : aucun avion à acheter, donc aucune place à faire.
    const cloue = route({ ...croisette, planes: [{ model: 'grive' }, { model: 'martinet' }], zones: { hangar: 2, ponton: 2 } }).blockers.filter((b) => b.need === 'range');
    expect(cloue).toMatchObject([{ plane: null, works: [{ work: 'runway' }] }]);
    expect(worksFirst(cloue)).toBeNull();
  });

  it("ne propose de céder un avion que si cela fait la place qui manque", () => {
    const [marais, eau] = route(croisette).blockers;
    const grive = { model: 'grive', resale: 900 }, derniere = { model: 'grive', resale: null }, sterne = { model: 'sterne', resale: 2360 };
    // Une place au hangar : une Grive de trop la libère. La dernière, le serveur la garde.
    expect(cedeFrees(world, [grive, derniere], [marais!])).toBe(true);
    expect(cedeFrees(world, [derniere], [marais!])).toBe(false);
    // Une place au ponton : aucun avion du hangar ne la libère, et l'inverse non plus.
    expect(cedeFrees(world, [grive, derniere], [eau!])).toBe(false);
    expect(cedeFrees(world, [sterne, derniere], [eau!])).toBe(true);
    expect(cedeFrees(world, [sterne, derniere], [marais!])).toBe(false);
    // La place est déjà là : il n'y a rien à céder.
    const prete = route({ ...croisette, planes: [{ model: 'grive' }], zones: { hangar: 2, ponton: 2 } }).blockers;
    expect(cedeFrees(world, [grive, derniere], prete)).toBe(false);
  });
});

describe("le cap compte le réservoir d'aile de l'atelier", () => {
  const apresForet: CapCompany = { ...quinzeOctobre, stamps: 1, regions: ['brume', 'saline', 'cuivre'] };
  const atelier = { work: 'workshop' as const, cost: 1200 };

  it("Marais-Blanc : l'atelier et un réservoir pour la Grive, 1 650 F, plutôt que le Pic", () => {
    const [loin, eau] = route(apresForet, monde).blockers;
    expect(loin).toEqual({ need: 'range', plane: null, price: 0, works: [atelier], tank: { plane: 'grive', price: 450 }, total: 1650, stops: ['marais-blanc'] });
    // Sur l'eau, un réservoir ne suffit pas : il faut un hydravion.
    expect(eau).toMatchObject({ need: 'water', plane: 'sterne', tank: null });
    // Rien à acheter dans les cartes pour Marais-Blanc : la place au ponton reste la seule à faire d'abord.
    expect(worksFirst([loin!])).toBeNull();
  });

  it("l'atelier bâti, il ne reste que la pièce ; montée, l'escale n'est plus un obstacle", () => {
    const bati = { ...apresForet, zones: { atelier: 2 } };
    expect(route(bati, monde).blockers[0]).toMatchObject({ works: [], tank: { plane: 'grive', price: 450 }, total: 450 });
    const monte = { ...bati, planes: [{ model: 'grive', range: 9.6, parts: ['reservoir'] }] };
    expect(route(monte, monde).blockers.flatMap((b) => b.stops)).not.toContain('marais-blanc');
  });

  it("la portée se compte au dixième de lieue, comme au serveur : 8 × 1,2 = 9,6, la distance juste", () => {
    expect(monde.destinations.find((d) => d.id === 'marais-blanc')!.distance).toBe(9.6);
  });

  it("un avion qui a déjà son réservoir n'en reçoit pas un second : le cap passe au remède suivant", () => {
    const w: CapWorld = { ...monde, destinations: [...monde.destinations, { id: 'essai-loin', region: 'saline', distance: 11, runway: 'medium' }] };
    const c = { ...apresForet, zones: { atelier: 2 }, planes: [{ model: 'grive', range: 9.6, parts: ['reservoir'] }] };
    const loin = route(c, sansSuite(w)).blockers.find((b) => b.stops.includes('essai-loin'))!;
    expect(loin).toMatchObject({ plane: 'pic', tank: null, total: 3850 });
  });

  it("compte aussi l'avion d'occasion et son réservoir, quand c'est le moins cher", () => {
    // Une escale sur l'eau à 16 lieues : la Sterne porte à 14, le Goéland à 22.
    const w: CapWorld = { ...monde, destinations: [...monde.destinations, { id: 'essai-large', region: 'saline', distance: 16, runway: 'water' }] };
    const large = route({ ...apresForet, regions: [...apresForet.regions, 'archipel'], zones: { ponton: 2 } }, { ...w, regions: [...sansSuite(w).regions, { id: 'essai', page: 's-essai', route: { requires: 's-cote', cost: 1 } }] });
    const b = large.blockers.find((x) => x.stops.includes('essai-large'))!;
    // Sterne 3 850 + réservoir 1 180 + atelier 1 200 = 6 230 F ; le Goéland seul, 6 600 F.
    expect(b).toMatchObject({ plane: 'sterne', price: 3850, works: [atelier], tank: { plane: 'sterne', price: 1180 }, total: 6230 });
  });
});

describe("le cap et les Hauts-Plateaux d'Ocre", () => {
  const FORET = monde.destinations.filter((d) => d.region === 'cuivre').map((d) => `s-${d.id}`);

  it("toute la forêt livrée, la route des plateaux passe avant l'Archipel, qui demande encore la Côte", () => {
    const cap = route({ ...quinzeOctobre, stamps: 5, regions: ['brume', 'saline', 'cuivre'], album: pages(...VALLEE, 's-vallee', ...FORET, 's-foret') }, monde);
    expect(cap).toMatchObject({ region: 'ocre', requires: 's-foret', cost: 18, hasPage: true, enough: false, blockers: [] });
  });

  it("les corniches demandent le planeur, et le planeur va aussi aux moulins", () => {
    const CORNICHES = ['auberge-du-col', 'haute-bergerie', 'table-aux-etoiles'];
    const c: CapCompany = { ...quinzeOctobre, stamps: 0, regions: ['brume', 'saline', 'cuivre', 'ocre'], album: pages(...VALLEE, 's-vallee', ...FORET, 's-foret'), planes: [{ model: 'grive' }, { model: 'pic' }], zones: { hangar: 3 } };
    // La route du Désert, la seule qui parte des plateaux.
    const w: CapWorld = { ...monde, regions: monde.regions.filter((r) => !['archipel', 'blanc'].includes(r.id)) };
    const cap = route(c, w);
    expect(cap).toMatchObject({ region: 'verre', requires: 's-ocre' });
    const milan = { plane: 'milan', price: 2450, works: [], tank: null, total: 2450 };
    // Le Pic porte à 12 lieues : il fait le Pied-du-Col et Roussière. Pour le Champ-des-Vents, un
    // réservoir (1 450 F, atelier compris) coûte moins que le Milan ; mais il faut le Milan de toute façon.
    expect(cap.blockers).toEqual([{ need: 'ledge', ...milan, stops: CORNICHES }, { need: 'range', ...milan, stops: ['champ-des-vents'] }]);
    // Les corniches livrées, il ne manque plus que les moulins : le réservoir du Pic suffit.
    const moulins = route({ ...c, album: [...c.album, ...pages(...CORNICHES.map((d) => `s-${d}`))] }, w);
    expect(moulins.blockers).toMatchObject([{ need: 'range', plane: null, tank: { plane: 'pic' }, stops: ['champ-des-vents'] }]);
  });
});

describe("le cap tient jusqu'à la dernière escale", () => {
  const POSTES = ['les-cheminees', 'la-glaciere', 'veille-au-loin', 'la-poste-restante', 'la-veilleuse'];
  const sauf = (...ids: string[]) => monde.stamps.filter((s) => !ids.includes(s.id));
  /**
   * La fin d'une partie jouée en entier le 27 décembre : les sept régions ouvertes, les six
   * places du hangar prises, 102 043 F en caisse, et cinq postes du Grand Blanc hors de
   * portée. Le cap n'en disait rien : « Reste l'album : 8 pages à coller. » Six parties sur
   * douze s'arrêtaient là, faute de savoir qu'il fallait une Bernache.
   */
  const bloquee: CapCompany = {
    stamps: 46,
    regions: monde.regions.map((r) => r.id),
    album: sauf(...POSTES.map((d) => `s-${d}`), 's-nuit', 's-tempete', 's-blanc'),
    planes: ['grive', 'grive', 'heron', 'martinet', 'milan', 'pic', 'sterne', 'goeland'].map((model) => ({ model })),
    pilots: monde.pilots.map((p) => ({ pilot: p.id })),
    zones: { atelier: 3, cafe: 3, hangar: 4, ponton: 3, runway: 3, tour: 3 },
  };
  const bernache = { need: 'range', plane: 'bernache', price: 8300, tank: null, total: 8300, stops: POSTES };

  it("toutes les routes ouvertes, il nomme encore les escales qui restent, l'avion, et la place à faire", () => {
    const cap = nextCap(monde, bloquee);
    expect(cap).toEqual({ kind: 'album', missing: 8, regions: [{ page: 's-blanc', toDeliver: POSTES }], blockers: [{ ...bernache, works: [{ work: 'cede', cost: 0 }] }] });
    // Le hangar est plein : la carte de la Bernache ne viendra qu'une fois un avion cédé.
    expect(cap.kind === 'album' && worksFirst(cap.blockers)).toBe('room');
  });

  it("un avion cédé, il ne manque plus que la Bernache ; achetée, il ne reste qu'à livrer", () => {
    const cede = { ...bloquee, planes: bloquee.planes.slice(1) };
    expect(nextCap(monde, cede)).toMatchObject({ blockers: [{ ...bernache, works: [] }] });
    expect(nextCap(monde, { ...cede, planes: [...cede.planes, { model: 'bernache' }] })).toEqual({ kind: 'album', missing: 8, regions: [{ page: 's-blanc', toDeliver: POSTES }], blockers: [] });
  });

  it("le Désert et le Grand Blanc, qui n'ouvrent aucune route, y sont tous les deux", () => {
    const cap = nextCap(monde, { ...bloquee, album: sauf('s-phare-des-sables', 's-verre', 's-la-veilleuse', 's-blanc') });
    expect(cap).toMatchObject({ kind: 'album', missing: 4, regions: [{ page: 's-verre', toDeliver: ['phare-des-sables'] }, { page: 's-blanc', toDeliver: ['la-veilleuse'] }] });
  });

  it("un avion qu'il faut de toute façon sert partout où il va : la Bernache, pas trois avions de plus", () => {
    // Deux Grives et une Sterne, tout bâti ; le Désert et le Grand Blanc à livrer. Escale par
    // escale, le moins cher était le Milan (2 450 F), le Héron (5 600 F), puis le Héron et son
    // réservoir (7 230 F) — et la Bernache (8 300 F) pour le Grand Blanc, qui va aussi partout.
    const DESERT = ['derniere-fontaine', 'la-soufflerie', 'grand-miroir', 'les-ecritoires', 'puits-qui-chante', 'phare-des-sables'];
    const c = { ...bloquee, planes: ['grive', 'grive', 'sterne'].map((model) => ({ model })), album: sauf(...[...DESERT, 'l-eau-libre', ...POSTES].map((d) => `s-${d}`), 's-verre', 's-blanc') };
    const cap = nextCap(monde, c);
    expect(cap.kind === 'album' && cap.blockers.map((b) => [b.plane, b.total, b.stops])).toEqual([['bernache', 8300, [...DESERT, ...POSTES]], ['goeland', 6600, ['l-eau-libre']]]);
    // Le Grand Blanc livré, la Bernache n'est plus nécessaire : le Héron et son réservoir font tout le Désert.
    const desert = nextCap(monde, { ...c, album: sauf(...DESERT.map((d) => `s-${d}`), 's-verre') });
    expect(desert.kind === 'album' && desert.blockers.map((b) => [b.plane, b.tank?.plane, b.total, b.stops])).toEqual([['heron', 'heron', 7230, DESERT]]);
  });

  it("toutes les escales livrées, il ne reste que les pages à compter", () => {
    expect(nextCap(monde, { ...bloquee, album: sauf('s-nuit', 's-tempete') })).toEqual({ kind: 'album', missing: 2, regions: [], blockers: [] });
  });
});
