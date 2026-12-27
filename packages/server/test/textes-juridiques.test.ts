import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TERMS_VERSION } from '../src/auth/validation.ts';

/**
 * Les textes juridiques promettaient une relecture par un professionnel « avant
 * l'ouverture publique », deux mois après cette ouverture. Ils se disaient en
 * « pré-alpha », envoyaient vers une plateforme de litiges fermée, annonçaient qu'on
 * redemanderait l'accord des joueurs (le jeu ne l'a jamais su), et montraient un champ
 * à remplir entre crochets. Corrigé le 27 décembre 2026 ; ceci empêche que ça revienne.
 */
const PAGES = ['mentions-legales', 'cgu', 'confidentialite'] as const;
const LANGUES = ['fr', 'en'] as const;

/** Ce qu'une personne lit dans une langue : l'article, sans ses balises. */
function texte(page: (typeof PAGES)[number], langue: (typeof LANGUES)[number]): string {
  const source = readFileSync(join(import.meta.dirname, `../../client/src/pages/${page}.html`), 'utf8');
  const article = source.split('<article ').find((bloc) => bloc.includes(`data-lang="${langue}"`));
  expect(article, `${page} : pas de texte en « ${langue} »`).toBeDefined();
  // Coupé à chaque « < », chaque morceau commence dans une balise : on garde ce qui la suit.
  return article!.split('<').map((bout) => bout.slice(bout.indexOf('>') + 1)).join('').replace(/\s+/g, ' ');
}

const chaque = PAGES.flatMap((page) => LANGUES.map((langue) => ({ page, langue })));

describe('les textes juridiques', () => {
  it.each(chaque)('$page ($langue) : rien à remplir, et aucune relecture promise pour plus tard', ({ page, langue }) => {
    const t = texte(page, langue);
    expect(t).not.toMatch(/[[\]]/);
    expect(t).not.toMatch(/à compléter|to be completed/i);
    expect(t).not.toMatch(/pré-alpha|pre-alpha/i);
    expect(t).not.toMatch(/sera relu|à faire relire|will be reviewed|to be reviewed/i);
    expect(t).not.toMatch(/ouverture publique|public launch/i);
    expect(t).toContain(langue === 'fr' ? "Ce texte n'a pas été relu par un professionnel du droit." : 'This text has not been reviewed by a legal professional.');
  });

  it('la date en tête des CGU est la version notée à l’inscription, dans les deux langues', () => {
    const date = (locale: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${TERMS_VERSION}T00:00:00Z`));
    expect(texte('cgu', 'fr')).toContain(`Version du ${date('fr-FR').replace(/^1 /, '1er ')}.`);
    expect(texte('cgu', 'en')).toContain(`Version of ${date('en-GB')}.`);
  });

  it('les CGU ne promettent pas de redemander l’accord : rien dans le jeu ne le fait', () => {
    expect(texte('cgu', 'fr')).not.toMatch(/demandé à nouveau|connexion suivante/);
    expect(texte('cgu', 'en')).not.toMatch(/put to you again|next sign-in/);
  });

  it('les CGU n’envoient plus vers la plateforme européenne de litiges, fermée le 20 juillet 2025', () => {
    expect(texte('cgu', 'fr')).not.toMatch(/règlement en ligne des litiges/i);
    expect(texte('cgu', 'en')).not.toMatch(/online dispute resolution/i);
  });

  it('les mentions légales disent, dans les deux langues, qui détient l’adresse postale', () => {
    const [fr, en] = [texte('mentions-legales', 'fr'), texte('mentions-legales', 'en')];
    expect(fr).toMatch(/Adresse postale : elle n'est pas publiée ici\. Cloudflare, Inc\./);
    expect(en).toMatch(/Postal address: not published here\. Cloudflare, Inc\./);
    // « Adresse ci-dessous » : elle y est.
    for (const t of [fr, en]) expect(t.indexOf('101 Townsend St')).toBeGreaterThan(t.indexOf('Cloudflare, Inc.'));
  });
});
