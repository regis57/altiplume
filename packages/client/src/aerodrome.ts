/**
 * La page de l'aérodrome : fonder la compagnie, puis la regarder vivre.
 *
 * Tout l'état vient du serveur (`/v1/company`) ; le catalogue du monde vient de
 * `/v1/world` dans la langue courante. Cette page ne calcule rien de ce qui a une
 * valeur : elle affiche.
 */
import { formatDate, formatNumber, getLocale, placeAfter, plural, t, translatePage } from './i18n.ts';
import { convoyState } from './convoi.ts';
import { cedeFrees, nextCap, worksFirst, type Blocker } from './cap.ts';
import { ablePlanes, bagsTo, bestFreeReach, bonusOutlook, carriesAlone, carriesCan, crewEstimate, crewProblem, isResting, pickPilot, pickPlane, pilotFree, pilotReach, planeOf, WEATHER_DELAY_MIN } from './envoi.ts';
import { foundingRefusal } from './fondation.ts';
import { awaitedPilot, awaitedPlane, canAfford, planeOffer, secondPlaneHint, type AwaitedPilot } from './offre.ts';
import { formatRemaining, waitsOf } from './time.ts';
import { playSound } from './music.ts';
import { renderSound, soundDone, soundNews } from './son.ts';
import { setupInstall, setupNotifications } from './notifications.ts';
import { setupPasskeyInvitation } from './passkeys.ts';

type Json = Record<string, unknown>;
interface ApiResult { readonly status: number; readonly body: Json }
type Api = (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body?: Json) => Promise<ApiResult>;
type SetMessage = (id: string, keys: string | string[], kind?: 'ok' | 'error') => void;

interface WorldView {
  home: { name: string; address: string; description: string };
  regions: { id: string; name: string; tagline: string; description: string; page: string; route?: { requires: string; cost: number } }[];
  destinations: { id: string; region: string; name: string; distance: number; runway: string; hazard: string }[];
  planes: { id: string; name: string; description: string; capacity: number; speed: number; range: number; upkeep: number; runway: string; price: number; engineless?: boolean; parts: Record<string, number> }[];
  /** Les pièces de l'atelier ; leur prix est avec chaque avion. */
  parts: { id: string; name: string; description: string; range?: number }[];
  seasons: { id: string; name: string; tagline: string; effects: { duration?: number; reward?: number } }[];
  // `region` : sur un avion d'occasion ou une embauche, la région qui fait venir la carte (le cap s'en sert).
  cards: { kind: 'contract' | 'event' | 'opportunity'; id: string; title: string; text: string; region?: string; standing?: true; heavy?: true; urgent?: true; season?: string; destination?: string; bags?: number; reward?: number; deadlineMin?: number; bonus?: number; choices?: { id: string; label: string; outcome: string; effects?: { francs?: number } }[]; offer?: { type: string; price?: number; cost?: number; model?: string; morale?: number; stamps?: number } }[];
  traits: { id: string; name: string; description: string; range?: number; speed?: number; fuel?: number }[];
  pilots: { id: string; name: string; gender: 'f' | 'm'; origin: string; traits: string[]; portrait: string; greeting: string; storyTitle: string; scenes: number; age: number; wage: number }[];
  zones: { id: string; name: string; levels: { level: number; name: string; description: string; cost: number; maintenance?: number; runway?: string; planes?: number; seaplanes?: number; parts?: string[] }[] }[];
  /** Les soirées au café : qui y parle, et à quelles conditions. */
  /** `after` : le pilote dont l'histoire doit avoir été lue jusqu'au bout. */
  evenings: { id: string; title: string; pilots: string[]; level: number; crew: number; affinity: number; after?: string }[];
  decorations: { id: string; name: string; description: string; cost: number; morale: number }[];
  stamps: { id: string; name: string; description: string; value: number }[];
}

interface Flight {
  id: string; card: string; destination: string; plane: string; pilot: string;
  departedAt: number; arrivesAt: number; busyUntil: number; deadlineAt: number; reward: number; bonus: number;
  /** `waiting` : préparé piste fermée, il décolle à la réouverture. */
  status: 'waiting' | 'en_route' | 'returning' | 'done'; progress: number; settled: boolean;
  /** Fret lourd : le second équipage du convoi. */
  wing?: { plane: string; pilot: string };
}
type News =
  | { kind: 'cards.drawn'; count: number }
  | { kind: 'cards.released'; count: number }
  | { kind: 'flight.arrived'; destination: string; pilot: string; plane: string; francs: number; bonus: boolean; late?: true; incident: boolean; storm?: true; wing?: { pilot: string; plane: string } }
  | { kind: 'stamp'; stamp: string };

interface CompanyView {
  name: string; francs: number; stamps: number; foundedAt: number; now: number;
  /** Vitesse, portée et sacs de cet avion-là, pièces comprises. */
  planes: { id: string; model: string; wear: number; busyUntil: number | null; parts: string[]; speed: number; range: number; capacity: number; tank?: boolean; resale: number | null }[];
  /** `waits` : les scènes qui attendent, en plus des vols, une page de l'album, un pilote, ou celle d'avant. */
  pilots: { id: string; pilot: string; affinity: number; morale: number; fatigue: number; scenesSeen: number; waits: { scene: number; pages: string[]; pilots: string[] }[]; restedAt: number | null; busyUntil: number | null }[];
  zones: Record<string, number>;
  regions: string[];
  season: { id: string; endsAt: number };
  decorations: string[];
  album: { id: string; earnedAt: number }[];
  hand: { card: string; drawnAt: number }[];
  /** Les avions que le cap demande, place et piste prêtes, et dont la carte n'est pas encore en main : il en vient un par tirage. */
  awaitedPlanes: string[];
  pendingEvent: string | null;
  /** Les pilotes qui passent au café : ceux entre qui la carte d'embauche fait choisir. */
  candidates: string[];
  /** Les soirées déjà passées. */
  evenings: string[];
  runwayClosedUntil: number | null;
  flights: Flight[];
  logbook: { at: number; kind: string; francs: number; ref: string | null }[];
  news: News[];
}

/** Décalage entre l'horloge du serveur et la nôtre, pour les comptes à rebours. */
let clockOffset = 0;

/**
 * Le minutage des vols.
 *
 * Les comptes à rebours battent **à la seconde, sans réseau** : seules la largeur
 * de la jauge et la ligne de texte sont retouchées. On ne redemande l'état au
 * serveur que lorsqu'il a quelque chose de neuf à dire — un vol qui se pose, un
 * avion qui rentre — ou en revenant sur l'onglet. Avant, la page ne bougeait
 * qu'une fois toutes les trente secondes : les minutes semblaient fausses parce
 * qu'elles étaient simplement figées.
 */
interface Minute { readonly flight: Flight; readonly fill: HTMLElement; readonly bar: HTMLElement; readonly status: HTMLElement }
let minutes: Minute[] = [];
let ticker: ReturnType<typeof setInterval> | null = null;
let resync: (() => void) | null = null;
let lastResync = 0;
/** Les autres jalons : la fin du repos d'un pilote, la réouverture de la piste (voir `waitsOf`). */
let waits: number[] = [];
/**
 * Les nouvelles déjà montrées. Le serveur ne les rend qu'une fois, dans la réponse qui
 * a fait le rattrapage ; la suivante n'en a plus. On les garde donc jusqu'au
 * rechargement de la page : avant, le filet de deux minutes, un atterrissage dans un
 * onglet caché ou le moindre envoi les effaçait, parfois avant qu'on les ait vues.
 */
let shownNews: News[] = [];
/** Garde-fou : deux resynchronisations ne se suivent jamais de moins de cinq secondes. */
const RESYNC_GUARD_MS = 5_000;
/** Filet de sécurité : même sans jalon franchi, on revérifie toutes les deux minutes. */
const RESYNC_IDLE_MS = 120_000;

function paintMinute(m: Minute, now: number): void {
  const total = m.flight.busyUntil - m.flight.departedAt;
  const pct = Math.round(Math.min(1, Math.max(0, (now - m.flight.departedAt) / total)) * 100);
  m.fill.style.width = `${pct}%`;
  m.bar.setAttribute('aria-valuenow', String(pct));
  // Préparé pendant que la piste est fermée : il attend au sol, moteur prêt.
  if (now < m.flight.departedAt) {
    m.status.textContent = `${t('flight.takesOffIn')} ${formatRemaining(m.flight.departedAt - now, getLocale())} · ${t('flight.back')} ${formatRemaining(m.flight.busyUntil - now, getLocale())}`;
    return;
  }
  const landed = now >= m.flight.arrivesAt;
  m.status.textContent = landed
    ? `${t('flight.returning')} · ${t('flight.back')} ${formatRemaining(m.flight.busyUntil - now, getLocale())}`
    : `${t('flight.enRoute')} · ${t('flight.arrival')} ${formatRemaining(m.flight.arrivesAt - now, getLocale())} · ${t('flight.back')} ${formatRemaining(m.flight.busyUntil - now, getLocale())}`;
}

function tick(): void {
  const now = Date.now() + clockOffset;
  for (const m of minutes) paintMinute(m, now);
  // Un jalon franchi (atterrissage ou retour) : le serveur a du neuf — nouvelles, francs, cachets.
  const milestone = minutes.some((m) => (now >= m.flight.arrivesAt && !m.flight.settled) || now >= m.flight.busyUntil)
    || waits.some((w) => now >= w);
  // Le filet vaut aussi quand plus rien ne vole : une page ouverte peut avoir manqué
  // quelque chose — une réponse perdue en chemin, un départ fait depuis un autre
  // appareil. Onglet caché, on ne demande rien : il n'y a personne pour regarder.
  const idle = now - lastResync > RESYNC_IDLE_MS && document.visibilityState === 'visible';
  if ((milestone || idle) && now - lastResync > RESYNC_GUARD_MS && resync) {
    lastResync = now;
    resync();
  }
}

/** Revenir sur l'onglet après une mise en veille : les minuteurs ont été gelés, on resynchronise. */
function watchVisibility(): void {
  if (document.body.dataset['visibilite']) return;
  document.body.dataset['visibilite'] = '1';
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    tick();
    const now = Date.now() + clockOffset;
    if (now - lastResync > RESYNC_GUARD_MS && resync) { lastResync = now; resync(); }
  });
}

const SCENE_AFFINITY = [3, 7, 12];

function $(id: string): HTMLElement | null { return document.getElementById(id); }

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** D'où viendra le pilote d'un avion qui n'en a pas (offre.ts, `awaitedPilot`). */
function pilotComing(awaited: Exclude<AwaitedPilot, null>): string {
  return t({ nextDraw: 'pilot.nextDraw', handFull: 'pilot.handFull', inHand: 'pilot.inHand' }[awaited]);
}

/** Une ligne de condition : la marque (✓/✗), son sens pour le lecteur d'écran, le texte. */
function conditionItem(ok: boolean, text: string): HTMLLIElement {
  const item = el('li', ok ? 'condition faite' : 'condition manque');
  const marque = el('span', 'marque', ok ? '✓' : '✗'); marque.setAttribute('aria-hidden', 'true');
  item.append(marque, el('span', 'lecteur-seul', t(ok ? 'game.condDone' : 'game.condMissing')), el('span', undefined, text));
  return item;
}

/** Le moment de la journée, pour la couleur du ciel : celui de la personne, pas du serveur. */
export function momentOfDay(hour: number): 'aube' | 'jour' | 'crepuscule' | 'nuit' {
  if (hour >= 6 && hour < 8) return 'aube';
  if (hour >= 8 && hour < 19) return 'jour';
  if (hour >= 19 && hour < 21) return 'crepuscule';
  return 'nuit';
}

/** Ce que la page dit quand le serveur ne lui répond pas ce qu'elle demande (la page du compte s'en sert aussi). */
export const failureKey = (r: ApiResult | null): string => (!r ? 'error.network' : r.status === 429 ? 'error.too_many_requests' : 'error.server_error');

export async function pageAerodrome(api: Api, setMessage: SetMessage): Promise<void> {
  const me = await api('GET', '/v1/account').catch(() => null);
  // Seule une session inconnue renvoie à la connexion. Une panne, un réseau perdu ou trop
  // de demandes se disent : la personne est toujours connectée, et n'a qu'à recharger.
  if (me?.status === 401) { location.replace('/connexion'); return; }
  if (me?.status !== 200) { setMessage('jeu-message', failureKey(me)); return; }
  // La nuit du jeu suit l'heure du joueur : on dit au serveur le fuseau du navigateur,
  // une fois, et à nouveau seulement s'il change (un voyage, un autre appareil).
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && (me.body as { timezone?: string }).timezone !== tz) await api('PATCH', '/v1/account', { timezone: tz }).catch(() => null);
  } catch { /* sans fuseau connu, Paris par défaut */ }
  document.querySelectorAll('[data-when=anonymous]').forEach((e) => e.classList.add('cache'));
  document.querySelectorAll('[data-when=player]').forEach((e) => e.classList.remove('cache'));

  // Changer de langue recharge l'aérodrome : le monde, la compagnie et tout ce qui est
  // calculé à l'affichage reviennent dans la nouvelle langue, d'un seul tenant.
  window.addEventListener('altiplume:langue', () => location.reload(), { once: true });

  const worldRes = await api('GET', `/v1/world?locale=${getLocale()}`).catch(() => null);
  if (worldRes?.status !== 200) { setMessage('jeu-message', failureKey(worldRes)); return; }
  const world = worldRes.body as unknown as WorldView;

  const company = await api('GET', '/v1/company').catch(() => null);
  if (company?.status === 404) { await founding(api, setMessage, world); return; }
  if (company?.status !== 200) { setMessage('jeu-message', failureKey(company)); return; }
  render(api, setMessage, world, company.body as unknown as CompanyView);
}

// ---- Fondation ----

async function founding(api: Api, setMessage: SetMessage, world: WorldView): Promise<void> {
  const section = $('fondation');
  const form = $('fonder') as HTMLFormElement | null;
  const box = $('choix-noms');
  if (!section || !form || !box) return;
  section.classList.remove('cache');
  let draw = 0;
  let chosen = '';

  async function loadNames(): Promise<void> {
    // Sans réseau, on le dit : le champ « Ou le vôtre » reste là.
    const r = await api('GET', `/v1/company/names?locale=${getLocale()}&draw=${draw}`).catch(() => null);
    if (!r || r.status !== 200) { setMessage('jeu-message', r ? 'error.server_error' : 'error.network'); return; }
    const names = (r.body['names'] as string[] | undefined) ?? [];
    box!.replaceChildren();
    names.forEach((name, i) => {
      const label = el('label', 'choix-nom');
      const input = el('input');
      input.type = 'radio'; input.name = 'suggestion'; input.value = name; input.id = `nom-${i}`;
      input.addEventListener('change', () => { chosen = name; const perso = $('nom-perso') as HTMLInputElement | null; if (perso) perso.value = ''; });
      label.append(input, el('span', undefined, name));
      box!.append(label);
    });
    chosen = '';
  }
  await loadNames();

  document.querySelector('[data-action=autres-noms]')?.addEventListener('click', async () => {
    draw = (draw + 1) % 10;
    await loadNames();
  });
  ($('nom-perso') as HTMLInputElement | null)?.addEventListener('input', () => {
    box.querySelectorAll<HTMLInputElement>('input[type=radio]').forEach((r) => { r.checked = false; });
    chosen = '';
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const perso = (($('nom-perso') as HTMLInputElement | null)?.value ?? '').trim();
    const name = perso || chosen;
    const err = $('nom-perso-erreur');
    if (err) err.textContent = '';
    if (!name) { if (err) { err.dataset['i18n'] = 'error.company_name_missing'; err.textContent = t('error.company_name_missing'); } return; }
    const button = form.querySelector('button[type=submit]') as HTMLButtonElement | null;
    if (button) button.disabled = true;
    try {
      const r = await api('POST', '/v1/company', { name });
      if (r.status === 201) {
        section.classList.add('cache');
        setMessage('jeu-message', 'found.done', 'ok');
        render(api, setMessage, world, r.body as unknown as CompanyView);
        return;
      }
      const refusal = foundingRefusal(r);
      if (refusal.kind === 'exists') {
        // Fondée ailleurs (un autre onglet, une réponse perdue) : on l'affiche.
        section.classList.add('cache');
        await pageAerodrome(api, setMessage);
        return;
      }
      if (refusal.kind === 'field') { if (err) { err.dataset['i18n'] = refusal.key; err.textContent = t(refusal.key); } }
      else setMessage('jeu-message', refusal.key);
    } catch {
      setMessage('jeu-message', 'error.network');
    } finally {
      if (button) button.disabled = false;
    }
  });
}

// ---- L'aérodrome ----

function render(api: Api, setMessage: SetMessage, world: WorldView, c: CompanyView): void {
  const section = $('aerodrome');
  if (!section) return;
  section.classList.remove('cache');
  const root = $('jeu');
  if (root) { root.dataset['moment'] = momentOfDay(new Date().getHours()); root.dataset['saison'] = c.season.id; }
  document.documentElement.dataset['titleFr'] = c.name;
  document.documentElement.dataset['titleEn'] = c.name;
  document.title = `${c.name} — Altiplume`;

  const name = $('t-compagnie'); if (name) name.textContent = c.name;
  const address = $('adresse'); if (address) address.textContent = world.home.address;
  // La saison du calendrier : son nom, jusqu'à quand, et ce qu'elle change.
  const season = world.seasons.find((x) => x.id === c.season.id);
  const saison = $('saison');
  if (saison && season) {
    // Les saisons basculent à minuit, en temps universel : la veille de la bascule se
    // lit en UTC, sinon un joueur à l'ouest de Greenwich voit un jour trop tôt.
    saison.textContent = `${season.name} · ${t('season.until')} ${formatDate(c.season.endsAt - 86_400_000, 'long', true)} — ${season.tagline}`;
  }
  const francs = $('francs'); if (francs) francs.textContent = formatNumber(c.francs);
  const cachets = $('cachets'); if (cachets) cachets.textContent = formatNumber(c.stamps);
  renderScene(c);
  animateScene(c);
  // La musique suit la saison, les vols et l'heure.
  renderSound(world, c, () => momentOfDay(new Date().getHours()) === 'nuit');
  setupInstall();
  // Le premier vol : trois gestes, tant qu'aucun sac n'est revenu.
  $('fiche-premier-vol')?.classList.toggle('cache', c.logbook.some((l) => l.kind === 'flight.arrived'));

  // Le cap : la route la plus proche, et ce qui manque vraiment pour y arriver — dit en
  // une fiche, pour ne pas avoir à le recouper entre les routes, l'album et le hangar.
  // Le choix et les manques se calculent dans `cap.ts` ; ici, on ne fait que les dire.
  const cap = $('cap');
  if (cap) {
    cap.replaceChildren();
    const quote = (s: string) => `${t('game.quoteOpen')}${s}${t('game.quoteClose')}`;
    const next = nextCap(world, c);
    const stopName = (id: string) => world.destinations.find((d) => d.id === id)?.name ?? id;
    const planeName = (id: string) => world.planes.find((p) => p.id === id)?.name ?? id;
    const toDeliver = (stops: readonly string[], page: string) => t('goal.deliver').replace('{list}', stops.map(stopName).join(', ')).replace('{page}', page);
    // La carte d'un avion : quand elle vient, une fois sa place et sa piste prêtes.
    const planeComing = (model: string): string[] => {
      const awaited = awaitedPlane(world, c, model);
      return awaited ? [t({ nextDraw: 'goal.planeNextDraw', soon: 'goal.planeSoon', handFull: 'goal.planeHandFull', inHand: 'goal.planeInHand' }[awaited])] : [];
    };
    // Les escales que la flotte ne peut pas livrer : pourquoi, ce qu'il y faut au moins
    // cher, chaque prix (la carte d'occasion, chaque chantier) et le total à réunir.
    const sayBlockers = (blockers: readonly Blocker[]) => {
      const said = new Set<string>();
      for (const b of blockers) {
        const why = { range: 'goal.tooFar', water: 'goal.onWater', clearing: 'goal.inClearing', ledge: 'goal.onLedge', strip: 'goal.shortStrip' }[b.need];
        let text = t(why).replace('{list}', joinList(b.stops.map(stopName)));
        // Le même avion pour une autre raison (le Milan, pour les corniches et pour la portée) :
        // il ne s'achète qu'une fois, son prix et sa carte ne se disent donc qu'une fois.
        if (b.plane && said.has(b.plane)) {
          cap.append(el('p', 'aide', `${text} ${t('goal.samePlane').replace('{plane}', planeName(b.plane))}`));
          continue;
        }
        if (b.plane) said.add(b.plane);
        const plane = { range: 'goal.planeRange', water: 'goal.planeWater', clearing: 'goal.planeClearing', ledge: 'goal.planeLedge', strip: 'goal.planeStrip' }[b.need];
        const cede = world.planes.find((p) => p.id === b.plane)?.runway === 'water' ? 'goal.workCedePontoon' : 'goal.workCede';
        // Les chantiers d'abord : la carte d'un avion ne vient qu'une fois sa place libre.
        const needs = [
          ...b.works.map((w) => t({ hangar: 'goal.workHangar', pontoon: 'goal.workPontoon', runway: 'goal.workRunway', workshop: 'goal.workWorkshop', cede }[w.work]).replace('{cost}', formatNumber(w.cost))),
          ...(b.plane ? [t(plane).replace('{plane}', planeName(b.plane)).replace('{price}', formatNumber(b.price))] : []),
          ...(b.tank ? [t('goal.tank').replace('{plane}', planeName(b.tank.plane)).replace('{price}', formatNumber(b.tank.price))] : []),
        ];
        // Un seul prix se suffit ; deux ou plus, le total les additionne. Céder un avion n'en a pas.
        const prices = needs.length - b.works.filter((w) => w.work === 'cede').length;
        if (needs.length > 0) text += ' ' + t(prices > 1 ? 'goal.takesTotal' : 'goal.takes').replace('{needs}', joinList(needs)).replace('{total}', formatNumber(b.total));
        cap.append(el('p', 'aide', [text, ...(b.plane ? planeComing(b.plane) : [])].join(' ')));
      }
      const first = worksFirst(blockers);
      if (first) cap.append(el('p', 'aide', [
        t({ room: 'goal.roomFirst', runway: 'goal.runwayFirst', both: 'goal.roomAndRunwayFirst' }[first]),
        ...(cedeFrees(world, c.planes, blockers) ? [t('goal.cedeFrees')] : []),
      ].join(' ')));
    };
    if (next.kind === 'route') {
      const region = world.regions.find((r) => r.id === next.region)!;
      const pageName = quote(stampName(world, next.requires));
      cap.append(el('p', 'cap-titre', t('goal.nextRoute').replace('{region}', region.name)));
      const steps = el('ul', 'conditions');
      steps.append(conditionItem(next.hasPage, next.hasPage || next.toDeliver.length === 0
        ? t('goal.pageDone').replace('{page}', pageName)
        : toDeliver(next.toDeliver, pageName)));
      steps.append(conditionItem(next.enough, next.enough
        ? t('goal.stampsDone').replace('{cost}', formatNumber(next.cost))
        : t(plural(next.cost - c.stamps, 'goal.earnStampsOne', 'goal.earnStamps')).replace('{n}', formatNumber(next.cost - c.stamps)).replace('{have}', formatNumber(c.stamps)).replace('{cost}', formatNumber(next.cost))));
      cap.append(steps);
      sayBlockers(next.blockers);
      if (next.hasPage && next.enough) cap.append(el('p', 'aide', t('goal.ready').replace('{button}', quote(t('game.openRoute')))));
      // Le palier du premier mois : tant qu'on n'a qu'un avion, le cap le dit — avec le
      // pilote qu'il faudra pour le mener (le choix se fait dans `offre.ts`).
      const hint = secondPlaneHint(world, c);
      if (hint) {
        const { room, price } = hint;
        cap.append(el('p', 'aide', [
          t(hint.pilot === 'crew' ? 'goal.secondPlaneCrew' : 'goal.secondPlane'),
          ...(room > 0 ? [t('goal.secondPlaneRoom').replace('{cost}', formatNumber(room)).replace('{price}', formatNumber(price))]
            : [t('goal.secondPlaneReady').replace('{price}', formatNumber(price)), ...planeComing('grive')]),
          ...(hint.pilot === 'crew' ? [] : [t(hint.pilot === 'inHand' ? 'pilot.inHand' : 'goal.pilotAfterPurchase')]),
        ].join(' ')));
      }
    } else {
      // Toutes les routes sont ouvertes : l'album devient le cap, et d'abord les escales
      // des dernières régions, qui n'ont encore rien reçu.
      cap.append(el('p', 'cap-titre', next.kind === 'album' ? t(plural(next.missing, 'goal.albumOne', 'goal.album')).replace('{n}', formatNumber(next.missing)) : t('goal.done')));
      if (next.kind === 'album' && next.regions.length > 0) {
        const steps = el('ul', 'conditions');
        steps.append(...next.regions.map((r) => conditionItem(false, toDeliver(r.toDeliver, quote(stampName(world, r.page))))));
        cap.append(steps);
        sayBlockers(next.blockers);
      }
    }
    // Le hangar attend son pilote : un avion de plus que de pilotes, le cap dit d'où il viendra.
    const awaited = awaitedPilot(world, c);
    if (awaited) cap.append(el('p', 'aide', `${t('goal.planeWaits')} ${pilotComing(awaited)}`));
  }
  void setupPasskeyInvitation(api, setMessage);
  void setupNotifications(api, setMessage);
  clockOffset = c.now - Date.now();
  waits = waitsOf(c);

  shownNews = [...shownNews, ...c.news];
  soundNews(c.news);
  renderNews(world, shownNews);
  renderFlights(api, setMessage, world, c);
  renderHand(api, setMessage, world, c);
  renderLogbook(world, c);
  // Les vols avancent sans nous : l'horloge locale bat à la seconde, et ne redemande
  // l'état au serveur qu'à un atterrissage, un retour, ou en revenant sur l'onglet.
  resync = () => { void refresh(api, setMessage, world); };
  lastResync = Date.now() + clockOffset;
  watchVisibility();
  if (ticker === null) ticker = setInterval(tick, 1_000);

  // Pilotes
  const pilots = $('pilotes');
  if (pilots) {
    pilots.replaceChildren();
    for (const hired of c.pilots) {
      const p = world.pilots.find((x) => x.id === hired.pilot);
      if (!p) continue;
      const li = el('li', 'fiche-pilote');
      li.append(el('h3', undefined, p.name));
      const meta = el('p', 'aide');
      meta.append(`${p.age} ${t('game.years')} · ${p.origin}`);
      li.append(meta);
      li.append(traitTags(world, p.traits));
      li.append(el('p', 'portrait', p.portrait));
      const aff = el('p', 'aide');
      aff.append(`${hired.affinity} ${t(hired.affinity === 1 ? 'game.flightTogether' : 'game.flightsTogether')} · ${t('game.morale')} ${hired.morale}/20`);
      li.append(aff);
      // Histoire : une entrée par scène ; fermée tant que les vols n'y sont pas, puis tant que
      // manque ce qu'elle raconte : une page de l'album, ou un autre pilote.
      const story = el('div', 'actions');
      SCENE_AFFINITY.slice(0, p.scenes).forEach((needed, i) => {
        const b = el('button', 'bouton secondaire');
        b.type = 'button';
        const flown = hired.affinity >= needed;
        const waits = hired.waits.find((w) => w.scene === i);
        const missing = [...(waits?.pages ?? []).map((id) => t('story.page').replace('{page}', stampName(world, id))), ...(waits?.pilots ?? []).map((id) => world.pilots.find((x) => x.id === id)?.name ?? id)];
        // Rien ne lui manque, mais une scène d'avant attend : l'histoire s'écoute dans l'ordre.
        b.textContent = !flown ? `${t('story.locked')} ${needed}` : !waits ? `${p.storyTitle} · ${i + 1}`
          : missing.length > 0 ? t('story.waits').replace('{list}', joinList(missing)) : t('story.inOrder').replace('{n}', String(i));
        b.disabled = !flown || waits !== undefined;
        b.addEventListener('click', () => void openScene(api, setMessage, p.id, i, p.name));
        story.append(b);
      });
      li.append(story);
      pilots.append(li);
    }
  }
  renderEvenings(api, setMessage, world, c);

  // Hangar
  const planes = $('avions');
  if (planes) {
    planes.replaceChildren();
    for (const owned of c.planes) {
      const m = world.planes.find((x) => x.id === owned.model);
      if (!m) continue;
      const li = el('li');
      li.append(el('h3', undefined, m.name));
      li.append(el('p', undefined, m.description));
      li.append(el('p', 'aide', `${owned.capacity} ${t(owned.capacity === 1 ? 'game.bag' : 'game.bags')} · ${formatNumber(owned.speed)} ${t('game.speedUnit')} · ${formatNumber(owned.range)} ${t('game.rangeUnit')} · ${t('game.wear')} ${owned.wear}/100`));
      renderWorkshop(api, setMessage, world, c, owned, li);
      if (owned.resale !== null) li.append(cedeActions(api, setMessage, world, owned.id, m.name, owned.resale, owned.busyUntil !== null));
      planes.append(li);
    }
    // Tant que l'atelier n'est qu'une caisse à outils, une phrase dit où le bâtir.
    const hint = $('atelier-aide');
    if (hint) hint.textContent = workshopParts(world, c).length ? '' : t('shop.none');
  }

  // Zones
  const zones = $('zones');
  if (zones) {
    zones.replaceChildren();
    for (const z of world.zones) {
      const level = c.zones[z.id] ?? 1;
      const current = z.levels.find((l) => l.level === level);
      const next = z.levels.find((l) => l.level === level + 1);
      const li = el('li');
      li.append(el('h3', undefined, `${z.name} — ${current?.name ?? ''}`));
      if (current) li.append(el('p', undefined, current.description));
      if (next) {
        li.append(el('p', 'aide', `${t('game.next')} ${next.name} — ${next.description}`));
        const b = el('button', 'bouton'); b.type = 'button';
        b.textContent = `${t('game.restore')} · ${formatNumber(next.cost)} F`;
        b.disabled = c.francs < next.cost;
        if (b.disabled) b.title = t('error.not_enough_francs');
        // Le niveau du bouton : le serveur refuse s'il n'est plus le prochain (requête rejouée).
        b.addEventListener('click', () => void build(api, setMessage, world, `/v1/company/zones/${z.id}/upgrade`, b, 'game.restored', { level: next.level }));
        const actions = el('div', 'actions'); actions.append(b); li.append(actions);
      } else {
        li.append(el('p', 'aide', t('game.zoneMax')));
      }
      zones.append(li);
    }
  }

  // Les routes : la région de départ, puis celles qui s'ouvrent contre des cachets.
  const routes = $('routes');
  if (routes) {
    routes.replaceChildren();
    for (const r of world.regions) {
      const stops = world.destinations.filter((d) => d.region === r.id);
      const water = stops.filter((d) => d.runway === 'water').length;
      const clearings = stops.filter((d) => d.runway === 'clearing').length;
      const ledges = stops.filter((d) => d.runway === 'ledge').length;
      const open = c.regions.includes(r.id);
      const li = el('li', open ? 'route ouverte' : 'route');
      // La vignette de la région, dessinée par scripts/scene-build.mjs.
      const tpl = document.getElementById(`vignette-${r.id}`) as HTMLTemplateElement | null;
      if (tpl) li.append(tpl.content.cloneNode(true));
      li.append(el('h3', undefined, r.name));
      li.append(el('p', 'tagline', r.tagline));
      li.append(el('p', undefined, r.description));
      li.append(el('p', 'aide', `${stops.length} ${t('game.stops')}${water ? ` · ${water} ${t('game.onWater')}` : ''}${clearings ? ` · ${clearings} ${t('game.inClearing')}` : ''}${ledges ? ` · ${ledges} ${t('game.onLedge')}` : ''}`));
      if (!r.route) {
        li.append(el('p', 'aide', t('game.routeHome')));
      } else if (open) {
        li.append(el('p', 'aide', t('game.routeOpen')));
      } else {
        const hasPage = c.album.some((a) => a.id === r.route!.requires);
        const enough = c.stamps >= r.route.cost;
        const b = el('button', 'bouton'); b.type = 'button';
        b.textContent = `${t('game.openRoute')} · ${formatNumber(r.route.cost)} ${t('game.stamps').toLowerCase()}`;
        b.disabled = !hasPage || !enough;
        // Les deux conditions, dites en clair, chacune avec son état : ce qui est
        // fait, ce qui manque, et pour la page, les escales qui restent à livrer.
        li.append(el('p', 'conditions-titre', t('game.routeToOpen')));
        const conditions = el('ul', 'conditions');
        const condition = (ok: boolean, text: string) => { conditions.append(conditionItem(ok, text)); };
        const pageName = `${t('game.quoteOpen')}${stampName(world, r.route.requires)}${t('game.quoteClose')}`;
        const fromRegion = world.regions.find((x) => x.page === r.route!.requires);
        const toDeliver = fromRegion && !hasPage
          ? world.destinations.filter((d) => d.region === fromRegion.id && !c.album.some((a) => a.id === `s-${d.id}`)).map((d) => d.name)
          : [];
        condition(hasPage, toDeliver.length > 0
          ? `${t('game.routePage').replace('{page}', pageName)} — ${t('game.routeStillToDeliver').replace('{list}', toDeliver.join(', '))}`
          : t('game.routePage').replace('{page}', pageName));
        condition(enough, t('game.routeStamps').replace('{cost}', formatNumber(r.route.cost)).replace('{n}', formatNumber(c.stamps)));
        li.append(conditions);
        if (!hasPage) b.title = t('error.route_requires');
        else if (!enough) b.title = t('error.not_enough_stamps');
        b.addEventListener('click', () => void build(api, setMessage, world, `/v1/company/regions/${r.id}/open`, b, 'game.routeOpened'));
        const actions = el('div', 'actions'); actions.append(b); li.append(actions);
      }
      routes.append(li);
    }
  }

  // Décorations
  const decos = $('decorations');
  if (decos) {
    decos.replaceChildren();
    for (const d of world.decorations) {
      const li = el('li');
      li.append(el('h3', undefined, d.name));
      li.append(el('p', undefined, d.description));
      if (c.decorations.includes(d.id)) {
        li.classList.add('posee');
        li.append(el('p', 'aide', t('game.placed')));
      } else {
        li.append(el('p', 'aide', `${formatNumber(d.cost)} F · ${t('game.morale')} +${d.morale}`));
        const b = el('button', 'bouton secondaire'); b.type = 'button';
        b.textContent = `${t('game.place')} · ${formatNumber(d.cost)} F`;
        b.disabled = c.francs < d.cost;
        if (b.disabled) b.title = t('error.not_enough_francs');
        b.addEventListener('click', () => void build(api, setMessage, world, `/v1/company/decorations/${d.id}`, b, 'game.decorated'));
        const actions = el('div', 'actions'); actions.append(b); li.append(actions);
      }
      decos.append(li);
    }
  }

  // Album : des timbres serrés. Le nom et la légende sont coupés à deux lignes à
  // l'écran ; le texte entier reste dans la page (lecteurs d'écran) et au survol.
  const album = $('album');
  if (album) {
    album.replaceChildren();
    let gagnees = 0, cachetsGagnes = 0;
    for (const s of world.stamps) {
      const earned = c.album.find((x) => x.id === s.id);
      if (earned) { gagnees += 1; cachetsGagnes += s.value; }
      const li = el('li', earned ? 'page gagnee' : 'page');
      // Ce que vaut la page, en coin : la somme des pages collées est le compte des cachets gagnés.
      const valeur = el('span', s.value > 1 ? 'valeur forte' : 'valeur', `+${s.value}`);
      valeur.setAttribute('aria-label', t(s.value > 1 ? 'game.stampValueMany' : 'game.stampValueOne').replace('{n}', String(s.value)));
      li.append(valeur);
      li.append(el('strong', undefined, s.name));
      li.append(el('span', 'aide', earned ? formatDate(earned.earnedAt, 'short') : s.description));
      li.title = earned ? `${s.name} — ${formatDate(earned.earnedAt, 'long')}` : `${s.name} — ${s.description}`;
      if (earned) li.setAttribute('aria-label', `${s.name}, ${formatDate(earned.earnedAt, 'long')}`);
      album.append(li);
    }
    const compte = $('album-compte');
    // « 0 page », « 1 page » en français ; « 0 stamps », « 1 stamp » en anglais : la règle de la langue.
    if (compte) {
      compte.textContent = `${t(plural(gagnees, 'game.albumCountOne', 'game.albumCount')).replace('{n}', formatNumber(gagnees)).replace('{total}', formatNumber(world.stamps.length))}`
        + ` · ${t(plural(cachetsGagnes, 'game.albumStampsEarnedOne', 'game.albumStampsEarned')).replace('{n}', formatNumber(cachetsGagnes))}`;
    }
  }
  translatePage();
}


async function refresh(api: Api, setMessage: SetMessage, world: WorldView, carried: readonly News[] = []): Promise<void> {
  const r = await api('GET', '/v1/company').catch(() => null);
  if (r && r.status === 200) {
    const c = r.body as unknown as CompanyView;
    render(api, setMessage, world, carried.length ? { ...c, news: [...carried, ...c.news] } : c);
  }
}

/**
 * Ces refus-là parlent de l'équipage qu'on vient de choisir : l'écran a raison,
 * il n'y a rien à redemander, et le formulaire reste ouvert pour qu'on change
 * d'avion ou de pilote.
 */
const CREW_ERRORS = new Set([
  'plane_too_small', 'runway_too_short', 'home_runway_too_short',
  'needs_seaplane', 'needs_water', 'needs_clearing_plane', 'needs_glider', 'out_of_range',
  'convoy_not_needed', 'convoy_same',
]);

/**
 * Un refus du serveur : on dit pourquoi, puis — sauf si le refus ne parle que de
 * l'équipage choisi — on redemande l'état.
 *
 * Sans cela, l'écran garde ce qu'il montrait avant, et peut contredire le message
 * qu'il affiche : « Cet avion est en vol » au-dessus d'un hangar où, à l'écran,
 * tout le monde attend, sans jauge et sans vol. C'est ce qui est arrivé : une
 * réponse perdue en chemin, un vol bien parti que la page ignorait, et rien pour
 * la réveiller. Un écran qui ment est pire qu'un écran qui ne sait pas.
 */
function refused(api: Api, setMessage: SetMessage, world: WorldView, r: { status: number; body: Record<string, unknown> } | null): void {
  const error = r ? String(r.body['error'] ?? 'server_error') : 'network';
  setMessage('jeu-message', `error.${error}`);
  // Le serveur a rattrapé le temps avant de refuser : les nouvelles viennent avec le
  // refus, et le GET suivant n'en aurait plus.
  const news = Array.isArray(r?.body['news']) ? (r.body['news'] as News[]) : [];
  if (!CREW_ERRORS.has(error)) void refresh(api, setMessage, world, news);
  else if (news.length) { shownNews = [...shownNews, ...news]; soundNews(news); renderNews(world, shownNews); }
}

function destName(world: WorldView, id: string): string { return world.destinations.find((d) => d.id === id)?.name ?? id; }
function pilotName(world: WorldView, c: CompanyView, hiredId: string): string {
  const hired = c.pilots.find((p) => p.id === hiredId);
  return world.pilots.find((p) => p.id === hired?.pilot)?.name ?? '';
}
function pilotTemplateName(world: WorldView, id: string): string { return world.pilots.find((p) => p.id === id)?.name ?? id; }
function planeName(world: WorldView, c: CompanyView, ownedId: string): string {
  const owned = c.planes.find((p) => p.id === ownedId);
  return world.planes.find((p) => p.id === owned?.model)?.name ?? '';
}
function stampName(world: WorldView, id: string): string { return world.stamps.find((s) => s.id === id)?.name ?? id; }

/** « a », « a et b », « a, b et c » — dans la langue courante. */
function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')}${t('goal.and')}${items[items.length - 1]}`;
}

/** Les nouvelles depuis la dernière visite : ce qu'on trouve en revenant. */
function renderNews(world: WorldView, news: readonly News[]): void {
  const box = $('nouvelles');
  if (!box) return;
  box.replaceChildren();
  for (const n of news) {
    const li = el('li', 'nouvelle');
    if (n.kind === 'cards.drawn') li.textContent = `${t('news.cards')} ${n.count}`;
    else if (n.kind === 'cards.released') li.textContent = `${t('news.released')} ${n.count}`;
    else if (n.kind === 'flight.arrived') {
      // La nouvelle tombe à l'atterrissage là-bas, pas au retour : « s'est posé », comme la
      // notification. L'accord suit le genre ; un convoi « se sont posés », ou « se sont posées »
      // si ce sont deux pilotes femmes.
      const tpl = world.pilots.find((x) => x.id === n.pilot);
      const wingTpl = n.wing ? world.pilots.find((x) => x.id === n.wing!.pilot) : undefined;
      const arrived = n.wing
        ? t(tpl?.gender === 'f' && wingTpl?.gender === 'f' ? 'news.arrivedPlF' : 'news.arrivedPl')
        : t(tpl?.gender === 'f' ? 'news.arrivedF' : 'news.arrived');
      const who = n.wing ? `${pilotTemplateName(world, n.pilot)} ${t('game.and')} ${pilotTemplateName(world, n.wing.pilot)}` : pilotTemplateName(world, n.pilot);
      li.textContent = `${who} ${placeAfter(arrived, destName(world, n.destination))} · +${formatNumber(n.francs)} F` +
        (n.bonus ? ` · ${t('news.onTime')}` : n.late ? ` · ${t('news.late')}` : '') + (n.incident ? ` · ${t('news.incident')}` : '') + (n.storm ? ` · ${t('news.storm')}` : '');
      li.classList.add('bonne');
    } else { li.textContent = `${t('news.stamp')} ${stampName(world, n.stamp)}`; li.classList.add('cachet-nouveau'); }
    box.append(li);
  }
}

/** Les avions et les pilotes d'un vol préparé piste fermée : retenus, mais encore au sol. */
function groundedCrews(c: CompanyView): Set<string> {
  return new Set(c.flights.filter((f) => f.status === 'waiting').flatMap((f) => [f.plane, f.pilot, ...(f.wing ? [f.wing.plane, f.wing.pilot] : [])]));
}

/** Une heure, à la montre du joueur : « 15:32 ». */
function clockTime(at: number): string {
  return new Date(at).toLocaleTimeString(getLocale() === 'fr' ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
}

type OwnedPlane = CompanyView['planes'][number];

/** Les pièces que l'atelier sait monter à son niveau. */
function workshopParts(world: WorldView, c: CompanyView): readonly string[] {
  return world.zones.find((z) => z.id === 'atelier')?.levels.find((l) => l.level === (c.zones['atelier'] ?? 1))?.parts ?? [];
}

/** Les avions dont le volet « À l'atelier » est ouvert : un nouvel affichage ne le referme pas. */
const openWorkshops = new Set<string>();

/** L'avion à l'atelier : ses pièces, celles qu'on peut lui monter, et la remise en état. */
function renderWorkshop(api: Api, setMessage: SetMessage, world: WorldView, c: CompanyView, owned: OwnedPlane, host: HTMLElement): void {
  const available = workshopParts(world, c);
  if (available.length === 0) return;
  // Celles qui se montent sur cet avion : un planeur n'a ni cylindres ni réservoir.
  const prices = world.planes.find((p) => p.id === owned.model)?.parts ?? {};
  const parts = world.parts.filter((p) => prices[p.id] !== undefined);
  const busy = owned.busyUntil !== null;
  const button = (label: string, cost: number, path: string, done: string, body: Record<string, unknown>) => {
    const b = el('button', 'bouton secondaire', `${label} · ${formatNumber(cost)} F`); b.type = 'button';
    b.disabled = busy || c.francs < cost;
    if (b.disabled) b.title = t(busy ? 'error.plane_busy' : 'error.not_enough_francs');
    b.addEventListener('click', () => void build(api, setMessage, world, path, b, done, body));
    const actions = el('div', 'actions'); actions.append(b);
    return actions;
  };
  if (owned.wear > 0) host.append(button(t('shop.repair'), owned.wear, `/v1/company/planes/${owned.id}/repair`, 'shop.repaired', { wear: owned.wear }));
  const details = el('details', 'pieces');
  details.open = openWorkshops.has(owned.id);
  details.addEventListener('toggle', () => { if (details.open) openWorkshops.add(owned.id); else openWorkshops.delete(owned.id); });
  details.append(el('summary', undefined, t(plural(owned.parts.length, 'shop.titleOne', 'shop.title')).replace('{n}', String(owned.parts.length)).replace('{all}', String(parts.length))));
  const list = el('ul');
  for (const part of parts) {
    const li = el('li');
    li.append(el('h4', undefined, part.name), el('p', undefined, part.description));
    if (owned.parts.includes(part.id)) li.append(el('p', 'aide', `✓ ${t('shop.fitted')}`));
    else if (available.includes(part.id)) li.append(button(t('shop.fit'), prices[part.id] ?? 0, `/v1/company/planes/${owned.id}/parts/${part.id}`, 'shop.done', {}));
    else {
      const level = world.zones.find((z) => z.id === 'atelier')?.levels.find((l) => l.parts?.includes(part.id));
      li.append(el('p', 'aide', t('shop.later').replace('{level}', level?.name ?? '').replace('{cost}', formatNumber(prices[part.id] ?? 0))));
    }
    list.append(li);
  }
  details.append(list);
  host.append(details);
}

/** Les traits d'un pilote, en étiquettes ; ce que fait chacun se lit au survol. */
function traitTags(world: WorldView, ids: readonly string[]): HTMLElement {
  const traits = el('p', 'traits');
  for (const id of ids) {
    const tr = world.traits.find((x) => x.id === id);
    if (!tr) continue;
    const tag = el('span', 'trait', tr.name);
    tag.title = tr.description;
    traits.append(tag);
  }
  return traits;
}

/** Les pilotes de passage, avec ce qu'il faut pour choisir : leurs traits en toutes lettres, et leur salaire. */
function candidateList(world: WorldView, ids: readonly string[], hire: (button: HTMLButtonElement, id: string) => void): HTMLElement {
  const list = el('ul', 'candidats');
  for (const id of ids) {
    const p = world.pilots.find((x) => x.id === id);
    if (!p) continue;
    const li = el('li');
    li.append(el('h4', undefined, p.name));
    li.append(el('p', 'aide', `${p.age} ${t('game.years')} · ${p.origin} · ${t('cafe.wage').replace('{n}', formatNumber(p.wage))}`));
    li.append(el('p', 'portrait', `${t('game.quoteOpen')}${p.greeting}${t('game.quoteClose')}`));
    for (const trait of p.traits) {
      const tr = world.traits.find((x) => x.id === trait);
      if (tr) { const line = el('p', 'aide'); line.append(el('strong', undefined, tr.name), ` — ${tr.description}`); li.append(line); }
    }
    const b = el('button', 'bouton', t('cafe.hire').replace('{who}', firstName(world, id)));
    b.type = 'button';
    b.addEventListener('click', () => hire(b, id));
    li.append(b);
    list.append(li);
  }
  return list;
}

const firstName = (world: WorldView, pilot: string) => (world.pilots.find((p) => p.id === pilot)?.name ?? '').split(' ')[0] ?? '';

/**
 * Au café, le soir : les soirées de ceux qui sont dans la compagnie. Celle qui attend
 * dit ce qu'il lui manque ; celles de pilotes qu'on ne connaît pas encore ne se nomment pas.
 */
function renderEvenings(api: Api, setMessage: SetMessage, world: WorldView, c: CompanyView): void {
  const host = $('soirees');
  if (!host) return;
  host.replaceChildren(el('h3', undefined, t('cafe.evenings')));
  const level = c.zones['cafe'] ?? 1;
  if (level < Math.min(...world.evenings.map((e) => e.level))) { host.append(el('p', 'aide', t('cafe.noCounter'))); return; }
  const affinity = (id: string) => c.pilots.find((p) => p.pilot === id)?.affinity ?? 0;
  const toldAll = (id: string) => (c.pilots.find((p) => p.pilot === id)?.scenesSeen ?? 0) >= (world.pilots.find((p) => p.id === id)?.scenes ?? 0);
  const known = world.evenings.filter((e) => e.level <= level && e.pilots.every((id) => c.pilots.some((p) => p.pilot === id)));
  const list = el('ul', 'soirees');
  for (const e of known) {
    const li = el('li');
    const short = e.pilots.filter((id) => affinity(id) < e.affinity);
    // La suite d'une histoire attend qu'elle soit finie ; une soirée déjà passée reste ouverte.
    const untold = e.after !== undefined && !c.evenings.includes(e.id) && !toldAll(e.after);
    const open = short.length === 0 && c.pilots.length >= e.crew && !untold;
    const b = el('button', c.evenings.includes(e.id) ? 'bouton secondaire' : 'bouton');
    b.type = 'button';
    b.textContent = e.crew > e.pilots.length ? e.title : `${e.title} · ${e.pilots.map((id) => firstName(world, id)).join(` ${t('game.and')} `)}`;
    b.disabled = !open;
    b.addEventListener('click', () => void openEvening(api, setMessage, world, e.id));
    li.append(b);
    if (c.pilots.length < e.crew) li.append(el('p', 'aide', t('cafe.needCrew').replace('{n}', String(e.crew))));
    for (const id of short) {
      const n = e.affinity - affinity(id);
      li.append(el('p', 'aide', t(n === 1 ? 'cafe.needFlight' : 'cafe.needFlights').replace('{n}', String(n)).replace('{who}', firstName(world, id))));
    }
    if (untold) li.append(el('p', 'aide', t('cafe.needStory').replace('{who}', firstName(world, e.after!))));
    list.append(li);
  }
  if (known.length) host.append(list);
  if (known.length < world.evenings.length) host.append(el('p', 'aide', t(level < Math.max(...world.evenings.map((e) => e.level)) ? 'cafe.othersRoom' : 'cafe.others')));
}

function renderFlights(api: Api, setMessage: SetMessage, world: WorldView, c: CompanyView): void {
  const list = $('vols');
  if (!list) return;
  list.replaceChildren();
  const active = c.flights.filter((f) => f.status !== 'done');
  $('vols-vide')?.classList.toggle('cache', active.length > 0);
  const now = Date.now() + clockOffset;
  minutes = [];
  for (const f of active) {
    const li = el('li', 'vol');
    const card = world.cards.find((x) => x.id === f.card);
    li.append(el('h3', undefined, `${card?.title ?? ''} → ${destName(world, f.destination)}`));
    li.append(el('p', 'aide', f.wing
      ? `${t('flight.convoy')} · ${pilotName(world, c, f.pilot)} ${t('game.and')} ${pilotName(world, c, f.wing.pilot)} · ${planeName(world, c, f.plane)} ${t('game.and')} ${planeName(world, c, f.wing.plane)}`
      : `${pilotName(world, c, f.pilot)} · ${planeName(world, c, f.plane)}`));
    const bar = el('div', 'jauge');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
    const fill = el('div', 'jauge-remplie');
    bar.append(fill);
    li.append(bar);
    const status = el('p', 'aide');
    li.append(status);
    const m: Minute = { flight: f, fill, bar, status };
    paintMinute(m, now);
    minutes.push(m);
    list.append(li);
  }
}

function renderHand(api: Api, setMessage: SetMessage, world: WorldView, c: CompanyView): void {
  const list = $('main');
  if (!list) return;
  list.replaceChildren();
  const vide = $('main-vide');
  vide?.classList.toggle('cache', c.hand.length > 0);
  // L'heure du prochain tirage, relue à chaque état : un changement d'heure peut la déplacer.
  if (vide && c.hand.length === 0) vide.textContent = t('game.handEmpty');
  // La main, puis la ligne régulière — toujours là, jamais défaussée.
  const shown = [...c.hand.map((h) => h.card), ...world.cards.filter((x) => x.standing).map((x) => x.id)];
  for (const id of shown) {
    const card = world.cards.find((x) => x.id === id);
    if (!card) continue;
    const li = el('li', `carte ${card.kind}${card.standing ? ' reguliere' : ''}${card.heavy ? ' lourd' : ''}`);
    // Un avion assez grand, ou à la soute rallongée, porte seul ce qui demandait un convoi.
    const heavyStop = card.heavy ? world.destinations.find((d) => d.id === card.destination) : undefined;
    const alone = heavyStop ? carriesAlone(world, c, card.bags ?? 1, heavyStop) : false;
    const seasonName = card.season ? world.seasons.find((x) => x.id === card.season)?.name.toLowerCase() : undefined;
    li.append(el('p', 'carte-genre', card.standing ? t('card.standing') : card.heavy ? t(alone ? 'card.heavyAlone' : 'card.heavy') : `${t(card.urgent ? 'card.urgent' : `card.${card.kind}`)}${seasonName ? ` · ${seasonName}` : ''}`));
    li.append(el('h3', undefined, card.title));
    li.append(el('p', undefined, card.text));
    const actions = el('div', 'actions');
    if (card.kind === 'contract') {
      // « 1 sac », pas « 1 sacs » ; et pas de « +0 F » : la ligne régulière n'a pas de prime.
      const bags = `${card.bags} ${t(card.bags === 1 ? 'game.bag' : 'game.bags')}`;
      const bonus = card.bonus ? ` · +${formatNumber(card.bonus)} F ${t('card.ifWithin').replace('{time}', formatRemaining((card.deadlineMin ?? 0) * 60_000, getLocale()))}` : '';
      const advance = card.standing ? ` · ${t('card.advanced')}` : '';
      // L'hiver, la prime de froid s'ajoute au tarif : on affiche ce qui sera payé.
      const rewardFactor = world.seasons.find((x) => x.id === c.season.id)?.effects.reward ?? 1;
      const tariff = Math.round((card.reward ?? 0) * rewardFactor);
      const cold = rewardFactor > 1 ? ` (${t('card.coldBonus')})` : '';
      li.append(el('p', 'aide', `${destName(world, card.destination ?? '')} · ${bags} · ${formatNumber(tariff)} F${cold}${bonus}${advance}`));
      const send = el('button', 'bouton'); send.type = 'button'; send.textContent = t('card.dispatch');
      if (c.pendingEvent) {
        // Une vache sur la piste : on tranche l'imprévu d'abord.
        send.disabled = true;
        send.title = t('card.runwayBlocked');
        li.append(el('p', 'aide bloque', t('card.runwayBlocked')));
      } else if (c.runwayClosedUntil && c.runwayClosedUntil > c.now) {
        // On a choisi d'attendre : la piste rouvre à l'heure dite, pas avant. Le vol, lui,
        // se prépare tout de suite, et part à cette heure-là sans qu'on revienne.
        li.append(el('p', 'aide', t('card.runwayClosed').replace('{time}', clockTime(c.runwayClosedUntil))));
      }
      send.addEventListener('click', () => dispatchForm(api, setMessage, world, c, card.id, li));
      actions.append(send);
    } else if (card.kind === 'event') {
      for (const choice of card.choices ?? []) {
        const b = el('button', 'bouton secondaire'); b.type = 'button'; b.textContent = choice.label;
        // Un choix payant que la caisse ne couvre pas : le serveur le refuserait. Il reste
        // toujours un choix gratuit.
        const affordable = canAfford(c.francs, choice.effects?.francs);
        b.disabled = !affordable;
        if (!affordable) b.title = t('error.not_enough_francs');
        b.addEventListener('click', async () => {
          actions.querySelectorAll('button').forEach((x) => { x.disabled = true; });
          const r = await api('POST', `/v1/company/cards/${card.id}/play`, { choice: choice.id }).catch(() => null);
          if (r && r.status === 200) {
            const msg = $('jeu-message'); if (msg) { delete msg.dataset['i18nKeys']; msg.textContent = choice.outcome; msg.classList.add('ok'); }
            playSound('papier');
            render(api, setMessage, world, r.body as unknown as CompanyView);
          } else { refused(api, setMessage, world, r); actions.querySelectorAll('button').forEach((x) => { x.disabled = x.title === t('error.not_enough_francs'); }); }
        });
        actions.append(b);
      }
    } else {
      // Une opportunité n'est pas un vol : le bouton dit ce qu'on fait (acheter,
      // embaucher, y aller, prendre la carte), la carte dit ce qu'on y gagne, et le
      // message, après, dit ce qui s'est passé.
      const offer = card.offer ?? { type: 'map' };
      const fill = (s: string) => s
        .replace('{price}', offer.price === undefined ? '' : formatNumber(offer.price)).replace('{cost}', offer.cost === undefined ? '' : formatNumber(offer.cost))
        .replace('{morale}', String(offer.morale ?? '')).replace('{stamps}', String(offer.stamps ?? 1))
        .replace('{plane}', world.planes.find((p) => p.id === offer.model)?.name ?? '');
      // Un hydravion s'amarre au ponton ; les autres dorment au hangar.
      const kind = offer.type === 'plane' && world.planes.find((p) => p.id === offer.model)?.runway === 'water' ? 'seaplane' : offer.type;
      // Le dernier pilote du pays est venu par une autre carte : celle-ci n'a plus personne à
      // présenter. Elle le dit, au lieu d'un bouton que le serveur refuserait toujours.
      const nobody = offer.type === 'pilot' && c.candidates.length === 0;
      li.append(el('p', 'aide', nobody ? t('error.no_pilot_available') : `${fill(t(`offer.${kind}.gives`))} ${t('offer.notFlight')}`));
      const take = el('button', 'bouton'); take.type = 'button'; take.textContent = fill(t(`offer.${offer.type}.button`));
      // Un avion à vendre : ce qu'il faut, dit avant le clic, comme pour les routes.
      // L'argent et la place bloquent l'achat ; la piste avertit seulement.
      if (offer.type === 'plane' && offer.model && offer.price !== undefined) {
        const state = planeOffer(world, c, offer.model, offer.price);
        const needs = el('ul', 'conditions');
        needs.append(conditionItem(state.money, t('offer.needPrice').replace('{price}', formatNumber(offer.price)).replace('{have}', formatNumber(c.francs))));
        needs.append(conditionItem(state.place, t(state.seaplane ? 'offer.needMooring' : 'offer.needBay')));
        if (state.runwayName) needs.append(conditionItem(state.runway, t('offer.needRunway').replace('{runway}', `${t('game.quoteOpen')}${state.runwayName}${t('game.quoteClose')}`)));
        li.append(needs);
        if (!state.runway) li.append(el('p', 'aide', t('offer.runwayLater')));
        // Un pilote ne mène qu'un avion à la fois : si on l'achète, la carte dit qu'il en
        // faudra un (ou combien il en manquera), et d'où viendra le prochain.
        if (state.pilot) {
          const need = state.pilotsMissing > 1 ? t('offer.needPilots').replace('{n}', formatNumber(state.pilotsMissing)) : t('offer.needPilot');
          li.append(el('p', 'aide', `${need} ${pilotComing(state.pilot)}`));
        }
        // Pas encore : la carte peut attendre dans la main, elle n'expire pas — à côté du
        // bouton « Laisser passer », c'est ce qu'il faut savoir avant de choisir.
        if (state.canWait) li.append(el('p', 'aide', t('offer.canWait')));
        take.disabled = !state.canBuy;
      }
      // La fête se paie d'avance : sans les francs, le serveur refuse.
      if (offer.type === 'fete' && offer.cost !== undefined && !canAfford(c.francs, -offer.cost)) {
        take.disabled = true;
        take.title = t('error.not_enough_francs');
      }
      const seize = async (button: HTMLButtonElement, choice?: string) => {
        button.disabled = true;
        const r = await api('POST', `/v1/company/cards/${card.id}/play`, choice ? { choice } : {}).catch(() => null);
        if (r && r.status === 200) {
          const ref = (r.body as { ref?: string | null }).ref ?? '';
          const who = world.pilots.find((p) => p.id === ref)?.name ?? world.planes.find((p) => p.id === ref)?.name ?? '';
          const msg = $('jeu-message');
          if (msg) { delete msg.dataset['i18nKeys']; msg.textContent = fill(t(`offer.${kind}.taken`)).replace('{who}', who); msg.classList.add('ok'); }
          playSound(offer.type === 'plane' || offer.type === 'fete' ? 'pieces' : 'papier');
          render(api, setMessage, world, r.body as unknown as CompanyView);
        } else { refused(api, setMessage, world, r); button.disabled = button.title === t('error.not_enough_francs'); }
      };
      // Au comptoir, plusieurs pilotes passent : on choisit, en sachant ce que fait chacun.
      if (offer.type === 'pilot' && c.candidates.length > 1) {
        li.append(el('p', 'aide', t('offer.pilot.choose')));
        li.append(candidateList(world, c.candidates, (b, id) => void seize(b, id)));
      } else if (!nobody) {
        take.addEventListener('click', () => void seize(take));
        actions.append(take);
      }
    }
    if (!card.standing && card.kind !== 'event') {
      const discard = el('button', 'bouton secondaire'); discard.type = 'button'; discard.textContent = t('card.discard');
      discard.addEventListener('click', async () => {
        discard.disabled = true;
        const r = await api('DELETE', `/v1/company/cards/${card.id}`, {}).catch(() => null);
        // Un refus se dit, et l'écran se remet d'aplomb : la carte a pu être jouée ailleurs.
        if (r && r.status === 204) { playSound('papier'); void refresh(api, setMessage, world); }
        else { refused(api, setMessage, world, r); discard.disabled = false; }
      });
      actions.append(discard);
    }
    li.append(actions);
    list.append(li);
  }
}

/**
 * Le petit formulaire d'expédition, dans la carte : avion, pilote, estimation, envoi.
 *
 * Fret lourd : quand l'avion choisi ne porte pas tous les sacs, un second équipage
 * apparaît — un avion d'escorte et son pilote — et l'estimation devient celle du
 * convoi : le plus lent des deux, les deux salaires, les deux entretiens. Tant
 * qu'aucun avion n'est choisi, ou qu'il n'y a pas de quoi former un second
 * équipage, on ne montre rien du convoi : voir convoi.ts.
 */
function dispatchForm(api: Api, setMessage: SetMessage, world: WorldView, c: CompanyView, cardId: string, host: HTMLElement): void {
  host.querySelector('.expedition')?.remove();
  const card = world.cards.find((x) => x.id === cardId);
  const dest = world.destinations.find((d) => d.id === card?.destination);
  if (!card || !dest) return;
  const bags = card.bags ?? 1;
  const form = el('form', 'expedition');
  form.noValidate = true;
  /** Les sacs que cet avion porterait jusque-là, le bidon du retour déduit. */
  const bagsOf = (planeId: string) => { const m = planeOf(world, c, planeId); return m ? bagsTo(m, dest) : null; };
  /** Les sacs à porter : tous, ou pour une escorte, ceux que l'avion de tête ne prend pas. */
  const left = (lead?: string) => bags - (lead ? bagsOf(lead) ?? 0 : 0);
  /** Dit pourquoi un avion porte un sac de moins ici ; vide quand il n'y a pas de bidon à loger. */
  const canNote = (...planeIds: string[]) => (planeIds.some((id) => { const m = planeOf(world, c, id); return m !== undefined && carriesCan(m, dest); }) ? t('card.returnCan') : '');
  // L'heure du décollage, à l'horloge du serveur (pas celle du téléphone) : tout de suite,
  // ou à la réouverture de la piste. C'est à cette heure-là que se compte le repos.
  const takeOff = () => Math.max(Date.now() + clockOffset, c.runwayClosedUntil ?? 0);
  const waiting = groundedCrews(c);
  /** L'allonge d'un pilote choisi ; sans pilote, la meilleure des pilotes libres. */
  const reachOf = (pilotId: string) => (pilotId ? pilotReach(world, c, pilotId) : bestFreeReach(world, c, takeOff()));

  const planeOptions = (select: HTMLSelectElement, reach: number, exclude?: string) => {
    const keep = select.value;
    select.replaceChildren();
    for (const p of c.planes) {
      if (p.id === exclude) continue;
      const room = bagsOf(p.id) ?? 0;
      const o = el('option', undefined, `${world.planes.find((x) => x.id === p.model)?.name ?? p.model} · ${room} ${t(room === 1 ? 'game.bag' : 'game.bags')}${p.busyUntil ? ` — ${t(waiting.has(p.id) ? 'card.ready' : 'card.busy')}` : ''}`);
      o.value = p.id; o.disabled = p.busyUntil !== null;
      select.append(o);
    }
    if ([...select.options].some((o) => o.value === keep && !o.disabled)) select.value = keep;
    // Sinon, le premier avion libre qui va jusque-là (pas la Grive pour l'eau) et porte tous
    // les sacs : pas de convoi quand un seul avion suffit. À défaut, le premier libre, et le
    // formulaire dira pourquoi il ne part pas. Pour un contrat urgent, d'abord un avion qui
    // arrivera à temps.
    else select.value = pickPlane(world, c, dest, reach, {
      bags: left(exclude), exclude,
      urgent: card.urgent ? { pilotId: pilotSelect.value, deadlineMin: card.deadlineMin ?? 0 } : undefined,
    }) ?? '';
  };
  const pilotOptions = (select: HTMLSelectElement, exclude?: string) => {
    const keep = select.value;
    select.replaceChildren();
    const now = Date.now() + clockOffset;
    for (const p of c.pilots) {
      if (p.id === exclude) continue;
      const tpl = world.pilots.find((x) => x.id === p.pilot);
      // Fatigué : l'accord suit le genre du pilote, et on dit dans combien de temps il repart.
      // L'heure dite passée, il est libre, même si l'écran date d'avant ; s'il est reposé avant
      // que la piste rouvre, il peut prendre ce vol.
      const tired = isResting(p, takeOff());
      const rest = tired
        ? ` — ${t(tpl?.gender === 'f' ? 'card.tiredF' : 'card.tired')} · ${t('card.restedIn')} ${formatRemaining((p.restedAt ?? 0) - now, getLocale())}`
        : '';
      const o = el('option', undefined, `${tpl?.name ?? p.pilot}${p.busyUntil ? ` — ${t(waiting.has(p.id) ? 'card.ready' : 'card.busy')}` : rest}`);
      o.value = p.id; o.disabled = p.busyUntil !== null || tired;
      select.append(o);
    }
    if ([...select.options].some((o) => o.value === keep && !o.disabled)) select.value = keep;
    // Sinon, le pilote reposé avec qui on a le moins volé : chacun son tour, et les histoires s'ouvrent.
    else select.value = pickPilot(world, c, dest, takeOff(), exclude
      ? { bags: left(planeSelect.value), lead: { pilotId: exclude, planeId: planeSelect.value } }
      : { bags }) ?? '';
  };
  const field = (label: string, id: string, select: HTMLSelectElement) => {
    const f = el('div', 'champ');
    const l = el('label', undefined, label); l.htmlFor = id; select.id = id;
    f.append(l, select);
    return f;
  };

  const planeSelect = el('select'); planeSelect.name = 'plane';
  const pilotSelect = el('select'); pilotSelect.name = 'pilot';
  pilotOptions(pilotSelect); planeOptions(planeSelect, reachOf(pilotSelect.value));
  // Le convoi : caché tant qu'un seul avion suffit, et tant qu'aucun avion n'est choisi.
  const convoy = el('fieldset', 'convoi cache');
  const legend = el('legend', undefined, t('card.convoy'));
  const wingPlane = el('select'); wingPlane.name = 'wingPlane';
  const wingPilot = el('select'); wingPilot.name = 'wingPilot';
  convoy.append(legend, field(t('card.wingPlane'), `escorte-${cardId}`, wingPlane), field(t('card.wingPilot'), `second-${cardId}`, wingPilot));
  const estimate = el('p', 'aide');
  const actions = el('div', 'actions');
  const go = el('button', 'bouton'); go.type = 'submit'; go.textContent = t('card.send');
  const cancel = el('button', 'bouton secondaire'); cancel.type = 'button'; cancel.textContent = t('card.cancel');
  cancel.addEventListener('click', () => form.remove());
  actions.append(go, cancel);

  /** Pourquoi l'avion de tête, avec son pilote, ne fait pas ce vol (les refus du serveur) ; `null` s'il le fait. */
  const leadProblem = () => (planeSelect.value ? crewProblem(world, c, planeSelect.value, reachOf(pilotSelect.value), dest) : null);
  /**
   * Ce que vaut la flotte à cet instant : au sol, libre, et pour les pilotes, reposée.
   * Seul un avion qui peut aller là-bas compte : une Grive ne fait pas un « trop lourd »
   * pour un contrat sur l'eau, ni une escorte vers l'île.
   */
  const state = () => convoyState({
    capacity: planeSelect.value && leadProblem() === null ? bagsOf(planeSelect.value) : null,
    bags,
    freePlanes: ablePlanes(world, c, dest, bestFreeReach(world, c, takeOff())),
    freePilots: c.pilots.filter((p) => pilotFree(p, takeOff())).length,
  });
  const needsWing = () => state() === 'ask';
  const update = () => {
    const wing = needsWing();
    convoy.classList.toggle('cache', !wing);
    if (wing) { pilotOptions(wingPilot, pilotSelect.value); planeOptions(wingPlane, reachOf(wingPilot.value), planeSelect.value); }
    // Rien ne peut partir : on le dit, et on ferme le bouton plutôt que de laisser
    // le joueur buter sur une erreur du serveur. Un avion qui ne se pose pas là-bas,
    // ou n'y porte pas, ou ne décolle pas d'ici : la raison du serveur, avant le clic.
    const problem = leadProblem() ?? (wing && wingPlane.value ? crewProblem(world, c, wingPlane.value, reachOf(wingPilot.value), dest) : null);
    const nothing = !planeSelect.value ? 'card.noPlane' : !pilotSelect.value ? 'card.noPilot' : problem ? `error.${problem}` : state() === 'impossible' ? 'card.convoyNone' : null;
    go.disabled = nothing !== null;
    // Personne de libre, et un avion de plus que de pilotes : on dit d'où viendra le suivant.
    const awaited = nothing === 'card.noPilot' ? awaitedPilot(world, c) : null;
    if (nothing) {
      const why = nothing === 'card.convoyNone' ? canNote(planeSelect.value) : '';
      estimate.textContent = awaited ? `${t(nothing)} ${pilotComing(awaited)}` : `${t(nothing)}${why ? ` ${why}` : ''}`;
      return;
    }
    // Le calcul du serveur, traits des pilotes compris (envoi.ts).
    const lead = crewEstimate(world, c, planeSelect.value, pilotSelect.value, dest);
    const second = wing ? crewEstimate(world, c, wingPlane.value, wingPilot.value, dest) : null;
    if (!lead || (wing && !second)) { estimate.textContent = wing ? t('card.convoyNone') : ''; return; }
    const durationMs = Math.max(lead.durationMs, second?.durationMs ?? 0);
    const cost = lead.cost + (second?.cost ?? 0);
    // La ligne régulière : rien à payer maintenant, le tarif moins l'avance à l'arrivée.
    const money = card.standing
      ? `${t('card.postAdvances')} · ${t('card.net')} ≈ +${formatNumber(Math.max(0, Math.round((card.reward ?? 0) * (world.seasons.find((x) => x.id === c.season.id)?.effects.reward ?? 1)) - cost))} F`
      : `${t('card.cost')} ≈ ${formatNumber(cost)} F`;
    const carried = lead.capacity + (second?.capacity ?? 0);
    const short = carried < bags ? ` · ${t('card.convoyShort').replace('{a}', String(carried)).replace('{b}', String(bags))}` : '';
    const later = c.runwayClosedUntil && takeOff() === c.runwayClosedUntil ? ` · ${t('card.takesOffAt').replace('{time}', clockTime(c.runwayClosedUntil))}` : '';
    // Le temps qu'il fait se tire au départ : avant, on dit ce qu'il peut ajouter.
    const delay = WEATHER_DELAY_MIN[dest.hazard];
    const weather = delay === undefined ? '' : ` (${t(`card.${dest.hazard}`).replace('{n}', String(delay))})`;
    // Un contrat urgent : cet équipage arrivera-t-il à temps ? C'est tout le choix ; on le dit avant l'envoi.
    const outlook = card.urgent ? ` · ${t(`card.bonus.${bonusOutlook(durationMs, dest.hazard, card.deadlineMin ?? 0)}`)}` : '';
    // Un départ que la caisse ne couvre pas : le serveur le refuserait. On le dit, bouton fermé.
    const affordable = card.standing || canAfford(c.francs, -cost);
    go.disabled = !affordable;
    const notes = [wing ? canNote(planeSelect.value, wingPlane.value) : canNote(planeSelect.value), affordable ? '' : t('error.not_enough_francs')].filter(Boolean);
    estimate.textContent = `${wing ? `${t('flight.convoy')} · ` : ''}≈ ${formatRemaining(durationMs, getLocale())} ${t('card.oneWay')}${weather}${outlook} · ${money}${short}${later}${notes.length > 0 ? `. ${notes.join(' ')}` : ''}`;
  };
  for (const s of [planeSelect, pilotSelect, wingPlane, wingPilot]) s.addEventListener('change', update);

  form.append(field(t('card.plane'), `avion-${cardId}`, planeSelect), field(t('card.pilot'), `pilote-${cardId}`, pilotSelect), convoy, estimate, actions);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    go.disabled = true;
    const body: Record<string, string> = { card: cardId, plane: planeSelect.value, pilot: pilotSelect.value };
    if (needsWing()) { body['wingPlane'] = wingPlane.value; body['wingPilot'] = wingPilot.value; }
    const r = await api('POST', '/v1/company/flights', body).catch(() => null);
    if (r && r.status === 201) {
      const state = r.body as unknown as CompanyView & { flight: string };
      const sent = state.flights.find((f) => f.id === state.flight);
      const held = sent?.status === 'waiting';
      setMessage('jeu-message', held ? 'card.sentLater' : 'card.sent', 'ok');
      // Un planeur part au treuil ; un vol qui attend la piste n'a pas encore démarré.
      const model = state.planes.find((p) => p.id === sent?.plane)?.model;
      if (!held) playSound(world.planes.find((p) => p.id === model)?.engineless ? 'treuil' : 'moteur');
      render(api, setMessage, world, state);
    } else { refused(api, setMessage, world, r); go.disabled = false; }
  });
  host.append(form);
  update();
  planeSelect.focus();
}

function renderLogbook(world: WorldView, c: CompanyView): void {
  const list = $('bord');
  if (!list) return;
  list.replaceChildren();
  for (const e of c.logbook) {
    const li = el('li');
    const when = el('span', 'aide', formatDate(e.at, 'short') + ' ' + clockTime(e.at));
    let what: string;
    if (e.kind === 'flight.departed') what = placeAfter(t('log.departed'), destName(world, e.ref ?? ''));
    else if (e.kind === 'flight.arrived') what = placeAfter(t('log.arrived'), destName(world, e.ref ?? ''));
    else if (e.kind === 'purchase.plane') what = `${t('log.bought')} ${world.planes.find((p) => p.id === e.ref)?.name ?? ''}`;
    else if (e.kind === 'cede.plane') what = `${t('log.ceded')} ${world.planes.find((p) => p.id === e.ref)?.name ?? ''}`;
    else if (e.kind === 'hire.pilot') what = `${t('log.hired')} ${pilotTemplateName(world, e.ref ?? '')}`;
    else if (e.kind === 'route.opened') what = `${t('log.route')} ${world.regions.find((r) => r.id === e.ref)?.name ?? ''}`;
    else if (e.kind === 'build.zone') what = `${t('log.built')} ${world.zones.find((z) => z.id === (e.ref ?? '').split(':')[0])?.name ?? ''}`;
    else if (e.kind === 'build.part') what = `${t('log.fitted')} ${world.parts.find((p) => p.id === (e.ref ?? '').split(':')[0])?.name ?? ''} (${world.planes.find((p) => p.id === (e.ref ?? '').split(':')[1])?.name ?? ''})`;
    else if (e.kind === 'plane.repaired') what = `${t('log.repaired')} ${world.planes.find((p) => p.id === e.ref)?.name ?? ''}`;
    else if (e.kind === 'build.decoration') what = `${t('log.decorated')} ${world.decorations.find((d) => d.id === e.ref)?.name ?? ''}`;
    else what = `${t('log.card')} ${world.cards.find((x) => x.id === (e.ref ?? '').split(':')[0])?.title ?? ''}`;
    const amount = el('span', e.francs >= 0 ? 'montant plus' : 'montant moins', e.francs === 0 ? '' : `${e.francs > 0 ? '+' : ''}${formatNumber(e.francs)} F`);
    li.append(when, ' · ', what, ' ', amount);
    list.append(li);
  }
}

/** Un achat de construction : même chemin pour une zone et une décoration. */
/**
 * Céder un avion : un bouton qui dit le prix, puis la question. Un avion cédé ne revient
 * pas ; un doigt qui glisse sur un téléphone ne doit pas suffire.
 */
function cedeActions(api: Api, setMessage: SetMessage, world: WorldView, planeId: string, name: string, francs: number, busy: boolean): HTMLElement {
  const box = el('div', 'actions');
  const price = formatNumber(francs);
  const ask = el('button', 'bouton secondaire', t('plane.cede').replace('{price}', price)); ask.type = 'button';
  ask.setAttribute('aria-label', t('plane.cedeLabel').replace('{plane}', name).replace('{price}', price));
  if (busy) { ask.disabled = true; ask.title = t('error.plane_busy'); }
  ask.addEventListener('click', () => {
    const question = el('p', 'aide', t('plane.cedeAsk').replace('{plane}', name).replace('{price}', price));
    const yes = el('button', 'bouton', t('plane.cedeYes')); yes.type = 'button';
    const no = el('button', 'bouton secondaire', t('plane.cedeNo')); no.type = 'button';
    yes.addEventListener('click', () => void build(api, setMessage, world, `/v1/company/planes/${planeId}/cede`, yes, 'plane.ceded'));
    no.addEventListener('click', () => { box.replaceChildren(ask); ask.focus(); });
    box.replaceChildren(question, yes, no);
    no.focus();
  });
  box.append(ask);
  return box;
}

async function build(api: Api, setMessage: SetMessage, world: WorldView, path: string, button: HTMLButtonElement, doneKey: string, body: Record<string, unknown> = {}): Promise<void> {
  button.disabled = true;
  const r = await api('POST', path, body).catch(() => null);
  if (r && r.status === 200) { setMessage('jeu-message', doneKey, 'ok'); soundDone(doneKey); render(api, setMessage, world, r.body as unknown as CompanyView); }
  else { refused(api, setMessage, world, r); button.disabled = false; }
}

/** La scène reflète ce qu'on a construit et posé. */
function renderScene(c: CompanyView): void {
  const has = (id: string) => c.decorations.includes(id);
  const show = (id: string, on: boolean) => $(id)?.classList.toggle('cache', !on);
  show('scene-lanterne', has('d-lanterne'));
  show('scene-fleurs', has('d-fleurs'));
  show('scene-banc', has('d-banc'));
  show('scene-pommier', has('d-pommier'));
  show('scene-drapeau', has('d-drapeau'));
  show('scene-boite', has('d-boite'));
  show('scene-cafe', has('d-cafe'));
  show('scene-enseigne', has('d-enseigne'));
  show('scene-manche-raie', has('d-manche'));
  const sign = $('scene-enseigne-texte'); if (sign) sign.textContent = c.name;
  $('scene-hangar')?.classList.toggle('peint', has('d-peinture'));
  const runway = c.zones['runway'] ?? 1;
  const piste = $('scene-piste'); if (piste) piste.dataset['niveau'] = String(runway);
  show('scene-piste-longue', runway >= 3);
  const hangar = $('scene-hangar'); if (hangar) hangar.dataset['niveau'] = String(c.zones['hangar'] ?? 1);
  // Le ponton sur la rivière, et le second au niveau 3.
  show('scene-ponton', (c.zones['ponton'] ?? 1) >= 2);
  show('scene-ponton-2', (c.zones['ponton'] ?? 1) >= 3);
  // La tour grandit comme le hangar.
  const tour = $('scene-tour'); if (tour) tour.dataset['niveau'] = String(c.zones['tour'] ?? 1);
  // Le café aussi, devant le chemin.
  const comptoir = $('scene-comptoir'); if (comptoir) comptoir.dataset['niveau'] = String(c.zones['cafe'] ?? 1);
  // L'atelier, entre le pigeonnier et le hangar.
  const atelier = $('scene-atelier'); if (atelier) atelier.dataset['niveau'] = String(c.zones['atelier'] ?? 1);
  show('scene-pigeonnier', has('d-pigeonnier'));
  show('scene-ruches', has('d-ruches'));
  // Chaque avion au repos a sa place, et son dessin : la Grive en biplan, le Héron en
  // trimoteur, le Pic avec ses pneus ballons ; les hydravions au ponton. Un avion en vol
  // laisse sa place vide ; un avion prêt, piste fermée, est encore là.
  const waiting = groundedCrews(c);
  const home = c.planes.filter((p) => p.busyUntil === null || waiting.has(p.id));
  const water = ['sterne', 'goeland'];
  const fill = (ids: string[], planes: typeof home) => ids.forEach((id, i) => {
    const slot = $(id);
    if (!slot) return;
    const plane = planes[i];
    if (plane) slot.dataset['modele'] = plane.model; else delete slot.dataset['modele'];
  });
  fill(['place-a', 'place-b', 'place-c'], home.filter((p) => !water.includes(p.model)));
  fill(['place-eau-1', 'place-eau-2'], home.filter((p) => water.includes(p.model)));
}

let animation: number | null = null;

/** L'avion traverse la scène pendant le vol : à l'aller vers la droite, au retour vers la gauche. */
function animateScene(c: CompanyView): void {
  if (animation !== null) { cancelAnimationFrame(animation); animation = null; }
  const sprite = $('scene-avion-vol');
  if (!sprite) return;
  const flight = c.flights.find((f) => f.status !== 'done' && f.status !== 'waiting');
  // Le soleil (ou la lune) suit l'heure : à gauche le matin, à droite le soir.
  const astre = document.querySelector<SVGGElement>('.scene .astre');
  if (astre) {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    const day = h >= 6 && h < 21;
    const a = day ? (h - 6) / 15 : ((h + 3) % 24) / 9; // la nuit : de 21 h à 6 h
    astre.setAttribute('transform', `translate(${Math.round(-200 + a * 260)} ${Math.round(Math.sin(a * Math.PI) * -16)})`);
  }
  if (!flight) { sprite.classList.add('cache'); delete sprite.dataset['modele']; return; }
  sprite.classList.remove('cache');
  // C'est l'avion parti qu'on voit passer : une Sterne a ses flotteurs, un Milan pas d'hélice.
  sprite.dataset['modele'] = c.planes.find((p) => p.id === flight.plane)?.model ?? 'grive';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const place = () => {
    const now = Date.now() + clockOffset;
    const p = Math.min(1, Math.max(0, (now - flight.departedAt) / (flight.busyUntil - flight.departedAt)));
    const out = p < 0.5;
    const leg = out ? p / 0.5 : (p - 0.5) / 0.5;
    // Chaque avion est dessiné autour de son milieu : au retour, il suffit de le retourner.
    const x = out ? 54 + leg * 232 : 286 - leg * 232;
    const y = 63 - Math.sin(leg * Math.PI) * 28;
    sprite.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${out ? '' : ' scale(-1 1)'}`);
    if (!reduced && p < 1) animation = requestAnimationFrame(place);
  };
  place();
}

async function openScene(api: Api, setMessage: SetMessage, pilot: string, index: number, pilotName: string): Promise<void> {
  const r = await api('GET', `/v1/company/pilots/${encodeURIComponent(pilot)}/story/${index}?locale=${getLocale()}`);
  if (r.status !== 200) { setMessage('jeu-message', r.status === 403 ? 'error.scene_locked' : 'error.server_error'); return; }
  const scene = r.body as unknown as { title: string; storyTitle: string; lines: Line[] };
  showScene(api, setMessage, `${scene.storyTitle} · ${index + 1}`, scene.title, scene.lines, () => pilotName);
}

/** Une soirée au café : la même fenêtre, à plusieurs voix. */
async function openEvening(api: Api, setMessage: SetMessage, world: WorldView, id: string): Promise<void> {
  const r = await api('GET', `/v1/company/evenings/${encodeURIComponent(id)}?locale=${getLocale()}`);
  if (r.status !== 200) { setMessage('jeu-message', r.status === 403 ? 'error.evening_locked' : 'error.server_error'); return; }
  const scene = r.body as unknown as { title: string; lines: Line[] };
  showScene(api, setMessage, t('cafe.evening'), scene.title, scene.lines, (who) => firstName(world, who));
}

/** `who` : « narrator », « you », ou celui qui parle. */
interface Line { readonly who: string; readonly text: string }

function showScene(api: Api, setMessage: SetMessage, serieText: string, titleText: string, spoken: readonly Line[], nameOf: (who: string) => string): void {
  const dialog = $('histoire') as HTMLDialogElement | null;
  if (!dialog) return;
  const serie = $('histoire-serie'); if (serie) serie.textContent = serieText;
  const title = $('histoire-titre'); if (title) title.textContent = titleText;
  const lines = $('histoire-lignes');
  if (lines) {
    lines.replaceChildren();
    for (const l of spoken) {
      const p = el('p', `replique ${l.who === 'narrator' || l.who === 'you' ? l.who : 'pilot'}`);
      if (l.who !== 'narrator') p.append(el('span', 'qui', l.who === 'you' ? t('story.you') : nameOf(l.who)));
      p.append(el('span', undefined, l.text));
      lines.append(p);
    }
  }
  // Le titre reçoit le focus (`autofocus`) : une longue histoire s'ouvre à sa première ligne,
  // pas sur le bouton du bas, et un lecteur d'écran commence par son nom.
  dialog.showModal();
  // Une nouvelle scène peut avoir collé un cachet : on rafraîchit l'album à la fermeture.
  dialog.addEventListener('close', () => { void pageAerodrome(api, setMessage); }, { once: true });
}
