/**
 * Le monde, assemblé, et les fonctions pour le lire dans une langue.
 */
import type { Locale } from '../auth/validation.ts';
import { DECORATIONS, STAMPS, ZONES } from './aerodrome.ts';
import { BRUME, DESTINATIONS, HOME } from './brume.ts';
import { CONTRACTS, EVENTS, OPPORTUNITIES } from './cards.ts';
import { PILOTS } from './pilots.ts';
import { PLANES } from './planes.ts';
import { SALINE, SALINE_DESTINATIONS } from './saline.ts';
import { ARCHIPEL, ARCHIPEL_DESTINATIONS } from './archipel.ts';
import { CUIVRE, CUIVRE_DESTINATIONS } from './cuivre.ts';
import { OCRE, OCRE_DESTINATIONS } from './ocre.ts';
import { VERRE, VERRE_DESTINATIONS } from './verre.ts';
import { BLANC, BLANC_DESTINATIONS } from './blanc.ts';
import { TRAITS } from './traits.ts';
import { SEASONS } from './saisons.ts';
import { EVENING_AFFINITY, EVENINGS } from './soirees.ts';
import { PARTS, partFits, partPrice } from './pieces.ts';
import type { Card, Destination, Evening, PilotTemplate, PlaneModel, Region, RegionId, Text, Trait, World } from './types.ts';

/** La page « toute la région » de chaque région : celle qui ouvre la route suivante. */
export const REGION_PAGE: Readonly<Record<RegionId, string>> = { brume: 's-vallee', saline: 's-cote', archipel: 's-archipel', cuivre: 's-foret', ocre: 's-ocre', verre: 's-verre', blanc: 's-blanc' };

/** Ce que rapporte une page d'album, en cachets (même règle que l'arrivée d'un vol). */
export function stampValue(id: string): number {
  const d = WORLD.destinations.find((x) => `s-${x.id}` === id);
  return Math.max(1, d?.firstDeliveryStamps ?? 1);
}

export const WORLD: World = {
  region: BRUME,
  regions: [BRUME, SALINE, ARCHIPEL, CUIVRE, OCRE, VERRE, BLANC],
  home: HOME,
  destinations: [...DESTINATIONS, ...SALINE_DESTINATIONS, ...ARCHIPEL_DESTINATIONS, ...CUIVRE_DESTINATIONS, ...OCRE_DESTINATIONS, ...VERRE_DESTINATIONS, ...BLANC_DESTINATIONS],
  planes: PLANES,
  traits: TRAITS,
  pilots: PILOTS,
  cards: [...CONTRACTS, ...EVENTS, ...OPPORTUNITIES],
  zones: ZONES,
  decorations: DECORATIONS,
  stamps: STAMPS,
  seasons: SEASONS,
  evenings: EVENINGS,
  parts: PARTS,
  start: { francs: 300, stamps: 0, planes: ['grive'], pilots: ['prosper'] },
};

export function text(t: Text, locale: Locale): string {
  return t[locale];
}

export function findRegion(id: string): Region | undefined {
  return WORLD.regions.find((r) => r.id === id);
}
/** Les escales d'une région. */
export function regionDestinations(region: RegionId): readonly Destination[] {
  return WORLD.destinations.filter((d) => d.region === region);
}
/** La région dont une carte dépend : celle de sa destination pour un contrat, la sienne sinon. */
export function cardRegion(card: Card): RegionId {
  if (card.kind === 'contract') return findDestination(card.destination)?.region ?? 'brume';
  return card.region ?? 'brume';
}
export function findDestination(id: string): Destination | undefined {
  return WORLD.destinations.find((d) => d.id === id);
}
export function findPlane(id: string): PlaneModel | undefined {
  return WORLD.planes.find((p) => p.id === id);
}
export function findPilot(id: string): PilotTemplate | undefined {
  return WORLD.pilots.find((p) => p.id === id);
}
export function findTrait(id: string): Trait | undefined {
  return WORLD.traits.find((t) => t.id === id);
}
export function findEvening(id: string): Evening | undefined {
  return WORLD.evenings.find((e) => e.id === id);
}
export function findCard(id: string): Card | undefined {
  return WORLD.cards.find((c) => c.id === id);
}

/** Durée d'un vol aller simple, en millisecondes, pour un avion donné (hors traits). */
export function flightDurationMs(destination: Destination, plane: PlaneModel, speedFactor = 1): number {
  const hours = destination.distance / (plane.speed * speedFactor);
  return Math.round(hours * 3_600_000);
}

/**
 * Le monde tel que le client le reçoit : textes dans une langue, sans les histoires
 * des pilotes (elles se gagnent, vol après vol) et sans les poids de tirage.
 */
export function localizeWorld(locale: Locale) {
  const tx = (t: Text) => text(t, locale);
  return {
    region: { id: WORLD.region.id, name: tx(WORLD.region.name), tagline: tx(WORLD.region.tagline), description: tx(WORLD.region.description), palette: WORLD.region.palette },
    regions: WORLD.regions.map((r) => ({
      id: r.id, name: tx(r.name), tagline: tx(r.tagline), description: tx(r.description), palette: r.palette, page: REGION_PAGE[r.id], ...(r.route ? { route: r.route } : {}),
    })),
    home: { name: tx(WORLD.home.name), address: tx(WORLD.home.address), description: tx(WORLD.home.description) },
    destinations: WORLD.destinations.map((d) => ({
      id: d.id, region: d.region, name: tx(d.name), description: tx(d.description), distance: d.distance, runway: d.runway, hazard: d.hazard, mail: d.mail,
    })),
    planes: WORLD.planes.map((p) => ({
      id: p.id, archetype: p.archetype, name: tx(p.name), description: tx(p.description),
      range: p.range, capacity: p.capacity, speed: p.speed, reliability: p.reliability, runway: p.runway, price: p.price, upkeep: p.upkeep, ...(p.engineless ? { engineless: true } : {}),
      // Ce que coûte chaque pièce de l'atelier sur cet avion ; celles qui ne s'y montent pas n'y sont pas.
      parts: Object.fromEntries(WORLD.parts.filter((x) => partFits(p, x)).map((x) => [x.id, partPrice(p, x)])),
    })),
    // La portée d'un trait (« Longues routes ») : le cap s'en sert pour l'allonge des pilotes engagés.
    // La vitesse (« Tête brûlée ») et l'entretien (« Économe ») : l'estimation avant l'envoi
    // doit dire ce que le serveur fera (checkCrew).
    traits: WORLD.traits.map((t) => ({
      id: t.id, name: tx(t.name), description: tx(t.description),
      ...(t.effects.range ? { range: t.effects.range } : {}), ...(t.effects.speed ? { speed: t.effects.speed } : {}), ...(t.effects.fuel ? { fuel: t.effects.fuel } : {}),
    })),
    pilots: WORLD.pilots.map((p) => ({
      id: p.id, name: tx(p.name), gender: p.gender, age: p.age, origin: tx(p.origin), traits: p.traits,
      portrait: tx(p.portrait), greeting: tx(p.greeting), wage: p.wage, storyTitle: tx(p.story.title), scenes: p.story.scenes.length,
    })),
    // Les soirées au café : qui, et à quelles conditions. Ce qui s'y dit se gagne, comme les histoires.
    evenings: WORLD.evenings.map((e) => ({ id: e.id, title: tx(e.title), pilots: e.pilots, level: e.level, crew: e.crew, affinity: EVENING_AFFINITY, ...(e.after ? { after: e.after } : {}) })),
    // L'atelier : ce que chaque pièce change ; son prix est avec chaque avion.
    parts: WORLD.parts.map((p) => ({ id: p.id, name: tx(p.name), description: tx(p.description), range: p.range })),
    seasons: WORLD.seasons.map((x) => ({ id: x.id, name: tx(x.name), tagline: tx(x.tagline), effects: x.effects })),
    cards: WORLD.cards.map((c) => {
      const base = { kind: c.kind, id: c.id, title: tx(c.title), text: tx(c.text) };
      if (c.kind === 'contract') return { ...base, destination: c.destination, cargo: c.cargo, bags: c.bags, reward: c.reward, deadlineMin: c.deadlineMin, bonus: c.bonus, ...(c.urgent ? { urgent: true } : {}), ...(c.standing ? { standing: true } : {}), ...(c.heavy ? { heavy: true } : {}), ...(c.season ? { season: c.season } : {}) };
      if (c.kind === 'event') return { ...base, choices: c.choices.map((ch) => ({ id: ch.id, label: tx(ch.label), outcome: tx(ch.outcome), effects: ch.effects })) };
      // La région d'une carte d'avion ou d'embauche : elle ne vient au tirage qu'une fois cette
      // région ouverte (drawCards). Le cap la lit pour ne pas promettre un avion qui ne viendra pas.
      return { ...base, offer: c.offer, ...(c.region ? { region: c.region } : {}) };
    }),
    zones: WORLD.zones.map((z) => ({
      id: z.id, name: tx(z.name),
      levels: z.levels.map((l) => ({ level: l.level, name: tx(l.name), description: tx(l.description), cost: l.cost, runway: l.runway, planes: l.planes, maintenance: l.maintenance, seaplanes: l.seaplanes, weather: l.weather, night: l.night, candidates: l.candidates, comfort: l.comfort, parts: l.parts })),
    })),
    decorations: WORLD.decorations.map((d) => ({ id: d.id, name: tx(d.name), description: tx(d.description), cost: d.cost, morale: d.morale })),
    // Ce que vaut chaque page, en cachets : un, ou plus pour une première livraison lointaine.
    stamps: WORLD.stamps.map((s) => ({ id: s.id, name: tx(s.name), description: tx(s.description), value: stampValue(s.id) })),
    start: WORLD.start,
  };
}

/** Une scène d'histoire, dans une langue. */
export function localizeScene(pilot: PilotTemplate, index: number, locale: Locale) {
  const scene = pilot.story.scenes[index];
  if (!scene) return null;
  return {
    index, affinity: scene.affinity, title: text(scene.title, locale), storyTitle: text(pilot.story.title, locale),
    lines: scene.lines.map((l) => ({ who: l.who, text: text(l.text, locale) })),
  };
}

/** Une soirée au café, dans une langue. */
export function localizeEvening(evening: Evening, locale: Locale) {
  return {
    id: evening.id, title: text(evening.title, locale),
    lines: evening.lines.map((l) => ({ who: l.who, text: text(l.text, locale) })),
  };
}
