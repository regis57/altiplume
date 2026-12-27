/**
 * Les Hauts-Plateaux d'Ocre — la cinquième région, au bout de la route de la forêt.
 *
 * Passé Combe-aux-Rosées, la route des plateaux monte en lacets jusqu'à un col, et
 * derrière le col la terre devient rouge. On y vit perché : un village taillé dans une
 * falaise d'ocre, onze moulins sur un plateau nu, une auberge que tient la mère
 * d'Ilias. L'air y est rare, et les moteurs y peinent ; les gens, eux, ont toujours
 * fait avec le vent.
 *
 * Trois escales sur six n'ont pas de piste du tout : une corniche, un rebord d'herbe
 * au-dessus du vide. Un planeur s'y pose comme un oiseau sur une branche ; un avion à
 * moteur, non.
 */
import type { Destination, Region } from './types.ts';

export const OCRE: Region = {
  id: 'ocre',
  name: { fr: "Hauts-Plateaux d'Ocre", en: 'Ochre Reach' },
  tagline: { fr: "L'air y est rare, et personne ne le gaspille.", en: 'The air is thin up here, and nobody wastes it.' },
  description: {
    fr: "Derrière le col, la terre devient rouge, puis jaune, puis violette quand le soir tombe. On y vit perché : une falaise, onze moulins, une auberge. L'air est si léger que les moteurs s'essoufflent, et trois villages n'ont, pour toute piste, qu'une corniche. Ceux d'ici volent sans moteur depuis toujours : ils attendent le vent, et montent dessus.",
    en: "Beyond the pass the earth turns red, then yellow, then violet as evening comes on. People live perched here: a cliff, eleven windmills, an inn. The air is so thin that engines run short of breath, and three of the villages have nothing but a ledge to land on. They have always flown without engines in these parts: they wait for the wind, and climb aboard.",
  },
  palette: { sky: '#b9a3c4', ground: '#b5673a', accent: '#e0a04a' },
  route: { requires: 's-foret', cost: 18 },
};

/**
 * Six escales, de 9 à 15 lieues. Le bas du col se fait avec les avions de la vallée,
 * s'ils portent assez loin ; les falaises et les moulins, avec le Pic ; les trois
 * corniches demandent le planeur.
 */
export const OCRE_DESTINATIONS: readonly Destination[] = [
  {
    id: 'pied-du-col', region: 'ocre',
    name: { fr: 'Le Pied-du-Col', en: 'Passfoot' },
    description: {
      fr: "Le dernier village avant la montée. On y ferre les mules, on y pèse les sacs, et une vraie piste longe la route. Les muletiers regardent vos avions passer au-dessus des lacets avec l'air de gens qui ont fait le chemin à pied.",
      en: "The last village before the climb. Mules are shod here, bags are weighed, and a proper strip runs along the road. The muleteers watch your planes go over the hairpins with the look of people who have walked every one of them.",
    },
    distance: 9.3, runway: 'medium', hazard: 'ridge', mail: ['letters', 'urgent', 'parcels'], firstDeliveryStamps: 2,
  },
  {
    id: 'roussiere', region: 'ocre',
    name: { fr: 'Roussière', en: 'Ruddlestone' },
    description: {
      fr: "Une falaise rouge, une falaise jaune, et un village taillé entre les deux. On en tire l'ocre qui peint les volets de toute la vallée. Tout le monde y a les mains orange, le chien du receveur aussi, et la piste laisse sa couleur sous vos roues.",
      en: "One red cliff, one yellow cliff, and a village cut in between. The ochre that paints every shutter in the valley is dug here. Everyone has orange hands, the postmaster's dog has orange paws, and the strip leaves its colour on your wheels.",
    },
    distance: 10.2, runway: 'short', hazard: 'altitude', mail: ['ochre', 'parts', 'letters'], firstDeliveryStamps: 2,
  },
  {
    id: 'auberge-du-col', region: 'ocre',
    name: { fr: "L'Auberge du Col", en: 'Highpass Inn' },
    description: {
      fr: "Quatre murs, un toit chargé de pierres, une lampe à la fenêtre qui donne sur le vide. La mère d'Ilias la tient seule. L'été, on y dort à six par chambre ; l'hiver, il n'y passe que le vent, et vous. On se pose sur la corniche, juste avant le potager.",
      en: "Four walls, a roof weighted down with stones, a lamp in the window that looks out over nothing. Ilias's mother runs it alone. In summer they sleep six to a room; in winter only the wind comes by, and you. You land on the ledge, just short of the vegetable patch.",
    },
    distance: 11.2, runway: 'ledge', hazard: 'altitude', mail: ['letters', 'parcels', 'newspapers'], firstDeliveryStamps: 3,
  },
  {
    id: 'champ-des-vents', region: 'ocre',
    name: { fr: 'Le Champ-des-Vents', en: 'Windlow' },
    description: {
      fr: "Onze moulins sur un plateau nu, qui moulent le blé de trois vallées. On les entend de loin, comme une respiration. Les meuniers savent l'heure au bruit des ailes, et le temps du lendemain à celui qu'elles ne font pas.",
      en: "Eleven windmills on a bare plateau, grinding the wheat of three valleys. You hear them from far off, like breathing. The millers tell the hour by the sound of the sails, and tomorrow's weather by the sound they don't make.",
    },
    distance: 12.5, runway: 'short', hazard: 'altitude', mail: ['parts', 'seeds', 'letters'], firstDeliveryStamps: 3,
  },
  {
    id: 'haute-bergerie', region: 'ocre',
    name: { fr: 'La Haute-Bergerie', en: 'Ewelaw' },
    description: {
      fr: "Des murs de pierre sèche, cent et quelques brebis, un rebord d'herbe rase au-dessus du vide. Le berger siffle deux fois quand le rebord est libre. Il faut attendre le deuxième coup : le premier est pour le chien.",
      en: "Dry-stone walls, a hundred-odd sheep, a shelf of cropped grass above the drop. The shepherd whistles twice when the shelf is clear. Wait for the second whistle: the first is for the dog.",
    },
    distance: 13.5, runway: 'ledge', hazard: 'altitude', mail: ['medicine', 'letters', 'parcels'], firstDeliveryStamps: 3,
  },
  {
    id: 'table-aux-etoiles', region: 'ocre',
    name: { fr: 'La Table-aux-Étoiles', en: 'Starledge' },
    description: {
      fr: "Un rocher plat, une coupole de tôle, et trois astronomes qui vivent à l'envers. On n'y allume rien après le coucher du soleil, sinon trois petites lanternes rouges au bord de la corniche. Le reste de la lumière, disent-ils, est déjà pris.",
      en: "A flat rock, a tin dome, and three astronomers who live back to front. Nothing is lit here after sunset but three small red lanterns along the ledge. The rest of the light, they say, is already spoken for.",
    },
    distance: 14.5, runway: 'ledge', hazard: 'night', mail: ['fragile', 'letters', 'urgent'], firstDeliveryStamps: 3,
  },
];
