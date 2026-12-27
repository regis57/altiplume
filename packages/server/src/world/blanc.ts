/**
 * Le Grand Blanc — la septième et dernière région, au nord de l'Archipel.
 *
 * Une glace sans village visible, et six postes où quelqu'un tient un poêle allumé. Ce
 * qui y décide de l'heure, c'est la tempête (`blizzard`) : une fois sur deux, elle se
 * lève en route, et le poste garde l'équipage au chaud : une demi-heure à l'aller, autant
 * au retour. Le pilote en revient sans fatigue de plus, et de meilleure humeur : on l'a nourri.
 *
 * C'est le pays de Hedda, qui en est descendue pour voir enfin qui reçoit ses lettres,
 * et celui dont Ilias rêve au crayon sur le mur du café. Chaque poste a sa boîte en
 * fer-blanc, où attendent les lettres de ceux qui sont partis plus loin.
 */
import type { Destination, Region } from './types.ts';

export const BLANC: Region = {
  id: 'blanc',
  name: { fr: 'Grand Blanc', en: 'Great White' },
  tagline: { fr: 'Rien sur la carte, et une soupe à chaque escale.', en: 'Nothing on the map, and soup at every stop.' },
  description: {
    fr: "Après la dernière île, la mer devient dure, et on continue. Il n'y a pas de villages, à ce qu'on dit ; il y a six postes, et dans chacun un poêle, une boîte en fer-blanc pour les lettres qui attendent, et quelqu'un qui a entendu votre moteur avant vous. Dans quatre d'entre eux, la tempête se lève une fois sur deux. On vous garde alors au chaud, une demi-heure à l'aller, autant au retour, et votre pilote en revient de bonne humeur.",
    en: "Past the last island the sea goes hard, and you keep going. There are no villages, people say. There are six posts, and in each of them a stove, a tin box for the letters that are waiting, and somebody who heard your engine before you did. At four of them a storm gets up one time in two. Then they keep you in the warm, half an hour on the way out and as much on the way back, and your pilot comes home in good spirits.",
  },
  palette: { sky: '#dfe9f0', ground: '#f2f5f6', accent: '#6f9fbf' },
  route: { requires: 's-archipel', cost: 24 },
};

/**
 * Six postes, de 21,5 à 30 lieues. Le premier est de l'eau, à portée du Goéland, qui a déjà
 * fait tout l'Archipel ; les cinq autres sont de la glace, et seule la Bernache y va.
 */
export const BLANC_DESTINATIONS: readonly Destination[] = [
  {
    id: 'l-eau-libre', region: 'blanc',
    name: { fr: "L'Eau-Libre", en: 'Openwater' },
    description: {
      fr: "Un port au milieu de la glace. Chaque matin, tout le monde sort avec une scie et rouvre le bassin, vingt brasses sur deux cents ; le soir, il s'est refermé. On n'en parle pas comme d'une corvée. C'est là qu'on se dit les nouvelles.",
      en: "A harbour in the middle of the ice. Every morning the whole place comes out with saws and opens the basin again, twenty fathoms by two hundred; by evening it has closed. Nobody speaks of it as a chore. It's where people catch up on the news.",
    },
    distance: 21.5, runway: 'water', hazard: 'seawind', mail: ['parts', 'letters', 'parcels'], firstDeliveryStamps: 3,
  },
  {
    id: 'les-cheminees', region: 'blanc',
    name: { fr: 'Les Cheminées', en: 'Stovepipe' },
    description: {
      fr: "Quatorze tuyaux de poêle qui fument dans une plaine blanche. Le village est dessous. On y entre par le toit, avec une échelle, et l'on ajoute un tuyau quand le ciel a trop donné. Les visiteurs frappent sur la tôle.",
      en: "Fourteen stovepipes smoking in a white plain. The village is underneath. You go in through the roof, by a ladder, and when the sky has been too generous they add a length of pipe. Visitors knock on the tin.",
    },
    distance: 23.4, runway: 'long', hazard: 'blizzard', mail: ['parts', 'parcels', 'letters'], firstDeliveryStamps: 3,
  },
  {
    id: 'la-glaciere', region: 'blanc',
    name: { fr: 'La Glacière', en: 'Icebarrow' },
    description: {
      fr: "On y scie la glace en blocs bleus, rangés sous la sciure par année. Les plus vieux ont trois cents ans. De temps en temps, un bloc a gardé quelque chose : une plume, un bouton, une moufle. Il y a une étagère pour ça, et un cahier de réclamations.",
      en: "Here they saw the ice into blue blocks and stack them under sawdust, by year. The oldest are three hundred. Every so often a block has kept something: a feather, a button, a mitten. There's a shelf for those, and a book to sign if it's yours.",
    },
    distance: 25, runway: 'long', hazard: 'blizzard', mail: ['letters', 'parcels', 'parts'], firstDeliveryStamps: 3,
  },
  {
    id: 'veille-au-loin', region: 'blanc',
    name: { fr: 'Veille-au-Loin', en: 'Farwatch' },
    description: {
      fr: "Une cabane, un mât, deux personnes qui se relaient pour lire le thermomètre toutes les heures. Le temps qu'il fera dans la vallée est écrit ici, trois jours avant, au crayon. Elles n'ont jamais su si quelqu'un s'en servait.",
      en: "A hut, a mast, and two people taking turns to read the thermometer, every hour of the day and night. The weather you'll have in the valley is written down here, three days early, in pencil. They have never known whether anyone uses it.",
    },
    distance: 26.8, runway: 'long', hazard: 'blizzard', mail: ['fragile', 'newspapers', 'letters', 'parcels'], firstDeliveryStamps: 3,
  },
  {
    id: 'la-poste-restante', region: 'blanc',
    name: { fr: 'La Poste-Restante', en: 'Tillcalled' },
    description: {
      fr: "Un seul mur, du sol au plafond, tout en petites boîtes de fer-blanc. C'est ici que finissent les lettres pour ceux qui sont partis plus loin. La postière les époussette le lundi. Elle dit qu'elles ne sont pas perdues : elles sont en avance.",
      en: "One wall, floor to ceiling, all small tin boxes. This is where the letters end up that were meant for people who went further. The postmistress dusts them on Mondays. They aren't lost, she says. They're early.",
    },
    distance: 28.4, runway: 'long', hazard: 'blizzard', mail: ['letters', 'loveletters', 'parcels'], firstDeliveryStamps: 3,
  },
  {
    id: 'la-veilleuse', region: 'blanc',
    name: { fr: 'La Veilleuse', en: 'Rushlight' },
    description: {
      fr: "La dernière maison. Une lampe à la fenêtre, et une femme qui la remplit. Au-delà, personne n'a jamais rien vu, mais de là-bas, on verrait la lampe : c'est pour ça qu'elle est tournée vers le nord. On se pose à sa lueur.",
      en: "The last house. A lamp in the window, and a woman who keeps it filled. Nobody has ever seen anything beyond it, but from out there you would see the lamp, and so it faces north. You land by what spills round the edges.",
    },
    distance: 30, runway: 'long', hazard: 'night', mail: ['parcels', 'letters', 'loveletters'], firstDeliveryStamps: 3,
  },
];
