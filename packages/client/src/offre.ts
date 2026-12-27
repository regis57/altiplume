/**
 * Un avion à vendre : ce qu'il faut pour l'acheter, et pour qu'il vole.
 *
 * Le 16 octobre, la carte du Héron proposait « Acheter · 5600 F » à une compagnie
 * qui avait 818 F, un hangar plein et un pré fauché : on ne découvrait le refus
 * qu'après avoir cliqué. La carte dit maintenant, avant le clic, comme les routes :
 * le prix et ce qu'on a en caisse, la place au hangar (ou au ponton), et la piste
 * qu'il faut pour décoller. Les deux premiers bloquent l'achat (le serveur les
 * refuse) ; la piste avertit seulement : acheter un avion avant d'avoir fini sa
 * piste est une décision légitime, tant qu'on la prend en connaissance de cause.
 *
 * Le 31 octobre, deux Grives et un seul pilote : la carte ne disait pas qu'un avion
 * sans personne pour le mener reste au sol. Elle le dit maintenant, et dit d'où viendra
 * le pilote : le hangar attend son pilote (la règle du tirage, côté serveur).
 *
 * Le même jour, l'étude de la progression : un joueur qui garde la carte d'une Grive
 * trop chère, le temps de réunir la somme, a son deuxième avion bien plus tôt que celui
 * qui la laisse passer — et rien ne lui disait qu'elle pouvait attendre. La carte le dit
 * tant qu'il manque l'argent ou la place (`canWait`) : l'un se gagne, l'autre se bâtit,
 * ou se libère en cédant un avion (26 décembre).
 */

import { RUNWAY_ORDER } from './piste.ts';

export interface OfferWorld {
  readonly planes: readonly { readonly id: string; readonly runway: string }[];
  /** Les cartes du monde : on y reconnaît les cartes d'embauche (`offer.type === 'pilot'`). */
  readonly cards: readonly { readonly id: string; readonly offer?: { readonly type: string; readonly model?: string; readonly price?: number } }[];
  readonly zones: readonly { readonly id: string; readonly levels: readonly { readonly level: number; readonly name: string; readonly cost?: number; readonly runway?: string; readonly planes?: number; readonly seaplanes?: number }[] }[];
}

export interface OfferCompany {
  readonly francs: number;
  readonly planes: readonly { readonly model: string }[];
  readonly pilots: readonly unknown[];
  readonly hand: readonly { readonly card: string }[];
  readonly zones: Readonly<Record<string, number>>;
}

/** La main : sept cartes au plus, comme au serveur (sim.ts, `HAND_SIZE`) ; un test les compare. */
export const HAND_SIZE = 7;

/**
 * D'où viendra le pilote d'un avion qui n'en a pas. Un pilote ne mène qu'un avion à la
 * fois ; tant que la compagnie a plus d'avions que de pilotes, le hangar attend son
 * pilote : la première carte du tirage est une carte d'embauche, à moins qu'une d'elles
 * n'attende déjà dans la main (sim.ts, `pilotAwaited`). Un tirage ne donne rien à une
 * main pleine.
 *
 * - `'nextDraw'` : un pilote se présentera au prochain tirage ;
 * - `'handFull'` : au premier tirage qui trouvera une place dans la main ;
 * - `'inHand'` : il attend déjà dans la main, il n'y a plus qu'à l'embaucher ;
 * - `null` : chaque avion a son pilote.
 */
export type AwaitedPilot = 'nextDraw' | 'handFull' | 'inHand' | null;

/**
 * `buying` : on lit la carte d'un avion à vendre, comme s'il était acheté — il compte au
 * hangar, et sa carte a quitté la main.
 */
export function awaitedPilot(world: OfferWorld, c: OfferCompany, buying = false): AwaitedPilot {
  if (c.planes.length + (buying ? 1 : 0) <= c.pilots.length) return null;
  if (hireInHand(world, c)) return 'inHand';
  return c.hand.length - (buying ? 1 : 0) < HAND_SIZE ? 'nextDraw' : 'handFull';
}

/** Une carte d'embauche attend dans la main. */
export function hireInHand(world: OfferWorld, c: OfferCompany): boolean {
  return c.hand.some((h) => world.cards.find((k) => k.id === h.card)?.offer?.type === 'pilot');
}

/**
 * D'où viendra l'avion que le cap demande, une fois sa place et sa piste prêtes (27 décembre
 * 2026). Jusque-là, il ne venait que par chance : l'argent et la place prêts, on l'attendait
 * parfois des semaines. Le serveur dit lesquels sont attendus (`awaitedPlanes` ; sim.ts,
 * `planesAwaited`) ; il en vient un par tirage, après le pilote s'il en manque un.
 *
 * - `'inHand'` : sa carte est déjà dans la main ;
 * - `'nextDraw'` : elle vient au prochain tirage ;
 * - `'soon'` : ils sont plusieurs à attendre, elle vient à l'un des prochains ;
 * - `'handFull'` : au premier tirage qui lui trouvera une place dans la main ;
 * - `null` : il n'est pas attendu (sa place ou sa piste restent à faire).
 */
export type AwaitedPlane = 'nextDraw' | 'soon' | 'handFull' | 'inHand' | null;

export function awaitedPlane(world: OfferWorld, c: OfferCompany & { readonly awaitedPlanes: readonly string[] }, model: string): AwaitedPlane {
  if (c.hand.some((h) => { const o = world.cards.find((k) => k.id === h.card)?.offer; return o?.type === 'plane' && o.model === model; })) return 'inHand';
  if (!c.awaitedPlanes.includes(model)) return null;
  const room = HAND_SIZE - c.hand.length - (awaitedPilot(world, c) === 'nextDraw' ? 1 : 0);
  return room <= 0 ? 'handFull' : c.awaitedPlanes.length > 1 ? 'soon' : 'nextDraw';
}

/**
 * Le palier du premier mois, au cap : tant que la compagnie n'a qu'un avion, le cap
 * propose le deuxième, dit la place qu'il lui faut d'abord, et le pilote pour le mener.
 *
 * `room` : ce que coûte la place qui manque au hangar, 0 si elle est déjà là. Depuis le
 * 26 décembre, la carte d'un avion ne vient au tirage qu'une fois sa place libre (sim.ts,
 * `drawCards`), et depuis le 27, elle vient alors d'elle-même (`awaitedPlane`) : la place se
 * bâtit donc avant, et le cap le dit dans cet ordre. `price` : le prix de la Grive
 * d'occasion, l'avion le moins cher du monde, qui décolle du pré.
 *
 * `pilot` :
 * - `'crew'` : un deuxième pilote est déjà engagé ;
 * - `'inHand'` : une carte d'embauche attend dans la main ;
 * - `'afterPurchase'` : le pilote se présentera au tirage qui suit l'achat (la carte de
 *   l'avion quitte la main à l'achat : il y aura une place).
 *
 * `null` : pas un seul avion, rien à proposer.
 */
export interface SecondPlaneHint {
  readonly pilot: 'crew' | 'inHand' | 'afterPurchase';
  readonly room: number;
  readonly price: number;
}

export function secondPlaneHint(world: OfferWorld, c: OfferCompany): SecondPlaneHint | null {
  if (c.planes.length !== 1) return null;
  const owned = c.planes.filter((p) => world.planes.find((m) => m.id === p.model)?.runway !== 'water').length;
  const levels = [...(world.zones.find((z) => z.id === 'hangar')?.levels ?? [])].sort((a, b) => a.level - b.level);
  const here = c.zones['hangar'] ?? 1;
  let room = 0;
  if ((levels.find((l) => l.level === here)?.planes ?? 1) <= owned) {
    for (const l of levels.filter((x) => x.level > here)) { room += l.cost ?? 0; if ((l.planes ?? 0) > owned) break; }
  }
  const price = world.cards.find((k) => k.offer?.type === 'plane' && k.offer.model === 'grive')?.offer?.price ?? 0;
  return { pilot: c.pilots.length > 1 ? 'crew' : hireInHand(world, c) ? 'inHand' : 'afterPurchase', room, price };
}

export interface PlaneOffer {
  readonly seaplane: boolean;
  readonly money: boolean;
  /** Une place libre au hangar, ou au ponton pour un hydravion. */
  readonly place: boolean;
  /** La piste de l'aérodrome suffit pour décoller ; toujours vrai pour un hydravion. */
  readonly runway: boolean;
  /** Le nom du niveau de piste qu'il faut ; `null` pour un hydravion. */
  readonly runwayName: string | null;
  /** L'achat est possible : l'argent et la place (la piste n'avertit que). */
  readonly canBuy: boolean;
  /**
   * Pas encore, mais la carte peut attendre dans la main : l'argent ou la place manquent,
   * et la place peut encore se gagner. Une occasion n'expire pas — au serveur (sim.ts),
   * seuls l'achat et « Laisser passer » la retirent de la main ; le ménage du tirage ne
   * touche que les contrats qu'aucun avion ne peut porter. Faux quand la place ne viendra
   * jamais (hangar ou ponton à son dernier niveau, et plein : un avion ne se revend pas) :
   * la garder n'y occuperait qu'une place.
   */
  readonly canWait: boolean;
  /** Si on l'achète : d'où viendra le prochain pilote, quand la compagnie n'a pas plus de pilotes que d'avions ; `null` sinon (n'avertit que). */
  readonly pilot: AwaitedPilot;
  /** Si on l'achète : les pilotes qui manqueront, un par avion sans pilote (il en vient un par tirage). */
  readonly pilotsMissing: number;
}

export function planeOffer(world: OfferWorld, c: OfferCompany, modelId: string, price: number): PlaneOffer {
  const model = world.planes.find((p) => p.id === modelId);
  const seaplane = model?.runway === 'water';
  const zone = (id: string) => world.zones.find((z) => z.id === id);
  const level = (id: string) => zone(id)?.levels.find((l) => l.level === (c.zones[id] ?? 1));
  const sameKind = c.planes.filter((p) => (world.planes.find((m) => m.id === p.model)?.runway === 'water') === seaplane).length;
  const capacity = seaplane ? level('ponton')?.seaplanes ?? 0 : level('hangar')?.planes ?? 1;
  const money = c.francs >= price;
  const place = sameKind < capacity;
  let runway = true;
  let runwayName: string | null = null;
  if (model && !seaplane) {
    const home = level('runway')?.runway ?? 'short';
    runway = (RUNWAY_ORDER[model.runway] ?? 9) <= (RUNWAY_ORDER[home] ?? 0);
    // Le premier niveau de piste qui suffit à ce modèle.
    runwayName = zone('runway')?.levels.find((l) => (RUNWAY_ORDER[l.runway ?? 'short'] ?? 0) >= (RUNWAY_ORDER[model.runway] ?? 9))?.name ?? null;
  }
  return {
    seaplane, money, place, runway, runwayName, canBuy: money && place, canWait: !(money && place),
    pilot: awaitedPilot(world, c, true), pilotsMissing: Math.max(0, c.planes.length + 1 - c.pilots.length),
  };
}

/**
 * Ce que le serveur refuse faute de francs, dit avant le clic : la fête (« Y aller · 15 F »)
 * quand la caisse n'a pas son prix, un choix d'imprévu payant quand la caisse passerait
 * sous zéro (`playCard`). Un gain ou un choix gratuit reste toujours ouvert.
 */
export function canAfford(francs: number, delta: number | undefined): boolean {
  return delta === undefined || delta >= 0 || francs + delta >= 0;
}
