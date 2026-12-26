/**
 * Le Désert de Verre — la sixième région, au sud des plateaux.
 *
 * Le sable a fondu autrefois et refroidi d'un seul tenant. Tout y est plat, dur et
 * brillant : une piste à perte de vue. Ce qui manque, c'est l'essence. Passé la première
 * escale, il n'y a plus de pompe avant le phare ; on emporte le retour dans un bidon, et
 * le bidon prend la place d'un sac (`dry`), sauf dans un avion qui a un réservoir d'aile.
 *
 * C'est le pays de Teodor, qui note trois chiffres sur sa manche avant chaque vol, et de
 * son frère, qui n'en est jamais revenu. Ce que le frère est devenu, le jeu ne le dit pas ;
 * il y a trois chiffres au crayon dans l'escalier du phare, et personne ne les efface.
 */
import type { Destination, Region } from './types.ts';

export const VERRE: Region = {
  id: 'verre',
  name: { fr: 'Désert de Verre', en: 'Glass Flats' },
  tagline: { fr: 'Le ciel y est deux fois, et la pompe nulle part.', en: 'Twice the sky, and nowhere to fill up.' },
  description: {
    fr: "Au-delà des plateaux, le sable a fondu autrefois, et il a refroidi d'un seul tenant : une plaine de verre où l'on voit ses propres roues monter à sa rencontre. Tout y est piste. Mais dans quatre escales sur six, il n'y a pas d'essence : on emporte le retour dans un bidon, et le bidon prend la place d'un sac. Un réservoir d'aile la rend.",
    en: "Beyond the plateaux the sand melted, long ago, and cooled in a single sheet: a plain of glass where you see your own wheels coming up to meet you. All of it is runway. But four stops out of six have no fuel: you carry your way home in a can, and the can takes up a bag's room. A wing tank gives it back.",
  },
  palette: { sky: '#f3ead2', ground: '#d9c9a0', accent: '#7fb8b2' },
  route: { requires: 's-ocre', cost: 20 },
};

/**
 * Six escales, de 14,8 à 22,6 lieues. La première est à portée du planeur ; les suivantes,
 * du Héron ; les plus lointaines demandent le long-courrier, ou de quoi porter plus loin.
 */
export const VERRE_DESTINATIONS: readonly Destination[] = [
  {
    id: 'derniere-fontaine', region: 'verre',
    name: { fr: 'La Dernière-Fontaine', en: 'Lastwell' },
    description: {
      fr: "Un puits d'un côté de la place, une pompe à essence de l'autre, et entre les deux des palmiers qui penchent. Tout ce qui part vers le verre boit ici. La pompiste demande où vous allez, et remplit un peu plus que ce que vous avez dit.",
      en: "A well on one side of the square, a fuel pump on the other, and some leaning palm trees in between. Everything bound for the glass drinks here. The woman at the pump asks where you're going, and fills a little more than you said.",
    },
    distance: 14.8, runway: 'long', hazard: 'none', mail: ['letters', 'parcels', 'newspapers'], firstDeliveryStamps: 3,
  },
  {
    id: 'la-soufflerie', region: 'verre',
    name: { fr: 'La Soufflerie', en: 'Kilnsand' },
    description: {
      fr: "Six fours, une verrière noire de suie, des souffleurs qui parlent peu parce qu'ils ont besoin de leur air. Les vitres de la vallée et le verre des lanternes des îles viennent d'ici. On refroidit les pièces en les regardant.",
      en: "Six furnaces, a glass roof black with soot, and blowers who say little because they need their breath. The valley's windowpanes and the glass in the Isles' lanterns come from here. The pieces are cooled by watching over them.",
    },
    distance: 15.6, runway: 'long', hazard: 'dry', mail: ['glass', 'fragile', 'parcels', 'letters'], firstDeliveryStamps: 3,
  },
  {
    id: 'grand-miroir', region: 'verre',
    name: { fr: 'Le Grand-Miroir', en: 'Mirrormere' },
    description: {
      fr: "Trois lieues de verre sans un pli. Avant l'aube, douze balayeurs en poussent le sable, pieds nus, pour ne pas le rayer. Quand vous vous posez, un autre avion monte vers vous et vous touchez ses roues.",
      en: "Three leagues of glass without a ripple. Before dawn, twelve sweepers push the sand off it, barefoot so as not to scratch. When you come in to land, another plane rises towards you, and your wheels meet its wheels.",
    },
    distance: 17.4, runway: 'long', hazard: 'dry', mail: ['parts', 'letters', 'parcels'], firstDeliveryStamps: 3,
  },
  {
    id: 'les-ecritoires', region: 'verre',
    name: { fr: 'Les Écritoires', en: 'Etchwell' },
    description: {
      fr: "Des arcades, et sous chaque arcade quelqu'un qui écrit. Ici le papier jaunit en un mois ; les lettres se gravent sur de petites plaques de verre, à la pointe. Elles pèsent leur poids, et aucune ne s'est jamais effacée.",
      en: "Arcades, and under every arch someone writing. Paper turns yellow in a month out here, so letters are scratched onto small panes of glass with a steel point. They weigh a fair bit, and not one of them has ever faded.",
    },
    distance: 18.6, runway: 'long', hazard: 'dry', mail: ['glass', 'letters', 'loveletters'], firstDeliveryStamps: 3,
  },
  {
    id: 'puits-qui-chante', region: 'verre',
    name: { fr: 'Le Puits-qui-Chante', en: 'Hummingwell' },
    description: {
      fr: "Un puits si profond que le vent y tient une note. Les caravanes s'y croisent, s'y échangent des nouvelles et des enfants en visite. Les chameliers accordent leurs luths sur lui ; quand le vent tourne, tout le campement joue faux.",
      en: "A well so deep that the wind holds a note in it. Caravans cross here, and trade news, and visiting children. The camel drivers tune their lutes to it; when the wind shifts, the whole camp plays flat.",
    },
    distance: 20.4, runway: 'long', hazard: 'dry', mail: ['medicine', 'letters', 'seeds', 'parcels'], firstDeliveryStamps: 3,
  },
  {
    id: 'phare-des-sables', region: 'verre',
    name: { fr: 'Le Phare-des-Sables', en: 'Sandlight' },
    description: {
      fr: "Un phare, un vrai, à trois semaines de marche de la mer. On l'a bâti pour les caravanes, et il a sa propre citerne. Dans l'escalier, au crayon, il y a trois chiffres. Le gardien repeint le mur chaque année, et peint autour.",
      en: "A lighthouse, a real one, three weeks' walk from the sea. It was built for the caravans, and it has a fuel tank of its own. In the stairwell, in pencil, there are three numbers. The keeper repaints the wall every year, and paints around them.",
    },
    distance: 22.6, runway: 'long', hazard: 'night', mail: ['letters', 'fragile', 'parts', 'loveletters'], firstDeliveryStamps: 3,
  },
];
