import type { FastifyInstance, FastifyRequest } from 'fastify';

/**
 * L'API, ou une page ? On regarde la route trouvée, pas l'adresse écrite : la même route
 * s'écrit de plusieurs façons dans une adresse.
 */
export function isApiRequest(request: FastifyRequest): boolean {
  return (request.routeOptions.url ?? request.url).startsWith('/v1/');
}

/**
 * En-têtes de sécurité, sur chaque réponse.
 *
 * La CSP est stricte parce que le client s'y prête : aucun script ni style en
 * ligne, tout vient du même domaine. Pas de nonce nécessaire, donc pas de
 * rendu dynamique des pages.
 *
 * Durcissement du 11 octobre (interlude sécurité, après Observatory B+ et
 * l'évaluateur CSP de Google) :
 *  - `default-src 'none'` : tout ce qui n'est pas listé est refusé, y compris
 *    les iframes, les médias et les plugins ; chaque famille est nommée.
 *  - `worker-src 'self'` : le service worker des notifications, explicitement.
 *  - Trusted Types : le navigateur refuse toute chaîne brute dans les puits
 *    d'injection (innerHTML, register du service worker…) qui ne passe pas par
 *    la politique « altiplume » du client — l'injection DOM devient inopérante
 *    même si une faille XSS existait.
 *
 * Une seule origine extérieure, depuis le 17 novembre 2026 : le compteur de visites
 * de Cloudflare (Web Analytics). Cloudflare insère lui-même son script dans les pages
 * qu'il sert ; il ne pose aucun cookie et n'écrit rien dans les puits surveillés par
 * Trusted Types. Il envoie ses mesures à `/cdn-cgi/rum`, sur notre propre domaine
 * (`'self'`), ou à `cloudflareinsights.com`. Le dépôt ne contient ni ce script ni
 * son jeton : en local et en CI, il n'existe pas.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "manifest-src 'self'",
  "worker-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "object-src 'none'",
  "require-trusted-types-for 'script'",
  'trusted-types altiplume',
  'upgrade-insecure-requests',
].join('; ');

export function registerSecurityHeaders(app: FastifyInstance, production: boolean, publicOrigin: string): void {
  /**
   * HTTP → HTTPS. Derrière le tunnel, Cloudflare dit sur quel protocole la
   * personne est arrivée. On ne redirige que si c'est explicitement « http » :
   * si l'en-tête manquait, on ne tournerait pas en rond. Le contrôle de santé
   * (appelé en clair dans le conteneur par la tâche de redéploiement) est exempt.
   */
  app.addHook('onRequest', async (request, reply) => {
    if (!production || request.url === '/healthz') return;
    if (request.headers['x-forwarded-proto'] === 'http') {
      // L'adresse demandée, pas celle qu'une réécriture interne aurait produite. Le nom du
      // site vient de la configuration, jamais de la requête : un visiteur peut l'y écrire.
      const path = request.originalUrl.startsWith('/') ? request.originalUrl : '/';
      return reply.redirect(`${publicOrigin}${path}`, 301);
    }
  });

  app.addHook('onSend', async (request, reply, payload) => {
    reply.header('Content-Security-Policy', CONTENT_SECURITY_POLICY);
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('X-Frame-Options', 'DENY');
    reply.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    reply.header('Permissions-Policy', 'geolocation=(), microphone=(), camera=(), payment=(), usb=()');
    reply.header('Cross-Origin-Opener-Policy', 'same-origin');
    // Une seule exception, étroite : les cartes de partage sont faites pour être
    // affichées ailleurs (un client Mastodon, un blog qui cite le jeu). Rien d'autre
    // ne sort de chez nous — ni page, ni script, ni donnée.
    reply.header('Cross-Origin-Resource-Policy', /^\/partage\/altiplume-(fr|en)\.png$/.test(request.url) ? 'cross-origin' : 'same-origin');
    reply.header('Cross-Origin-Embedder-Policy', 'require-corp');
    // Une réponse de l'API ne se garde nulle part, sauf si sa route dit le contraire : elle
    // peut porter les données d'un joueur.
    if (isApiRequest(request) && !reply.hasHeader('cache-control')) reply.header('Cache-Control', 'no-store');
    // HSTS ne vaut qu'en HTTPS ; une réponse en clair ne doit pas le porter.
    if (production && request.headers['x-forwarded-proto'] !== 'http') {
      reply.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
    return payload;
  });
}
