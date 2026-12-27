/**
 * Le monde d'Altiplume : types des données de contenu.
 *
 * Tout le contenu est écrit dans le dépôt, en deux langues NATIVES — jamais une
 * traduction mot à mot. Un nom de village anglais est un nom de village anglais,
 * pas « Mist Valley » calqué sur « Vallées de Brume ». Les effets de jeu sont des
 * nombres, pas des textes : le serveur simule avec les nombres, et affiche les
 * textes dans la langue du joueur.
 */
import type { Locale } from '../auth/validation.ts';
import type { Season } from '../sim/saison.ts';

export type { Season };

/** Un texte dans chaque langue du jeu. */
export type Text = Readonly<Record<Locale, string>>;

export type RegionId = 'brume' | 'saline' | 'archipel' | 'cuivre' | 'ocre' | 'verre' | 'blanc';

export interface Region {
  readonly id: RegionId;
  readonly name: Text;
  readonly tagline: Text;
  readonly description: Text;
  /** Palette dominante, pour l'écran : fond du ciel et de la terre. */
  readonly palette: { readonly sky: string; readonly ground: string; readonly accent: string };
  /**
   * Comment la route s'ouvre : un cachet de l'album à posséder, et des cachets à
   * dépenser. La région de départ n'en a pas.
   */
  readonly route?: { readonly requires: string; readonly cost: number };
}

/**
 * `water` : un plan d'eau — seul un hydravion s'y pose, et il ne se pose que là.
 * `clearing` : une clairière, plus courte qu'une piste courte — seul un avion
 * fait pour (le Pic) s'y pose ; lui, en revanche, se pose sur toutes les pistes.
 * `ledge` : une corniche — seul un planeur s'y pose ; lui aussi se pose sur toutes les
 * pistes, mais pas entre les arbres d'une clairière.
 */
export type Runway = 'ledge' | 'clearing' | 'short' | 'medium' | 'long' | 'water';
/**
 * `canopy` : l'humidité des sous-bois — le risque d'incident est multiplié par 1,5.
 * `altitude` : l'air rare — un moteur s'y essouffle, et le vol dure un quart de plus.
 * `dry` : pas d'essence sur place — le bidon du retour prend la place d'un sac, sauf si
 * l'avion a un réservoir d'aile, ou pas de moteur.
 * `blizzard` : la tempête, une fois sur deux — l'équipage est gardé au chaud une demi-heure,
 * sans fatigue de plus, et le pilote en revient avec un point de moral.
 */
export type Hazard = 'fog' | 'wind' | 'night' | 'ridge' | 'seawind' | 'canopy' | 'altitude' | 'dry' | 'blizzard' | 'none';

export interface Destination {
  readonly id: string;
  readonly region: RegionId;
  readonly name: Text;
  readonly description: Text;
  /** Distance depuis l'aérodrome du joueur, en lieues (unité du monde inventé). */
  readonly distance: number;
  readonly runway: Runway;
  readonly hazard: Hazard;
  /** Ce que ce village envoie et reçoit d'habitude. */
  readonly mail: readonly CargoKind[];
  /** Cachets gagnés à la première livraison. */
  readonly firstDeliveryStamps: number;
}

export type CargoKind = 'letters' | 'parcels' | 'urgent' | 'fragile' | 'seeds' | 'parts' | 'medicine' | 'loveletters' | 'newspapers' | 'salt' | 'shellfish' | 'copper' | 'ochre' | 'glass';

export interface PlaneModel {
  readonly id: string;
  readonly archetype: 'biplane' | 'monoplane' | 'trimotor' | 'seaplane' | 'highwing' | 'glider' | 'longhauler';
  readonly name: Text;
  readonly description: Text;
  /** Portée en lieues, aller simple. */
  readonly range: number;
  /** Capacité en sacs de courrier. */
  readonly capacity: number;
  /** Vitesse en lieues par heure. */
  readonly speed: number;
  /** Fiabilité dans [0, 1] : probabilité qu'un vol se passe sans incident mécanique. */
  readonly reliability: number;
  /** Piste minimale pour atterrir. */
  readonly runway: Runway;
  readonly price: number;
  /** Entretien par vol, en francs. */
  readonly upkeep: number;
  /** Disponible dès l'ouverture de l'aérodrome. */
  readonly starter: boolean;
  /** Sans moteur : ni l'air rare ni l'humidité ne le gênent, et l'atelier n'a ni cylindres ni réservoir à lui monter. */
  readonly engineless?: boolean;
}

export type TraitId = 'nightowl' | 'thrifty' | 'daredevil' | 'weathersense' | 'goldenhands' | 'longhaul' | 'homeheart' | 'luckycharm';

export interface Trait {
  readonly id: TraitId;
  readonly name: Text;
  readonly description: Text;
  /**
   * Modificateurs multiplicatifs appliqués par la simulation ; 1 = neutre.
   * `fatigue` vaut pour tous les vols ; `fatigueAway` seulement pour ceux qui se
   * posent hors de la région de l'aérodrome (les Vallées de Brume).
   */
  readonly effects: Readonly<Partial<Record<'speed' | 'fuel' | 'reliability' | 'wear' | 'range' | 'fatigue' | 'fatigueAway' | 'fogRisk' | 'nightRisk' | 'luck', number>>>;
}

export type Gender = 'f' | 'm';

export interface StoryScene {
  /** Affinité (nombre de vols ensemble) qui débloque la scène. */
  readonly affinity: number;
  /**
   * Ce que la scène raconte doit être arrivé : ces pages sont dans l'album, ces pilotes sont de
   * la compagnie. Sans cela, Teodor rentrait d'une île où personne n'était encore allé. Les
   * scènes suivantes attendent avec elle (`storyWaits`).
   */
  readonly needs?: { readonly pages?: readonly string[]; readonly pilots?: readonly string[] };
  readonly title: Text;
  /** Répliques : qui parle (`pilot`, `you` ou `narrator`) et quoi. */
  readonly lines: readonly { readonly who: 'pilot' | 'you' | 'narrator'; readonly text: Text }[];
}

export interface PilotTemplate {
  readonly id: string;
  readonly name: Text;
  readonly gender: Gender;
  readonly age: number;
  /** Région d'origine ; les Vallées de Brume ne sont pas la seule. */
  readonly origin: Text;
  readonly traits: readonly [TraitId, TraitId];
  readonly portrait: Text;
  /** Phrase qu'il ou elle dit au café, avant l'embauche. */
  readonly greeting: Text;
  /** Salaire par vol, en francs. */
  readonly wage: number;
  /** Disponible dès l'ouverture de l'aérodrome (sinon : au café, plus tard). */
  readonly starter: boolean;
  readonly story: { readonly title: Text; readonly scenes: readonly StoryScene[] };
}

export type CardKind = 'contract' | 'event' | 'opportunity';

export interface ContractCard {
  readonly kind: 'contract';
  readonly id: string;
  readonly title: Text;
  readonly text: Text;
  readonly destination: string;
  readonly cargo: CargoKind;
  /** Sacs à emporter. */
  readonly bags: number;
  readonly reward: number;
  /**
   * Délai souple, en minutes, compté depuis le décollage : une carte attend en main sans rien
   * perdre. Tenu → bonus ; dépassé → rien de plus, jamais de pénalité.
   */
  readonly deadlineMin: number;
  readonly bonus: number;
  /** Rareté : poids dans le tirage (1 = commun, 3 = rare). */
  readonly weight: 1 | 2 | 3;
  /** Ligne régulière : jamais tirée, toujours disponible, sans bonus. */
  readonly standing?: true;
  /**
   * Fret lourd : plus de sacs qu'aucun avion capable de se poser là-bas n'en porte
   * seul. Il part en convoi, à deux avions et deux pilotes.
   */
  readonly heavy?: true;
  /** Contrat urgent : un délai court, que l'avion choisi, le temps ou un incident peuvent faire manquer. */
  readonly urgent?: true;
  /** Une page d'album que la livraison colle (en plus de celle de l'escale). */
  readonly stamp?: string;
  /** Une page d'album qu'il faut déjà avoir pour que la carte se tire. */
  readonly requires?: string;
  /** Ne se tire qu'en cette saison. */
  readonly season?: Season;
  /**
   * Elle raconte un jour qui n'arrive qu'une fois (la première cloche d'une chapelle, un piano,
   * une lettre qui attendait depuis trois ans) : livrée, elle ne revient plus.
   */
  readonly once?: true;
}

export interface EventChoice {
  readonly id: string;
  readonly label: Text;
  readonly outcome: Text;
  /**
   * Effets : francs (peut être négatif), heures d'attente (la piste reste fermée autant),
   * usure de l'avion, moral, cachets.
   */
  readonly effects: Readonly<Partial<Record<'francs' | 'waitHours' | 'wear' | 'morale' | 'stamps', number>>>;
}

export interface EventCard {
  readonly kind: 'event';
  readonly id: string;
  readonly title: Text;
  readonly text: Text;
  readonly choices: readonly EventChoice[];
  readonly weight: 1 | 2 | 3;
  /** Ne se tire que si la route de cette région est ouverte. */
  readonly region?: RegionId;
  /** Ne se tire qu'en cette saison. */
  readonly season?: Season;
  /**
   * Ne se tire que si la compagnie a un hydravion : un imprévu qui parle de coque ou
   * de flotteurs ne tombe pas chez qui n'en a pas, et c'est un hydravion qui en paie l'usure.
   */
  readonly needsSeaplane?: true;
}

export interface OpportunityCard {
  readonly kind: 'opportunity';
  readonly id: string;
  readonly title: Text;
  readonly text: Text;
  readonly offer:
    | { readonly type: 'plane'; readonly model: string; readonly price: number }
    | { readonly type: 'pilot'; readonly pilot: string }
    | { readonly type: 'fete'; readonly morale: number; readonly cost: number }
    | { readonly type: 'map'; readonly stamps: number };
  readonly weight: 1 | 2 | 3;
  readonly region?: RegionId;
}

export type Card = ContractCard | EventCard | OpportunityCard;

export type ZoneId = 'runway' | 'hangar' | 'ponton' | 'tour' | 'cafe' | 'atelier';

export interface ZoneLevel {
  readonly level: number;
  readonly name: Text;
  readonly description: Text;
  readonly cost: number;
  /** Ce que ce niveau permet. */
  readonly runway?: Runway;
  readonly planes?: number;
  readonly maintenance?: number;
  /** Hydravions amarrés possibles. */
  readonly seaplanes?: number;
  /** La tour : multiplie la probabilité des retards de brume, de vent de mer et de tempête. */
  readonly weather?: number;
  /** La tour : multiplie le risque d'incident des vols de nuit. */
  readonly night?: number;
  /** Le café : parmi combien de pilotes de passage on choisit. */
  readonly candidates?: number;
  /** Le café : au retour d'un vol, un pilote dont le moral est plus bas en regagne un point. */
  readonly comfort?: number;
  /** L'atelier : les pièces qu'on sait y monter. Dès qu'il y en a une, on y remet aussi un avion en état. */
  readonly parts?: readonly PartId[];
}

export type PartId = 'moteur' | 'reservoir' | 'soute' | 'instruments';

/** Une pièce de l'atelier : ce qu'elle coûte (une part du prix de l'avion) et ce qu'elle change. */
export interface PartDef {
  /** Une pièce de moteur : elle ne se monte pas sur un avion qui n'en a pas. */
  readonly engine?: boolean;
  readonly id: PartId;
  readonly name: Text;
  readonly description: Text;
  readonly share: number;
  readonly speed?: number;
  readonly range?: number;
  readonly bags?: number;
  readonly incidents?: number;
  readonly weather?: number;
  /** Un réservoir de plus : là où il n'y a pas de pompe, le retour ne prend plus la place d'un sac. */
  readonly tank?: boolean;
}

/** Une soirée au café : une histoire à plusieurs voix, qui s'ouvre comme une scène de pilote. */
export interface Evening {
  readonly id: string;
  readonly title: Text;
  /** Ceux qui parlent : ils doivent être dans la compagnie, et avoir assez volé avec le joueur. */
  readonly pilots: readonly string[];
  /** Le niveau du café à partir duquel elle peut s'ouvrir. */
  readonly level: number;
  /** Combien de pilotes la compagnie doit compter. */
  readonly crew: number;
  /**
   * Le pilote dont l'histoire doit avoir été lue jusqu'au bout : la soirée en est la suite.
   * Maud dit ce qu'est devenue la lettre que Teodor dépose dans sa dernière scène ; sans cela,
   * la lettre pouvait disparaître avant d'avoir été posée.
   */
  readonly after?: string;
  readonly lines: readonly { readonly who: string; readonly text: Text }[];
}

export interface Zone {
  readonly id: ZoneId;
  readonly name: Text;
  readonly levels: readonly ZoneLevel[];
}

export interface Decoration {
  readonly id: string;
  readonly name: Text;
  readonly description: Text;
  readonly cost: number;
  /** Léger bonus de moral des pilotes, en points. */
  readonly morale: number;
}

/** Une « première » qui vaut un cachet dans l'album. */
export interface Stamp {
  readonly id: string;
  readonly name: Text;
  readonly description: Text;
}

/**
 * Une saison : son nom, ce qu'elle change, en nombres. 1 = neutre.
 * `duration` et `reward` s'appliquent à tous les vols partis pendant la saison ;
 * `fogRisk` et `seawindRisk` multiplient la probabilité des retards de brume et de
 * vent de mer ; `seedsWeight` multiplie le poids des contrats de semences au tirage.
 */
export interface SeasonDef {
  readonly id: Season;
  readonly name: Text;
  readonly tagline: Text;
  readonly effects: Readonly<Partial<Record<'duration' | 'reward' | 'fogRisk' | 'seawindRisk' | 'seedsWeight', number>>>;
}

export interface World {
  /** La région de départ. */
  readonly region: Region;
  /** Toutes les régions, la première étant celle de départ. */
  readonly regions: readonly Region[];
  readonly home: { readonly name: Text; readonly address: Text; readonly description: Text };
  readonly destinations: readonly Destination[];
  readonly planes: readonly PlaneModel[];
  readonly traits: readonly Trait[];
  readonly pilots: readonly PilotTemplate[];
  readonly cards: readonly Card[];
  readonly zones: readonly Zone[];
  readonly decorations: readonly Decoration[];
  readonly stamps: readonly Stamp[];
  readonly seasons: readonly SeasonDef[];
  readonly evenings: readonly Evening[];
  readonly parts: readonly PartDef[];
  /** Ce avec quoi on commence. */
  readonly start: { readonly francs: number; readonly stamps: number; readonly planes: readonly string[]; readonly pilots: readonly string[] };
}
