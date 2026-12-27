/**
 * Les six bruitages promis depuis la première conception, écrits comme les musiques : des
 * notes et du souffle, aucun fichier. Tous durent moins de deux secondes, et chacun double un
 * message affiché : on ne perd rien à jouer sans le son.
 */
import type { Timbre } from './partitions.ts';

export type SoundId = 'moteur' | 'treuil' | 'cloche' | 'tampon' | 'papier' | 'pieces' | 'marteau';

/** Une touche de son : une fréquence qui peut glisser, un timbre, une enveloppe. */
export interface Touch {
  readonly at: number; readonly dur: number; readonly timbre: Timbre; readonly vol: number;
  readonly hz: number;
  /** La fréquence à la fin, si elle glisse. */
  readonly to?: number;
  /** Une cloche ou un coup : le son part fort et s'éteint. Sinon, il monte puis descend. */
  readonly struck?: true;
}

/** Le moteur : trois hoquets, puis il prend et monte, comme on part. */
function moteur(): Touch[] {
  const out: Touch[] = [0, 0.16, 0.32].map((at) => ({ at, dur: 0.09, timbre: 'pulse25', vol: 0.32, hz: 52, to: 40, struck: true }));
  for (let at = 0.5, gap = 0.075; at < 1.7; at += gap, gap = Math.max(0.034, gap * 0.95)) {
    const run = (at - 0.5) / 1.2;
    out.push({ at, dur: 0.05, timbre: 'pulse25', vol: 0.4 * (1 - run * 0.7), hz: 58 + 44 * run, struck: true });
  }
  return out;
}

/** Une cloche : la note, et deux harmoniques qui ne tombent pas juste — c'est ce qui la fait sonner. */
function coup(at: number, hz: number, vol: number): Touch[] {
  return [[1, 1, 1], [2.76, 0.4, 0.6], [5.4, 0.18, 0.35]].map(([k, v, d]) => ({ at, dur: 1.1 * d!, timbre: 'triangle' as const, vol: vol * v!, hz: hz * k!, struck: true as const }));
}

export const SOUNDS: Readonly<Record<SoundId, readonly Touch[]>> = {
  moteur: moteur(),
  // Un planeur n'a pas de moteur : on entend le treuil, puis l'air.
  treuil: [
    ...Array.from({ length: 9 }, (_, k): Touch => ({ at: k * 0.07, dur: 0.03, timbre: 'noise', vol: 0.22, hz: 1500, struck: true })),
    { at: 0.55, dur: 1.1, timbre: 'noise', vol: 0.3, hz: 500, to: 1300 },
  ],
  cloche: [...coup(0, 660, 0.3), ...coup(0.34, 880, 0.25)],
  tampon: [
    { at: 0, dur: 0.12, timbre: 'triangle', vol: 0.5, hz: 130, to: 55, struck: true },
    { at: 0, dur: 0.05, timbre: 'noise', vol: 0.25, hz: 700, struck: true },
  ],
  papier: [
    { at: 0, dur: 0.12, timbre: 'noise', vol: 0.24, hz: 3200, to: 4600 },
    { at: 0.13, dur: 0.09, timbre: 'noise', vol: 0.16, hz: 4400, to: 3000 },
  ],
  pieces: [
    { at: 0, dur: 0.02, timbre: 'noise', vol: 0.2, hz: 5000, struck: true },
    ...[2093, 2637, 2349].map((hz, k): Touch => ({ at: k * 0.075, dur: 0.22, timbre: 'triangle', vol: 0.26, hz, struck: true })),
  ],
  marteau: [0, 0.24].flatMap((at): Touch[] => [
    { at, dur: 0.05, timbre: 'noise', vol: 0.4, hz: 1100, struck: true },
    { at, dur: 0.08, timbre: 'square', vol: 0.16, hz: 210, to: 170, struck: true },
  ]),
};

/** La durée d'un bruitage, en secondes. */
export function soundSeconds(id: SoundId): number { return Math.max(...SOUNDS[id].map((s) => s.at + s.dur)); }
