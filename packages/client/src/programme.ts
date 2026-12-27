/**
 * Ce qu'on entend, et quand : des calculs purs, sans haut-parleur.
 *
 * « Au fil du courrier » suit les avions : le thème de la saison, puis celui de chaque
 * région où un vol est en route. Chaque thème joue deux boucles ; un avion qui part vers une
 * région qu'on n'a pas encore entendue passe devant, à la fin du morceau en cours.
 */
import { isTrack, REGION_TRACKS, SEASON_TRACKS, type SeasonId, type TrackId } from './partitions.ts';

/** Un vol, vu d'ici : la région où il va, et s'il est en l'air. */
export interface TuneFlight { readonly region: string; readonly airborne: boolean }

/** Les thèmes qui se relaient : la saison, puis les régions en vol, chacune une fois. */
export function playlist(season: SeasonId, flights: readonly TuneFlight[]): TrackId[] {
  const out: TrackId[] = [season];
  for (const f of flights) if (f.airborne && isTrack(f.region) && !out.includes(f.region)) out.push(f.region);
  return out;
}

/** Les disques qu'on peut choisir : la saison du moment (elle seule), et les régions ouvertes. */
export function discs(season: SeasonId, regions: readonly string[]): TrackId[] {
  return [season, ...REGION_TRACKS.filter((r) => regions.includes(r))];
}

export const LOOPS_PER_TRACK = 2;

/**
 * Le thème de la prochaine boucle. `heard` dit à quel tour chaque thème a joué pour la
 * dernière fois ; `loops`, combien de boucles le thème en cours a déjà faites.
 */
export function nextTrack(list: readonly TrackId[], heard: ReadonlyMap<TrackId, number>, current: TrackId | null, loops: number): TrackId {
  const fresh = list.find((t) => !heard.has(t));
  if (fresh) return fresh;
  if (current && list.includes(current) && (loops < LOOPS_PER_TRACK || list.length === 1)) return current;
  const others = list.filter((t) => t !== current);
  return others.reduce((a, b) => (heard.get(b)! < heard.get(a)! ? b : a));
}

/** Les réglages du son, gardés dans le navigateur. Le son est coupé tant qu'on ne l'a pas demandé. */
export interface SoundPrefs { readonly music: number; readonly effects: number; readonly effectsOn: boolean; readonly disc: TrackId | 'auto' }
export const DEFAULT_PREFS: SoundPrefs = { music: 60, effects: 60, effectsOn: false, disc: 'auto' };

/** Relit des réglages : tout ce qui manque ou ne se comprend pas reprend sa valeur de départ. */
export function readPrefs(raw: string | null): SoundPrefs {
  let p: Record<string, unknown> = {};
  try { const v: unknown = JSON.parse(raw ?? '{}'); if (v && typeof v === 'object') p = v as Record<string, unknown>; } catch { /* réglages illisibles */ }
  const volume = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : d);
  return {
    music: volume(p['music'], DEFAULT_PREFS.music),
    effects: volume(p['effects'], DEFAULT_PREFS.effects),
    effectsOn: p['effectsOn'] === true,
    disc: typeof p['disc'] === 'string' && isTrack(p['disc']) ? p['disc'] : 'auto',
  };
}

/** Du curseur au volume réel. À 60, celui d'avant les réglages ; à fond, la musique et un bruitage ensemble ne saturent pas. */
export function gainOf(percent: number): number { return 0.7 * (percent / 100) ** 1.3; }

export function isSeason(id: string): id is SeasonId { return (SEASON_TRACKS as readonly string[]).includes(id); }
