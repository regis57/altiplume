/**
 * Le formulaire d'envoi : quel avion peut y aller, et ce que le vol coûtera et durera.
 *
 * Le serveur tranche (`checkCrew` dans `packages/server/src/game/sim.ts`) ; le client
 * ne fait que l'annoncer avant le clic. Deux défauts relevés à la revue du 18 octobre :
 *
 * 1. L'estimation ignorait les traits des pilotes : « Économe » baisse l'entretien,
 *    « Tête brûlée » va plus vite. Héron et Ilias vers Combe-aux-Rosées, avec
 *    l'atelier : l'écran disait ≈ 24 min et 18 F, le serveur faisait voler 21 min et
 *    débitait 16 F.
 * 2. Le formulaire présélectionnait le premier avion libre, même s'il ne pouvait pas
 *    se poser là-bas : une Grive pour un contrat sur l'eau, d'où un « trop lourd » ou
 *    un convoi que le serveur refusait ensuite (« il faut un hydravion »).
 *
 * Et depuis le 27 décembre 2026, il propose le pilote avec qui on a le moins volé.
 *
 * Fonctions pures, avec les règles et l'ordre des refus du serveur.
 */

import { lands, RUNWAY_ORDER } from './piste.ts';

/** L'air rare des plateaux : le même facteur que le serveur (`THIN_AIR_FACTOR`). */
const THIN_AIR_FACTOR = 1.25;

export interface EnvoiWorld {
  readonly planes: readonly { readonly id: string; readonly capacity: number; readonly speed: number; readonly range: number; readonly upkeep: number; readonly runway: string; readonly engineless?: boolean }[];
  readonly pilots: readonly { readonly id: string; readonly traits: readonly string[]; readonly wage: number }[];
  /** Les facteurs d'un trait qui se voient avant le départ : portée, vitesse, entretien. */
  readonly traits: readonly { readonly id: string; readonly range?: number; readonly speed?: number; readonly fuel?: number }[];
  readonly zones: readonly { readonly id: string; readonly levels: readonly { readonly level: number; readonly runway?: string; readonly maintenance?: number }[] }[];
  readonly seasons: readonly { readonly id: string; readonly effects: { readonly duration?: number } }[];
}

export interface EnvoiCompany {
  /** Un avion équipé à l'atelier a ses chiffres à lui ; sans eux, ceux de son modèle. */
  readonly planes: readonly { readonly id: string; readonly model: string; readonly busyUntil: number | null; readonly speed?: number; readonly range?: number; readonly capacity?: number; readonly tank?: boolean }[];
  readonly pilots: readonly { readonly id: string; readonly pilot: string; readonly affinity: number; readonly busyUntil: number | null; readonly restedAt: number | null }[];
  readonly zones: Readonly<Record<string, number>>;
  readonly season: { readonly id: string };
}

export interface Stop { readonly distance: number; readonly runway: string; readonly hazard?: string }

/** Les refus du serveur qui tiennent à l'avion et à l'escale, dans son ordre. */
export type CrewProblem = 'needs_seaplane' | 'needs_water' | 'needs_clearing_plane' | 'needs_glider' | 'runway_too_short' | 'out_of_range' | 'home_runway_too_short';

type Plane = EnvoiWorld['planes'][number] & { readonly tank?: boolean };

/** L'avion tel qu'il vole : son modèle, avec les chiffres de ses pièces (le serveur les donne). */
export function planeOf(world: EnvoiWorld, c: EnvoiCompany, planeId: string): Plane | undefined {
  const owned = c.planes.find((p) => p.id === planeId);
  const model = world.planes.find((m) => m.id === owned?.model);
  return owned && model ? { ...model, speed: owned.speed ?? model.speed, range: owned.range ?? model.range, capacity: owned.capacity ?? model.capacity, ...(owned.tank ? { tank: true } : {}) } : undefined;
}

/** Pas de pompe là-bas, un moteur, et pas de réservoir d'aile : il faut loger le bidon du retour. */
export function carriesCan(plane: Plane, stop: Stop): boolean {
  return stop.hazard === 'dry' && !plane.tank && !plane.engineless;
}

/** Les sacs qu'un avion porte jusqu'à une escale : `bagsTo` du serveur. */
export function bagsTo(plane: Plane, stop: Stop): number {
  return Math.max(0, plane.capacity - (carriesCan(plane, stop) ? 1 : 0));
}

/** Un seul avion de la compagnie suffit-il pour ces sacs, jusque-là ? On ne regarde pas s'il est libre. */
export function carriesAlone(world: EnvoiWorld, c: EnvoiCompany, bags: number, stop: Stop): boolean {
  const reach = c.pilots.reduce((best, p) => Math.max(best, pilotReach(world, c, p.id)), 1);
  return c.planes.some((p) => {
    const plane = planeOf(world, c, p.id);
    return plane !== undefined && bagsTo(plane, stop) >= bags && crewProblem(world, c, p.id, reach, stop) === null;
  });
}

function templateOf(world: EnvoiWorld, c: EnvoiCompany, pilotId: string) {
  return world.pilots.find((x) => x.id === c.pilots.find((p) => p.id === pilotId)?.pilot);
}

/** Le produit des facteurs des traits d'un pilote pour un effet : `traitFactor` du serveur. */
export function traitFactor(world: EnvoiWorld, traits: readonly string[], effect: 'range' | 'speed' | 'fuel'): number {
  return traits.reduce((f, id) => f * (world.traits.find((t) => t.id === id)?.[effect] ?? 1), 1);
}

/** L'allonge d'un pilote engagé (« Longues routes ») ; 1 s'il n'en a pas. */
export function pilotReach(world: EnvoiWorld, c: EnvoiCompany, pilotId: string): number {
  return traitFactor(world, templateOf(world, c, pilotId)?.traits ?? [], 'range');
}

/** Un pilote qui se repose encore à l'instant `now` (horloge du serveur). */
export function isResting(p: { readonly restedAt: number | null }, now: number): boolean {
  return p.restedAt !== null && p.restedAt > now;
}

/** Un pilote au sol et reposé. */
export function pilotFree(p: EnvoiCompany['pilots'][number], now: number): boolean {
  return p.busyUntil === null && !isResting(p, now);
}

/** La meilleure allonge parmi les pilotes libres : ce qu'on peut espérer de l'équipage. */
export function bestFreeReach(world: EnvoiWorld, c: EnvoiCompany, now: number): number {
  return c.pilots.filter((p) => pilotFree(p, now)).reduce((best, p) => Math.max(best, pilotReach(world, c, p.id)), 1);
}

/**
 * Pourquoi cet avion, avec cette allonge de pilote, ne peut pas faire ce vol ; `null`
 * s'il le peut. Mêmes règles et même ordre que `checkCrew` : se poser, la portée,
 * puis décoller de chez soi.
 */
export function crewProblem(world: EnvoiWorld, c: EnvoiCompany, planeId: string, reach: number, stop: Stop): CrewProblem | null {
  const model = planeOf(world, c, planeId);
  if (!model) return null;
  if (!lands(model, stop)) {
    if (stop.runway === 'water') return 'needs_seaplane';
    if (model.runway === 'water') return 'needs_water';
    if (stop.runway === 'clearing') return 'needs_clearing_plane';
    if (stop.runway === 'ledge') return 'needs_glider';
    return 'runway_too_short';
  }
  if (stop.distance > model.range * reach) return 'out_of_range';
  if (model.runway !== 'water') {
    const home = world.zones.find((z) => z.id === 'runway')?.levels.find((l) => l.level === (c.zones['runway'] ?? 1))?.runway ?? 'short';
    if ((RUNWAY_ORDER[model.runway] ?? 9) > (RUNWAY_ORDER[home] ?? 0)) return 'home_runway_too_short';
  }
  return null;
}

/** Les sacs que cet avion porte jusque-là, avec cette allonge ; -1 s'il ne peut pas y aller. */
function roomTo(world: EnvoiWorld, c: EnvoiCompany, planeId: string, reach: number, stop: Stop): number {
  const plane = planeOf(world, c, planeId);
  return plane && crewProblem(world, c, planeId, reach, stop) === null ? bagsTo(plane, stop) : -1;
}

/** Parmi ces choix, ceux qui portent tous les sacs ; faute de mieux, ceux qui en portent le plus. */
function carrying<T>(choices: readonly T[], room: (x: T) => number, bags: number): T[] {
  const enough = Math.max(0, Math.min(bags, Math.max(...choices.map(room))));
  return choices.filter((x) => room(x) >= enough);
}

/** Ce que l'avion doit faire, en plus d'aller là-bas. */
export interface PlaneWish {
  /** Les sacs à porter (un au moins) ; pour une escorte, ceux que l'avion de tête ne prend pas. */
  readonly bags?: number;
  /** L'avion de tête, quand on choisit l'escorte. */
  readonly exclude?: string | undefined;
  /** Un contrat urgent : avec ce pilote, dans ce délai. */
  readonly urgent?: { readonly pilotId: string; readonly deadlineMin: number } | undefined;
}

/**
 * L'avion à présélectionner : le premier libre qui peut y aller avec l'allonge donnée et
 * porte tous les sacs ; s'il n'y en a pas, celui qui en porte le plus ; à défaut, le premier
 * libre (le formulaire dira pourquoi il ne part pas). Pour un contrat urgent, on propose
 * d'abord un avion qui arrivera à temps, si possible par tous les temps.
 */
export function pickPlane(world: EnvoiWorld, c: EnvoiCompany, stop: Stop, reach: number, { bags = 1, exclude, urgent }: PlaneWish = {}): string | null {
  const free = c.planes.filter((p) => p.busyUntil === null && p.id !== exclude);
  const able = carrying(free, (p) => roomTo(world, c, p.id, reach, stop), bags);
  const arrives = (p: { readonly id: string }) => {
    const e = urgent ? crewEstimate(world, c, p.id, urgent.pilotId, stop) : null;
    return e && urgent ? bonusOutlook(e.durationMs, stop.hazard, urgent.deadlineMin) : 'late';
  };
  return (able.find((p) => arrives(p) === 'inTime') ?? able.find((p) => arrives(p) === 'weather') ?? able[0] ?? free[0])?.id ?? null;
}

/** Les avions libres qui peuvent faire ce vol : ceux qui comptent pour un convoi. */
export function ablePlanes(world: EnvoiWorld, c: EnvoiCompany, stop: Stop, reach: number): number {
  return c.planes.filter((p) => p.busyUntil === null && crewProblem(world, c, p.id, reach, stop) === null).length;
}

/** Ce que le pilote doit faire, en plus d'aller là-bas. */
export interface PilotWish {
  /** Les sacs à porter, comme pour l'avion. */
  readonly bags?: number;
  /** L'équipage de tête, quand on choisit le pilote de l'escorte. */
  readonly lead?: { readonly pilotId: string; readonly planeId: string } | undefined;
}

/**
 * Le pilote à présélectionner (27 décembre 2026, décision de Régis) : celui avec qui on a le
 * moins volé, parmi ceux qui sont au sol et reposés à l'instant `at` (le décollage), et avec
 * qui un avion libre porte tous les sacs jusque-là : pas de convoi quand un seul avion suffit.
 * Les autres ne se proposent que faute de mieux. À égalité, le premier engagé. Avant, c'était
 * toujours lui : les histoires des autres ne s'ouvraient pas.
 */
export function pickPilot(world: EnvoiWorld, c: EnvoiCompany, stop: Stop, at: number, { bags = 1, lead }: PilotWish = {}): string | null {
  const free = c.pilots.filter((p) => p.id !== lead?.pilotId && pilotFree(p, at));
  const planes = c.planes.filter((p) => p.id !== lead?.planeId && p.busyUntil === null);
  const able = carrying(free, (p) => Math.max(...planes.map((x) => roomTo(world, c, x.id, pilotReach(world, c, p.id), stop))), bags);
  const [first, ...others] = able.length > 0 ? able : free;
  return first ? others.reduce((best, p) => (p.affinity < best.affinity ? p : best), first).id : null;
}

/**
 * Ce que le temps qu'il fait peut ajouter à l'aller, et autant au retour, en minutes. Le
 * serveur le tire au départ (`WEATHER_DELAY_MIN`, dans sim.ts) : avant l'envoi, on ne peut
 * que prévenir. Un saut de onze minutes en prend trente et une si la brume tombe.
 */
export const WEATHER_DELAY_MIN: Readonly<Record<string, number>> = { fog: 20, seawind: 15, blizzard: 30 };

/**
 * Ce qu'un équipage coûtera et mettra pour l'aller : le calcul de `checkCrew`.
 * Le salaire, plus l'entretien × « Économe » ÷ le hangar ; la durée, à la vitesse
 * × « Tête brûlée », rallongée par la saison, et par l'air rare pour un moteur.
 */
export function crewEstimate(world: EnvoiWorld, c: EnvoiCompany, planeId: string, pilotId: string, stop: Stop): { durationMs: number; cost: number; capacity: number } | null {
  const model = planeOf(world, c, planeId);
  const tpl = templateOf(world, c, pilotId);
  if (!model || !tpl) return null;
  const maintenance = world.zones.find((z) => z.id === 'hangar')?.levels.find((l) => l.level === (c.zones['hangar'] ?? 1))?.maintenance ?? 1;
  const cost = Math.round(tpl.wage + (model.upkeep * traitFactor(world, tpl.traits, 'fuel')) / maintenance);
  const slower = world.seasons.find((s) => s.id === c.season.id)?.effects.duration ?? 1;
  const baseMs = Math.round((stop.distance / (model.speed * traitFactor(world, tpl.traits, 'speed'))) * 3_600_000);
  const thinAir = stop.hazard === 'altitude' && !model.engineless ? THIN_AIR_FACTOR : 1;
  return { durationMs: Math.round(baseMs * slower * thinAir), cost, capacity: bagsTo(model, stop) };
}

/**
 * La prime d'un contrat urgent, au vu de l'estimation : `late`, trop lent même par temps clair ;
 * `weather`, à temps, sauf si le temps s'en mêle ; `inTime`, à temps par tous les temps. Un
 * incident, lui, peut toujours arriver. Le serveur tranche à l'arrivée (`settle`, dans sim.ts).
 */
export type BonusOutlook = 'inTime' | 'weather' | 'late';
export function bonusOutlook(durationMs: number, hazard: string | undefined, deadlineMin: number): BonusOutlook {
  const spare = deadlineMin * 60_000 - durationMs;
  if (spare < 0) return 'late';
  return spare < (WEATHER_DELAY_MIN[hazard ?? ''] ?? 0) * 60_000 ? 'weather' : 'inTime';
}
