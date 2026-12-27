/**
 * Les pièces de l'atelier : ce qui améliore un avion, pour de bon.
 *
 * Chaque avion peut recevoir les quatre, une fois chacune, au sol ; le planeur, qui n'a pas
 * de moteur, n'en reçoit que deux. Le prix suit celui
 * de l'avion : un moteur pour le Goéland coûte plus qu'un moteur pour la Grive, et il
 * rapporte plus. La part de chaque pièce suit ce qu'elle rapporte, mesuré par la
 * simulation (Conception, § 4.5) : la soute, beaucoup ; le moteur et les instruments, peu.
 * Les effets se lisent partout au même endroit, `equip` : l'avion équipé est un modèle
 * comme un autre, avec ses chiffres à lui.
 */
import type { Destination, PartDef, PartId, PlaneModel } from './types.ts';

export const PARTS: readonly PartDef[] = [
  {
    id: 'moteur', engine: true, share: 0.15, speed: 1.1,
    name: { fr: 'Un moteur réalésé', en: 'A rebored engine' },
    description: { fr: 'Des cylindres élargis, des soupapes neuves, un bruit plus rond. Un dixième de vitesse en plus.', en: 'Wider cylinders, new valves, a rounder sound. A tenth more speed.' },
  },
  {
    id: 'reservoir', engine: true, share: 0.25, range: 1.2, tank: true,
    name: { fr: "Un réservoir d'aile", en: 'A wing tank' },
    description: { fr: "Un second réservoir, logé dans l'aile, et un robinet à portée de main. Un cinquième de portée en plus, et plus de bidon à emporter là où il n'y a pas de pompe.", en: 'A second tank tucked into the wing, with a tap within reach. A fifth more range, and no more can to carry where there is no pump.' },
  },
  {
    id: 'soute', share: 0.35, bags: 1,
    name: { fr: 'Une soute rallongée', en: 'A longer hold' },
    description: { fr: "On a déplacé une cloison et gagné la place d'un sac. Un sac de plus à chaque vol.", en: 'Someone moved a bulkhead and found room for a bag. One more bag on every flight.' },
  },
  {
    id: 'instruments', share: 0.1, incidents: 0.75, weather: 0.5,
    name: { fr: 'Un tableau de bord', en: 'An instrument panel' },
    description: { fr: "Un horizon, un compas neuf, un thermomètre d'huile. Un quart d'incidents en moins, et la brume, le vent de mer et la tempête retardent deux fois moins souvent.", en: 'An artificial horizon, a new compass, an oil thermometer. A quarter fewer incidents, and fog, sea wind and storms cause delays half as often.' },
  },
];

/** Un planeur n'a pas de cylindres à élargir, ni de carburant à emporter. */
export function partFits(model: PlaneModel, part: PartDef): boolean {
  return !(model.engineless && part.engine);
}

/** Ce que coûte une pièce sur ce modèle : une part de son prix de catalogue, à dix francs près. */
export function partPrice(model: PlaneModel, part: PartDef): number {
  return Math.round((model.price * part.share) / 10) * 10;
}

/** Un avion avec ses pièces : les mêmes champs qu'un modèle, et ce que les instruments font aux aléas. */
export interface EquippedPlane extends PlaneModel {
  /** Multiplie le risque d'incident. */
  readonly incidents?: number;
  /** Un réservoir d'aile : le retour y tient, et il n'y a pas de bidon à loger parmi les sacs. */
  readonly tank?: boolean;
  /** Multiplie le risque d'être retardé par la brume, le vent de mer ou la tempête. */
  readonly weather?: number;
}

const tenth = (x: number) => Math.round(x * 10) / 10;

export function equip(model: PlaneModel, fitted: readonly string[]): EquippedPlane {
  return PARTS.filter((p) => fitted.includes(p.id)).reduce<EquippedPlane>((m, p) => ({
    ...m,
    speed: tenth(m.speed * (p.speed ?? 1)),
    range: tenth(m.range * (p.range ?? 1)),
    capacity: m.capacity + (p.bags ?? 0),
    incidents: (m.incidents ?? 1) * (p.incidents ?? 1),
    weather: (m.weather ?? 1) * (p.weather ?? 1),
    ...(p.tank ? { tank: true } : {}),
  }), model);
}

/**
 * Les sacs qu'un avion porte jusqu'à une escale. Là où il n'y a pas de pompe (`dry`), le
 * bidon du retour prend la place d'un sac ; pas dans un avion qui a son réservoir d'aile,
 * ni dans un planeur, qui n'emporte rien à brûler.
 */
export function bagsTo(plane: EquippedPlane, destination: Pick<Destination, 'hazard'>): number {
  const can = destination.hazard === 'dry' && !plane.tank && !plane.engineless ? 1 : 0;
  return Math.max(0, plane.capacity - can);
}

export function findPart(id: string): PartDef | undefined {
  return PARTS.find((p) => p.id === (id as PartId));
}
