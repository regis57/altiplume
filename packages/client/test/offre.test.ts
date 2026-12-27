import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { awaitedPilot, awaitedPlane, canAfford, HAND_SIZE, planeOffer, secondPlaneHint, type OfferCompany, type OfferWorld } from '../src/offre.ts';

/** Les avions et les zones du monde, tels que le client les reçoit (noms en français). */
const world: OfferWorld = {
  planes: [
    { id: 'grive', runway: 'short' }, { id: 'martinet', runway: 'medium' }, { id: 'heron', runway: 'long' },
    { id: 'sterne', runway: 'water' }, { id: 'pic', runway: 'clearing' },
  ],
  cards: [
    { id: 'o-grive', offer: { type: 'plane', model: 'grive' } }, { id: 'o-pic', offer: { type: 'plane', model: 'pic' } }, { id: 'o-pilote', offer: { type: 'pilot' } }, { id: 'o-pilote-foret', offer: { type: 'pilot' } },
    { id: 'o-fete', offer: { type: 'fete' } }, { id: 'c-lettres-pont' }, { id: 'c-farine' }, { id: 'c-semences' }, { id: 'c-pressoir' },
  ],
  zones: [
    { id: 'runway', levels: [{ level: 1, name: 'Pré fauché', runway: 'short' }, { level: 2, name: 'Piste roulée', runway: 'medium' }, { level: 3, name: 'Grande piste', runway: 'long' }] },
    { id: 'hangar', levels: [{ level: 1, name: 'Porte de travers', planes: 1 }, { level: 2, name: 'Porte neuve, établi', planes: 2 }, { level: 3, name: 'Atelier', planes: 3 }] },
    { id: 'ponton', levels: [{ level: 1, name: 'La rive', seaplanes: 0 }, { level: 2, name: 'Ponton sur la rivière', seaplanes: 1 }] },
  ],
};

/** Le 16 octobre : 818 F, une Grive, tout au premier niveau. */
const alizee: OfferCompany = { francs: 818, planes: [{ model: 'grive' }], pilots: [{ pilot: 'prosper' }], hand: [{ card: 'o-heron' }], zones: {} };

describe("la carte d'un avion dit ce qu'il faut, avant le clic", () => {
  it('le Héron à 5 600 F : ni l\'argent, ni la place, ni la piste ; achat grisé', () => {
    expect(planeOffer(world, alizee, 'heron', 5600)).toEqual({
      seaplane: false, money: false, place: false, runway: false, runwayName: 'Grande piste', canBuy: false, canWait: true, pilot: 'nextDraw', pilotsMissing: 1,
    });
  });

  it("la piste avertit sans bloquer : l'argent et la place suffisent pour acheter", () => {
    const riche = { ...alizee, francs: 6000, zones: { hangar: 2 } };
    expect(planeOffer(world, riche, 'heron', 5600)).toMatchObject({ money: true, place: true, runway: false, canBuy: true });
  });

  it('la Grive d\'occasion : place au hangar à deux places, piste déjà bonne', () => {
    expect(planeOffer(world, { ...alizee, francs: 1500, zones: { hangar: 2 } }, 'grive', 1500))
      .toEqual({ seaplane: false, money: true, place: true, runway: true, runwayName: 'Pré fauché', canBuy: true, canWait: false, pilot: 'nextDraw', pilotsMissing: 1 });
  });

  it("l'hydravion compte les places au ponton, pas au hangar, et ne demande pas de piste", () => {
    expect(planeOffer(world, { ...alizee, francs: 5000 }, 'sterne', 3850)).toMatchObject({ seaplane: true, place: false, runwayName: null, canBuy: false });
    expect(planeOffer(world, { ...alizee, francs: 5000, zones: { ponton: 2 } }, 'sterne', 3850)).toMatchObject({ place: true, runway: true, canBuy: true });
  });
});

/**
 * Les vrais avions et les vrais niveaux du hangar et du ponton : monde-du-cap.json, que
 * `packages/server/test/world.test.ts` tient à jour (les noms de niveau n'y sont pas ;
 * ils ne servent qu'à nommer la piste).
 */
const monde = JSON.parse(readFileSync(new URL('./monde-du-cap.json', import.meta.url), 'utf8')) as {
  planes: { id: string; runway: string }[];
  zones: { id: string; levels: { level: number; cost: number; planes?: number; seaplanes?: number; runway?: string }[] }[];
  cards: { id: string; kind: string; offer: { type: string; model: string; price: number } }[];
};
const vrai: OfferWorld = { planes: monde.planes, cards: world.cards, zones: monde.zones.map((z) => ({ id: z.id, levels: z.levels.map((l) => ({ ...l, name: `niveau ${l.level}` })) })) };

describe("une carte d'avion trop chère peut attendre dans la main, et le dit", () => {
  // Le 31 octobre, l'étude de la progression : garder la carte de la Grive le temps de
  // réunir la somme avance le deuxième avion ; rien ne disait qu'elle pouvait attendre.
  const grive: OfferCompany = { ...alizee, zones: { hangar: 2 }, hand: [{ card: 'o-grive' }] };

  it('818 F pour une Grive à 1 500 F, une place au hangar : trop chère pour l\'instant, elle peut attendre', () => {
    expect(planeOffer(vrai, grive, 'grive', 1500)).toMatchObject({ money: false, place: true, canBuy: false, canWait: true });
  });

  it("ni l'argent ni la place, mais le hangar peut encore grandir : elle peut attendre", () => {
    expect(planeOffer(vrai, { ...grive, zones: {} }, 'grive', 1500)).toMatchObject({ money: false, place: false, canBuy: false, canWait: true });
  });

  it("de quoi l'acheter : rien à attendre, même si la piste manque (elle n'avertit que)", () => {
    expect(planeOffer(vrai, { ...grive, francs: 1500 }, 'grive', 1500)).toMatchObject({ canBuy: true, canWait: false });
    expect(planeOffer(vrai, { ...grive, francs: 6000 }, 'heron', 5600)).toMatchObject({ runway: false, canBuy: true, canWait: false });
  });

  it("le hangar plein, même au bout de ses travaux : un avion cédé fera la place, la carte peut attendre", () => {
    // Jusqu'au 26 décembre, un avion ne se cédait pas : la place ne venait jamais.
    const pleine: OfferCompany = { ...grive, planes: Array.from({ length: 6 }, () => ({ model: 'grive' })), zones: { hangar: 4 } };
    expect(planeOffer(vrai, pleine, 'grive', 1500)).toMatchObject({ money: false, place: false, canWait: true });
    expect(planeOffer(vrai, { ...pleine, francs: 6000 }, 'grive', 1500)).toMatchObject({ money: true, place: false, canBuy: false, canWait: true });
  });

  it("un hydravion attend le ponton ; le double ponton plein, il attend qu'on en cède un", () => {
    expect(planeOffer(vrai, { ...grive, francs: 5000 }, 'sterne', 3850)).toMatchObject({ place: false, canBuy: false, canWait: true });
    const quai: OfferCompany = { ...grive, francs: 5000, planes: [{ model: 'grive' }, { model: 'sterne' }, { model: 'goeland' }], zones: { ponton: 3 } };
    expect(planeOffer(vrai, quai, 'sterne', 3850)).toMatchObject({ place: false, canBuy: false, canWait: true });
  });
});

describe("la carte d'un avion dit qu'il lui faudra un pilote, et d'où il viendra", () => {
  // Le 31 octobre : deux Grives au hangar, un seul pilote, et rien ne le disait.
  const grive = { ...alizee, francs: 1500, zones: { hangar: 2 }, hand: [{ card: 'o-grive' }] };

  it("autant de pilotes que d'avions : il faudra un pilote, qui se présentera au prochain tirage", () => {
    expect(planeOffer(world, grive, 'grive', 1500).pilot).toBe('nextDraw');
  });

  it("une carte d'embauche déjà en main : elle suffit, il n'y a plus qu'à embaucher", () => {
    expect(planeOffer(world, { ...grive, hand: [{ card: 'o-grive' }, { card: 'o-pilote-foret' }] }, 'grive', 1500).pilot).toBe('inHand');
  });

  it("un pilote de plus que d'avions : rien à dire", () => {
    expect(planeOffer(world, { ...grive, pilots: [{ pilot: 'prosper' }, { pilot: 'garance' }] }, 'grive', 1500).pilot).toBeNull();
  });

  it("la main pleine, l'achat libère la place de la carte : le pilote vient au prochain tirage", () => {
    const pleine = { ...grive, hand: [{ card: 'o-grive' }, { card: 'c-lettres-pont' }, { card: 'c-farine' }, { card: 'c-semences' }, { card: 'o-fete' }, { card: 'c-journal' }, { card: 'c-miel' }] };
    expect(pleine.hand).toHaveLength(HAND_SIZE);
    expect(planeOffer(world, pleine, 'grive', 1500).pilot).toBe('nextDraw');
  });

  it("deux Grives, un pilote, et un troisième avion à vendre : il en manquera deux, un par tirage", () => {
    const deux = { ...grive, francs: 6000, planes: [{ model: 'grive' }, { model: 'grive' }], zones: { hangar: 3 } };
    expect(planeOffer(world, deux, 'grive', 1500)).toMatchObject({ canBuy: true, pilot: 'nextDraw', pilotsMissing: 2 });
    expect(planeOffer(world, grive, 'grive', 1500).pilotsMissing).toBe(1);
    expect(planeOffer(world, { ...grive, pilots: [{ pilot: 'prosper' }, { pilot: 'garance' }] }, 'grive', 1500).pilotsMissing).toBe(0);
  });
});

describe('le cap propose le deuxième avion, sa place d\'abord, et dit le pilote qu\'il faudra pour le mener', () => {
  it('un avion, un pilote : le pilote se présentera au tirage qui suit l\'achat', () => {
    expect(secondPlaneHint(world, alizee)?.pilot).toBe('afterPurchase');
  });

  it("le hangar plein : la place à bâtir, à son prix ; bâtie, plus rien à bâtir (la carte de l'avion ne vient qu'ensuite)", () => {
    const prix: OfferWorld = { ...vrai, cards: monde.cards };
    expect(secondPlaneHint(prix, alizee)).toEqual({ pilot: 'afterPurchase', room: 700, price: 1500 });
    expect(secondPlaneHint(prix, { ...alizee, zones: { hangar: 2 } })).toEqual({ pilot: 'afterPurchase', room: 0, price: 1500 });
    // Une Sterne seule ne prend pas de place au hangar.
    expect(secondPlaneHint(prix, { ...alizee, planes: [{ model: 'sterne' }] })?.room).toBe(0);
  });

  it("un avion, une carte d'embauche en main : il n'y a plus qu'à embaucher", () => {
    expect(secondPlaneHint(world, { ...alizee, hand: [{ card: 'c-farine' }, { card: 'o-pilote-foret' }] })?.pilot).toBe('inHand');
  });

  it('un avion, deux pilotes : son pilote est déjà là', () => {
    expect(secondPlaneHint(world, { ...alizee, pilots: [{ pilot: 'prosper' }, { pilot: 'garance' }], hand: [{ card: 'o-pilote' }] })?.pilot).toBe('crew');
  });

  it('deux avions : le cap ne propose plus le deuxième', () => {
    expect(secondPlaneHint(world, { ...alizee, planes: [{ model: 'grive' }, { model: 'grive' }] })).toBeNull();
  });
});

describe("le cap : un avion de plus que de pilotes attend le sien", () => {
  const deuxGrives: OfferCompany = { francs: 289, planes: [{ model: 'grive' }, { model: 'grive' }], pilots: [{ pilot: 'prosper' }], hand: [], zones: { hangar: 2 } };

  it('un pilote se présentera au prochain tirage, si la main a une place', () => {
    expect(awaitedPilot(world, deuxGrives)).toBe('nextDraw');
    expect(awaitedPilot(world, { ...deuxGrives, hand: [{ card: 'c-farine' }, { card: 'c-semences' }, { card: 'c-pressoir' }, { card: 'o-fete' }] })).toBe('nextDraw');
  });

  it("la main pleine : au premier tirage qui y trouvera une place", () => {
    const pleine = [{ card: 'c-lettres-pont' }, { card: 'c-farine' }, { card: 'c-semences' }, { card: 'c-pressoir' }, { card: 'o-fete' }, { card: 'c-journal' }, { card: 'c-miel' }];
    expect(awaitedPilot(world, { ...deuxGrives, hand: pleine })).toBe('handFull');
  });

  it("la carte d'embauche en main : il n'y a plus qu'à embaucher", () => {
    expect(awaitedPilot(world, { ...deuxGrives, hand: [{ card: 'o-pilote' }] })).toBe('inHand');
  });

  it("deux avions, deux pilotes : personne n'attend", () => {
    expect(awaitedPilot(world, { ...deuxGrives, pilots: [{ pilot: 'prosper' }, { pilot: 'garance' }] })).toBeNull();
  });
});

describe("le cap : quand vient l'avion attendu", () => {
  // Deux Grives, deux pilotes, la Forêt ouverte et une place au hangar : le Pic est attendu.
  const pret = { francs: 900, planes: [{ model: 'grive' }, { model: 'grive' }], pilots: [{}, {}], hand: [] as { card: string }[], zones: { hangar: 3 }, awaitedPlanes: ['pic'] };
  const cartes = (n: number) => Array.from({ length: n }, () => ({ card: 'c-farine' }));

  it("au prochain tirage ; à l'un des prochains quand ils sont plusieurs à attendre", () => {
    expect(awaitedPlane(world, pret, 'pic')).toBe('nextDraw');
    expect(awaitedPlane(world, { ...pret, awaitedPlanes: ['pic', 'sterne'] }, 'sterne')).toBe('soon');
    // Celui que le serveur n'attend pas : sa place ou sa piste restent à faire, le cap le dit déjà.
    expect(awaitedPlane(world, pret, 'sterne')).toBeNull();
  });

  it("en main : il n'y a plus qu'à réunir son prix", () => {
    expect(awaitedPlane(world, { ...pret, awaitedPlanes: [], hand: [{ card: 'o-pic' }] }, 'pic')).toBe('inHand');
    expect(awaitedPlane(world, { ...pret, hand: [{ card: 'o-pilote' }] }, 'pic')).toBe('nextDraw');
  });

  it("la main pleine, ou sa dernière place promise au pilote : au premier tirage qui lui en trouve une", () => {
    expect(awaitedPlane(world, { ...pret, hand: cartes(HAND_SIZE) }, 'pic')).toBe('handFull');
    expect(awaitedPlane(world, { ...pret, hand: cartes(HAND_SIZE - 1) }, 'pic')).toBe('nextDraw');
    // Un avion sans pilote : la carte d'embauche passe devant (sim.ts, `drawCards`).
    expect(awaitedPlane(world, { ...pret, pilots: [{}], hand: cartes(HAND_SIZE - 1) }, 'pic')).toBe('handFull');
    expect(awaitedPlane(world, { ...pret, pilots: [{}], hand: cartes(HAND_SIZE - 2) }, 'pic')).toBe('nextDraw');
  });
});

describe('la fête et les imprévus payants : grisés sans les francs, comme le serveur', () => {
  it("« Y aller · 15 F » avec 9 F en caisse : non ; avec 15 F : oui", () => {
    expect(canAfford(9, -15)).toBe(false);
    expect(canAfford(15, -15)).toBe(true);
  });

  it("« Changer la bougie (12 F) » avec 9 F : non ; un choix gratuit ou un gain : toujours", () => {
    expect(canAfford(9, -12)).toBe(false);
    expect(canAfford(0, undefined)).toBe(true);
    expect(canAfford(0, 20)).toBe(true);
  });
});
