/**
 * Le son, sur la page de l'aérodrome : le bouton de la musique, le choix du disque, les deux
 * volumes, et les bruitages qui accompagnent ce qui vient de se passer. Le haut-parleur est
 * dans `music.ts` ; ici, on relie le jeu à lui.
 */
import type { SoundId } from './bruitages.ts';
import { t } from './i18n.ts';
import { chosenDisc, musicIsOn, nowPlaying, playSound, resumeSoundOnGesture, setMusicScene, setSoundPrefs, soundPrefs, toggleMusic } from './music.ts';
import { REGION_TRACKS, type TrackId } from './partitions.ts';
import { discs, isSeason } from './programme.ts';

interface SoundWorld {
  readonly regions: readonly { id: string; name: string }[];
  readonly destinations: readonly { id: string; region: string }[];
}
interface SoundState {
  readonly regions: readonly string[];
  readonly season: { readonly id: string };
  readonly flights: readonly { destination: string; status: string }[];
}

const byId = <E extends HTMLElement>(id: string): E | null => document.getElementById(id) as E | null;

/** « « Sel et vent » · Côte de Saline », ou « La valse de printemps ». */
function discName(world: SoundWorld, id: TrackId): string {
  if (!(REGION_TRACKS as readonly string[]).includes(id)) return t(`disc.${id}`);
  return `${t('game.quoteOpen')}${t(`disc.${id}`)}${t('game.quoteClose')} · ${world.regions.find((r) => r.id === id)?.name ?? ''}`;
}

/** Met la musique au courant du jeu, et les réglages à jour. Appelé à chaque nouvel état. */
export function renderSound(world: SoundWorld, c: SoundState, night: () => boolean): void {
  const season = isSeason(c.season.id) ? c.season.id : 'printemps';
  const available = discs(season, c.regions);
  const paint = () => {
    const button = document.querySelector<HTMLButtonElement>('[data-action=toggle-music]');
    if (button) {
      const on = musicIsOn();
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.dataset['i18n'] = on ? 'music.off' : 'music.on';
      button.textContent = t(on ? 'music.off' : 'music.on');
    }
    const title = byId('musique-titre');
    const playing = nowPlaying();
    if (title) title.textContent = playing ? `${t('music.playing')} ${discName(world, playing)}` : t('music.silent');
  };
  setMusicScene({
    season,
    flights: c.flights.map((f) => ({ region: world.destinations.find((d) => d.id === f.destination)?.region ?? '', airborne: f.status === 'en_route' || f.status === 'returning' })),
    discs: available,
    night,
    onChange: paint,
  });

  // La pile de disques : on ne la refait que si elle a changé, pour ne pas fermer une liste ouverte.
  const select = byId<HTMLSelectElement>('musique-disque');
  if (select) {
    const options: [string, string][] = [['auto', t('music.auto')], ...available.map((id): [string, string] => [id, discName(world, id)])];
    const signature = JSON.stringify(options);
    if (select.dataset['pile'] !== signature) {
      select.dataset['pile'] = signature;
      select.replaceChildren(...options.map(([value, label]) => new Option(label, value)));
    }
    select.value = chosenDisc();
  }
  wire();
  paint();
}

/** Les réglages, branchés une seule fois. */
function wire(): void {
  const box = byId('reglages-son');
  const button = document.querySelector<HTMLButtonElement>('[data-action=toggle-music]');
  if (!box || !button || box.dataset['ready']) return;
  box.dataset['ready'] = '1';
  const prefs = soundPrefs();
  button.addEventListener('click', async () => { button.disabled = true; await toggleMusic(); button.disabled = false; button.focus(); });
  const music = byId<HTMLInputElement>('musique-volume');
  if (music) { music.value = String(prefs.music); music.addEventListener('input', () => void setSoundPrefs({ music: Number(music.value) })); }
  // Le volume des bruitages s'essaie au relâchement : une cloche, pas une volée.
  const effects = byId<HTMLInputElement>('bruitages-volume');
  if (effects) { effects.value = String(prefs.effects); effects.addEventListener('change', () => void setSoundPrefs({ effects: Number(effects.value) })); }
  const on = byId<HTMLInputElement>('bruitages');
  if (on) { on.checked = prefs.effectsOn; on.addEventListener('change', () => void setSoundPrefs({ effectsOn: on.checked })); }
  const disc = byId<HTMLSelectElement>('musique-disque');
  disc?.addEventListener('change', () => void setSoundPrefs({ disc: disc.value as TrackId | 'auto' }));
  resumeSoundOnGesture();
}

/** Ce qui vient d'arriver s'entend aussi : une cloche par retour de sac, un tampon par page d'album. */
export function soundNews(news: readonly { readonly kind: string }[]): void {
  const landed = news.some((n) => n.kind === 'flight.arrived');
  if (landed) playSound('cloche');
  if (news.some((n) => n.kind === 'stamp')) playSound('tampon', landed ? 1.1 : 0);
}

/** Le bruit d'un geste réussi, d'après le message qui le confirme. */
const DONE_SOUNDS: Readonly<Record<string, SoundId>> = {
  'game.restored': 'marteau', 'shop.repaired': 'marteau', 'shop.done': 'marteau',
  'game.decorated': 'pieces', 'plane.ceded': 'pieces', 'game.routeOpened': 'papier',
};
export function soundDone(doneKey: string): void {
  const id = DONE_SOUNDS[doneKey];
  if (id) playSound(id);
}
