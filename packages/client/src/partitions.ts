/**
 * Les partitions d'Altiplume : onze thèmes, quatre pour les saisons, sept pour les régions.
 *
 * Pas de fichier audio : un thème est une liste de notes, jouée par le navigateur (voir
 * `music.ts`) façon puce 2A03 — deux carrés, un triangle, et un souffle pour le vent et les
 * pas. Tous font seize mesures et bouclent sans couture. Ici, rien que des données et des
 * calculs : les tests les lisent sans haut-parleur.
 */

export type SeasonId = 'printemps' | 'ete' | 'automne' | 'hiver';
export type RegionTrack = 'brume' | 'saline' | 'archipel' | 'cuivre' | 'ocre' | 'verre' | 'blanc';
export type TrackId = SeasonId | RegionTrack;

export type Timbre = 'square' | 'pulse25' | 'triangle' | 'noise';

/** Une partition : la mesure, le tempo, seize mesures d'accords, la mélodie, et la couleur. */
export interface Score {
  readonly bpm: number;
  /** Temps par mesure : 3 pour une valse, 4 pour une marche, 6 pour une gigue (deux fois trois croches). */
  readonly beats: 3 | 4 | 6;
  /** Seize mesures : une basse et deux notes d'accord chacune. */
  readonly chords: readonly (readonly [string, readonly [string, string]])[];
  /** La mélodie : une note (ou un silence) et sa durée en temps ; la somme fait seize mesures. */
  readonly lead: readonly (readonly [string | null, number])[];
  /** Le timbre de la mélodie ; le carré, sauf mention contraire. */
  readonly voice?: 'square' | 'pulse25' | 'triangle';
  /** L'arpège, à la croche : quelle note de l'accord jouer (0 ou 1), ou se taire. `null` : pas d'arpège. */
  readonly arpeggio?: readonly (0 | 1 | null)[] | null;
  /** Les accords tenus toute la mesure, au lieu d'être posés sur les temps. */
  readonly held?: true;
  /** Des pas, sur ces temps-là de chaque mesure : sourds (une botte) ou clairs (un marteau). */
  readonly steps?: { readonly on: readonly number[]; readonly tone: 'low' | 'high' };
  /** Le vent : une houle de deux mesures, sur les premières mesures seulement si `bars` le dit. */
  readonly wind?: { readonly volume: number; readonly bars?: number };
  /** Un cran de volume, pour que les onze thèmes sonnent aussi fort les uns que les autres. */
  readonly gain?: number;
}

export const BARS = 16;
/** Une phrase : quatre mesures. C'est le pas de la lecture. */
export const PHRASE = 4;

/** La fréquence d'une note écrite « Fs5 », « Bb3 »… ; A4 = 440 Hz. */
const SEMITONE: Record<string, number> = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
export function freq(name: string): number {
  const m = /^([A-G])(s|b)?(\d)$/.exec(name);
  if (!m) throw new RangeError(`note inconnue : ${name}`);
  const semis = (SEMITONE[m[1] as string] as number) + (m[2] === 's' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) - 4) * 12;
  return 440 * 2 ** (semis / 12);
}

// ---- Les saisons (14 octobre 2026) ----

/** Printemps — valse lumineuse, 3/4, 96 BPM, ré majeur : le thème d'origine. */
const PRINTEMPS: Score = {
  bpm: 96, beats: 3,
  chords: [
    ['D3', ['Fs4', 'A4']], ['D3', ['Fs4', 'A4']], ['B3', ['D4', 'Fs4']], ['B3', ['D4', 'Fs4']],
    ['G3', ['B4', 'D5']], ['A3', ['Cs5', 'E5']], ['D3', ['Fs4', 'A4']], ['A3', ['Cs5', 'E5']],
    ['G3', ['B4', 'D5']], ['G3', ['B4', 'D5']], ['F3', ['A4', 'Cs5']], ['B3', ['D4', 'Fs4']],
    ['E3', ['Gs4', 'B4']], ['A3', ['Cs5', 'E5']], ['D3', ['Fs4', 'A4']], ['D3', ['Fs4', 'A4']],
  ],
  lead: [
    ['Fs5', 2], ['G5', 1], ['A5', 2], ['Fs5', 1], ['D5', 3], ['E5', 2], ['Fs5', 1],
    ['G5', 2], ['A5', 1], ['B5', 3], ['A5', 2], ['Fs5', 1], ['E5', 3],
    ['D6', 2], ['Cs6', 1], ['B5', 2], ['A5', 1], ['G5', 3], ['Fs5', 2], ['G5', 1],
    ['A5', 2], ['B5', 1], ['Cs6', 3], ['D6', 2], ['A5', 1], ['Fs5', 2], [null, 1],
  ],
};

/** Été — ritournelle de plein jour, 4/4, 112 BPM, sol majeur : les jours longs. */
const ETE: Score = {
  bpm: 112, beats: 4,
  chords: [
    ['G3', ['B4', 'D5']], ['G3', ['B4', 'D5']], ['C4', ['E4', 'G4']], ['D3', ['Fs4', 'A4']],
    ['G3', ['B4', 'D5']], ['E3', ['G4', 'B4']], ['C4', ['E4', 'G4']], ['D3', ['Fs4', 'A4']],
    ['G3', ['B4', 'D5']], ['G3', ['B4', 'D5']], ['C4', ['E4', 'G4']], ['D3', ['Fs4', 'A4']],
    ['E3', ['G4', 'B4']], ['C4', ['E4', 'G4']], ['D3', ['Fs4', 'A4']], ['G3', ['B4', 'D5']],
  ],
  lead: [
    ['B4', 1], ['D5', 1], ['G5', 2], ['A5', 1], ['G5', 1], ['D5', 2], ['E5', 1], ['D5', 1], ['B4', 2], ['A4', 1], ['B4', 1], ['D5', 2],
    ['G5', 1], ['A5', 1], ['B5', 2], ['A5', 1], ['G5', 1], ['E5', 2], ['D5', 1], ['E5', 1], ['G5', 2], ['A5', 2], ['B5', 2],
    ['D6', 2], ['B5', 1], ['G5', 1], ['A5', 2], ['Fs5', 1], ['D5', 1], ['E5', 2], ['G5', 1], ['E5', 1], ['D5', 2], ['B4', 2],
    ['C5', 1], ['D5', 1], ['E5', 2], ['G5', 1], ['A5', 1], ['B5', 2], ['A5', 1], ['G5', 1], ['D5', 2], ['G5', 3], [null, 1],
  ],
};

/** Automne — berceuse des feuilles, 3/4, 84 BPM, la mineur : la brume revient. */
const AUTOMNE: Score = {
  bpm: 84, beats: 3,
  chords: [
    ['A3', ['C4', 'E4']], ['A3', ['C4', 'E4']], ['F3', ['A4', 'C5']], ['G3', ['B4', 'D5']],
    ['A3', ['C4', 'E4']], ['E3', ['G4', 'B4']], ['F3', ['A4', 'C5']], ['G3', ['B4', 'D5']],
    ['D3', ['F4', 'A4']], ['A3', ['C4', 'E4']], ['F3', ['A4', 'C5']], ['G3', ['B4', 'D5']],
    ['E3', ['G4', 'B4']], ['A3', ['C4', 'E4']], ['E3', ['G4', 'B4']], ['A3', ['C4', 'E4']],
  ],
  lead: [
    ['E5', 2], ['D5', 1], ['C5', 2], ['B4', 1], ['A4', 3], ['C5', 2], ['B4', 1],
    ['A4', 2], ['B4', 1], ['C5', 3], ['D5', 2], ['E5', 1], ['D5', 3],
    ['C5', 2], ['B4', 1], ['A4', 2], ['G4', 1], ['E4', 3], ['G4', 2], ['A4', 1],
    ['B4', 2], ['C5', 1], ['D5', 3], ['C5', 2], ['B4', 1], ['A4', 2], [null, 1],
  ],
};

/** Hiver — chant de la neige, 4/4, 72 BPM, mi mineur : des notes longues, de l'air entre elles. */
const HIVER: Score = {
  bpm: 72, beats: 4,
  chords: [
    ['E3', ['G4', 'B4']], ['E3', ['G4', 'B4']], ['C3', ['E4', 'G4']], ['G3', ['B4', 'D5']],
    ['D3', ['Fs4', 'A4']], ['E3', ['G4', 'B4']], ['C3', ['E4', 'G4']], ['B3', ['Ds5', 'Fs5']],
    ['E3', ['G4', 'B4']], ['G3', ['B4', 'D5']], ['C3', ['E4', 'G4']], ['D3', ['Fs4', 'A4']],
    ['A3', ['C5', 'E5']], ['E3', ['G4', 'B4']], ['B3', ['Ds5', 'Fs5']], ['E3', ['G4', 'B4']],
  ],
  lead: [
    ['B4', 3], ['E5', 1], ['G5', 4], ['Fs5', 2], ['E5', 2], ['D5', 4],
    ['E5', 2], ['G5', 2], ['B5', 4], ['A5', 2], ['G5', 2], ['Fs5', 4],
    ['G5', 3], ['Fs5', 1], ['E5', 4], ['D5', 2], ['B4', 2], ['C5', 4],
    ['D5', 2], ['E5', 2], ['Fs5', 4], ['G5', 2], ['E5', 2], ['B4', 3], [null, 1],
  ],
};

// ---- Les régions (27 décembre 2026) ----

/** Vallées de Brume — « Le chemin de la Croisette », 4/4, 92 BPM, fa majeur : le pas de quelqu'un qui revient. */
const BRUME: Score = {
  bpm: 92, beats: 4,
  chords: [
    ['F3', ['A4', 'C5']], ['E3', ['G4', 'C5']], ['D3', ['F4', 'A4']], ['Bb3', ['D4', 'F4']],
    ['F3', ['A4', 'C5']], ['G3', ['Bb4', 'D5']], ['C3', ['E4', 'G4']], ['C3', ['E4', 'Bb4']],
    ['F3', ['A4', 'C5']], ['A3', ['Cs5', 'E5']], ['D3', ['F4', 'A4']], ['Bb3', ['D4', 'F4']],
    ['C3', ['F4', 'A4']], ['C3', ['E4', 'G4']], ['Bb3', ['D4', 'F4']], ['F3', ['A4', 'C5']],
  ],
  lead: [
    ['A4', 1], ['C5', 1], ['F5', 2], ['E5', 1], ['D5', 1], ['C5', 2], ['D5', 1], ['F5', 1], ['A5', 2], ['G5', 1], ['F5', 1], ['D5', 2],
    ['C5', 1], ['F5', 1], ['A5', 1.5], ['G5', 0.5], ['G5', 1], ['D5', 1], ['Bb5', 2], ['A5', 1], ['G5', 1], ['E5', 2], ['C5', 3], [null, 1],
    ['F5', 1], ['A5', 1], ['C6', 2], ['A5', 1], ['G5', 1], ['E5', 2], ['F5', 1], ['E5', 1], ['D5', 2], ['F5', 1], ['G5', 1], ['Bb5', 2],
    ['A5', 2], ['F5', 1], ['C5', 1], ['G5', 2], ['E5', 1], ['C5', 1], ['D5', 1], ['F5', 1], ['G5', 1], ['F5', 1], ['F5', 3], [null, 1],
  ],
};

/** Côte de Saline — « Sel et vent », gigue à 6/8, sol mixolydien : des bottes sur un quai, et la houle dessous. */
const SALINE: Score = {
  bpm: 216, beats: 6, steps: { on: [0, 3], tone: 'low' }, wind: { volume: 0.02 }, arpeggio: null,
  chords: [
    ['G3', ['B4', 'D5']], ['G3', ['B4', 'D5']], ['F3', ['A4', 'C5']], ['C3', ['E4', 'G4']],
    ['G3', ['B4', 'D5']], ['E3', ['G4', 'B4']], ['D3', ['F4', 'A4']], ['G3', ['B4', 'D5']],
    ['C3', ['E4', 'G4']], ['G3', ['B4', 'D5']], ['F3', ['A4', 'C5']], ['C3', ['E4', 'G4']],
    ['G3', ['B4', 'D5']], ['E3', ['G4', 'B4']], ['F3', ['A4', 'C5']], ['G3', ['B4', 'D5']],
  ],
  lead: [
    ['D5', 2], ['G5', 1], ['G5', 2], ['A5', 1], ['B5', 2], ['A5', 1], ['G5', 3], ['A5', 2], ['F5', 1], ['C5', 2], ['F5', 1], ['E5', 2], ['G5', 1], ['E5', 3],
    ['D5', 2], ['G5', 1], ['B5', 2], ['A5', 1], ['G5', 2], ['E5', 1], ['B4', 2], ['E5', 1], ['F5', 2], ['E5', 1], ['D5', 2], ['A4', 1], ['G4', 2], ['B4', 1], ['D5', 3],
    ['E5', 2], ['G5', 1], ['C6', 2], ['B5', 1], ['D6', 2], ['B5', 1], ['G5', 3], ['C6', 2], ['A5', 1], ['F5', 2], ['A5', 1], ['G5', 2], ['E5', 1], ['C5', 3],
    ['D5', 2], ['G5', 1], ['B5', 2], ['G5', 1], ['E5', 2], ['G5', 1], ['B5', 3], ['A5', 2], ['G5', 1], ['F5', 2], ['A5', 1], ['G5', 5], [null, 1],
  ],
};

/** Archipel des Lanternes — « Une lanterne sur six », 4/4, 76 BPM, mi bémol majeur : l'arpège s'allume une croche sur six. */
const ARCHIPEL: Score = {
  bpm: 76, beats: 4, voice: 'pulse25', held: true, arpeggio: [1, null, null, null, null, null],
  chords: [
    ['Eb3', ['G4', 'Bb4']], ['C3', ['Eb4', 'G4']], ['Ab3', ['C5', 'Eb5']], ['Bb3', ['D5', 'F5']],
    ['Eb3', ['G4', 'Bb4']], ['G3', ['Bb4', 'D5']], ['Ab3', ['C5', 'Eb5']], ['Bb3', ['D5', 'F5']],
    ['C3', ['Eb4', 'G4']], ['G3', ['Bb4', 'D5']], ['Ab3', ['C5', 'Eb5']], ['Eb3', ['G4', 'Bb4']],
    ['F3', ['Ab4', 'C5']], ['Bb3', ['D5', 'F5']], ['Ab3', ['C5', 'Eb5']], ['Eb3', ['G4', 'Bb4']],
  ],
  lead: [
    ['Bb4', 1], ['Eb5', 1], ['G5', 2], ['F5', 1], ['Eb5', 1], ['C5', 2], ['C5', 1], ['Eb5', 1], ['Ab5', 2], ['G5', 1], ['F5', 3],
    ['G5', 1], ['Bb5', 1], ['Eb6', 2], ['D6', 1], ['Bb5', 1], ['G5', 2], ['Ab5', 1], ['C6', 1], ['Bb5', 1], ['Ab5', 1], ['F5', 3], [null, 1],
    ['Eb5', 1], ['G5', 1], ['C6', 2], ['Bb5', 1], ['G5', 1], ['D5', 2], ['C5', 1], ['Eb5', 1], ['Ab5', 1], ['C6', 1], ['Bb5', 3], ['G5', 1],
    ['Ab5', 2], ['F5', 1], ['C5', 1], ['D5', 1], ['F5', 1], ['Bb5', 2], ['C6', 1], ['Bb5', 1], ['Ab5', 1], ['F5', 1], ['Eb5', 3], [null, 1],
  ],
};

/** Forêt de Cuivre — « Sous les hêtres », 3/4, 104 BPM, ré mineur : une ronde, et un marteau au deuxième temps. */
const CUIVRE: Score = {
  bpm: 104, beats: 3, steps: { on: [1], tone: 'high' },
  chords: [
    ['D3', ['F4', 'A4']], ['D3', ['F4', 'A4']], ['C3', ['E4', 'G4']], ['D3', ['F4', 'A4']],
    ['F3', ['A4', 'C5']], ['C3', ['E4', 'G4']], ['G3', ['Bb4', 'D5']], ['A3', ['Cs5', 'E5']],
    ['D3', ['F4', 'A4']], ['Bb3', ['D4', 'F4']], ['F3', ['A4', 'C5']], ['C3', ['E4', 'G4']],
    ['G3', ['Bb4', 'D5']], ['D3', ['F4', 'A4']], ['A3', ['Cs5', 'E5']], ['D3', ['F4', 'A4']],
  ],
  lead: [
    ['A4', 1], ['D5', 1], ['E5', 1], ['F5', 2], ['E5', 1], ['G5', 1], ['E5', 1], ['C5', 1], ['D5', 2], ['A4', 1],
    ['C5', 1], ['F5', 1], ['A5', 1], ['G5', 2], ['E5', 1], ['D5', 1], ['G5', 1], ['Bb5', 1], ['A5', 3],
    ['A5', 1], ['F5', 1], ['D5', 1], ['Bb5', 2], ['F5', 1], ['A5', 1], ['F5', 1], ['C5', 1], ['E5', 2], ['G5', 1],
    ['Bb5', 1], ['A5', 1], ['G5', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['E5', 1], ['Cs5', 1], ['A4', 1], ['D5', 2], [null, 1],
  ],
};

/**
 * Hauts-Plateaux d'Ocre — « Le onzième moulin », 4/4, 96 BPM, mi dorien. L'arpège tourne en
 * onze croches, la dernière muette : onze moulins, et le onzième un peu en retard sur la mesure.
 */
const OCRE: Score = {
  bpm: 96, beats: 4, arpeggio: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, null], wind: { volume: 0.012 },
  chords: [
    ['E3', ['G4', 'B4']], ['E3', ['G4', 'B4']], ['A3', ['Cs5', 'E5']], ['E3', ['G4', 'B4']],
    ['G3', ['B4', 'D5']], ['D3', ['Fs4', 'A4']], ['A3', ['Cs5', 'E5']], ['B3', ['D5', 'Fs5']],
    ['E3', ['G4', 'B4']], ['G3', ['B4', 'D5']], ['D3', ['Fs4', 'A4']], ['A3', ['Cs5', 'E5']],
    ['C3', ['E4', 'G4']], ['D3', ['Fs4', 'A4']], ['B3', ['D5', 'Fs5']], ['E3', ['G4', 'B4']],
  ],
  lead: [
    ['E5', 2], ['B5', 2], ['A5', 1], ['G5', 1], ['E5', 2], ['Cs5', 1], ['E5', 1], ['A5', 2], ['G5', 3], ['E5', 1],
    ['D5', 1], ['G5', 1], ['B5', 2], ['A5', 1], ['Fs5', 1], ['D5', 2], ['E5', 1], ['Fs5', 1], ['A5', 1], ['Cs6', 1], ['B5', 3], [null, 1],
    ['E6', 2], ['B5', 2], ['D6', 1], ['B5', 1], ['G5', 2], ['A5', 1], ['D6', 1], ['Fs5', 2], ['E5', 1], ['A5', 1], ['E5', 2],
    ['C6', 2], ['G5', 1], ['E5', 1], ['D5', 1], ['Fs5', 1], ['A5', 2], ['B5', 1], ['A5', 1], ['Fs5', 2], ['E5', 3], [null, 1],
  ],
};

/**
 * Désert de Verre — « Deux fois le ciel », 4/4, 69 BPM, si mineur. La seconde moitié est le
 * reflet de la première : mêmes notes, mêmes accords, lus à l'envers. Entre les deux, un silence :
 * c'est la surface du verre.
 */
const VERRE_ACCORDS: Score['chords'] = [
  ['B3', ['D5', 'Fs5']], ['G3', ['B4', 'D5']], ['D3', ['Fs4', 'A4']], ['A3', ['Cs5', 'E5']],
  ['B3', ['D5', 'Fs5']], ['E3', ['G4', 'B4']], ['G3', ['B4', 'D5']], ['D3', ['Fs4', 'A4']],
];
const VERRE_CHANT: Score['lead'] = [
  ['Fs5', 3], ['E5', 1], ['D5', 2], ['G5', 2], ['A5', 3], ['Fs5', 1], ['E5', 2], ['Cs5', 2],
  ['D5', 1], ['Fs5', 1], ['B5', 2], ['G5', 2], ['E5', 2], ['D5', 1], ['G5', 1], ['B5', 2], ['A5', 3], [null, 1],
];
const VERRE: Score = {
  bpm: 69, beats: 4, voice: 'triangle', held: true, arpeggio: [1, null, 0, null],
  chords: [...VERRE_ACCORDS, ...[...VERRE_ACCORDS].reverse()],
  lead: [...VERRE_CHANT, ...[...VERRE_CHANT].reverse()],
};

/** Grand Blanc — « Au coin du poêle », 3/4, 66 BPM : huit mesures dehors, dans le vent ; huit dedans, en sol majeur. */
const BLANC: Score = {
  bpm: 66, beats: 3, voice: 'triangle', wind: { volume: 0.05, bars: 8 }, arpeggio: [null, 1],
  chords: [
    ['C3', ['E4', 'G4']], ['C3', ['Fs4', 'A4']], ['C3', ['E4', 'G4']], ['C3', ['Fs4', 'A4']],
    ['E3', ['G4', 'B4']], ['B3', ['D4', 'Fs4']], ['C3', ['E4', 'G4']], ['D3', ['Fs4', 'A4']],
    ['G3', ['B4', 'D5']], ['E3', ['G4', 'B4']], ['C3', ['E4', 'G4']], ['D3', ['Fs4', 'A4']],
    ['G3', ['B4', 'D5']], ['A3', ['C5', 'E5']], ['D3', ['Fs4', 'C5']], ['G3', ['B4', 'D5']],
  ],
  lead: [
    ['G5', 3], ['Fs5', 2], ['A5', 1], ['E5', 3], ['Fs5', 2], ['D5', 1], ['B5', 3], ['A5', 1], ['Fs5', 2], ['G5', 2], ['E5', 1], ['D5', 2], [null, 1],
    ['D5', 1], ['G5', 1], ['B5', 1], ['B5', 2], ['G5', 1], ['E5', 1], ['G5', 1], ['C6', 1], ['A5', 2], ['Fs5', 1],
    ['B5', 1], ['D6', 1], ['B5', 1], ['C6', 2], ['A5', 1], ['A5', 1], ['Fs5', 1], ['D5', 1], ['G5', 2], [null, 1],
  ],
};

export const SEASON_TRACKS: readonly SeasonId[] = ['printemps', 'ete', 'automne', 'hiver'];
export const REGION_TRACKS: readonly RegionTrack[] = ['brume', 'saline', 'archipel', 'cuivre', 'ocre', 'verre', 'blanc'];
export const SCORES: Readonly<Record<TrackId, Score>> = {
  printemps: PRINTEMPS, ete: ETE, automne: AUTOMNE, hiver: HIVER,
  brume: BRUME, saline: SALINE, archipel: ARCHIPEL, cuivre: CUIVRE, ocre: OCRE, verre: VERRE, blanc: BLANC,
};
export function isTrack(id: string): id is TrackId { return Object.hasOwn(SCORES, id); }

/**
 * La variante de nuit d'un thème : les mêmes notes, un cinquième plus lentes, chantées par le
 * triangle, sans arpège ni pas ; les accords sont tenus, et l'on joue plus bas, pour ceux qui dorment.
 */
export function atNight(score: Score): Score {
  const { beats, chords, lead, wind, gain = 1 } = score;
  return { bpm: score.bpm * 0.8, beats, chords, lead, voice: 'triangle', held: true, arpeggio: null, gain: gain * 0.7, ...(wind ? { wind } : {}) };
}

/** La durée d'une boucle, en secondes. */
export function loopSeconds(score: Score): number { return BARS * score.beats * (60 / score.bpm); }

/** Une note prête à jouer : quand (depuis le début de la phrase), combien de temps, et comment. */
export interface Note {
  readonly at: number; readonly dur: number; readonly hz: number; readonly timbre: Timbre; readonly vol: number;
  /** La mélodie passe par l'écho, et tremble un peu. */
  readonly lead?: true;
  /** Une note tenue, ou une houle : elle monte et descend au lieu d'attaquer. */
  readonly soft?: true;
}

/** À crête égale, le carré porte plus que les deux autres timbres : on compense, pour qu'une mélodie reste une mélodie. */
const LEAD_VOLUME = { square: 0.17, triangle: 0.24, pulse25: 0.29 } as const;

/** Les notes d'une phrase de quatre mesures (0 à 3), dans l'ordre des voix. */
export function phraseNotes(score: Score, phrase: number): Note[] {
  const beat = 60 / score.bpm;
  const bar = score.beats * beat;
  const out: Note[] = [];
  const arpeggio = score.arpeggio === undefined ? [0, 1, 0] as const : score.arpeggio;
  for (let k = 0; k < PHRASE; k += 1) {
    const b = phrase * PHRASE + k;
    const [bass, chord] = score.chords[b]!;
    const start = k * bar;
    // La basse et les accords : posés sur les temps (deux fois par mesure à 6/8), ou tenus.
    if (score.held) {
      out.push({ at: start, dur: bar * 0.95, hz: freq(bass), timbre: 'triangle', vol: 0.17, soft: true });
      for (const n of chord) out.push({ at: start, dur: bar * 0.95, hz: freq(n), timbre: 'pulse25', vol: 0.03, soft: true });
    } else {
      for (let g = 0; g < (score.beats === 6 ? 2 : 1); g += 1) {
        const from = start + g * 3 * beat;
        out.push({ at: from, dur: beat * (score.beats === 6 ? 1.4 : 0.8), hz: freq(bass), timbre: 'triangle', vol: 0.2 });
        chord.forEach((n, i) => out.push({ at: from + (1 + i) * beat, dur: beat * 0.45, hz: freq(n), timbre: 'pulse25', vol: 0.055 }));
      }
    }
    // L'arpège, à la croche. Le motif par défaut repart à chaque mesure ; un motif écrit court d'une mesure à l'autre.
    if (arpeggio) {
      const perBar = score.beats === 6 ? 6 : score.beats * 2;
      for (let s = 0; s < perBar; s += 1) {
        const i = arpeggio[(score.arpeggio === undefined ? s : b * perBar + s) % arpeggio.length];
        if (i === null || i === undefined) continue;
        out.push({ at: start + (s * bar) / perBar, dur: beat * 0.22, hz: freq(chord[i]) * 2, timbre: 'square', vol: 0.022 });
      }
    }
    for (const s of score.steps?.on ?? []) {
      out.push(score.steps!.tone === 'low'
        ? { at: start + s * beat, dur: 0.07, hz: 180, timbre: 'noise', vol: 0.16 }
        : { at: start + s * beat, dur: 0.05, hz: 2600, timbre: 'noise', vol: 0.05 });
    }
    // Le vent : une houle toutes les deux mesures.
    if (score.wind && b % 2 === 0 && b < (score.wind.bars ?? BARS)) out.push({ at: start, dur: bar * 2, hz: 520, timbre: 'noise', vol: score.wind.volume, soft: true });
  }
  // La mélodie : les notes qui commencent dans cette phrase.
  const from = phrase * PHRASE * score.beats, to = from + PHRASE * score.beats;
  let at = 0;
  for (const [n, beats] of score.lead) {
    if (n && at >= from && at < to) {
      const t = (at - from) * beat, dur = beats * beat * 0.92;
      out.push({ at: t, dur, hz: freq(n), timbre: score.voice ?? 'square', vol: LEAD_VOLUME[score.voice ?? 'square'], lead: true });
      out.push({ at: t, dur, hz: freq(n) * 2, timbre: 'pulse25', vol: 0.035, lead: true });
    }
    at += beats;
  }
  return out;
}
