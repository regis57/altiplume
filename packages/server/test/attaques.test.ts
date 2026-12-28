import { describe, expect, it } from 'vitest';
import { LOGIN_REPLY_MS } from '../src/auth/routes.ts';
import { validateNickname } from '../src/auth/validation.ts';
import { sessionCookie, testApp } from './helpers.ts';

/** La revue du 28 décembre 2026 : dix-huit attaques connues, rejouées contre le serveur. */
const PRODUCTION = { NODE_ENV: 'production', PUBLIC_ORIGIN: 'https://altiplume.com', MAIL_API_KEY: 'factice' };
const VISITOR = { 'cf-connecting-ip': '203.0.113.7' };

async function signedIn() {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', { email: 'zoe@example.org', nickname: 'Zoé', locale: 'fr', ageConfirmed: true, acceptTerms: true });
  const token = t.lastToken();
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token }));
  return { ...t, token, cookie };
}

describe('la redirection vers HTTPS', () => {
  it("ne mène jamais ailleurs que sur le site, quoi que dise la requête", async () => {
    const { app } = await testApp(undefined, PRODUCTION);
    for (const forged of [{ 'x-forwarded-host': 'ailleurs.example' }, { host: 'ailleurs.example' }, {}]) {
      const r = await app.inject({ url: '/aide?a=1', headers: { host: 'altiplume.com', 'x-forwarded-proto': 'http', ...forged } });
      expect(r.statusCode).toBe(301);
      expect(r.headers.location).toBe('https://altiplume.com/aide?a=1');
    }
  });
});

describe('la limite de débit', () => {
  it("compte la même route une seule fois, de quelque façon que l'adresse soit écrite", async () => {
    const { app } = await testApp(undefined, PRODUCTION);
    let served = 0;
    for (let i = 0; i < 300; i += 1) {
      const r = await app.inject({ url: i % 2 ? '/v1/version' : '/%761/version', headers: VISITOR });
      if (r.statusCode === 200) served += 1;
    }
    expect(served).toBe(120);
  });

  it('compte aussi les adresses inconnues', async () => {
    const { app } = await testApp(undefined, PRODUCTION);
    const codes = new Set<number>();
    for (let i = 0; i < 130; i += 1) codes.add((await app.inject({ url: '/v1/rien', headers: VISITOR })).statusCode);
    expect([...codes]).toEqual([404, 429]);
  });
});

describe("les réponses de l'API", () => {
  it("ne se gardent dans aucun cache quand elles portent les données d'un joueur", async () => {
    const { app, cookie } = await signedIn();
    for (const url of ['/v1/account', '/v1/account/export', '/v1/passkeys', '/v1/company']) {
      expect((await app.inject({ url, headers: { cookie } })).headers['cache-control'], url).toBe('no-store');
    }
  });

  it('gardent la règle de leur route quand elle en a une', async () => {
    const { app } = await testApp();
    expect((await app.inject({ url: '/v1/world' })).headers['cache-control']).toBe('no-cache');
    expect((await app.inject({ url: '/healthz' })).headers['cache-control']).toBeUndefined();
  });
});

describe('la connexion', () => {
  it("répond après le même délai, que l'adresse soit inscrite ou non", async () => {
    const t = await signedIn();
    for (const email of ['zoe@example.org', 'inconnue@example.org']) {
      const started = performance.now();
      expect((await t.json('POST', '/v1/auth/login', { email })).statusCode).toBe(202);
      expect(performance.now() - started).toBeGreaterThanOrEqual(LOGIN_REPLY_MS - 1);
    }
  });

  it('un lien déjà utilisé ne sert plus', async () => {
    const t = await signedIn();
    expect((await t.json('POST', '/v1/auth/verify', { token: t.token })).statusCode).toBe(400);
  });

  it('un corps qui vise le prototype des objets est refusé', async () => {
    const { app } = await testApp();
    for (const payload of ['{"email":"a@b.co","__proto__":{"x":1}}', '{"email":"a@b.co","constructor":{"prototype":{"x":1}}}']) {
      const r = await app.inject({ method: 'POST', url: '/v1/auth/login', headers: { 'content-type': 'application/json' }, payload });
      expect(r.statusCode).toBe(400);
    }
    expect(({} as { x?: number }).x).toBeUndefined();
  });
});

describe('les pseudonymes', () => {
  it('refuse ceux qui ne se voient pas', () => {
    for (const name of ['\u3164\u3164\u3164', '\u1160\u1160\u1160', '\uffa0a\uffa0', 'Zo\u3164e']) {
      expect(validateNickname(name), JSON.stringify(name)).toBe('nickname_invalid_chars');
    }
  });

  it("refuse un mot qui mêle des alphabets qui se ressemblent", () => {
    for (const name of ['\u0430ltiplume', 'Altiplum\u0435', '\u0430dmin', 'R\u0435gis', '\u0391ltiplume']) {
      expect(validateNickname(name), JSON.stringify(name)).toBe('nickname_invalid_chars');
    }
  });

  it('refuse un nom réservé écrit avec des lettres qui lui ressemblent', () => {
    for (const name of ['aItiplume', 'a1tiplume', 'Alt\u0131plume', 'adm\u0131n', '\u1d00dmin', '\u0422\u0415\u0410\u041c', '\u03a4\u0395\u0391\u039c', 'Mod\u00e9rateur', 'ADMIN']) {
      expect(validateNickname(name), JSON.stringify(name)).toBe('nickname_reserved');
    }
  });

  it('laisse passer les vrais noms, dans toutes les écritures', () => {
    for (const name of ['Régis', 'Zoé', 'Олег', 'Мария', 'Νίκος', '山田太郎', 'さくら', '김민준', 'محمد', 'Олег Smith', 'Tokyo東京', 'Lili', 'Émilie', 'Iléana', 'Jean-Louis', 'Łukasz', 'Agent 55']) {
      expect(validateNickname(name), name).toBeNull();
    }
  });
});
