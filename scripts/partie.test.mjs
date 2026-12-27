import { describe, expect, it } from 'vitest';
import { jouerPartie, mesurer } from './partie.mjs';
import { PROFILS } from './simulation.mjs';

// Le jeu d'un bout à l'autre : un joueur fictif passe par l'API du serveur avec les fonctions de
// la page, de la fondation à la dernière page de l'album. `ecarts` dit où le serveur n'a pas fait
// ce que l'écran annonçait : un refus, un prix, une durée, un retour, un tirage promis (la liste
// est dans partie.mjs). Les bornes de durée sont larges ; si l'une casse, la partie s'est
// allongée : cela se décide, et le tableau du § 4.4 de la Conception se re-mesure.
describe('une partie entière', () => {
  it('vingt minutes chaque soir : les 42 escales ; puis un soir sur deux : les 76 pages', { timeout: 180_000 }, async () => {
    const p = await jouerPartie(0, { profil: PROFILS.soir, jours: 400, album: true, ensuite: 2 });
    expect(p.ecarts.slice(0, 5)).toEqual([]);
    expect(Object.keys(p.routes)).toHaveLength(6);
    expect(p.avions.grive).toBeLessThan(25);
    expect(p.toutLivre).toBeLessThan(160);
    // Fondée un 2 novembre, la compagnie attend la page de l'été jusqu'au 21 juin : 231 jours.
    expect(p.albumComplet).toBeGreaterThanOrEqual(231);
    expect(p.fin).toMatchObject({ manquent: [], pages: 76 });
    // Des contrats urgents livrés à temps, d'autres trop tard : l'écran l'avait dit à chaque fois.
    expect(p.primesManquees).toBeGreaterThan(0);
    expect(p.urgents).toBeGreaterThan(2 * p.primesManquees);
    // Chaque avion a son pilote.
    expect(p.fin.pilotes).toBeGreaterThanOrEqual(p.fin.avions.length);
  });

  it('un matin sur trois et chaque soir, deux mois : l\'écran et le serveur disent la même chose', { timeout: 60_000 }, async () => {
    const p = await jouerPartie(1, { profil: PROFILS.realiste, jours: 60 });
    expect(p.ecarts.slice(0, 5)).toEqual([]);
    expect(p.pages['s-cote']).toBeLessThan(60);
  });

  it('se rejoue au chiffre près, et refuse un profil inconnu', { timeout: 60_000 }, async () => {
    const court = { profil: 'une-heure', joueurs: 2, jours: 10 };
    const a = await mesurer(court);
    expect(await mesurer(court)).toEqual(a);
    expect(a.controle).toEqual({ ecarts: 0, exemples: [] });
    expect(a.regionLivree['Vallées de Brume'].atteint).toBe('2/2');
    expect(a.toutesLesEscales.mediane).toBeNull();
    await expect(mesurer({ profil: 'trois-heures' })).rejects.toThrow(/profil inconnu/);
  });
});
