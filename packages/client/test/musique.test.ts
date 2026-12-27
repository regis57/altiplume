import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { SOUNDS, soundSeconds } from '../src/bruitages.ts';
import type * as I18nModule from '../src/i18n.ts';
import { atNight, BARS, freq, loopSeconds, phraseNotes, REGION_TRACKS, SCORES, SEASON_TRACKS, type Score } from '../src/partitions.ts';
import { DEFAULT_PREFS, discs, gainOf, nextTrack, playlist, readPrefs } from '../src/programme.ts';

// i18n.ts lit la langue au chargement : un navigateur minimal suffit.
let i18n: typeof I18nModule;
beforeAll(async () => {
  const g = globalThis as Record<string, unknown>;
  g['location'] = { search: '', href: 'https://altiplume.test/' };
  g['localStorage'] = { getItem: () => 'fr', setItem: () => undefined };
  i18n = await import('../src/i18n.ts');
});

const TRACKS = Object.entries(SCORES);
const monde = JSON.parse(readFileSync(new URL('./monde-du-cap.json', import.meta.url), 'utf8')) as { regions: { id: string }[] };

/** Onze partitions, toutes jouables : seize mesures pleines, des notes connues. */
describe('les partitions', () => {
  it('sont onze : une par saison, une par région du monde', () => {
    expect(SEASON_TRACKS).toEqual(['printemps', 'ete', 'automne', 'hiver']);
    expect(REGION_TRACKS).toEqual(monde.regions.map((r) => r.id));
    expect(Object.keys(SCORES).sort()).toEqual([...SEASON_TRACKS, ...REGION_TRACKS].sort());
  });

  it('font chacune seize mesures, accords et mélodie', () => {
    for (const [id, score] of TRACKS) {
      expect(score.chords.length, `${id} : accords`).toBe(BARS);
      const beats = score.lead.reduce((sum, [, d]) => sum + d, 0);
      expect(beats, `${id} : mélodie`).toBe(BARS * score.beats);
      for (const [bass, chord] of score.chords) for (const n of [bass, ...chord]) expect(() => freq(n), `${id} : ${n}`).not.toThrow();
      for (const [n] of score.lead) if (n) expect(() => freq(n), `${id} : ${n}`).not.toThrow();
    }
  });

  it('se chantent : pas de saut plus grand que dix demi-tons, deux octaves au plus', () => {
    for (const [id, score] of TRACKS) {
      const notes = score.lead.flatMap(([n]) => (n ? [Math.round(12 * Math.log2(freq(n) / 440))] : []));
      for (let i = 1; i < notes.length; i += 1) expect(Math.abs(notes[i]! - notes[i - 1]!), `${id}, note ${i + 1}`).toBeLessThanOrEqual(10);
      expect(Math.max(...notes) - Math.min(...notes), id).toBeLessThanOrEqual(24);
    }
  });

  it('se distinguent par le tempo ou la mesure', () => {
    const signatures = new Set(TRACKS.map(([, s]) => `${s.bpm}/${s.beats}`));
    expect(signatures.size).toBe(11);
    expect(loopSeconds(SCORES.printemps)).toBeCloseTo(30, 0);
  });

  it('nomme les notes comme la partition', () => {
    expect(freq('A4')).toBe(440);
    expect(freq('A5')).toBe(880);
    expect(freq('Fs5')).toBeCloseTo(739.99, 1);
    expect(freq('Bb4')).toBeCloseTo(466.16, 1);
    expect(() => freq('H2')).toThrow();
  });

  it('ont un nom dans les deux langues', () => {
    for (const locale of ['fr', 'en'] as const) {
      i18n.setLocale(locale);
      const names = TRACKS.map(([id]) => i18n.t(`disc.${id}`));
      expect(new Set(names).size).toBe(11);
      for (const n of names) expect(n).not.toContain('disc.');
    }
  });
});

/** Ce que les commentaires et l'aide disent des thèmes : on le relit sur les notes. */
describe('ce que les thèmes promettent', () => {
  it('« Deux fois le ciel » se lit à l’envers comme à l’endroit', () => {
    const { lead, chords } = SCORES.verre;
    expect([...lead].reverse()).toEqual(lead);
    expect([...chords].reverse()).toEqual(chords);
  });

  it('« Une lanterne sur six » allume une croche sur six, « Le onzième moulin » en tait une sur onze', () => {
    expect(SCORES.archipel.arpeggio?.filter((x) => x !== null).length).toBe(1);
    expect(SCORES.archipel.arpeggio?.length).toBe(6);
    expect(SCORES.ocre.arpeggio?.filter((x) => x === null).length).toBe(1);
    expect(SCORES.ocre.arpeggio?.length).toBe(11);
  });

  it('« Au coin du poêle » laisse le vent dehors, passé la huitième mesure', () => {
    const wind = [0, 1, 2, 3].map((p) => phraseNotes(SCORES.blanc, p).filter((n) => n.timbre === 'noise').length);
    expect(wind).toEqual([2, 2, 0, 0]);
  });

  it('la nuit, tout joue plus lentement et plus doucement, sans arpège ni pas', () => {
    for (const [id, score] of TRACKS) {
      const night = atNight(score);
      expect(loopSeconds(night), id).toBeCloseTo(loopSeconds(score) * 1.25, 6);
      expect(night.gain, id).toBeLessThan(score.gain ?? 1);
      const timbres = new Set([0, 1, 2, 3].flatMap((p) => phraseNotes(night, p)).map((n) => n.timbre));
      expect(timbres.has('square'), id).toBe(false);
      expect(night.steps, id).toBeUndefined();
      expect(night.lead, id).toBe(score.lead);
    }
  });
});

describe('la lecture, phrase par phrase', () => {
  const all = (s: Score) => [0, 1, 2, 3].map((p) => phraseNotes(s, p));

  it('joue chaque note de la mélodie une fois, et rien ne commence hors de sa phrase', () => {
    for (const [id, score] of TRACKS) {
      const phrase = loopSeconds(score) / 4;
      const played = all(score);
      const sung = score.lead.filter(([n]) => n).length;
      expect(played.flat().filter((n) => n.lead).length, id).toBe(sung * 2);
      for (const n of played.flat()) { expect(n.at, id).toBeGreaterThanOrEqual(0); expect(n.at, id).toBeLessThan(phrase); expect(n.dur, id).toBeGreaterThan(0); }
    }
  });

  it('n’a rien changé aux quatre thèmes de saison', () => {
    // Comptes relevés sur le moteur d'avant : basse, accords, arpège et mélodie d'une boucle.
    const count = (id: 'printemps' | 'ete' | 'automne' | 'hiver') => all(SCORES[id]).flat().length;
    expect([count('printemps'), count('ete'), count('automne'), count('hiver')]).toEqual([196, 264, 196, 224]);
  });
});

describe('les bruitages', () => {
  it('durent moins de deux secondes', () => {
    for (const id of Object.keys(SOUNDS) as (keyof typeof SOUNDS)[]) {
      expect(SOUNDS[id].length, id).toBeGreaterThan(0);
      expect(soundSeconds(id), id).toBeLessThan(2);
    }
  });

  it('le planeur part sans moteur', () => {
    expect(SOUNDS.treuil.every((s) => s.timbre === 'noise')).toBe(true);
    expect(SOUNDS.moteur.some((s) => s.timbre === 'noise')).toBe(false);
  });
});

describe('« Au fil du courrier »', () => {
  const vol = (region: string, airborne = true) => ({ region, airborne });

  it('relaie la saison et les régions où un avion vole, une fois chacune', () => {
    expect(playlist('hiver', [])).toEqual(['hiver']);
    expect(playlist('hiver', [vol('saline'), vol('brume', false), vol('saline'), vol('blanc'), vol('inconnue')])).toEqual(['hiver', 'saline', 'blanc']);
  });

  it('ne propose que la saison du moment et les régions ouvertes', () => {
    expect(discs('ete', ['cuivre', 'brume'])).toEqual(['ete', 'brume', 'cuivre']);
  });

  it('commence par la saison, joue deux boucles, et fait passer devant ce qu’on n’a pas entendu', () => {
    const heard = new Map(); let current = null as ReturnType<typeof nextTrack> | null; let loops = 0; let turn = 0;
    const play = (list: Parameters<typeof nextTrack>[0]) => {
      const id = nextTrack(list, heard, current, loops);
      loops = id === current ? loops + 1 : 1; current = id; heard.set(id, (turn += 1));
      return id;
    };
    // Rien ne vole : la saison tourne.
    expect([play(['hiver']), play(['hiver']), play(['hiver'])]).toEqual(['hiver', 'hiver', 'hiver']);
    // Un avion part : son thème suit, puis on alterne deux boucles par deux boucles.
    const deux = ['hiver', 'brume'] as const;
    expect([1, 2, 3, 4, 5].map(() => play(deux))).toEqual(['brume', 'brume', 'hiver', 'hiver', 'brume']);
    // Un autre, vers une région pas encore entendue : dès la boucle suivante.
    expect(play(['hiver', 'brume', 'ocre'])).toBe('ocre');
    // Tout est rentré : retour à la saison, sans attendre.
    expect(play(['hiver'])).toBe('hiver');
  });
});

describe('les réglages', () => {
  it('les bruitages sont coupés tant qu’on ne les a pas demandés', () => {
    expect(readPrefs(null)).toEqual(DEFAULT_PREFS);
    expect(DEFAULT_PREFS.effectsOn).toBe(false);
  });

  it('se relisent, et survivent à n’importe quoi', () => {
    const prefs = { music: 30, effects: 100, effectsOn: true, disc: 'saline' as const };
    expect(readPrefs(JSON.stringify(prefs))).toEqual(prefs);
    for (const raw of ['', 'null', '[]', '{', '"x"', '{"music":"fort","effects":null,"effectsOn":1,"disc":"toString"}']) expect(readPrefs(raw), raw).toEqual(DEFAULT_PREFS);
    expect(readPrefs('{"music":-5,"effects":1e9}')).toMatchObject({ music: 0, effects: 100 });
  });

  it('au volume de départ, la musique sonne comme avant', () => {
    expect(gainOf(DEFAULT_PREFS.music)).toBeCloseTo(0.36, 2);
    expect(gainOf(0)).toBe(0);
    expect(gainOf(100)).toBeCloseTo(0.7, 6);
  });
});
