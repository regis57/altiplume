/**
 * Le cap : la prochaine route à ouvrir, et ce qui manque vraiment pour y arriver.
 *
 * Deux défauts relevés le 15 octobre, sur une vraie partie :
 *
 * 1. Le cap visait la première région fermée **dans l'ordre de la liste**. Une fois
 *    la Côte ouverte, il désignait l'Archipel (la page « Toute la Côte » et 15
 *    cachets) alors que la Forêt de Cuivre ne demandait plus que 4 cachets : sa page
 *    était déjà dans l'album. Les routes s'ouvrent dans n'importe quel ordre ; le cap
 *    vise maintenant **la plus proche** : d'abord celle dont la page est acquise, puis
 *    celle qui demande le moins d'avions neufs, de livraisons, puis de cachets.
 * 2. Il listait les escales à livrer sans dire que la flotte ne pouvait pas toutes y
 *    aller. Avec une Grive seule, trois escales de la Côte sont sur l'eau et une
 *    quatrième est hors de portée. Le cap dit maintenant l'avion qu'il y faut, et ce
 *    qu'il demande à l'aérodrome (place au hangar ou au ponton, piste plus longue),
 *    avec les mêmes règles que le serveur.
 *
 * Et un troisième, relevé le 31 octobre sur la partie de la Croisette (deux Grives,
 * le hangar à deux places, le pré fauché) : le cap promettait le remède le moins cher,
 * mais triait les avions sur leur prix de catalogue, que personne ne paie (un avion ne
 * s'achète que par sa carte d'occasion, sim.ts, `playCard`), sans compter les
 * chantiers. Pour Marais-Blanc, il désignait le Martinet (carte 2 600 F, piste roulée
 * 900 F, atelier 2 000 F alors : 5 500 F) quand le Pic y va pour 5 150 F (carte
 * 3 150 F, atelier 2 000 F ; il décolle du pré). Il proposait aussi « un pilote Longues
 * routes », que le joueur ne choisissait pas : la carte d'embauche prenait toujours le
 * suivant de la liste (depuis le café, il choisit parmi ceux qui passent, mais ne fait pas
 * venir celui qu'il veut). Le cap trie maintenant sur ce qu'il faut vraiment réunir —
 * la carte d'occasion, et les niveaux à bâtir — et dit chaque prix, et le total.
 *
 * Un dernier, relevé le 27 décembre en jouant des parties entières : une fois la dernière
 * route ouverte, le cap ne disait plus que « Reste l'album : N pages ». Or le Désert et le
 * Grand Blanc n'ouvrent aucune route : leurs escales n'étaient donc jamais listées, ni
 * l'avion qu'il y faut. Six parties sur douze s'arrêtaient là, le hangar plein, sans la
 * Bernache. Le cap liste maintenant les escales qui restent, avec ce qu'elles demandent.
 *
 * Et aussitôt un autre : chaque escale recevait le remède le moins cher pour elle seule.
 * Avec deux Grives et une Sterne, le Désert demandait le Milan (2 450 F), le Héron
 * (5 600 F), puis le Héron et son réservoir (7 230 F) — quand la Bernache (8 300 F), qu'il
 * faut de toute façon pour le Grand Blanc, va partout. Un avion qu'il faut de toute façon
 * sert maintenant à toutes les escales où il va (`blockersOf`).
 *
 * Fonction pure : ni réseau, ni page. Elle rend des identifiants et des francs ;
 * l'affichage met les mots.
 */

import { lands, RUNWAY_ORDER } from './piste.ts';

export interface CapWorld {
  readonly regions: readonly { readonly id: string; readonly page: string; readonly route?: { readonly requires: string; readonly cost: number } }[];
  readonly destinations: readonly { readonly id: string; readonly region: string; readonly distance: number; readonly runway: string }[];
  /** Pas de prix ici : celui du catalogue n'est jamais payé. Le prix d'un avion est celui de sa carte. */
  readonly planes: readonly { readonly id: string; readonly range: number; readonly runway: string; readonly parts?: Readonly<Record<string, number>> }[];
  /** Les pièces de l'atelier. Le cap n'en lit qu'une : le réservoir, qui fait porter plus loin. */
  readonly parts?: readonly { readonly id: string; readonly range?: number }[];
  readonly pilots: readonly { readonly id: string; readonly traits: readonly string[] }[];
  /** `range` : le facteur de portée d'un trait (« Longues routes »), s'il en a un : l'allonge des pilotes engagés. */
  readonly traits: readonly { readonly id: string; readonly range?: number }[];
  /** `cost` : ce que coûte ce niveau, depuis le précédent ; on les bâtit un par un (sim.ts, `upgradeZone`). */
  readonly zones: readonly { readonly id: string; readonly levels: readonly { readonly level: number; readonly cost: number; readonly runway?: string; readonly planes?: number; readonly seaplanes?: number; readonly parts?: readonly string[] }[] }[];
  /**
   * Les cartes : on n'y lit que les avions d'occasion (`offer.type === 'plane'`), seul
   * moyen d'en acheter un, avec leur prix — et leur région : une carte de la Forêt ne
   * vient au tirage qu'une fois la Forêt ouverte (sim.ts, `drawCards`).
   */
  readonly cards: readonly { readonly kind: string; readonly region?: string; readonly offer?: { readonly type: string; readonly model?: string; readonly price?: number } }[];
  readonly stamps: readonly { readonly id: string }[];
}

export interface CapCompany {
  readonly stamps: number;
  readonly regions: readonly string[];
  readonly album: readonly { readonly id: string }[];
  /** `range` : la portée de cet avion-là, pièces comprises. */
  readonly planes: readonly { readonly model: string; readonly range?: number; readonly parts?: readonly string[] }[];
  readonly pilots: readonly { readonly pilot: string }[];
  readonly zones: Readonly<Record<string, number>>;
}

/** Pourquoi la flotte n'y va pas. */
export type Need =
  /** Un avion sait s'y poser, mais aucun ne porte assez loin. */
  | 'range'
  /** Sur l'eau : il faut un hydravion. */
  | 'water'
  /** En clairière : il faut l'avion des clairières. */
  | 'clearing'
  /** Sur une corniche : il faut un planeur. */
  | 'ledge'
  /** Une piste trop courte pour tous les avions de la flotte. */
  | 'strip';

/** Ce que l'avion demande à l'aérodrome ; `cede` : sa zone est au bout et pleine, il faut céder un avion. */
export type Work = 'hangar' | 'pontoon' | 'runway' | 'cede' | 'workshop';

/** Un chantier qui manque, et son prix : tous les niveaux à bâtir jusqu'au premier qui suffit. */
export interface WorkCost {
  readonly work: Work;
  readonly cost: number;
}

/** Des escales que la flotte ne peut pas livrer, pour la même raison et le même remède. */
export interface Blocker {
  readonly need: Need;
  /**
   * L'avion à acheter : celui du remède le moins cher en tout. `null` quand un avion du
   * hangar y va une fois sa piste bâtie, ou quand rien ne peut y aller.
   */
  readonly plane: string | null;
  /** Le prix de sa carte d'occasion ; 0 sans avion à acheter. */
  readonly price: number;
  readonly works: readonly WorkCost[];
  /** Le réservoir d'aile à monter, et sur quel modèle ; `null` s'il n'en faut pas. */
  readonly tank: { readonly plane: string; readonly price: number } | null;
  /** Ce qu'il faut réunir en tout : la carte, les chantiers et le réservoir. */
  readonly total: number;
  readonly stops: readonly string[];
}

export interface RouteCap {
  readonly kind: 'route';
  readonly region: string;
  readonly requires: string;
  readonly cost: number;
  readonly hasPage: boolean;
  readonly enough: boolean;
  /** Les escales encore à livrer une première fois pour coller la page demandée. */
  readonly toDeliver: readonly string[];
  readonly blockers: readonly Blocker[];
}

/** Toutes les routes sont ouvertes : les pages qui restent, et d'abord les escales jamais livrées. */
export interface AlbumCap {
  readonly kind: 'album';
  readonly missing: number;
  /** Chaque région dont la page manque encore, et les escales à livrer pour la coller. */
  readonly regions: readonly { readonly page: string; readonly toDeliver: readonly string[] }[];
  readonly blockers: readonly Blocker[];
}

export type Cap = RouteCap | AlbumCap | { readonly kind: 'done' };

type Plane = CapWorld['planes'][number] & { readonly tanked?: boolean };
type Stop = CapWorld['destinations'][number];

function reaches(plane: Plane, stop: Stop, reach: number): boolean {
  return lands(plane, stop) && stop.distance <= plane.range * reach;
}

/** La pièce qui fait porter plus loin (`packages/server/src/world/pieces.ts`). */
const TANK = 'reservoir';

interface Fleet {
  /** Les avions qui décollent de la piste actuelle : ceux qui livrent vraiment. */
  readonly models: readonly Plane[];
  /** Tous les avions possédés, cloués au sol compris : ils prennent une place au hangar. */
  readonly owned: readonly Plane[];
  /** Les avions achetés avant leur piste : le serveur refuse leur départ (`home_runway_too_short`). */
  readonly grounded: readonly Plane[];
  readonly reach: number;
}

/** Les avions de la compagnie, et l'allonge de son pilote le plus endurant. */
function fleetOf(world: CapWorld, c: CapCompany): Fleet {
  const owned = c.planes.flatMap((p): Plane[] => {
    const m = world.planes.find((x) => x.id === p.model);
    return m ? [{ ...m, range: p.range ?? m.range, tanked: p.parts?.includes(TANK) ?? false }] : [];
  });
  const home = levelOf(world, c, 'runway')?.runway ?? 'short';
  // La règle de départ du serveur (checkCrew) : l'hydravion part de la rivière, les
  // autres demandent une piste au moins aussi longue que la leur.
  const takesOff = (m: Plane) => m.runway === 'water' || (RUNWAY_ORDER[m.runway] ?? 9) <= (RUNWAY_ORDER[home] ?? 0);
  const reach = c.pilots.reduce((best, p) => {
    const traits = world.pilots.find((x) => x.id === p.pilot)?.traits ?? [];
    return traits.reduce((b, id) => Math.max(b, world.traits.find((t) => t.id === id)?.range ?? 1), best);
  }, 1);
  return { models: owned.filter(takesOff), owned, grounded: owned.filter((m) => !takesOff(m)), reach };
}

function levelOf(world: CapWorld, c: CapCompany, zone: string) {
  return world.zones.find((z) => z.id === zone)?.levels.find((l) => l.level === (c.zones[zone] ?? 1));
}

type Level = CapWorld['zones'][number]['levels'][number];

/**
 * Ce que coûte la zone jusqu'au premier niveau qui convient : 0 si le niveau actuel
 * convient déjà, la somme des niveaux à bâtir sinon (on les bâtit un par un) ; `null`
 * si aucun ne convient, même le dernier.
 */
function buildCost(world: CapWorld, c: CapCompany, zone: string, fits: (l: Level) => boolean): number | null {
  const levels = [...(world.zones.find((z) => z.id === zone)?.levels ?? [])].sort((a, b) => a.level - b.level);
  const current = c.zones[zone] ?? 1;
  const here = levels.find((l) => l.level === current);
  if (here && fits(here)) return 0;
  let cost = 0;
  for (const l of levels.filter((x) => x.level > current)) {
    cost += l.cost;
    if (fits(l)) return cost;
  }
  return null;
}

/** La piste qu'il faut à ce modèle pour décoller d'ici : la règle de départ du serveur (checkCrew). */
function runwayFor(world: CapWorld, c: CapCompany, plane: Plane): WorkCost[] | null {
  if (plane.runway === 'water') return [];
  const cost = buildCost(world, c, 'runway', (l) => (RUNWAY_ORDER[l.runway ?? 'short'] ?? 0) >= (RUNWAY_ORDER[plane.runway] ?? 9));
  return cost === null ? null : cost > 0 ? [{ work: 'runway', cost }] : [];
}

/**
 * Ce que l'aérodrome doit bâtir pour accueillir un avion de plus, et le faire décoller :
 * les règles d'achat (`playCard` : une place au hangar, ou au ponton pour un hydravion)
 * et de départ du serveur. Zone au dernier niveau, et pleine : il n'y a plus rien à
 * bâtir, la place vient d'un avion qu'on cède (`cede`, sans rien payer). `null` si aucune
 * piste ne lui suffira jamais.
 */
function worksFor(world: CapWorld, c: CapCompany, fleet: Fleet, plane: Plane): WorkCost[] | null {
  const seaplane = plane.runway === 'water';
  const owned = fleet.owned.filter((m) => (m.runway === 'water') === seaplane).length;
  const place = seaplane
    ? buildCost(world, c, 'ponton', (l) => (l.seaplanes ?? 0) > owned)
    : buildCost(world, c, 'hangar', (l) => (l.planes ?? 0) > owned);
  const runway = runwayFor(world, c, plane);
  if (runway === null) return null;
  if (place === null) return [{ work: 'cede', cost: 0 }, ...runway];
  return [...(place > 0 ? [{ work: seaplane ? 'pontoon' as const : 'hangar' as const, cost: place }] : []), ...runway];
}

/**
 * Les avions qu'une carte d'occasion peut apporter : la carte la moins chère de chaque
 * modèle, si sa région est ouverte. Les deux autres règles de tirage du serveur
 * (sim.ts, `drawCards`) sont déjà dans le chemin chiffré : pas d'avion sans place libre
 * — son chemin compte la place à bâtir, ou l'avion à céder ; pas d'avion à deux crans de piste de plus que l'aérodrome
 * (`planeWithinReach`) — la carte du Héron ne sort pas sur le pré, mais son chemin
 * compte la piste roulée puis la grande, et elle vient une fois la piste roulée bâtie.
 * Le total est juste ; l'ordre, c'est les chantiers d'abord (`worksFirst`).
 */
function offers(world: CapWorld, c: CapCompany): Map<string, number> {
  const out = new Map<string, number>();
  for (const k of world.cards) {
    if (k.kind !== 'opportunity' || k.offer?.type !== 'plane' || !k.offer.model || k.offer.price === undefined) continue;
    if (k.region && !c.regions.includes(k.region)) continue;
    out.set(k.offer.model, Math.min(out.get(k.offer.model) ?? Infinity, k.offer.price));
  }
  return out;
}

/** Un remède, et l'avion tel qu'il volerait une fois tout payé ; `null` quand rien n'y va. */
type Remedy = Omit<Blocker, 'need' | 'stops'> & { readonly flying: Plane | null };

const remedy = (r: Omit<Remedy, 'total'>): Remedy => ({ ...r, total: r.price + (r.tank?.price ?? 0) + r.works.reduce((n, w) => n + w.cost, 0) });

/**
 * Ce que demande un réservoir d'aile sur cet avion : son prix, l'atelier s'il est encore à
 * bâtir, et l'avion tel qu'il volerait. `null` s'il en a déjà un, ou si rien ne le monte.
 */
function tankFor(world: CapWorld, c: CapCompany, plane: Plane): { flying: Plane; tank: { plane: string; price: number }; works: WorkCost[] } | null {
  const price = plane.parts?.[TANK];
  const factor = world.parts?.find((p) => p.id === TANK)?.range;
  const cost = buildCost(world, c, 'atelier', (l) => l.parts?.includes(TANK) ?? false);
  if (plane.tanked || price === undefined || factor === undefined || cost === null) return null;
  // Au dixième de lieue, comme le serveur (`equip`).
  const flying = { ...plane, range: Math.round(plane.range * factor * 10) / 10 };
  return { flying, tank: { plane: plane.id, price }, works: cost > 0 ? [{ work: 'workshop', cost }] : [] };
}

/**
 * Pourquoi une escale est hors d'atteinte, et le remède le moins cher **en tout** : un
 * avion du hangar qui y va mais ne décolle pas d'ici (sa piste seule), un avion d'occasion
 * (sa carte, sa place, sa piste), et l'un ou l'autre avec un réservoir d'aile, s'il ne lui
 * manque que de porter plus loin (l'atelier et la pièce). À égalité, l'avion qu'on a déjà,
 * puis l'ordre du monde.
 */
function blockerFor(world: CapWorld, c: CapCompany, fleet: Fleet, stop: Stop): { stop: Stop; need: Need; remedy: Remedy } {
  const landers = fleet.models.filter((m) => lands(m, stop));
  const need: Need = landers.length > 0 ? 'range'
    : stop.runway === 'water' ? 'water'
    : stop.runway === 'clearing' ? 'clearing'
    : stop.runway === 'ledge' ? 'ledge'
    : 'strip';
  const remedies: Remedy[] = [];
  // Le 18 octobre, un Martinet acheté sur le pré : il lui faut sa piste, pas un avion de plus.
  for (const m of fleet.grounded) {
    const works = reaches(m, stop, fleet.reach) ? runwayFor(world, c, m) : null;
    if (works) remedies.push(remedy({ plane: null, price: 0, works, tank: null, flying: m }));
  }
  for (const m of fleet.owned) {
    const fit = reaches(m, stop, fleet.reach) ? null : tankFor(world, c, m);
    const runway = fit && reaches(fit.flying, stop, fleet.reach) ? runwayFor(world, c, m) : null;
    if (fit && runway) remedies.push(remedy({ plane: null, price: 0, works: [...runway, ...fit.works], tank: fit.tank, flying: fit.flying }));
  }
  const forSale = offers(world, c);
  for (const m of world.planes) {
    const price = forSale.get(m.id);
    if (price === undefined) continue;
    const fit = reaches(m, stop, fleet.reach) ? null : tankFor(world, c, m);
    const flying = fit?.flying ?? m;
    if (!reaches(flying, stop, fleet.reach)) continue;
    const works = worksFor(world, c, fleet, m);
    if (works) remedies.push(remedy({ plane: m.id, price, works: [...works, ...(fit?.works ?? [])], tank: fit?.tank ?? null, flying }));
  }
  const best = remedies.reduce<Remedy | null>((a, b) => (a === null || b.total < a.total ? b : a), null);
  return { stop, need, remedy: best ?? { plane: null, price: 0, works: [], tank: null, total: 0, flying: null } };
}

/** Les escales d'une région qui n'ont encore rien reçu. */
function undelivered(world: CapWorld, c: CapCompany, region: string): Stop[] {
  return world.destinations.filter((d) => d.region === region && !c.album.some((a) => a.id === `s-${d.id}`));
}

/**
 * Parmi ces escales, celles où la flotte ne va pas, réunies par remède. Du remède le plus
 * cher au moins cher : une escale où va déjà un avion qu'une autre demande de toute façon
 * n'en demande pas de plus. Le serveur compte pareil (sim.ts, `planesAwaited`).
 */
function blockersOf(world: CapWorld, c: CapCompany, fleet: Fleet, stops: readonly Stop[]): Blocker[] {
  const blocked = stops.filter((stop) => !fleet.models.some((m) => reaches(m, stop, fleet.reach))).map((stop) => blockerFor(world, c, fleet, stop));
  const kept: Remedy[] = [];
  const chosen = new Map<string, Remedy>();
  for (const { stop, remedy: own } of [...blocked].sort((a, b) => b.remedy.total - a.remedy.total)) {
    // Le moins cher de ceux qu'on garde déjà, s'il y va ; sinon, le sien.
    const already = kept.findLast((r) => r.flying !== null && reaches(r.flying, stop, fleet.reach));
    if (!already) kept.push(own);
    chosen.set(stop.id, already ?? own);
  }
  const blockers: Blocker[] = [];
  const key = (x: Omit<Blocker, 'stops'>) => JSON.stringify([x.need, x.plane, x.works, x.tank]);
  for (const { stop, need } of blocked) {
    const { plane, price, works, tank, total } = chosen.get(stop.id)!;
    const b = { need, plane, price, works, tank, total };
    const same = blockers.find((x) => key(x) === key(b));
    if (same) (same.stops as string[]).push(stop.id);
    else blockers.push({ ...b, stops: [stop.id] });
  }
  return blockers;
}

function routeCap(world: CapWorld, c: CapCompany, fleet: Fleet, region: CapWorld['regions'][number]): RouteCap & { sourceOpen: boolean } {
  const route = region.route!;
  const hasPage = c.album.some((a) => a.id === route.requires);
  const from = world.regions.find((x) => x.page === route.requires);
  const sourceOpen = from ? c.regions.includes(from.id) : true;
  const toDeliver = from && !hasPage ? undelivered(world, c, from.id) : [];
  const blockers = sourceOpen ? blockersOf(world, c, fleet, toDeliver) : [];
  return {
    kind: 'route', region: region.id, requires: route.requires, cost: route.cost,
    hasPage, enough: c.stamps >= route.cost, toDeliver: toDeliver.map((d) => d.id), blockers, sourceOpen,
  };
}

/**
 * Ce qu'il faut préparer avant que la carte de l'avion vienne : sa place, sa piste, ou les
 * deux ; `null` s'il n'y a rien à préparer, ou pas d'avion à acheter. Depuis le 26 décembre,
 * la carte d'un avion ne vient au tirage qu'une fois sa place libre (sim.ts, `drawCards`) ;
 * depuis le 27, celle que le cap demande vient alors d'elle-même (`planesAwaited`). Le cap
 * dit donc de bâtir d'abord : la carte n'attend que cela.
 */
export function worksFirst(blockers: readonly Blocker[]): 'room' | 'runway' | 'both' | null {
  const works = blockers.flatMap((b) => (b.plane === null ? [] : b.works.map((w) => w.work)));
  const room = works.some((w) => w === 'hangar' || w === 'pontoon' || w === 'cede');
  const runway = works.includes('runway');
  return room && runway ? 'both' : room ? 'room' : runway ? 'runway' : null;
}

/**
 * Céder un avion ferait-il la place qui manque ? Seulement s'il s'en cède un du même côté :
 * au ponton encore à bâtir, il n'y a pas d'hydravion à laisser partir, et le serveur garde
 * le dernier avion de la ligne régulière (`resale` à `null`).
 */
export function cedeFrees(world: CapWorld, planes: readonly { readonly model: string; readonly resale: number | null }[], blockers: readonly Blocker[]): boolean {
  const afloat = (model: string) => world.planes.find((p) => p.id === model)?.runway === 'water';
  return blockers.some((b) => b.plane !== null && b.works.some((w) => w.work === 'hangar' || w.work === 'pontoon' || w.work === 'cede')
    && planes.some((p) => p.resale !== null && afloat(p.model) === afloat(b.plane!)));
}

/** La prochaine route, la plus proche ; ou l'album quand toutes sont ouvertes, et les escales qu'il y manque. */
export function nextCap(world: CapWorld, c: CapCompany): Cap {
  const closed = world.regions.filter((r) => r.route && !c.regions.includes(r.id));
  const fleet = fleetOf(world, c);
  if (closed.length === 0) {
    const missing = world.stamps.length - c.album.length;
    if (missing <= 0) return { kind: 'done' };
    const left = world.regions.map((r) => ({ page: r.page, stops: undelivered(world, c, r.id) })).filter((r) => r.stops.length > 0);
    return {
      kind: 'album', missing, regions: left.map((r) => ({ page: r.page, toDeliver: r.stops.map((d) => d.id) })),
      blockers: blockersOf(world, c, fleet, left.flatMap((r) => r.stops)),
    };
  }
  const ranked = closed.map((r, order) => {
    const cap = routeCap(world, c, fleet, r);
    const stuck = cap.blockers.reduce((n, b) => n + b.stops.length, 0);
    return { cap, key: [cap.sourceOpen ? 0 : 1, cap.hasPage ? 0 : 1, stuck, cap.toDeliver.length, Math.max(0, cap.cost - c.stamps), order] };
  }).sort((a, b) => {
    for (let i = 0; i < a.key.length; i++) if (a.key[i] !== b.key[i]) return a.key[i]! - b.key[i]!;
    return 0;
  });
  const { kind, region, requires, cost, hasPage, enough, toDeliver, blockers } = ranked[0]!.cap;
  return { kind, region, requires, cost, hasPage, enough, toDeliver, blockers };
}
