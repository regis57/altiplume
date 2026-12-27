#!/usr/bin/env node
/**
 * La partie entière : des joueurs fictifs suivent « Le cap », de la fondation à la dernière
 * escale, pour que les durées de la Conception (§ 4.4) se rejouent, et pour vérifier en
 * chemin que le jeu fait ce que l'écran annonce.
 *
 *   npm run partie -- --profil un-passage
 *   npm run partie -- --profil soir --joueurs 1 --album     (jusqu'à l'album complet)
 *   npm run partie -- --liste                               (les profils)
 *
 * `scripts/simulation.mjs` mesure un premier mois, ou ce que rapporte une flotte donnée, en
 * appelant les règles du serveur. Celui-ci joue la partie jusqu'au bout, et comme une
 * personne devant sa page :
 * - il ne sait du jeu que ce que la page reçoit (`GET /v1/world`, `GET /v1/company`) ;
 * - il décide avec les fonctions de la page : « Le cap » (`cap.ts`), l'offre d'avion
 *   (`offre.ts`), le formulaire d'envoi (`envoi.ts`) ;
 * - chacun de ses gestes est une requête, que le serveur peut refuser.
 * Rien n'est recopié : si une règle change, la partie change avec elle. Chaque joueur a son
 * serveur et sa base en mémoire ; le hasard est celui du jeu, tiré de son nom : deux
 * lancements avec les mêmes options donnent le même résultat, au chiffre près.
 *
 * CE QU'IL FAIT. À chaque passage, il tranche l'imprévu, ouvre la route qui est prête, bâtit
 * et achète ce que le cap demande au moins cher (au début, le deuxième avion), puis envoie
 * chaque équipage libre sur le contrat qui rapporte le plus, les escales jamais livrées
 * d'abord. Le reste de l'argent va à l'aérodrome, aux pièces, aux décorations. Le soir, il
 * lit au café les histoires qui se sont ouvertes.
 *
 * SES DURÉES SONT UN PLANCHER. Il ne se trompe pas et ne manque pas un jour (sauf dans le
 * profil `realiste`, dont il ne garde que les heures et les absences) : une personne arrivera
 * plus tard. Seuls les écarts entre deux mesures faites avec les mêmes options se transposent.
 *
 * CE QU'IL VÉRIFIE (`controle`, vide si tout va bien ; sinon l'outil sort en erreur). Le
 * serveur ne refuse aucun geste que l'écran propose. Chaque geste coûte et rapporte ce qui
 * était annoncé. Un vol ne dure ni moins que l'estimation, ni plus que ce que le temps et un
 * incident peuvent y ajouter, et il est rentré à l'heure dite. La prime est versée quand l'écran
 * l'avait annoncée, sauf incident sur un contrat urgent. Les cartes viennent à l'heure
 * dite, avec le pilote et l'avion que l'écran a promis pour ce tirage. L'équipage que le
 * formulaire propose peut faire le vol, dès qu'un autre le pourrait, et n'a pas d'escorte quand
 * un seul avion suffit. Tant qu'une escale attend, le cap dit quoi faire. Le livre de bord fait
 * le compte de la caisse, et l'album celui des cachets.
 *
 * Le résultat est un JSON en français, sur la sortie standard. Les jours se comptent depuis
 * 0 ; « médiane » compte tous les joueurs (`null` si plus de la moitié n'y arrive pas).
 */
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { buildApp } from '../packages/server/src/app.ts';
import { SESSION_COOKIE } from '../packages/server/src/auth/session.ts';
import { loadConfig } from '../packages/server/src/config.ts';
import { openDatabase } from '../packages/server/src/db/database.ts';
import { createSession } from '../packages/server/src/db/repos/sessions.ts';
import { ConsoleMailer } from '../packages/server/src/mail/mailer.ts';
import { localizeWorld } from '../packages/server/src/world/index.ts';
import { nextCap } from '../packages/client/src/cap.ts';
import { bonusOutlook, crewEstimate, crewProblem, pickPilot, pickPlane, pilotFree, pilotReach, WEATHER_DELAY_MIN } from '../packages/client/src/envoi.ts';
import { awaitedPilot, canAfford, HAND_SIZE, planeOffer, secondPlaneHint } from '../packages/client/src/offre.ts';
import { nextDrawAt } from '../packages/client/src/time.ts';
import { deriveSeed, makeRng } from '../packages/server/src/sim/rng.ts';
import { entier, heureDeParis, OptionInvalide, premierJour, PROFILS, quantile } from './simulation.mjs';

const MIN = 60_000, JOUR = 86_400_000;
/** Pendant un passage, le joueur regarde sa page toutes les dix minutes. */
const PAS_MIN = 10;
/** Les vols qu'il faut avoir faits avec un pilote pour ouvrir chacune de ses trois scènes. */
const SCENES = [3, 7, 12];
/** Un incident rallonge le vol d'autant (sim.ts, `INCIDENT_DELAY_FACTOR`). */
const INCIDENT = 1.3;
/** Le chantier que nomme le cap, et la zone à bâtir. */
const ZONES = { hangar: 'hangar', pontoon: 'ponton', runway: 'runway', workshop: 'atelier' };
/** L'ordre des chantiers qu'on s'offre quand la caisse a déjà de quoi payer ce que demande le cap. */
const CHANTIERS = ['hangar', 'cafe', 'runway', 'ponton', 'atelier', 'tour'];
const PIECES = ['soute', 'reservoir', 'moteur', 'instruments'];
/** Ce qu'on garde en caisse, en plus, avant de s'offrir un chantier, une pièce, une décoration. */
const MARGE = { chantier: 300, piece: 1000, decoration: 500 };

/** Une personne devant sa page : un serveur pour elle seule, une horloge qu'on avance, une session. */
async function asseoir(nom, debut) {
  const horloge = { t: debut };
  const db = openDatabase({ path: ':memory:' });
  const app = await buildApp(
    { db, config: loadConfig({ NODE_ENV: 'test' }), mailer: new ConsoleMailer(() => undefined), push: null, now: () => horloge.t },
    { clientDir: '/nonexistent' },
  );
  db.prepare('INSERT INTO players (id, email, nickname, nickname_key, locale, age_confirmed, terms_version, terms_accepted_at, created_at, last_seen_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run(nom, `${nom}@example.test`, nom, nom, 'fr', 1, 'x', debut, debut, debut);
  const cookie = `${SESSION_COOKIE}=${createSession(db, nom, debut).token}`;
  let n = 0;
  const demander = async (method, url, corps) => {
    n += 1;
    const reponse = await app.inject({
      method, url, headers: { cookie, 'content-type': 'application/json' },
      // La limite de débit compte en vraies minutes ; ici, des mois passent en quelques
      // secondes. Une adresse neuve à chaque requête : elle ne compte jamais deux fois la même.
      remoteAddress: `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}`,
      ...(method === 'GET' ? {} : { payload: JSON.stringify(corps ?? {}) }),
    });
    return { code: reponse.statusCode, corps: reponse.body ? reponse.json() : null };
  };
  return { db, app, horloge, demander };
}

/**
 * Joue la partie du joueur `n`, et rend le jour où chaque chose est venue. Elle s'arrête à la
 * dernière escale livrée, ou à la dernière page avec `album`. `ensuite` : une fois tout livré,
 * le joueur ne passe plus que tous les tant de jours (2 : un jour sur deux).
 */
export async function jouerPartie(n, { profil, jours, graine = 'partie', debut = premierJour(), album = false, ensuite = 1 }) {
  const nom = `${graine}-${n}`;
  const table = await asseoir(nom, debut);
  const monde = (await table.demander('GET', '/v1/world?locale=fr')).corps;
  const carte = (id) => monde.cards.find((k) => k.id === id);
  const modele = (id) => monde.planes.find((p) => p.id === id);
  const surEau = (id) => modele(id).runway === 'water';
  const escale = (id) => monde.destinations.find((d) => d.id === id);
  const lignes = monde.cards.filter((k) => k.standing);
  const valeur = new Map(monde.stamps.map((s) => [s.id, s.value]));

  const r = { routes: {}, avions: {}, pages: {}, vols: 0, convois: 0, urgents: 0, primesManquees: 0, ecarts: [] };
  let jour = 0, c = null, promesse = null, cachetsDesCartes = 0;
  const enVol = new Map(), primes = new Map();
  const ecart = (quoi, detail) => r.ecarts.push({ joueur: n, jour, quoi, detail });
  const page = (id) => c.album.some((p) => p.id === id);
  const toutLivre = () => monde.destinations.every((d) => page(`s-${d.id}`));
  /** Les escales que nomme le cap : celles de la prochaine route, ou toutes celles qui restent. */
  const aLivrer = (cap) => cap.toDeliver ?? (cap.regions ?? []).flatMap((x) => x.toDeliver);

  // ---- La page : ce que le serveur répond, et ce qu'on y vérifie ----

  function recevoir(vue) {
    c = vue;
    for (const p of vue.album) r.pages[p.id] ??= jour;
    for (const x of vue.news.filter((y) => y.kind === 'flight.arrived')) {
      const vol = enVol.get(x.flightId);
      const du = vol.reward + (x.bonus ? vol.bonus : 0);
      if (x.francs !== du || vol.arrivesAt > table.horloge.t) ecart('arrivée', { vol, nouvelle: x });
      // Ce que le formulaire disait de la prime. Seul un contrat urgent peut la manquer.
      const k = carte(vol.card), dite = primes.get(x.flightId);
      const sure = !k.urgent || (dite === 'inTime' && !x.incident), perdue = k.urgent && dite === 'late';
      if (!k.standing && ((sure && !x.bonus) || (perdue && x.bonus) || (x.late === true) === x.bonus)) ecart('prime', { vol, dite, nouvelle: x });
      if (k.urgent) r.urgents += 1;
      if (x.late) r.primesManquees += 1;
      enVol.delete(x.flightId);
    }
    for (const f of vue.flights) {
      if (!f.settled) enVol.set(f.id, f);
      if (!f.settled && f.arrivesAt <= table.horloge.t) ecart('retour', f);
    }
  }
  const regarder = async () => recevoir((await table.demander('GET', '/v1/company')).corps);

  /** Un geste : l'écran l'a proposé, le serveur ne doit pas le refuser ; et il coûte ce qui était annoncé. */
  async function agir(method, url, { corps, francs = 0, cachets = 0 } = {}) {
    const avant = c;
    const rep = await table.demander(method, url, corps);
    if (rep.code >= 400) { ecart('refus', { method, url, corps, code: rep.code, erreur: rep.corps?.error }); return null; }
    if (rep.corps?.francs === undefined) await regarder(); else recevoir(rep.corps);
    // Ouvrir une route ou monter une pièce colle parfois une page : elle vaut ses cachets.
    const collees = c.album.filter((p) => !avant.album.some((x) => x.id === p.id)).reduce((s, p) => s + valeur.get(p.id), 0);
    const reel = { francs: c.francs - avant.francs, cachets: c.stamps - avant.stamps - collees };
    if (reel.francs !== francs || reel.cachets !== cachets) ecart('prix', { url, corps, annonce: { francs, cachets }, reel });
    return rep.corps;
  }
  const jouerCarte = (k, francs = 0, choice = undefined, cachets = 0) => {
    cachetsDesCartes += cachets;
    return agir('POST', `/v1/company/cards/${k.id}/play`, { corps: choice === undefined ? {} : { choice }, francs, cachets });
  };
  const laisserPasser = (k) => agir('DELETE', `/v1/company/cards/${k.id}`);

  // ---- L'imprévu : la piste ouverte d'abord, puis le moins de casse ----

  async function trancher() {
    while (c.pendingEvent) {
      const riche = c.francs > 400;
      const choix = carte(c.pendingEvent).choices.filter((x) => canAfford(c.francs, x.effects.francs)).sort((a, b) =>
        (a.effects.waitHours ? 1 : 0) - (b.effects.waitHours ? 1 : 0)
        || (riche ? 0 : (b.effects.francs ?? 0) - (a.effects.francs ?? 0))
        || (a.effects.wear ?? 0) - (b.effects.wear ?? 0)
        || (b.effects.morale ?? 0) - (a.effects.morale ?? 0))[0];
      if (!choix) { ecart('imprévu sans issue', c.pendingEvent); return; }
      if (!await jouerCarte(carte(c.pendingEvent), choix.effects.francs ?? 0, choix.id, choix.effects.stamps ?? 0)) return;
    }
  }

  // ---- L'argent : ce que le cap demande, et le reste ensuite ----

  const niveau = (zone, n = c.zones[zone] ?? 1) => monde.zones.find((z) => z.id === zone).levels.find((l) => l.level === n);
  const suivant = (zone) => niveau(zone, (c.zones[zone] ?? 1) + 1);
  const batir = (zone) => agir('POST', `/v1/company/zones/${zone}/upgrade`, { corps: { level: suivant(zone).level }, francs: -suivant(zone).cost });
  const monter = (avion, piece, prix) => agir('POST', `/v1/company/planes/${avion.id}/parts/${piece}`, { francs: -prix });

  /** L'avion à laisser partir quand la zone est au bout et pleine : un double d'abord, puis le moins cher. */
  async function ceder(pour) {
    const memes = c.planes.filter((p) => surEau(p.model) === surEau(pour) && p.busyUntil === null);
    const semblables = (p) => memes.filter((x) => x.model === p.model).length;
    const parti = memes.filter((p) => p.resale !== null).sort((a, b) => semblables(b) - semblables(a) || modele(a.model).price - modele(b.model).price)[0];
    if (parti) await agir('POST', `/v1/company/planes/${parti.id}/cede`, { francs: parti.resale });
  }

  async function investir() {
    const cap = nextCap(monde, c);
    if (!cap.hasPage && aLivrer(cap).length === 0 && !toutLivre()) ecart('cap muet', cap);
    // Une route prête s'ouvre tout de suite. Les cachets vont d'abord à celle que montre le cap.
    const prete = monde.regions.filter((x) => x.route && !c.regions.includes(x.id)).sort((a, b) => a.route.cost - b.route.cost)
      .find((x) => page(x.route.requires) && c.stamps >= x.route.cost && !(cap.kind === 'route' && cap.hasPage && cap.region !== x.id));
    if (prete && await agir('POST', `/v1/company/regions/${prete.id}/open`, { cachets: -prete.route.cost })) {
      r.routes[prete.id] = jour;
      return investir();
    }

    // Ce que le cap demande, au moins cher : les chantiers, puis l'avion, puis le réservoir.
    const deuxieme = secondPlaneHint(monde, c);
    const cible = deuxieme
      ? { plane: 'grive', price: deuxieme.price, works: deuxieme.room ? [{ work: 'hangar', cost: deuxieme.room }] : [], tank: null }
      : [...(cap.blockers ?? [])].sort((a, b) => a.total - b.total)[0] ?? null;
    const garder = cible ? cible.works.reduce((s, w) => s + w.cost, 0) + cible.price + (cible.tank?.price ?? 0) : 0;
    for (const { work } of cible?.works ?? []) {
      if (work === 'cede') { await ceder(cible.plane); continue; }
      const zone = ZONES[work];
      if (zone === 'atelier' && cible.plane) continue; // l'avion d'abord
      if (c.francs >= suivant(zone).cost && await batir(zone)) return investir();
    }
    if (cible?.tank && niveau('atelier').parts?.includes('reservoir')) {
      const avion = c.planes.find((p) => p.model === cible.tank.plane && !p.parts.includes('reservoir') && p.busyUntil === null);
      if (avion && c.francs >= cible.tank.price) await monter(avion, 'reservoir', cible.tank.price);
    }

    // Les occasions en main.
    for (const { card } of [...c.hand]) {
      const k = carte(card);
      if (k.kind !== 'opportunity') continue;
      if (k.offer.type === 'pilot') await (c.candidates.length > 0 ? jouerCarte(k, 0, choisirPilote()) : laisserPasser(k));
      if (k.offer.type === 'map') await jouerCarte(k, 0, undefined, k.offer.stamps);
      if (k.offer.type === 'fete') {
        const moral = c.pilots.reduce((s, p) => s + p.morale, 0) / c.pilots.length;
        await (moral <= 15 && c.francs >= 5 * k.offer.cost ? jouerCarte(k, -k.offer.cost) : laisserPasser(k));
      }
      if (k.offer.type === 'plane') {
        const { model, price } = k.offer;
        const offre = planeOffer(monde, c, model, price);
        const voulu = cible?.plane === model;
        // Un avion de chaque, qui décolle d'ici ; deux Grives et deux Bernaches, qui servent partout.
        const utile = offre.runway && c.planes.filter((p) => p.model === model).length < (['grive', 'bernache'].includes(model) ? 2 : 1);
        if ((voulu || utile) && offre.canBuy && c.francs >= price + (voulu ? 0 : garder)) {
          if (await jouerCarte(k, -price)) r.avions[model] ??= jour;
        } else if (!voulu && !utile) await laisserPasser(k);
        // Sinon la carte attend en main que la caisse suive : c'est le conseil du jeu.
      }
    }

    // Le reste, quand la caisse a de quoi payer la cible en plus.
    if (c.planes.length >= 2) {
      for (const zone of CHANTIERS) {
        if (!suivant(zone) || (zone === 'ponton' && !c.regions.includes('saline'))) continue;
        if (c.francs >= suivant(zone).cost + garder + MARGE.chantier) await batir(zone);
      }
    }
    for (const { id } of c.planes.filter((p) => p.busyUntil === null)) {
      for (const piece of PIECES) {
        const avion = c.planes.find((p) => p.id === id);
        const prix = modele(avion.model).parts?.[piece];
        if (prix === undefined || avion.parts.includes(piece) || !niveau('atelier').parts?.includes(piece)) continue;
        if (c.francs >= prix + garder + MARGE.piece) await monter(avion, piece, prix);
      }
    }
    if (c.planes.length >= 2) {
      for (const d of monde.decorations) {
        if (!c.decorations.includes(d.id) && c.francs >= d.cost + garder + MARGE.decoration) await agir('POST', `/v1/company/decorations/${d.id}`, { francs: -d.cost });
      }
    }
  }

  /** Parmi ceux qui passent : l'allonge (« Longues routes ») si personne ne l'a, puis le salaire le plus bas. */
  function choisirPilote() {
    const pilote = (id) => monde.pilots.find((p) => p.id === id);
    const allonge = (id) => (pilote(id).traits.includes('longhaul') ? 1 : 0);
    const deja = c.pilots.some((p) => allonge(p.pilot));
    return [...c.candidates].sort((a, b) => (deja ? 0 : allonge(b) - allonge(a)) || pilote(a).wage - pilote(b).wage)[0];
  }

  // ---- Le courrier : à chaque équipage libre, le vol qui vaut le plus ----

  /** Tous les vols que le formulaire d'envoi laisserait partir maintenant. */
  function vols(estimer) {
    const depart = Math.max(table.horloge.t, c.runwayClosedUntil ?? 0);
    const avions = c.planes.filter((p) => p.busyUntil === null), pilotes = c.pilots.filter((p) => pilotFree(p, depart));
    const demandees = new Set(aLivrer(nextCap(monde, c)));
    const saison = monde.seasons.find((s) => s.id === c.season.id).effects.reward ?? 1;
    const contrats = [...c.hand.map((h) => carte(h.card)).filter((k) => k.kind === 'contract'), ...lignes];
    return contrats.flatMap((k) => {
      const ou = escale(k.destination);
      const tarif = Math.round(k.reward * saison);
      // Une escale jamais livrée vaut plus que son tarif : sa page, et la route qu'elle ouvre.
      const premiere = page(`s-${ou.id}`) ? 0 : demandees.has(ou.id) ? 600 : 300;
      const equipages = avions.flatMap((avion) => pilotes.map((pilote) => ({ avion, pilote, ...estimer(avion, pilote, ou) }))).filter((e) => e.cost !== undefined);
      const vol = (tete, ailier) => {
        const prix = tete.cost + (ailier?.cost ?? 0), duree = Math.max(tete.durationMs, ailier?.durationMs ?? 0);
        // La prime ne compte que si l'écran dit que cet équipage arrivera à temps.
        const prime = bonusOutlook(duree, ou.hazard, k.deadlineMin) === 'late' ? 0 : k.bonus;
        const net = k.standing ? Math.max(0, tarif - prix) : tarif + prime - prix;
        return { k, ou, tete, ailier, prix, duree, recette: k.standing ? net : tarif, valeur: (net + premiere) / (ailier ? 2 : 1) };
      };
      const seuls = equipages.filter((e) => e.capacity >= k.bags);
      if (seuls.length > 0 || !k.heavy) return seuls.map((e) => vol(e));
      // Fret lourd, et aucun avion n'y suffit : le convoi le moins cher.
      const gros = equipages.sort((a, b) => b.capacity - a.capacity || a.cost - b.cost).slice(0, 24);
      const paires = gros.flatMap((a) => gros.filter((b) => a.avion !== b.avion && a.pilote !== b.pilote && a.capacity + b.capacity >= k.bags).map((b) => [a, b]));
      const paire = paires.reduce((m, p) => (m === null || p[0].cost + p[1].cost < m[0].cost + m[1].cost ? p : m), null);
      return paire ? [vol(...paire)] : [];
    });
  }

  async function envoyer() {
    const memoire = new Map();
    const estimer = (avion, pilote, ou) => {
      const cle = `${avion.id} ${pilote.id} ${ou.id}`;
      if (!memoire.has(cle)) memoire.set(cle, crewProblem(monde, c, avion.id, pilotReach(monde, c, pilote.id), ou) === null ? crewEstimate(monde, c, avion.id, pilote.id, ou) : {});
      return memoire.get(cle);
    };
    // Pour une carte qui peut partir, l'équipage que le formulaire propose peut y aller ; et il
    // porte tout, dès qu'un équipage libre y suffit.
    const proposer = ({ k, ou, ailier }) => {
      const bags = k.bags, urgent = k.urgent && { deadlineMin: k.deadlineMin };
      const pilote = pickPilot(monde, c, ou, Math.max(table.horloge.t, c.runwayClosedUntil ?? 0), { bags });
      const avion = pilote && pickPlane(monde, c, ou, pilotReach(monde, c, pilote), { bags, urgent: urgent && { ...urgent, pilotId: pilote } });
      const sacs = avion ? estimer({ id: avion }, { id: pilote }, ou).capacity ?? -1 : -1;
      if (sacs < (ailier ? 0 : bags)) ecart('proposition', { carte: k.id, pilote, avion });
    };
    for (;;) {
      const possibles = vols(estimer);
      const contrats = possibles.filter((v) => !v.k.standing && c.francs >= v.prix);
      const v = (contrats.length > 0 ? contrats : possibles.filter((x) => x.k.standing)).sort((a, b) => b.valeur - a.valeur || a.duree - b.duree)[0];
      if (!v) return;
      proposer(v);
      const fait = await agir('POST', '/v1/company/flights', {
        corps: { card: v.k.id, plane: v.tete.avion.id, pilot: v.tete.pilote.id, ...(v.ailier ? { wingPlane: v.ailier.avion.id, wingPilot: v.ailier.pilote.id } : {}) },
        francs: v.k.standing ? 0 : -v.prix,
      });
      if (!fait) return;
      r.vols += 1;
      if (v.ailier) r.convois += 1;
      // La durée : au moins l'estimation ; au plus, le mauvais temps que l'écran a dit, et un incident.
      const vol = c.flights.find((f) => f.id === fait.flight);
      primes.set(vol.id, bonusOutlook(v.duree, v.ou.hazard, v.k.deadlineMin));
      const temps = (WEATHER_DELAY_MIN[v.ou.hazard] ?? 0) * MIN, blizzard = v.ou.hazard === 'blizzard';
      const pire = Math.round((v.duree + (blizzard ? 0 : temps)) * INCIDENT) + (blizzard ? temps : 0);
      const duree = vol.arrivesAt - vol.departedAt;
      if (duree < v.duree || duree > pire || vol.reward !== v.recette) ecart('vol', { carte: v.k.id, annonce: { duree: v.duree, pire, recette: v.recette }, reel: { duree, recette: vol.reward } });
    }
  }

  // ---- Le soir : les histoires qui se sont ouvertes, et les soirées au café ----

  async function auCafe() {
    for (const p of [...c.pilots]) {
      for (const [scene, seuil] of SCENES.entries()) {
        if (p.scenesSeen <= scene && p.affinity >= seuil && !p.waits.some((w) => w.scene === scene)) await lire(`/v1/company/pilots/${p.pilot}/story/${scene}`);
      }
    }
    const fini = (id) => c.pilots.some((p) => p.pilot === id && p.scenesSeen >= monde.pilots.find((x) => x.id === id).scenes);
    for (const s of monde.evenings) {
      const la = s.pilots.every((id) => c.pilots.some((p) => p.pilot === id && p.affinity >= s.affinity)) && (!s.after || fini(s.after));
      if (la && !c.evenings.includes(s.id) && (c.zones.cafe ?? 1) >= s.level && c.pilots.length >= s.crew) await lire(`/v1/company/evenings/${s.id}`);
    }
  }
  async function lire(url) {
    const rep = await table.demander('GET', url);
    if (rep.code !== 200) ecart('refus', { url, code: rep.code, erreur: rep.corps?.error });
    await regarder();
  }

  // ---- Les comptes, et les promesses de l'écran pour le lendemain ----

  function compter() {
    const livre = Number(table.db.prepare('SELECT SUM(francs) AS s FROM ledger').get().s ?? 0);
    if (monde.start.francs + livre !== c.francs) ecart('livre de bord', { livre, caisse: c.francs });
    const pages = c.album.reduce((s, p) => s + valeur.get(p.id), 0);
    const routes = monde.regions.filter((x) => x.route && c.regions.includes(x.id)).reduce((s, x) => s + x.route.cost, 0);
    if (pages + cachetsDesCartes - routes !== c.stamps) ecart('cachets', { pages, cachetsDesCartes, routes, caisse: c.stamps });
    const loges = (eau) => c.planes.filter((p) => surEau(p.model) === eau).length;
    if (loges(false) > niveau('hangar').planes || loges(true) > (niveau('ponton').seaplanes ?? 0)) ecart('places', c.planes);
    if (c.francs < 0 || c.stamps < 0 || c.hand.length > HAND_SIZE) ecart('bornes', { francs: c.francs, cachets: c.stamps, main: c.hand.length });
  }
  /** Ce que l'écran annonce pour le prochain tirage : son heure, un pilote s'il en manque un, l'avion que demande le cap. */
  function promettre() {
    const pilote = awaitedPilot(monde, c) === 'nextDraw', places = HAND_SIZE - c.hand.length;
    promesse = { a: nextDrawAt(table.horloge.t), places, pilote, avions: places > (pilote ? 1 : 0) ? c.awaitedPlanes : [] };
  }
  function tenir() {
    if (promesse === null) return;
    const { a, places, pilote, avions } = promesse, passe = table.horloge.t >= a;
    if (c.news.some((x) => x.kind === 'cards.drawn') !== (passe && places > 0)) ecart('tirage', { promesse, nouvelles: c.news });
    if (passe && pilote && awaitedPilot(monde, c) === 'nextDraw') ecart('pilote promis', promesse);
    if (passe && avions.length > 0 && avions.every((m) => c.awaitedPlanes.includes(m))) ecart('avion promis', promesse);
  }

  // ---- La partie ----

  recevoir((await table.demander('POST', '/v1/company', { name: 'La Partie' })).corps);
  const hasard = makeRng(deriveSeed(nom, 0, 'partie:absences'));
  for (jour = 0; jour < jours; jour += 1) {
    if (r.toutLivre !== undefined && (jour - r.toutLivre) % ensuite !== 0) continue;
    for (const [heure, minutes, manque = 0] of profil.visites) {
      if (jour > 0 && manque > 0 && hasard() < manque) continue;
      for (let m = 0; m <= minutes; m += PAS_MIN) {
        table.horloge.t = heureDeParis(debut + jour * JOUR, heure, m);
        await regarder();
        tenir();
        await trancher();
        await investir();
        await envoyer();
        promettre();
      }
      await auCafe();
      compter();
    }
    if (toutLivre()) r.toutLivre ??= jour;
    if (nextCap(monde, c).kind === 'done') r.albumComplet ??= jour;
    if (album ? r.albumComplet !== undefined : r.toutLivre !== undefined) break;
  }
  r.fin = {
    francs: c.francs, cachets: c.stamps, pages: c.album.length, manquent: monde.stamps.map((x) => x.id).filter((id) => !page(id)),
    avions: c.planes.map((p) => p.model), pilotes: c.pilots.length,
  };
  await table.app.close();
  table.db.close();
  return r;
}

/** Fait jouer `joueurs` parties et rend les durées, en français. */
export async function mesurer(options = {}) {
  const profil = PROFILS[options.profil ?? 'un-passage'];
  if (!profil) throw new OptionInvalide(`profil inconnu : ${options.profil}`);
  const joueurs = entier('joueurs', options.joueurs, 12), jours = entier('jours', options.jours, 240);
  const graine = options.graine ?? 'partie', debut = premierJour(options.debut), album = options.album ?? false;
  const parties = [];
  for (let n = 0; n < joueurs; n += 1) parties.push(await jouerPartie(n, { profil, jours, graine, debut, album }));

  const monde = localizeWorld('fr');
  const jalon = (f) => {
    const xs = parties.map(f);
    return { atteint: `${xs.filter((x) => x !== undefined).length}/${joueurs}`, p10: quantile(xs, 0.1), mediane: quantile(xs, 0.5), p90: quantile(xs, 0.9), dernier: quantile(xs, 1) };
  };
  const nommer = (liste, f) => Object.fromEntries(liste.map((x) => [x.name, jalon((p) => f(p, x))]));
  const manquent = {};
  for (const id of parties.flatMap((p) => p.fin.manquent)) manquent[id] = (manquent[id] ?? 0) + 1;
  const ecarts = parties.flatMap((p) => p.ecarts);
  return {
    outil: 'scripts/partie.mjs',
    profil: `${options.profil ?? 'un-passage'} : ${profil.nom}`,
    joueurs, jours, graine, debut: new Date(debut).toISOString().slice(0, 10),
    avertissement: 'Le robot joue sans se tromper : ses durées sont un plancher, pas celles d\'un joueur.',
    routeOuverte: nommer(monde.regions.filter((x) => x.route), (p, x) => p.routes[x.id]),
    regionLivree: nommer(monde.regions, (p, x) => p.pages[x.page]),
    toutesLesEscales: jalon((p) => p.toutLivre),
    ...(album ? { albumComplet: jalon((p) => p.albumComplet) } : {}),
    avionAchete: nommer(monde.planes, (p, x) => p.avions[x.id]),
    aLaFin: {
      francs: quantile(parties.map((p) => p.fin.francs), 0.5), cachets: quantile(parties.map((p) => p.fin.cachets), 0.5),
      pages: quantile(parties.map((p) => p.fin.pages), 0.5), pagesQuiManquent: manquent,
    },
    contratsUrgents: { livres: quantile(parties.map((p) => p.urgents), 0.5), primesManquees: quantile(parties.map((p) => p.primesManquees), 0.5) },
    controle: { ecarts: ecarts.length, exemples: ecarts.slice(0, 5) },
  };
}

async function main() {
  let out;
  try {
    const { values } = parseArgs({
      options: {
        profil: { type: 'string', default: 'un-passage' }, joueurs: { type: 'string', default: '12' }, jours: { type: 'string', default: '240' },
        graine: { type: 'string', default: 'partie' }, debut: { type: 'string', default: '2026-11-02' },
        album: { type: 'boolean', default: false }, liste: { type: 'boolean', default: false },
      },
    });
    if (values.liste) {
      process.stdout.write(`Profils :\n${Object.entries(PROFILS).map(([k, v]) => `  ${k.padEnd(26)}${v.nom}`).join('\n')}\n`);
      return;
    }
    const nombre = (v) => (/^\d+$/.test(v) ? Number(v) : v);
    out = await mesurer({ ...values, joueurs: nombre(values.joueurs), jours: nombre(values.jours) });
  } catch (e) {
    if (!(e instanceof OptionInvalide) && !String(e?.code).startsWith('ERR_PARSE_ARGS')) throw e;
    process.stderr.write(`${e.message}\n(npm run partie -- --liste donne les profils.)\n`);
    process.exitCode = 2;
    return;
  }
  process.stdout.write(`${JSON.stringify(out, null, 1)}\n`);
  if (out.controle.ecarts > 0) {
    process.stderr.write('Le jeu ne fait pas ce que l\'écran annonce : voir « controle ».\n');
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
