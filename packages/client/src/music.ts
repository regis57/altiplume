/**
 * Le son d'Altiplume : la musique et les bruitages, joués par le navigateur (Web Audio).
 *
 * Aucun fichier audio : les partitions sont dans `partitions.ts`, les bruitages dans
 * `bruitages.ts`, le choix du thème dans `programme.ts`. Ici, le haut-parleur : deux
 * volumes séparés, un écho, et une lecture phrase par phrase. Rien ne démarre sans un geste
 * de la personne, et tout reste coupé tant qu'elle ne l'a pas demandé.
 */
import { SOUNDS, type SoundId, type Touch } from './bruitages.ts';
import { atNight, BARS, PHRASE, phraseNotes, SCORES, type Note, type Score, type SeasonId, type Timbre, type TrackId } from './partitions.ts';
import { gainOf, isSeason, nextTrack, playlist, readPrefs, type SoundPrefs, type TuneFlight } from './programme.ts';

/** Les organes communs à la musique et aux bruitages. */
export class Speaker {
  readonly ctx: BaseAudioContext;
  private readonly pulse25: PeriodicWave;
  private readonly noise: AudioBuffer;

  constructor(ctx: BaseAudioContext) {
    this.ctx = ctx;
    // Onde carrée à 25 % : série de Fourier d'une impulsion.
    const harmonics = 32;
    const real = new Float32Array(harmonics);
    const imag = new Float32Array(harmonics);
    for (let n = 1; n < harmonics; n += 1) {
      real[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * 0.25);
      imag[n] = (2 / (n * Math.PI)) * (1 - Math.cos(n * Math.PI * 0.25));
    }
    this.pulse25 = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    // Le souffle de la puce : un registre à décalage de quinze bits, toujours le même.
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    let bits = 1;
    for (let i = 0; i < data.length; i += 1) {
      const bit = (bits ^ (bits >> 1)) & 1;
      bits = (bits >> 1) | (bit << 14);
      data[i] = bits & 1 ? 1 : -1;
    }
  }

  /** Une source, un volume, une enveloppe ; branchée sur `outs`, elle s'éteint d'elle-même. */
  play(at: number, s: { dur: number; hz: number; to?: number; timbre: Timbre; vol: number; vibrato?: boolean }, shape: 'note' | 'soft' | 'struck', outs: readonly AudioNode[]): void {
    const { ctx } = this;
    const end = at + s.dur;
    const gain = ctx.createGain();
    const g = gain.gain;
    g.setValueAtTime(0, at);
    if (shape === 'note') {
      g.linearRampToValueAtTime(s.vol, at + 0.004);
      g.setValueAtTime(s.vol, Math.max(at + 0.004, end - 0.05));
    } else if (shape === 'soft') {
      g.linearRampToValueAtTime(s.vol, at + s.dur * 0.35);
    } else {
      g.linearRampToValueAtTime(s.vol, at + 0.003);
      g.exponentialRampToValueAtTime(s.vol / 60, end);
    }
    g.linearRampToValueAtTime(0, shape === 'struck' ? end + 0.01 : end);
    let source: OscillatorNode | AudioBufferSourceNode;
    if (s.timbre === 'noise') {
      source = ctx.createBufferSource();
      source.buffer = this.noise; source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass'; filter.Q.value = 0.8;
      filter.frequency.setValueAtTime(s.hz, at);
      if (s.to) filter.frequency.linearRampToValueAtTime(s.to, end);
      source.connect(filter); filter.connect(gain);
    } else {
      source = ctx.createOscillator();
      if (s.timbre === 'pulse25') source.setPeriodicWave(this.pulse25); else source.type = s.timbre;
      source.frequency.setValueAtTime(s.hz, at);
      if (s.to) source.frequency.linearRampToValueAtTime(s.to, end);
      if (s.vibrato) {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 5;
        const depth = ctx.createGain();
        depth.gain.value = 5; // cents
        lfo.connect(depth); depth.connect(source.detune);
        lfo.start(at); lfo.stop(end + 0.05);
      }
      source.connect(gain);
    }
    for (const o of outs) gain.connect(o);
    source.start(at);
    source.stop(end + 0.02);
  }

  /** L'écho d'un thème : une croche plus tard, et qui s'éteint en quelques renvois — l'air et l'altitude. */
  echo(beat: number, out: AudioNode): DelayNode {
    const delay = this.ctx.createDelay(2);
    delay.delayTime.value = beat * 0.5;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.3;
    delay.connect(feedback); feedback.connect(delay); delay.connect(out);
    return delay;
  }

  phrase(at: number, notes: readonly Note[], gain: number, out: AudioNode, echo: AudioNode): void {
    for (const n of notes) this.play(at + n.at, { ...n, vol: n.vol * gain, vibrato: n.lead === true }, n.soft ? 'soft' : 'note', n.lead ? [out, echo] : [out]);
  }

  sound(at: number, touches: readonly Touch[], out: AudioNode): void {
    for (const s of touches) this.play(at + s.at, s, s.struck ? 'struck' : 'soft', [out]);
  }
}

/** On garde au moins cette avance de musique, en secondes : un onglet caché ralentit les minuteurs. */
const AHEAD = 6;

/** La lecture : une phrase après l'autre ; à chaque boucle, on choisit le thème suivant. */
class Player {
  private readonly speaker: Speaker;
  private readonly bus: GainNode;
  private readonly ctx: AudioContext;
  private readonly choose: (current: TrackId | null, loops: number) => TrackId;
  private readonly onTrack: (id: TrackId) => void;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private current: TrackId | null = null;
  private score: Score = SCORES.printemps;
  private echo: DelayNode | null = null;
  private faded: DelayNode | null = null;
  private loops = 0;
  private phrase = 0;
  private nextAt: number;

  constructor(ctx: AudioContext, speaker: Speaker, out: AudioNode, choose: (current: TrackId | null, loops: number) => TrackId, onTrack: (id: TrackId) => void) {
    this.ctx = ctx; this.speaker = speaker; this.choose = choose; this.onTrack = onTrack;
    this.bus = ctx.createGain();
    this.bus.connect(out);
    this.nextAt = ctx.currentTime + 0.1;
    this.tick();
  }

  private tick(): void {
    // Un appareil qui s'est endormi a pu laisser passer l'heure : on repart de maintenant.
    if (this.nextAt < this.ctx.currentTime) this.nextAt = this.ctx.currentTime + 0.1;
    while (this.nextAt < this.ctx.currentTime + AHEAD) {
      if (this.phrase === 0) this.nextLoop();
      const at = this.nextAt;
      this.speaker.phrase(at, phraseNotes(this.score, this.phrase), this.score.gain ?? 1, this.bus, this.echo!);
      this.nextAt = at + PHRASE * this.score.beats * (60 / this.score.bpm);
      this.phrase = (this.phrase + 1) % (BARS / PHRASE);
    }
    this.timer = setTimeout(() => this.tick(), 1_000);
  }

  private nextLoop(): void {
    const id = this.choose(this.current, this.loops);
    this.loops = id === this.current ? this.loops + 1 : 1;
    const score = isNight() ? atNight(SCORES[id]) : SCORES[id];
    // Un autre thème, un autre écho. Le précédent sonne encore : on ne le débranche qu'au suivant.
    if (!this.echo || id !== this.current || score.bpm !== this.score.bpm) {
      this.faded?.disconnect();
      this.faded = this.echo;
      this.echo = this.speaker.echo(60 / score.bpm, this.bus);
    }
    this.current = id;
    this.score = score;
    this.onTrack(id);
  }

  stop(): void {
    if (this.timer) clearTimeout(this.timer);
    this.bus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    setTimeout(() => this.bus.disconnect(), 500);
  }
}

const PREF_KEY = 'altiplume.musique';
const SETTINGS_KEY = 'altiplume.son';
const read = (key: string): string | null => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string): void => { try { localStorage.setItem(key, value); } catch { /* sans importance */ } };

let prefs: SoundPrefs = readPrefs(read(SETTINGS_KEY));
let desk: { ctx: AudioContext; speaker: Speaker; music: GainNode; effects: GainNode } | null = null;
let player: Player | null = null;
let season: SeasonId = 'printemps';
let list: TrackId[] = [season];
let allowed: readonly TrackId[] = [season];
let isNight: () => boolean = () => false;
let playing: TrackId | null = null;
let onChange: () => void = () => {};
const heard = new Map<TrackId, number>();
let turn = 0;

/** L'état du jeu qui choisit la musique : la saison, les vols, les routes ouvertes, l'heure. */
export function setMusicScene(scene: { season: string; flights: readonly TuneFlight[]; discs: readonly TrackId[]; night: () => boolean; onChange: () => void }): void {
  if (isSeason(scene.season)) season = scene.season;
  list = playlist(season, scene.flights);
  allowed = scene.discs;
  isNight = scene.night;
  onChange = scene.onChange;
}

/** Le disque choisi, s'il est toujours dans la pile : une saison passe, son disque aussi. */
export function chosenDisc(): TrackId | 'auto' { return prefs.disc !== 'auto' && allowed.includes(prefs.disc) ? prefs.disc : 'auto'; }

function choose(current: TrackId | null, loops: number): TrackId {
  const disc = chosenDisc();
  const id = disc === 'auto' ? nextTrack(list, heard, current, loops) : disc;
  heard.set(id, (turn += 1));
  return id;
}

/** Le haut-parleur ne s'ouvre que sur un geste : c'est la règle des navigateurs, et la nôtre. */
async function open(): Promise<typeof desk> {
  if (typeof AudioContext === 'undefined') return null;
  if (!desk) {
    const ctx = new AudioContext();
    const bus = (percent: number) => { const g = ctx.createGain(); g.gain.value = gainOf(percent); g.connect(ctx.destination); return g; };
    desk = { ctx, speaker: new Speaker(ctx), music: bus(prefs.music), effects: bus(prefs.effects) };
  }
  if (desk.ctx.state !== 'running') await desk.ctx.resume();
  return desk;
}

export function musicIsOn(): boolean { return player !== null; }
/** Le thème qu'on entend, ou rien. */
export function nowPlaying(): TrackId | null { return player ? playing : null; }
export function soundPrefs(): SoundPrefs { return prefs; }

async function startMusic(): Promise<void> {
  const d = await open();
  if (!d) return;
  player?.stop();
  player = new Player(d.ctx, d.speaker, d.music, choose, (id) => { playing = id; onChange(); });
  onChange();
}

export async function toggleMusic(): Promise<boolean> {
  if (player) { player.stop(); player = null; write(PREF_KEY, 'off'); onChange(); return false; }
  await startMusic();
  if (player) write(PREF_KEY, 'on');
  return player !== null;
}

/** Un réglage change : on l'entend tout de suite, et on le retient. */
export async function setSoundPrefs(change: Partial<SoundPrefs>): Promise<void> {
  prefs = { ...prefs, ...change };
  write(SETTINGS_KEY, JSON.stringify(prefs));
  if (desk) {
    desk.music.gain.setTargetAtTime(gainOf(prefs.music), desk.ctx.currentTime, 0.03);
    desk.effects.gain.setTargetAtTime(gainOf(prefs.effects), desk.ctx.currentTime, 0.03);
  }
  // Un autre disque : on le pose tout de suite.
  if (change.disc !== undefined && player) await startMusic();
  // Un volume se règle à l'oreille : un coup de cloche.
  if (prefs.effectsOn && (change.effectsOn || change.effects !== undefined)) { await open(); playSound('cloche'); }
}

/** Un bruitage, `delay` secondes plus tard. Sans geste encore, ou bruitages coupés : rien, et rien ne manque. */
export function playSound(id: SoundId, delay = 0): void {
  if (!prefs.effectsOn || !desk || desk.ctx.state !== 'running') return;
  desk.speaker.sound(desk.ctx.currentTime + 0.02 + delay, SOUNDS[id], desk.effects);
}

/**
 * La personne avait laissé le son : on le relance à son premier geste, pas avant. Au doigt,
 * c'est le relâchement qui compte pour le navigateur, pas l'appui ; et s'il refuse encore,
 * le geste suivant sera le bon.
 */
export function resumeSoundOnGesture(): void {
  const music = read(PREF_KEY) === 'on';
  if ((!music && !prefs.effectsOn) || typeof AudioContext === 'undefined') return;
  const gestures = ['pointerup', 'click', 'keydown'] as const;
  let done = false;
  const finish = () => { done = true; for (const g of gestures) document.removeEventListener(g, onGesture); };
  const onGesture = (event: Event) => {
    // Sur le bouton de la musique, c'est lui qui décide : la lancer ici, puis le laisser
    // l'éteindre, la ferait taire.
    if (event.target instanceof Element && event.target.closest('[data-action=toggle-music]')) { finish(); return; }
    void open().then(() => {
      if (done) return;
      finish();
      if (music && !player) void startMusic();
    });
  };
  for (const g of gestures) document.addEventListener(g, onGesture);
}
