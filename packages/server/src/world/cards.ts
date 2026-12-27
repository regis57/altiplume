/**
 * Les cartes : le moteur de variété du jeu.
 *
 * Quatre par jour, dans une main de sept. Les contrats ont un délai souple :
 * tenu, il rapporte un bonus ; dépassé, il ne coûte rien. Il est large, sauf pour
 * les contrats urgents. Les imprévus se résolvent par un choix. Les opportunités,
 * on les saisit ou on les laisse.
 */
import type { CargoKind, ContractCard, EventCard, OpportunityCard, Season, Text } from './types.ts';

/**
 * Le délai d'un contrat, compté depuis le décollage. En heures, il est large : aucun vol ne le
 * manque. En minutes, le contrat est urgent (27/12/2026, décision de Régis) : l'avion qu'on
 * choisit décide de la prime, et parfois le temps qu'il fait. Son texte dit le même délai.
 */
type Deadline = number | { readonly min: number };

function contract(id: string, destination: string, cargo: CargoKind, bags: number, reward: number, deadline: Deadline, bonus: number, weight: 1 | 2 | 3, title: Text, text: Text): ContractCard {
  const due = typeof deadline === 'number' ? { deadlineMin: deadline * 60 } : { deadlineMin: deadline.min, urgent: true as const };
  return { kind: 'contract', id, destination, cargo, bags, reward, ...due, bonus, weight, title, text };
}

/** Un contrat qui ne se tire qu'en sa saison. */
function seasonal(season: Season, id: string, destination: string, cargo: CargoKind, bags: number, reward: number, deadline: Deadline, bonus: number, weight: 1 | 2 | 3, title: Text, text: Text): ContractCard {
  return { ...contract(id, destination, cargo, bags, reward, deadline, bonus, weight, title, text), season };
}

/**
 * Le fret lourd : plus de sacs qu'aucun avion capable de se poser là-bas n'en porte
 * seul. Il part en convoi — deux avions, deux pilotes, deux salaires — et paie en
 * conséquence. Il peut coller une page d'album, ou en attendre une pour se tirer.
 */
function heavy(id: string, destination: string, cargo: CargoKind, bags: number, reward: number, deadline: Deadline, bonus: number, weight: 1 | 2 | 3, title: Text, text: Text, extra: { stamp?: string; requires?: string } = {}): ContractCard {
  return { ...contract(id, destination, cargo, bags, reward, deadline, bonus, weight, title, text), heavy: true, ...extra };
}

/**
 * La ligne régulière : le sac de Pont-de-Brume part quand on veut, même la main
 * vide. Elle paie peu et n'a pas de bonus — c'est le pain de la compagnie, pas sa
 * fortune — mais elle garantit qu'on peut toujours faire voler quelqu'un.
 */
export const REGULAR_LINE: ContractCard = {
  ...contract('c-ligne-reguliere', 'pont-de-brume', 'letters', 1, 25, 24, 0, 1,
    { fr: 'La ligne régulière', en: 'The regular run' },
    { fr: "Le sac du jour pour Pont-de-Brume. Pas de contrat, pas de prime : la poste avance le salaire et le carburant, et les retient sur le tarif à l'arrivée. Il part quand vous voulez, même la caisse vide.", en: "The day's bag for Mistbridge. No contract, no bonus: the post advances the wage and the fuel, and keeps them back from the fee on arrival. It leaves whenever you like, even with an empty till." }),
  standing: true,
};

/**
 * Ces cartes racontent un jour qui n'arrive qu'une fois : livrées, elles ne reviennent plus. Une
 * chapelle « qui n'a jamais eu de cloche » en recevait jusqu'à trois. Les autres parlent de ce
 * qui recommence : du courrier, des denrées, une pièce qui casse, une noce. Chaque escale garde
 * au moins une de celles-là.
 */
const ONCE: ReadonlySet<string> = new Set([
  'c-pressoir', 'c-chaudiere', 'c-bronze', 'c-cloche',
  'c-ocre-volets', 'c-registre', 'c-axe-moulin', 'c-miroir', 'c-poele',
  'c-corde-puits', 'c-lunettes', 'c-trois-mots', 'c-acacias', 'c-lentille-des-sables', 'c-four',
  'c-laine-rouge', 'c-moufle-gauche', 'c-beau-fixe', 'c-trois-ans', 'c-piano',
]);

export const CONTRACTS: readonly ContractCard[] = ([
  REGULAR_LINE,
  // Pont-de-Brume — le pain quotidien
  contract('c-journal', 'pont-de-brume', 'newspapers', 1, 41, 4, 10, 1,
    { fr: 'Le journal du matin', en: 'The morning paper' },
    { fr: "L'imprimeur de Pont-de-Brume a bouclé tard. Les abonnés de la vallée attendent leur journal avant le café.", en: 'The Mistbridge printer ran late. The valley\'s subscribers want their paper before coffee.' }),
  contract('c-lettres-pont', 'pont-de-brume', 'letters', 2, 53, 12, 10, 1,
    { fr: 'Le sac de la poste', en: 'The post bag' },
    { fr: "Deux sacs de lettres ordinaires pour le bureau de poste. Rien d'urgent, tout attendu.", en: 'Two bags of ordinary letters for the post office. Nothing urgent, everything expected.' }),
  contract('c-colis-pont', 'pont-de-brume', 'parcels', 2, 59, 24, 14, 1,
    { fr: 'Colis du marché', en: 'Market parcels' },
    { fr: "Des commandes passées au marché de samedi : du drap, une horloge, un chapeau. Les gens viendront les chercher au bureau.", en: 'Orders placed at Saturday market: cloth, a clock, a hat. People will come to the office to collect them.' }),
  contract('c-urgent-pont', 'pont-de-brume', 'urgent', 1, 73, 2, 31, 2,
    { fr: 'Pli du notaire', en: 'The notary\'s letter' },
    { fr: "Le notaire de Pont-de-Brume a besoin d'une signature dans les deux heures. Un seul pli, mais il y tient.", en: 'The Mistbridge notary needs a signature within two hours. One letter, but he is adamant.' }),
  // Les Tilleuls — vergers et miel
  contract('c-semences', 'les-tilleuls', 'seeds', 2, 66, 24, 14, 1,
    { fr: 'Sachets de semences', en: 'Seed packets' },
    { fr: "La coopérative des Tilleuls attend ses sachets de semences. Si on les livre avant le prochain jour de pluie, elles seront en terre à temps.", en: 'The Lindenhollow cooperative is waiting for its seed packets. Delivered before the next rain, they\'ll be in the ground in time.' }),
  contract('c-miel', 'les-tilleuls', 'parcels', 1, 59, 12, 10, 1,
    { fr: 'Pots de miel', en: 'Honey jars' },
    { fr: "Douze pots de miel bien calés dans la paille. Le biplan va sentir bon toute la semaine.", en: 'Twelve honey jars packed in straw. The biplane will smell sweet all week.' }),
  contract('c-lettres-tilleuls', 'les-tilleuls', 'letters', 1, 55, 24, 8, 1,
    { fr: 'Courrier du hameau', en: 'Hamlet mail' },
    { fr: "Les Tilleuls n'ont pas de bureau de poste. Leurs lettres passent par vous, et par la boîte en bois clouée au tilleul.", en: 'Lindenhollow has no post office. Their letters go through you, and through the wooden box nailed to the linden tree.' }),
  // Moulin-Gris — brume et farine
  // Fret lourd depuis le 12/10 : trois sacs pleins, et aucun avion qui se pose au moulin n'en porte plus de deux.
  // C'était une carte impossible à livrer depuis la v0.1.
  heavy('c-farine', 'moulin-gris', 'parcels', 3, 175, 24, 31, 1,
    { fr: 'Sacs de farine', en: 'Flour sacks' },
    { fr: "Trois sacs de farine de Moulin-Gris pour la boulangère de Pont-de-Brume, qui n'en veut pas d'autre. Trois sacs pleins : une Grive ordinaire n'en soulève que deux.", en: 'Three sacks of Greymill flour for the Mistbridge baker, who will have no other. Three full sacks: an ordinary Thrush lifts only two.' }),
  contract('c-tissu', 'moulin-gris', 'fragile', 1, 66, 12, 18, 2,
    { fr: 'Le tissu de la mariée', en: 'The bride\'s cloth' },
    { fr: "Un rouleau de tissu brodé pour une noce à Moulin-Gris. Fragile, et attendu avec impatience.", en: 'A roll of embroidered cloth for a wedding in Greymill. Fragile, and impatiently awaited.' }),
  contract('c-meuniers', 'moulin-gris', 'letters', 2, 55, 24, 10, 1,
    { fr: 'Les lettres des meuniers', en: 'The millers\' letters' },
    { fr: "Les meuniers de Moulin-Gris écrivent beaucoup. Deux sacs pleins, et il paraît que c'est une semaine calme.", en: 'The Greymill millers write a great deal. Two full bags, and apparently it\'s a quiet week.' }),
  // Haut-Ferrand — la forge
  contract('c-pieces', 'haut-ferrand', 'parts', 2, 90, 24, 21, 1,
    { fr: 'Pièces pour la forge', en: 'Parts for the forge' },
    { fr: "Le forgeron de Haut-Ferrand a cassé son soufflet. Les pièces sont lourdes, la piste est courte, le vent de travers.", en: 'The Ferncrest blacksmith has broken his bellows. The parts are heavy, the strip is short, the wind is across.' }),
  contract('c-outils', 'haut-ferrand', 'parcels', 2, 80, 36, 14, 1,
    { fr: 'Outils neufs', en: 'New tools' },
    { fr: "Des outils forgés à Haut-Ferrand, pour les fermes de la vallée. On monte à vide, on redescend plein.", en: 'Tools forged in Ferncrest for the valley farms. Up empty, down full.' }),
  contract('c-urgent-ferrand', 'haut-ferrand', 'urgent', 1, 101, { min: 15 }, 35, 2,
    { fr: 'Le télégramme', en: 'The telegram' },
    { fr: "Un télégramme pour Haut-Ferrand, qui n'a pas le télégraphe. Un quart d'heure, dit l'étiquette. Le vent dira le reste.", en: 'A telegram for Ferncrest, which has no telegraph. A quarter of an hour, says the label. The wind will say the rest.' }),
  // Lanterne-du-Val — le soir
  contract('c-amour', 'lanterne-du-val', 'loveletters', 1, 94, 12, 24, 2,
    { fr: "Lettres d'amour", en: 'Love letters' },
    { fr: "Un petit sac, fermé d'un ruban. L'étiquette dit « poste du soir ». Personne ne pose de questions.", en: 'A small bag, tied with a ribbon. The label says "evening post". No one asks questions.' }),
  contract('c-lanternes', 'lanterne-du-val', 'fragile', 2, 101, 24, 18, 1,
    { fr: 'Verres de lanterne', en: 'Lantern glass' },
    { fr: "Des verres de rechange pour les lanternes de la piste. Emballés un par un. Pas de secousses, s'il vous plaît.", en: 'Replacement glass for the strip lanterns. Wrapped one by one. No bumps, please.' }),
  contract('c-poste-soir', 'lanterne-du-val', 'letters', 2, 94, 10, 21, 1,
    { fr: 'La poste du soir', en: 'The evening post' },
    { fr: "Le courrier de Lanterne-du-Val part à la nuit tombée, c'est la tradition. Les lanternes seront allumées pour vous.", en: 'Lanternhollow\'s mail goes out at nightfall, by tradition. The lanterns will be lit for you.' }),
  // Combe-aux-Rosées — le bout de la vallée
  contract('c-medicaments', 'combe-aux-rosees', 'medicine', 1, 156, { min: 30 }, 53, 2,
    { fr: 'Médicaments pour le dispensaire', en: 'Medicine for the clinic' },
    { fr: "Le dispensaire de Combe-aux-Rosées a besoin de sérum. Une demi-heure, et la route des plateaux est coupée. Il n'y a que le ciel.", en: 'The Dewcombe clinic needs serum. Half an hour, and the plateau road is cut. There is only the sky.' }),
  contract('c-nouvelles', 'combe-aux-rosees', 'letters', 3, 146, 48, 21, 1,
    { fr: 'Nouvelles du bout du monde', en: 'News from the end of the world' },
    { fr: "Trois sacs pour Combe-aux-Rosées, qui n'a vu personne depuis dix jours. Les gens y lisent les lettres sur le pas de la porte.", en: 'Three bags for Dewcombe, which has seen no one for ten days. People there read their letters on the doorstep.' }),
  contract('c-urgent-combe', 'combe-aux-rosees', 'urgent', 1, 166, { min: 25 }, 63, 3,
    { fr: 'Le pli du préfet', en: 'The prefect\'s dispatch' },
    { fr: "Un pli cacheté pour le maire de Combe-aux-Rosées. Vingt-cinq minutes. On ne vous dit pas ce qu'il y a dedans ; on vous dit que c'est important.", en: 'A sealed dispatch for the mayor of Dewcombe. Twenty-five minutes. They won\'t tell you what\'s inside; they tell you it matters.' }),
  contract('c-colis-combe', 'combe-aux-rosees', 'parcels', 2, 135, 48, 18, 1,
    { fr: 'Provisions pour la Combe', en: 'Supplies for the Combe' },
    { fr: "Du sel, du café, du fil, des aiguilles. Tout ce qui manque au bout de la vallée quand la route est fermée.", en: 'Salt, coffee, thread, needles. Everything the end of the valley runs out of when the road is closed.' }),
  // ---- Côte de Saline : ne se tirent qu'une fois la route ouverte ----
  // Port-Sel — le port
  contract('c-capitainerie', 'port-sel', 'letters', 2, 160, 24, 24, 1,
    { fr: 'Le sac de la capitainerie', en: "The harbourmaster's bag" },
    { fr: "Deux sacs pour le port : les lettres de toute la Côte, qui passent par la capitainerie avant de prendre le bateau.", en: "Two bags for the harbour: letters for the whole Shore, which pass through the harbourmaster's office before taking the boat." }),
  // Fret lourd depuis le 12/10 (même défaut que la farine : impossible à livrer depuis la v0.2).
  heavy('c-sel-gris', 'port-sel', 'salt', 3, 413, 48, 50, 1,
    { fr: 'Sel pour les quais', en: 'Salt for the quays' },
    { fr: "Trois sacs de sel gris des Œillets à porter au port, où les saleurs de poisson l'attendent. Lourd, et sans aucune urgence.", en: "Three sacks of Panbrook grey salt for the harbour, where the fish-salters are waiting. Heavy, and in no hurry at all." }),
  contract('c-urgent-port', 'port-sel', 'urgent', 1, 188, { min: 35 }, 63, 2,
    { fr: "Le pli de l'armateur", en: "The shipowner's letter" },
    { fr: "Un armateur de Port-Sel doit signer dans les trente-cinq minutes : ensuite la marée baisse, et le bateau part sans sa cargaison. Un seul pli, qui vaut un bateau.", en: 'A Saltharbour shipowner must sign within thirty-five minutes: after that the tide turns, and the boat sails without its cargo. One letter, worth a ship.' }),
  // Les Œillets — les salines
  contract('c-semences-jardin', 'les-oeillets', 'seeds', 2, 170, 36, 21, 1,
    { fr: 'Semences pour les jardins de sel', en: 'Seeds for the salt gardens' },
    { fr: "Les sauniers cultivent des jardins sur les digues, dans de la terre rapportée. Ils commandent leurs graines loin, et attendent.", en: 'The salters grow gardens on the dykes, in carted-in soil. They order their seeds from far away, and wait.' }),
  contract('c-sauniers', 'les-oeillets', 'letters', 2, 180, 24, 21, 1,
    { fr: 'Les lettres des sauniers', en: "The salters' letters" },
    { fr: "Les Œillets n'ont ni bureau ni route carrossable. Les lettres partent par la digue, c'est-à-dire par vous.", en: 'Panbrook has neither post office nor carriage road. Letters leave by the dyke — that is, by you.' }),
  contract('c-fleur-de-sel', 'les-oeillets', 'salt', 1, 191, 12, 41, 2,
    { fr: 'La fleur de sel', en: 'The salt flower' },
    { fr: "De la fleur de sel cueillie à la main sur les œillets, dans des boîtes de bois, pour la table d'un notable de Pont-de-Brume. Elle doit arriver sèche.", en: "Salt flower skimmed by hand off the pans, in wooden boxes, for a Mistbridge notable's table. It must arrive dry." }),
  // Marais-Blanc — les pilotis
  contract('c-dispensaire', 'marais-blanc', 'medicine', 1, 205, { min: 60 }, 63, 2,
    { fr: 'Le dispensaire du marais', en: 'The fen clinic' },
    { fr: "La fièvre des marais est revenue avec la brume. Le dispensaire de Marais-Blanc a besoin de quinine dans l'heure.", en: 'The fen fever has come back with the mist. The Whitefen clinic needs quinine within the hour.' }),
  // Deux sacs depuis le 12/10 : à trois, aucun avion qui se pose au marais ne les portait.
  contract('c-pilotis', 'marais-blanc', 'parcels', 2, 198, 48, 21, 1,
    { fr: 'Colis pour les pilotis', en: 'Parcels for the stilts' },
    { fr: "Des lampes, de la toile cirée, un accordéon. Marais-Blanc commande tout ce qui ne pousse pas dans la vase.", en: 'Lamps, oilcloth, an accordion. Whitefen orders everything that does not grow in mud.' }),
  contract('c-lettres-marais', 'marais-blanc', 'letters', 2, 211, 24, 21, 1,
    { fr: 'Courrier du marais', en: 'Fen mail' },
    { fr: "Deux sacs de lettres, et la brume de sel qui traîne sur la seule terre ferme.", en: 'Two bags of letters, and the salt haze that lingers over the only firm ground.' }),
  // Anse-aux-Goémons — sur l'eau
  contract('c-coquillages', 'anse-aux-goemons', 'shellfish', 2, 226, 8, 53, 1,
    { fr: 'Les coquillages du matin', en: 'The morning shellfish' },
    { fr: "Deux paniers de coquillages pêchés à l'aube, pour la table de Port-Sel. Ils ne supportent pas la journée : on se pose, on charge, on repart.", en: 'Two baskets of shellfish gathered at dawn, for the tables of Saltharbour. They will not keep the day: land, load, leave.' }),
  contract('c-lettres-anse', 'anse-aux-goemons', 'letters', 2, 240, 36, 24, 1,
    { fr: "Le sac de l'anse", en: 'The cove bag' },
    { fr: "Les lettres des ramasseurs de goémon, portées jusqu'à l'hydravion en barque. Le passeur attend que vous soyez posé.", en: "The wrack-gatherers' letters, rowed out to the seaplane. The boatman waits until you are down." }),
  // Phare de Brisant — la lumière
  contract('c-gardiens', 'phare-de-brisant', 'letters', 1, 254, 48, 24, 1,
    { fr: 'Les lettres des gardiens', en: "The keepers' letters" },
    { fr: "Deux gardiens, quinze jours chacun. Leurs lettres sont la seule chose qui monte et descend du phare avec régularité.", en: 'Two keepers, a fortnight each. Their letters are the only thing that goes up and down the lighthouse with any regularity.' }),
  contract('c-lentille', 'phare-de-brisant', 'parts', 2, 271, 12, 70, 3,
    { fr: 'La pièce de la lanterne', en: 'The lantern part' },
    { fr: "Le mécanisme de rotation du phare a cassé. Une pièce forgée à Haut-Ferrand, à poser dans les douze heures, ou la Côte navigue sans lumière.", en: "The lighthouse's turning gear has broken. A part forged in Ferncrest, to fit within twelve hours, or the Shore sails without a light." }),
  // Île Sainte-Ambre — le large
  contract('c-lettres-ile', 'ile-sainte-ambre', 'letters', 3, 285, 48, 28, 1,
    { fr: "Le courrier de l'île", en: 'The island mail' },
    { fr: "Trois sacs pour l'île : tout ce qu'un mois sans bateau a laissé en attente. On vous regarde arriver depuis la chapelle.", en: 'Three bags for the island: everything a month without a boat has left waiting. They watch you come in from the chapel.' }),
  contract('c-amour-ile', 'ile-sainte-ambre', 'loveletters', 1, 305, 12, 63, 2,
    { fr: 'Une lettre pour le large', en: 'A letter for the open sea' },
    { fr: "Une seule enveloppe, cachetée de cire, et quelqu'un à Lanterne-du-Val qui a demandé trois fois si elle était partie.", en: 'A single envelope, sealed with wax, and someone in Lanternhollow who has asked three times whether it has gone.' }),
  // ---- Archipel des Lanternes : ne se tirent qu'une fois la route ouverte ----
  // Île-aux-Fanaux
  contract('c-douze-lanternes', 'ile-aux-fanaux', 'letters', 2, 330, 36, 28, 1,
    { fr: 'Les douze lanternes', en: 'The twelve lanterns' },
    { fr: "Deux sacs pour les douze familles de l'île. Chacune laisse sa lanterne allumée tant que sa lettre n'est pas arrivée.", en: "Two bags for the island's twelve families. Each keeps its lantern lit until its letter has come." }),
  contract('c-amour-fanaux', 'ile-aux-fanaux', 'loveletters', 1, 354, 12, 70, 2,
    { fr: 'La lanterne bleue', en: 'The blue lantern' },
    { fr: "Une lettre pour la maison à la lanterne bleue. On vous a dit de ne pas la donner à quelqu'un d'autre, même si on insiste.", en: 'A letter for the house with the blue lantern. You were told not to hand it to anyone else, however much they insist.' }),
  // Grand-Récif
  contract('c-coquillages-recif', 'grand-recif', 'shellfish', 3, 368, 8, 63, 1,
    { fr: 'La pêche du lagon', en: 'The lagoon catch' },
    { fr: "Trois paniers pêchés à marée basse, pour Port-Sel. Il faut se poser, charger et repartir avant que le lagon se vide.", en: 'Three baskets gathered at low tide, bound for Saltharbour. Land, load and leave before the lagoon empties.' }),
  contract('c-pieces-recif', 'grand-recif', 'parts', 2, 383, 24, 35, 1,
    { fr: 'Le moteur du bateau-poste', en: "The mail boat's engine" },
    { fr: "Le bateau-poste du Récif est en panne. Des pièces de Haut-Ferrand, et tout le village qui attend sur le ponton.", en: "The Reef's mail boat has broken down. Parts from Ferncrest, and the whole village waiting on the jetty." }),
  // Sainte-Lueur
  contract('c-ecole', 'sainte-lueur', 'newspapers', 2, 403, 48, 24, 1,
    { fr: "Les journaux de l'école", en: "The school's newspapers" },
    { fr: "La maîtresse de Sainte-Lueur apprend à lire dans le journal de Pont-de-Brume. Deux sacs, et les enfants qui comptent les hublots.", en: 'The Glimmerkirk schoolmistress teaches reading from the Mistbridge paper. Two bags, and the children counting the portholes.' }),
  contract('c-quinine-lueur', 'sainte-lueur', 'medicine', 1, 424, { min: 75 }, 84, 2,
    { fr: 'La fièvre de Sainte-Lueur', en: 'The Glimmerkirk fever' },
    { fr: "Trois enfants malades, un dispensaire sans quinine, et une heure et quart pour l'y porter. On vise la lanterne de la chapelle.", en: 'Three sick children, a clinic without quinine, and an hour and a quarter to bring it. You aim for the chapel lantern.' }),
  // Le Rocher-Noir
  contract('c-guetteurs', 'le-rocher-noir', 'newspapers', 1, 434, 48, 24, 1,
    { fr: 'Les nouvelles du rocher', en: 'News for the rock' },
    { fr: "Trois guetteurs, un chien, et des journaux vieux d'une semaine qu'ils lisent comme s'ils étaient d'hier.", en: 'Three watchers, a dog, and week-old newspapers they read as if they were from yesterday.' }),
  contract('c-semaphore', 'le-rocher-noir', 'parts', 2, 455, 10, 86, 3,
    { fr: 'Le sémaphore cassé', en: 'The broken semaphore' },
    { fr: "Sans son sémaphore, le Rocher-Noir ne peut plus prévenir des tempêtes. Deux caisses de pièces, avant le prochain grain.", en: 'Without its semaphore, Blackstack can no longer warn of storms. Two crates of parts, before the next squall.' }),
  // Anse-des-Lanternes
  contract('c-poste-minuit', 'anse-des-lanternes', 'letters', 4, 479, 24, 35, 1,
    { fr: 'La poste de minuit', en: 'The midnight post' },
    { fr: "Quatre sacs pour le bureau de l'Anse, ouvert jusqu'à minuit. C'est le gros courrier de l'archipel, et il part de nuit.", en: "Four bags for the Cove's office, open till midnight. It is the Isles' big mail, and it goes at night." }),
  contract('c-lanternes-fragiles', 'anse-des-lanternes', 'fragile', 2, 500, 24, 41, 2,
    { fr: 'Les verres de la fabrique', en: "The works' glass" },
    { fr: "Des verres soufflés pour la fabrique de lanternes, calés dans la paille. Un seul cassé et toute une île reste dans le noir.", en: 'Blown glass for the lantern works, packed in straw. One broken and a whole island stays dark.' }),
  // Île-du-Bout
  contract('c-derniere-ile', 'ile-du-bout', 'letters', 2, 528, 48, 35, 1,
    { fr: 'Le courrier du bout', en: 'Mail for the end' },
    { fr: "Deux sacs pour la dernière île. Après elle, plus personne à qui écrire. Avant elle, tout le monde.", en: 'Two bags for the last island. Beyond it, no one left to write to. Before it, everyone.' }),
  contract('c-lettre-grand-blanc', 'ile-du-bout', 'loveletters', 1, 555, 12, 84, 3,
    { fr: 'Une lettre vers le Grand Blanc', en: 'A letter towards the Great White' },
    { fr: "Une lettre pour quelqu'un parti vers le nord, à laisser à la dernière lanterne. On ne sait pas qui la prendra. On sait qu'elle doit y être.", en: 'A letter for someone gone north, to be left at the last lantern. No one knows who will collect it. Everyone knows it must be there.' }),
  // ---- Forêt de Cuivre : ne se tirent qu'une fois la route ouverte ----
  // Les Charbonnières
  contract('c-charbonniers', 'les-charbonnieres', 'letters', 2, 153, 36, 21, 1,
    { fr: 'Les lettres de la lisière', en: 'Letters for the forest edge' },
    { fr: "Les charbonniers ne quittent pas leurs meules : un feu qu'on laisse est un feu perdu. Leurs lettres arrivent avec la fumée — c'est-à-dire avec vous.", en: 'The charcoal-burners never leave their kilns: a fire left alone is a fire lost. Their letters come in with the smoke — which is to say, with you.' }),
  contract('c-soufflet', 'les-charbonnieres', 'parts', 1, 168, 10, 41, 2,
    { fr: 'Le soufflet fendu', en: 'The split bellows' },
    { fr: "Le grand soufflet de la meule du bas s'est fendu. Une pièce de cuir et de laiton, faite à Haut-Ferrand, avant que la braise s'endorme.", en: 'The big bellows on the lower kiln has split. A part in leather and brass, made in Ferncrest, before the embers go to sleep.' }),
  // Villechaudron
  contract('c-cuivre-mine', 'villechaudron', 'copper', 2, 183, 48, 24, 1,
    { fr: 'Le cuivre de la mine', en: 'Copper from the mine' },
    { fr: "Deux sacs de cuivre en feuilles, sortis de Vert-de-Gris, pour les chaudronniers. La route des charrettes est défoncée depuis l'automne ; le ciel, lui, ne l'est pas.", en: 'Two sacks of copper sheet out of Verdigris, for the smiths. The cart road has been ruined since autumn; the sky has not.' }),
  contract('c-receveur', 'villechaudron', 'urgent', 1, 195, { min: 40 }, 53, 2,
    { fr: 'Le pli du receveur', en: "The postmaster's packet" },
    { fr: "Un pli recommandé pour le receveur de Villechaudron : le cadastre de la forêt, signé à Pont-de-Brume, qu'il attend dans les quarante minutes.", en: 'A registered packet for the Kettleby postmaster: the forest survey, signed at Mistbridge, which he expects within forty minutes.' }),
  // Les Scieries
  contract('c-courroie', 'les-scieries', 'parts', 2, 190, 8, 41, 2,
    { fr: 'La courroie de la grande roue', en: "The big wheel's belt" },
    { fr: "La courroie de la scierie du bas a cédé, et la roue tourne dans le vide. Deux caisses de pièces, et trois scieurs assis sur les planches à vous attendre.", en: "The lower mill's drive belt has snapped, and the wheel is turning for nothing. Two crates of parts, and three sawyers sitting on the planks, waiting for you." }),
  contract('c-scieurs', 'les-scieries', 'letters', 1, 203, 36, 24, 1,
    { fr: 'Le courrier des scieurs', en: "The sawyers' mail" },
    { fr: "Un sac pour la vallée des scieries. On le lit à voix haute pendant la pause, assis sur les grumes, pour ceux à qui personne n'écrit.", en: 'One bag for the sawmill valley. It is read aloud at the break, sitting on the logs, for those nobody writes to.' }),
  // Sonnefeuille
  contract('c-simples', 'sonnefeuille', 'seeds', 2, 213, 48, 24, 1,
    { fr: 'Les graines du jardin des simples', en: 'Seeds for the herb garden' },
    { fr: "Les moines de Sonnefeuille soignent toute la forêt avec leur jardin. Deux sacs de graines, de la sauge à la reine-des-prés.", en: 'The Ringleaf monks doctor the whole forest from their garden. Two bags of seed, from sage to meadowsweet.' }),
  contract('c-cire', 'sonnefeuille', 'fragile', 1, 230, 12, 53, 2,
    { fr: 'La cire pour le moule', en: 'Wax for the mould' },
    { fr: "Pour couler une cloche, on la modèle d'abord en cire. Une caisse de cire d'abeille de Lanterne-du-Val, calée dans le foin, qui ne doit ni chauffer ni geler.", en: 'To cast a bell, you first model it in wax. A crate of Lanternhollow beeswax, packed in hay, that must neither warm up nor freeze.' }),
  // Vert-de-Gris
  contract('c-mineurs', 'vert-de-gris', 'medicine', 1, 240, { min: 60 }, 63, 2,
    { fr: 'La toux des mineurs', en: "The miners' cough" },
    { fr: "La poussière verte finit toujours par entrer dans les poitrines. Le médecin de Villechaudron envoie ce qu'il faut, et il le faut dans l'heure.", en: "The green dust always gets into chests in the end. The Kettleby doctor is sending what's needed, and it's needed within the hour." }),
  contract('c-lampes-mine', 'vert-de-gris', 'parts', 2, 258, 24, 35, 1,
    { fr: 'Les lampes de la mine', en: 'Lamps for the pit' },
    { fr: "Deux caisses de lampes de mineur, des mèches et des verres. Au fond, on ne voit que la lumière qu'on emporte.", en: 'Two crates of miners\' lamps, wicks and glasses. Down there, you only see the light you bring with you.' }),
  // Le Hêtre-Roi
  contract('c-garde', 'le-hetre-roi', 'newspapers', 1, 268, 48, 28, 1,
    { fr: 'Les journaux du garde', en: "The forester's papers" },
    { fr: "Le garde du Hêtre-Roi lit le journal de Pont-de-Brume avec une semaine de retard, et trois jours d'avance sur tout le fond des bois.", en: 'The Kingbeech forester reads the Mistbridge paper a week late, and three days ahead of everyone else in the deep woods.' }),
  contract('c-creux', 'le-hetre-roi', 'loveletters', 1, 290, 12, 70, 3,
    { fr: "Une lettre pour le creux de l'arbre", en: 'A letter for the hollow tree' },
    { fr: "Une lettre à glisser dans le creux du Hêtre-Roi, là où le facteur des bois relevait le courrier le jeudi. Quelqu'un passera la prendre. Personne ne dit qui.", en: 'A letter to slip into the hollow of the King Beech, where the forest postman used to collect on Thursdays. Someone will come by for it. Nobody says who.' }),
  // ---- Hauts-Plateaux d'Ocre : ne se tirent qu'une fois la route ouverte ----
  // Le Pied-du-Col
  contract('c-muletiers', 'pied-du-col', 'letters', 2, 188, 36, 24, 1,
    { fr: 'Le courrier des muletiers', en: "The muleteers' mail" },
    { fr: "Deux sacs de lettres pour ceux qui montent et ceux qui redescendent. Au Pied-du-Col, on trie le courrier par lacet : ceux du douzième sont toujours servis en dernier.", en: "Two bags of letters for those going up and those coming down. At Passfoot they sort the mail by hairpin: the people on the twelfth are always last." }),
  contract('c-sage-femme', 'pied-du-col', 'urgent', 1, 213, { min: 45 }, 55, 2,
    { fr: 'Un mot pour la sage-femme', en: 'Word for the midwife' },
    { fr: "La sage-femme du Pied-du-Col doit monter ce soir, et il lui faut savoir dans quel hameau. Un pli, trois quarts d'heure, et quelqu'un là-haut qui compte les minutes.", en: "The Passfoot midwife has to go up tonight, and she needs to know which hamlet. One letter, three quarters of an hour, and somebody up there counting the minutes." }),
  // Roussière
  contract('c-ocre-volets', 'roussiere', 'ochre', 2, 219, 48, 26, 1,
    { fr: "L'échange des ocres", en: 'The ochre exchange' },
    { fr: "Deux sacs d'ocre rendus par le marchand de couleurs : il voulait du jaune, on lui a livré du rouge. Roussière fera l'échange sans discuter. Lui, il a une façade à peindre avant la noce de sa fille.", en: "Two bags of ochre sent back by the paint merchant: he wanted yellow and was sent red. Ruddlestone will swap it without a word. He has a front to paint before his daughter's wedding." }),
  contract('c-poulie', 'roussiere', 'parts', 1, 235, 10, 58, 2,
    { fr: 'La poulie de la falaise', en: 'The pulley on the cliff' },
    { fr: "Le monte-charge de la falaise rouge a perdu sa poulie. Une pièce de Haut-Ferrand, un seul sac, et quatre carriers coincés au troisième étage avec leur casse-croûte.", en: "The hoist on the red cliff has lost its pulley. One part from Ferncrest, a single bag, and four quarrymen stuck on the third level with their sandwiches." }),
  // L'Auberge du Col
  contract('c-lampe-auberge', 'auberge-du-col', 'parcels', 1, 243, 24, 33, 1,
    { fr: "De l'huile pour la lampe", en: 'Oil for the lamp' },
    { fr: "La lampe de l'auberge ne s'éteint jamais : on la voit du troisième lacet. Un colis d'huile et de mèches, et la mère d'Ilias vous dira que ce n'était pas pressé. C'était pressé.", en: "The lamp at the inn never goes out: you can see it from the third hairpin. A parcel of oil and wicks, and Ilias's mother will tell you there was no hurry. There was." }),
  contract('c-registre', 'auberge-du-col', 'letters', 1, 269, 12, 63, 2,
    { fr: 'La chambre de quelqu\'un', en: "Somebody's room" },
    { fr: "Quelqu'un a dormi à l'auberge il y a vingt ans, et écrit pour demander si la chambre au-dessus du vide existe encore. Il joint une photo, et l'argent de deux nuits.", en: "Someone slept at the inn twenty years ago, and is writing to ask whether the room above the drop is still there. There's a photograph in the envelope, and the money for two nights." }),
  // Le Champ-des-Vents
  contract('c-axe-moulin', 'champ-des-vents', 'parts', 2, 275, 24, 40, 1,
    { fr: "L'axe du septième", en: 'The seventh mill\'s shaft' },
    { fr: "Le septième moulin tourne de travers depuis l'orage. Un axe neuf en deux morceaux, un par sac. Les meuniers disent que les dix autres le font exprès, d'aller plus vite.", en: "The seventh mill has been turning crooked since the storm. A new shaft in two pieces, one to a bag. The millers say the other ten are going faster on purpose." }),
  contract('c-ble-court', 'champ-des-vents', 'seeds', 1, 299, 18, 68, 2,
    { fr: 'Le blé court', en: 'Short-stalk wheat' },
    { fr: "Un sac de semence d'un blé qui ne se couche pas sous le vent. Il vient de la Combe, où il ne sert à rien : là-bas, le vent s'arrête à la porte.", en: "A bag of seed for a wheat that won't lie down in the wind. It comes from Dewcombe, where it's no use to anyone: down there, the wind stops at the door." }),
  // La Haute-Bergerie
  contract('c-remede-brebis', 'haute-bergerie', 'medicine', 1, 305, 8, 75, 2,
    { fr: 'Le remède des brebis', en: 'Physic for the flock' },
    { fr: "Une boîte de remède contre la fièvre des troupeaux, avant que ça passe d'un enclos à l'autre. Le berger a déjà séparé les malades. Il dort avec elles.", en: "A box of physic for sheep fever, before it gets from one pen to the next. The shepherd has already moved the sick ones apart. He's sleeping in with them." }),
  contract('c-lettres-berger', 'haute-bergerie', 'letters', 1, 331, 48, 40, 1,
    { fr: 'Les lettres de la fille du berger', en: "The shepherd's daughter writes" },
    { fr: "Elle est partie apprendre la musique à Pont-de-Brume, et elle écrit chaque semaine. Sept lettres d'un coup, dans un sac trop grand : la route était fermée.", en: "She went down to Mistbridge to learn music, and she writes every week. Seven letters at once, in a bag too big for them: the road was closed." }),
  // La Table-aux-Étoiles
  contract('c-miroir', 'table-aux-etoiles', 'fragile', 1, 345, 24, 78, 2,
    { fr: 'Un miroir pour la coupole', en: 'A mirror for the dome' },
    { fr: "Un miroir grand comme une assiette, poli pendant deux ans par un verrier qui n'en a pas dormi. Il voyage dans la laine. S'il arrive entier, il y aura une étoile de plus.", en: "A mirror the size of a dinner plate, two years in the polishing, by a glassmaker who lost sleep over it. It travels packed in wool. If it gets there whole, there'll be one more star." }),
  contract('c-carnets-nuit', 'table-aux-etoiles', 'letters', 1, 371, 36, 45, 1,
    { fr: 'Les carnets de nuit', en: 'The night notebooks' },
    { fr: "Des carnets neufs, à couverture noire, pour les trois astronomes. Ils y notent ce qu'ils voient ; sur la dernière page, ils notent aussi l'heure de votre passage.", en: "New notebooks with black covers, for the three astronomers. They write down what they see; on the last page, they also write down what time you went over." }),
  // ---- Désert de Verre : ne se tirent qu'une fois la route ouverte ----
  // La Dernière-Fontaine
  contract('c-journaux-fontaine', 'derniere-fontaine', 'newspapers', 1, 355, 36, 45, 1,
    { fr: 'Un mois de nouvelles', en: 'A month of news' },
    { fr: "Un mois de journaux pour la pompiste de la Dernière-Fontaine. Elle les lit dans l'ordre, un par jour, et ne veut pas qu'on lui raconte la suite.", en: "A month of newspapers for the woman at the Lastwell pump. She reads them in order, one a day, and won't be told what happens next." }),
  contract('c-corde-puits', 'derniere-fontaine', 'parcels', 2, 379, 18, 82, 2,
    { fr: 'La corde du puits', en: 'The well rope' },
    { fr: "Quarante brasses de corde neuve, en deux rouleaux. L'ancienne tient encore, dit-on là-bas. On le dit depuis assez longtemps pour que quelqu'un s'inquiète.", en: "Forty fathoms of new rope, in two coils. The old one is still holding, they say. They've been saying it long enough for somebody to worry." }),
  // La Soufflerie
  contract('c-verre-casse', 'la-soufflerie', 'glass', 2, 384, 48, 46, 1,
    { fr: 'Le verre cassé', en: 'Broken glass' },
    { fr: "Tout ce que la vallée a cassé : des vitres, des bocaux, un vase dont personne n'est responsable. À la Soufflerie, on refond tout. Rien n'est perdu, disent-ils : c'est juste entre deux formes.", en: "Everything the valley has broken: windowpanes, jam jars, a vase that nobody did. At Kilnsand they melt it all down. Nothing's lost, they say; it's just between shapes." }),
  contract('c-lunettes', 'la-soufflerie', 'fragile', 1, 410, 12, 88, 2,
    { fr: 'Les lunettes du doyen', en: "The old man's spectacles" },
    { fr: "Le doyen des souffleurs ne voit plus ses bulles. Ses lunettes sont prêtes à Pont-de-Brume. Il a promis d'attendre douze heures ; après, il souffle de mémoire.", en: "The oldest of the blowers can't see his bubbles any more. His spectacles are ready in Mistbridge. He's promised to wait twelve hours; after that, he'll blow from memory." }),
  // Le Grand-Miroir
  contract('c-balais', 'grand-miroir', 'parcels', 2, 448, 48, 52, 1,
    { fr: 'Douze balais neufs', en: 'Twelve new brooms' },
    { fr: "Des balais de genêt, liés à la main aux Tilleuls, parce que la paille raye. Sur la commande, chacun des douze balayeurs a écrit son nom et tracé le tour de sa main.", en: "Broom-twig brooms, tied by hand in Lindenhollow, because straw scratches. On the order, each of the twelve sweepers has signed their name and drawn round their own hand." }),
  contract('c-jour-sans-vent', 'grand-miroir', 'letters', 1, 478, 10, 100, 2,
    { fr: 'Le jour sans vent', en: 'The day without wind' },
    { fr: "On se marie au Grand-Miroir le premier jour sans vent, et c'est peut-être demain. Il manque la réponse du cousin de la vallée. Elle tient en une lettre, et elle dit oui.", en: "At Mirrormere people marry on the first day without wind, and that may be tomorrow. They're still missing the answer from the cousin in the valley. It fits in one letter, and it says yes." }),
  // Les Écritoires
  contract('c-a-recopier', 'les-ecritoires', 'letters', 2, 500, 72, 58, 1,
    { fr: 'À recopier', en: 'To be copied' },
    { fr: "Deux sacs de lettres de famille que le papier est en train de perdre. Aux Écritoires, on les recopiera sur du verre. Une vieille dame du Val a joint un mot : gardez les fautes.", en: "Two bags of family letters that the paper is slowly letting go of. In Etchwell they'll be copied onto glass. An old lady from Lanternhollow has put in a note: keep the spelling mistakes." }),
  contract('c-trois-mots', 'les-ecritoires', 'loveletters', 1, 530, 18, 112, 2,
    { fr: 'Trois mots, deux livres', en: 'Three words, two pounds' },
    { fr: "Il a appris à graver pour lui répondre à sa façon. Trois mots sur une plaque de verre, deux livres, un éclat dans le coin. À porter à plat, et sans lire au travers, même en plein soleil.", en: "He learned to engrave so as to answer her in kind. Three words on a pane of glass, two pounds' weight, a chip in the corner. Carry it flat, and no reading through it, not even in full sun." }),
  // Le Puits-qui-Chante
  contract('c-acacias', 'puits-qui-chante', 'seeds', 3, 570, 72, 66, 1,
    { fr: 'Un bosquet en sacs', en: 'A grove in sacks' },
    { fr: "Trois sacs de graines d'acacia, offerts par la coopérative des Tilleuls. Pour l'ombre, il faudra compter douze ans. La plus vieille du campement a demandé à planter la première.", en: "Three sacks of acacia seed, a present from the Lindenhollow cooperative. The shade will take about twelve years. The oldest woman in the camp has asked to plant the first one." }),
  contract('c-collyre', 'puits-qui-chante', 'medicine', 1, 610, 14, 126, 2,
    { fr: "Contre l'éblouissement", en: 'Against the glare' },
    { fr: "Un sac de collyre pour des yeux qui ont trop regardé le verre. Une goutte le soir, et tout le campement garde les paupières fermées jusqu'à ce que le puits change de note.", en: "A bag of eye drops, for eyes that have looked at the glass too long. One drop in the evening, and then the whole camp keeps its eyes shut until the well changes its note." }),
  // Le Phare-des-Sables
  contract('c-lentille-des-sables', 'phare-des-sables', 'fragile', 3, 665, 48, 76, 1,
    { fr: 'La lentille de rechange', en: 'The spare lens' },
    { fr: "Un quart de lentille par caisse, trois caisses ; le quatrième quart est encore bon. Le gardien l'essuie deux fois par nuit, et demande poliment qu'on n'y mette pas les doigts.", en: "A quarter of a lens to a crate, three crates; the fourth quarter is still good. The keeper wipes it twice a night, and politely asks everyone to keep their fingers off." }),
  contract('c-qui-compte', 'phare-des-sables', 'letters', 1, 715, 24, 145, 2,
    { fr: "De la part de quelqu'un qui compte", en: 'From someone who counts' },
    { fr: "Sur l'enveloppe, au crayon, d'une écriture droite : « Au gardien du phare, de la part de quelqu'un qui compte. » Dans le coin, un chiffre a été effacé avec le pouce.", en: "On the envelope, in pencil, in an upright hand: “To the keeper of the lighthouse, from someone who counts.” In the corner, a number has been rubbed out with a thumb." }),
  // ---- Le fret lourd : deux avions pour un courrier ----
  heavy('c-pressoir', 'les-tilleuls', 'parcels', 3, 188, 48, 38, 2,
    { fr: 'Le pressoir des Tilleuls', en: 'The Lindenhollow press' },
    { fr: "Le pressoir à cidre du hameau a rendu l'âme, la vis cassée net. Le neuf arrive en pièces de Pont-de-Brume : trois caisses, une de trop pour une Grive ordinaire. Le cidrier, lui, compte les jours.", en: "The hamlet's cider press has given out, its screw snapped clean through. The new one comes in pieces from Mistbridge: three crates, one too many for an ordinary Thrush. The cider-maker is counting the days." }),
  heavy('c-chaudiere', 'combe-aux-rosees', 'parcels', 6, 525, 72, 75, 2,
    { fr: 'La chaudière du dispensaire', en: "The clinic's boiler" },
    { fr: "Le dispensaire de Combe-aux-Rosées a passé l'hiver dernier à trois couvertures par lit. La chaudière neuve pèse six sacs. Un Héron n'en porte que cinq, sauf si sa soute a été rallongée : il faudra quelqu'un pour voler à côté de lui.", en: 'The Dewcombe clinic spent last winter at three blankets a bed. The new boiler weighs six bags. A Heron carries five, unless its hold has been lengthened: someone will have to fly alongside it.' }),
  heavy('c-treuil', 'port-sel', 'parcels', 3, 475, 48, 63, 2,
    { fr: 'Le treuil de la capitainerie', en: "The harbourmaster's winch" },
    { fr: "Le treuil qui hisse les barques sur la cale a cassé sa couronne. Une pièce neuve de Haut-Ferrand, en trois caisses de fonte. Le capitaine a déjà calé deux barques sur des tonneaux.", en: 'The winch that hauls boats up the slipway has cracked its crown wheel. A new one from Ferncrest, in three crates of cast iron. The harbourmaster has already propped two boats up on barrels.' }),
  heavy('c-bronze', 'sonnefeuille', 'copper', 3, 650, 72, 88, 2,
    { fr: 'Le bronze de la cloche', en: 'Bronze for the bell' },
    { fr: "Pour la cloche de frère Anselme : du cuivre de Vert-de-Gris et de l'étain de la Côte, en lingots. Trois sacs que seul un Pic peut poser dans le verger — et un Pic, d'ordinaire, n'en porte que deux.", en: "For Brother Anselm's bell: Verdigris copper and tin from the Shore, in ingots. Three bags that only a Woodpecker can set down in the orchard — and a Woodpecker usually carries two." },
    { stamp: 's-fonderie', requires: 's-sonnefeuille' }),
  heavy('c-four', 'la-soufflerie', 'parcels', 5, 1100, 72, 140, 2,
    { fr: 'Le cœur du four', en: 'The heart of the furnace' },
    { fr: "Le plus vieux four de la Soufflerie s'est fendu un jeudi, sans prévenir. Cinq sacs de briques à feu, et le bidon du retour en plus : un Héron n'y suffit pas seul, à moins d'être passé par l'atelier. En attendant, les souffleurs se partagent les cinq autres, et la politesse en souffre.", en: "The oldest furnace at Kilnsand cracked on a Thursday, without warning. Five bags of firebricks, and the can for the way home on top: a Heron can't do it alone, unless it's been through the workshop. Meanwhile the blowers are sharing the other five, and manners are suffering." }),
  // ---- Grand Blanc : ne se tirent qu'une fois la route ouverte ----
  // L'Eau-Libre
  contract('c-lames', 'l-eau-libre', 'parts', 2, 620, 48, 70, 1,
    { fr: 'Des lames pour la glace', en: 'Blades for the ice' },
    { fr: "Deux sacs de lames de scie, affûtées à Haut-Ferrand. Le bassin se referme chaque nuit et on le rouvre chaque matin ; une lame y dure un mois, et une bonne conversation, deux heures.", en: "Two bags of saw blades, sharpened in Ferncrest. The basin closes every night and they open it every morning. A blade lasts a month out there, and a good conversation about two hours." }),
  contract('c-treize-oranges', 'l-eau-libre', 'parcels', 1, 665, 12, 132, 2,
    { fr: 'Treize oranges', en: 'Thirteen oranges' },
    { fr: "Une orange par maison, et il y a douze maisons. La treizième est inscrite sur la commande, sans explication. Le port entier fait semblant de ne pas l'avoir remarquée.", en: "One orange for each house, and there are twelve houses. The thirteenth is down on the order without a word of explanation. The entire harbour is pretending not to have noticed." }),
  // Les Cheminées
  contract('c-un-metre-de-plus', 'les-cheminees', 'parts', 3, 700, 48, 80, 1,
    { fr: 'Un mètre de plus', en: 'One more length' },
    { fr: "Trois sacs de tuyaux de poêle. Le ciel a encore donné, et deux cheminées ne dépassent plus que du chapeau. En attendant, on se signale au village en chantant dans le conduit.", en: "Three bags of stovepipe. The sky has been generous again, and two of the chimneys are showing nothing but their hats. Until it comes, people are making themselves known by singing up the flue." }),
  contract('c-laine-rouge', 'les-cheminees', 'parcels', 1, 750, 14, 148, 2,
    { fr: 'La laine rouge', en: 'The red wool' },
    { fr: "Le village tricote une seule écharpe, de maison en maison, par les tunnels. Elle en est à l'avant-dernière, et il n'y a plus de rouge. Tout le monde a froid au cou, et personne ne veut finir en bleu.", en: "The village is knitting a single scarf, passed from house to house through the tunnels. It has reached the last house but one, and they're out of red. Every neck is cold, and nobody will hear of finishing it in blue." }),
  // La Glacière
  contract('c-soixante-livres', 'la-glaciere', 'parcels', 3, 780, 72, 88, 1,
    { fr: 'Soixante livres de beurre', en: 'Sixty pounds of butter' },
    { fr: "Trois sacs de beurre de Combe-aux-Rosées. À La Glacière, on ne s'est jamais demandé où le ranger. On se demande, en revanche, comment l'étaler.", en: "Three bags of butter from Dewcombe. At Icebarrow nobody has ever had to wonder where to keep it. What they do wonder is how to spread it." }),
  contract('c-moufle-gauche', 'la-glaciere', 'parcels', 1, 825, 16, 158, 2,
    { fr: 'La moufle gauche', en: 'The left mitten' },
    { fr: "Dans un bloc vieux de cent ans, les scieurs ont trouvé une moufle droite, grise, à liseré vert. Ils l'ont dessinée sur une carte postale. Une dame de Lanterne-du-Val a tricoté la gauche.", en: "Inside a block a hundred years old, the sawyers found a right-hand mitten, grey with a green edge. They drew it on a postcard. A lady in Lanternhollow has knitted the left." }),
  // Veille-au-Loin
  contract('c-le-temps-qu-il-a-fait', 'veille-au-loin', 'newspapers', 2, 855, 48, 96, 1,
    { fr: "Le temps qu'il a fait", en: 'The weather we had' },
    { fr: "Deux sacs de vieux journaux de la vallée. Le veilleur ne lit que la météo. Il compare avec son cahier, ligne par ligne, et tient le compte des jours où il a eu raison. Il a demandé qu'on ne l'aide pas.", en: "Two bags of old newspapers from the valley. The watchman only reads the weather. He checks it against his notebook, line by line, and keeps a tally of the days he was right. He has asked not to be helped." }),
  contract('c-beau-fixe', 'veille-au-loin', 'fragile', 1, 910, 14, 172, 2,
    { fr: 'Beau fixe', en: 'Set fair' },
    { fr: "Un baromètre neuf, dans du coton. L'ancien est bloqué sur « beau fixe » depuis onze ans. On ne le jettera pas : les jours de grand vent, c'est lui qu'on va regarder.", en: "A new barometer, packed in cotton wool. The old one has been stuck at “set fair” for eleven years. It won't be thrown away: on days when the wind is really up, that's the one they go and look at." }),
  // La Poste-Restante
  contract('c-boites-neuves', 'la-poste-restante', 'parcels', 3, 935, 72, 106, 1,
    { fr: "Des boîtes d'avance", en: 'Boxes to spare' },
    { fr: "Quarante boîtes en fer-blanc, vides, chacune avec sa fente et son étiquette blanche. La postière aime en avoir d'avance. Elle dit qu'on ne sait jamais qui va se mettre à attendre.", en: "Forty tin boxes, empty, each with its slot and its blank label. The postmistress likes to have some in hand. You never know, she says, who's going to start waiting." }),
  contract('c-trois-ans', 'la-poste-restante', 'letters', 1, 995, 24, 188, 2,
    { fr: "Trois ans et un peu plus loin", en: 'Three years, and a little further' },
    { fr: "Elle a attendu trois ans sous la dernière lanterne, pour quelqu'un parti vers le nord. Personne n'est venu la prendre. Alors, à l'Île-du-Bout, on s'est dit qu'une lettre pouvait aussi faire le chemin.", en: "It waited three years under the last lantern, for someone who had gone north. No one ever came for it. So on Lastholm they decided that a letter could do some of the walking too." }),
  // La Veilleuse
  contract('c-huile-du-nord', 'la-veilleuse', 'parcels', 2, 1015, 72, 116, 1,
    { fr: "L'huile de la fenêtre", en: 'Oil for the window' },
    { fr: "Deux sacs de bidons, pour la lampe tournée vers le nord. Elle brûle un litre par nuit, et la nuit, là-bas, sait prendre son temps. L'huile est offerte par les pêcheurs de Brisant. Ils n'ont pas dit pourquoi.", en: "Two bags of cans, for the lamp that faces north. It burns a litre a night, and up there a night knows how to take its time. The oil is a present from the fishermen at Breaker Light. They didn't say why." }),
  contract('c-on-vous-voit', 'la-veilleuse', 'letters', 1, 1090, 24, 205, 2,
    { fr: 'On vous voit', en: 'We can see you' },
    { fr: "Un sac de cartes postales pour la femme à la lampe, écrites par tous les enfants de l'école des Tilleuls. Vingt-six fois la même phrase : « On vous voit d'ici. » Ce n'est pas vrai du tout. La maîtresse a laissé passer.", en: "A bag of postcards for the woman with the lamp, one from every child at the Lindenhollow school. Twenty-six times the same sentence: “We can see you from here.” It isn't true at all. The teacher let it go." }),
  heavy('c-piano', 'veille-au-loin', 'parcels', 5, 2100, 96, 240, 2,
    { fr: 'Un piano pour deux', en: 'A piano for two' },
    { fr: "Un piano droit, démonté, en cinq sacs, avec la notice et une vis en trop. À Veille-au-Loin, ils se relaient toutes les heures et ne se croisent qu'à la porte ; ils voudraient apprendre le même morceau, chacun sa main. Une Bernache n'y suffit pas seule, à moins d'avoir une soute rallongée.", en: "An upright piano, taken apart, in five bags, with the instructions and one screw too many. At Farwatch they take turns every hour and only ever meet at the door. They'd like to learn the same piece, one hand each. A Brent can't do it alone, unless its hold has been stretched." }),
  heavy('c-cloche', 'sainte-lueur', 'fragile', 6, 1750, 96, 200, 3,
    { fr: 'La cloche de Sainte-Lueur', en: "Glimmerkirk's bell" },
    { fr: "Elle est coulée. Frère Anselme l'a fait sonner une fois dans le verger, une seule, pour savoir. Six sacs de bronze sous une bâche, et une chapelle sur l'eau qui n'a jamais eu de cloche. Il faut deux hydravions, et les enfants le savent déjà.", en: "It is cast. Brother Anselm rang it once in the orchard, just once, to be sure. Six bags of bronze under a tarpaulin, and a chapel on the water that has never had a bell. It takes two seaplanes, and the children already know." },
    { stamp: 's-cloche', requires: 's-fonderie' }),
  heavy('c-poele', 'haute-bergerie', 'parcels', 2, 700, 72, 95, 2,
    { fr: 'Le poêle de la bergerie', en: 'A stove for the sheepfold' },
    { fr: "Un poêle de fonte en deux morceaux, pour que les agneaux naissent au chaud. Deux sacs sur une corniche où un Milan, d'ordinaire, n'en pose qu'un.", en: "A cast-iron stove in two pieces, so that the lambs can be born in the warm. Two bags for a ledge where a Kite, as a rule, sets down only one." }),
  // ---- Les saisons : deux contrats chacune, qui ne se tirent qu'en leur temps ----
  // Printemps
  seasonal('printemps', 'c-greffons', 'les-tilleuls', 'seeds', 1, 59, 24, 15, 2,
    { fr: 'Les greffons des vergers', en: 'Grafts for the orchards' },
    { fr: "Au printemps, Les Tilleuls greffent leurs pommiers. Un sac de rameaux enveloppés de mousse humide, à poser avant qu'ils sèchent.", en: 'In spring, Lindenhollow grafts its apple trees. A bag of scions wrapped in damp moss, to land before they dry out.' }),
  seasonal('printemps', 'c-clochettes', 'lanterne-du-val', 'fragile', 1, 98, 6, 31, 2,
    { fr: 'Un brin de bonheur', en: 'A sprig of luck' },
    { fr: "À Lanterne-du-Val, au printemps, on s'offre des clochettes blanches pour porter bonheur. Une caisse fraîchement cueillie, qui fanera en quelques heures.", en: 'In Lanternhollow, come spring, they give each other little white bells for luck. A freshly picked crate, wilting within hours.' }),
  // Été
  seasonal('ete', 'c-glace', 'port-sel', 'urgent', 1, 175, { min: 40 }, 63, 2,
    { fr: 'La glace des poissonniers', en: "The fishmongers' ice" },
    { fr: "La glacière de Port-Sel est à sec en pleine chaleur. Un pain de glace dans la sciure, qui tient quarante minutes, et toute la pêche du matin qui attend sur le quai.", en: "Saltharbour's ice house has run dry in the heat. A block of ice packed in sawdust, good for forty minutes, and the whole morning's catch waiting on the quay." }),
  seasonal('ete', 'c-cartes-postales', 'ile-sainte-ambre', 'letters', 2, 295, 48, 28, 1,
    { fr: "Les cartes postales de l'été", en: 'Summer postcards' },
    { fr: "L'été, Sainte-Ambre a des visiteurs, et les visiteurs écrivent. Deux sacs de cartes postales : la chapelle, la plage, la chapelle encore.", en: 'In summer Amber Holm has visitors, and visitors write. Two bags of postcards: the chapel, the beach, the chapel again.' }),
  // Automne
  seasonal('automne', 'c-cidre', 'les-tilleuls', 'parcels', 1, 60, 24, 15, 1,
    { fr: 'Les bondes du cidre nouveau', en: 'Bungs for the new cider' },
    { fr: "Le cidre nouveau bout dans les tonneaux des Tilleuls, et il manque des bondes. Un sac de bouchons de chêne, avant que tout déborde.", en: "The new cider is working in the Lindenhollow barrels, and they're short of bungs. A bag of oak stoppers, before it all froths over." }),
  seasonal('automne', 'c-chataignes', 'haut-ferrand', 'parcels', 2, 90, 36, 18, 1,
    { fr: 'Les sacs des châtaignes', en: 'Sacks for the chestnuts' },
    { fr: "Sur la crête, les châtaigniers ont donné d'un coup. Haut-Ferrand demande des sacs de jute, et des lettres de commande pour les vendre en bas.", en: 'Up on the ridge the chestnut trees have dropped all at once. Ferncrest wants jute sacks, and order letters to sell them in the valley.' }),
  // Hiver
  seasonal('hiver', 'c-etrennes', 'pont-de-brume', 'parcels', 1, 58, 48, 13, 1,
    { fr: 'Les étrennes', en: "New Year's gifts" },
    { fr: "À Pont-de-Brume, on s'offre des étrennes tout l'hiver : des oranges, des mitaines, un almanach. Le premier de l'an n'y suffirait pas. La poste en déborde.", en: "In Mistbridge, people give each other New Year's gifts all winter long: oranges, mittens, an almanac. One day would never be enough. The post office is overflowing." }),
  seasonal('hiver', 'c-couvertures', 'combe-aux-rosees', 'medicine', 1, 151, 12, 41, 2,
    { fr: 'Le sirop et les couvertures', en: 'Syrup and blankets' },
    { fr: "L'hiver est long au bout de la vallée, et il s'installe tôt à la Combe. Du sirop contre la toux, et des couvertures pour la salle commune.", en: "Winter is long at the end of the valley, and it settles in early at Dewcombe. Cough syrup, and blankets for the common room." }),
] satisfies ContractCard[]).map((c) => (ONCE.has(c.id) ? { ...c, once: true } : c));

export const EVENTS: readonly EventCard[] = [
  // Tous les imprévus se passent ici, à l'aérodrome de la Croisette, avant un départ :
  // ils bloquent la piste tant qu'on ne les a pas tranchés, et « attendre » la ferme
  // vraiment, le nombre d'heures annoncé. Aucun ne parle d'un vol déjà en l'air, ni
  // d'une heure du jour : ils restent vrais le matin comme le soir (règle du 14/10).
  {
    kind: 'event', id: 'e-brume', weight: 1,
    title: { fr: 'Brume tenace', en: 'Stubborn fog' },
    text: { fr: "La brume ne se lève pas. Du seuil du hangar, on ne voit pas le bout de la piste.", en: "The fog won't lift. From the hangar door you can't see the end of the strip." },
    choices: [
      { id: 'wait', label: { fr: 'Attendre que ça lève (2 h)', en: 'Wait for it to lift (2 h)' }, outcome: { fr: "Deux heures de perdues, un café de gagné. La piste rouvre quand on revoit les tilleuls.", en: 'Two hours lost, one coffee gained. The strip reopens once the lime trees come back into view.' }, effects: { waitHours: 2 } },
      { id: 'go', label: { fr: 'Décoller quand même', en: 'Take off anyway' }, outcome: { fr: "Le pilote partira à l'instinct. Il frôlera les tilleuls, et l'avion le sentira.", en: 'The pilot will go by instinct, brush the lime trees, and the plane will feel it.' }, effects: { wear: 8, morale: -2 } },
    ],
  },
  {
    kind: 'event', id: 'e-vache', weight: 1,
    title: { fr: 'Une vache sur la piste', en: 'A cow on the strip' },
    text: { fr: "La vache du voisin a trouvé la barrière ouverte et décidé que la piste était un pré. Elle n'a pas tort.", en: "The neighbour's cow found the gate open and decided the strip was a meadow. She isn't wrong." },
    choices: [
      { id: 'wait', label: { fr: 'Attendre le fermier (1 h)', en: 'Wait for the farmer (1 h)' }, outcome: { fr: "Le fermier arrive en sifflant, une heure plus tard, avec une tarte aux pommes pour se faire pardonner.", en: 'The farmer turns up whistling an hour later, with an apple tart by way of apology.' }, effects: { waitHours: 1, morale: 2 } },
      { id: 'push', label: { fr: 'La pousser soi-même (1 h)', en: 'Shove her off yourself (1 h)' }, outcome: { fr: "Une heure de palabres avec la vache. Elle finit par partir ; le pilote, lui, a les bottes pleines de boue.", en: 'An hour of negotiation with the cow. She leaves in the end; the pilot is left with boots full of mud.' }, effects: { waitHours: 1, morale: -1 } },
    ],
  },
  {
    kind: 'event', id: 'e-bougie', weight: 1,
    title: { fr: 'Moteur qui tousse', en: 'Coughing engine' },
    text: { fr: "Au point fixe, le moteur rate un temps sur quatre.", en: 'At run-up, the engine misses one beat in four.' },
    choices: [
      { id: 'fix', label: { fr: 'Changer la bougie (12 F)', en: 'Replace the plug (12 F)' }, outcome: { fr: "Une bougie neuve, et le moteur ronronne.", en: 'A new plug, and the engine purrs.' }, effects: { francs: -12 } },
      { id: 'risk', label: { fr: 'Partir comme ça', en: 'Go as it is' }, outcome: { fr: "Ça tiendra. Mais l'avion reviendra fatigué.", en: "It'll hold. But the plane will come back tired." }, effects: { wear: 12 } },
    ],
  },
  {
    kind: 'event', id: 'e-rhume', weight: 1,
    title: { fr: 'Pilote enrhumé', en: 'Pilot with a cold' },
    text: { fr: "Le pilote a le nez rouge et la voix de Moulin-Gris un jour de brume.", en: 'The pilot has a red nose and a voice like Greymill on a foggy day.' },
    choices: [
      { id: 'rest', label: { fr: 'Le laisser au lit (3 h)', en: 'Send them to bed (3 h)' }, outcome: { fr: "Trois heures sous l'édredon, une tisane au thym. Personne ne décolle d'ici là ; le moral remonte.", en: 'Three hours under the eiderdown and a thyme tea. Nobody takes off until then; spirits lift.' }, effects: { waitHours: 3, morale: 3 } },
      { id: 'fly', label: { fr: 'Voler avec un grog', en: 'Fly on a hot toddy' }, outcome: { fr: "La piste est libre : le pilote volera quand vous l'enverrez, grog en poche. Il s'en souviendra.", en: "The strip is clear: the pilot will fly when you send them, toddy in hand. They'll remember it." }, effects: { morale: -3 } },
    ],
  },
  {
    kind: 'event', id: 'e-vent', weight: 1,
    title: { fr: 'Vent de travers', en: 'Crosswind' },
    text: { fr: "Le vent descend de la crête de Haut-Ferrand et prend la piste en travers. La manche à air est à l'horizontale.", en: 'The wind comes down off the Ferncrest ridge and cuts across the strip. The windsock is standing straight out.' },
    choices: [
      { id: 'wait', label: { fr: 'Attendre qu\'il tombe (3 h)', en: 'Wait for it to drop (3 h)' }, outcome: { fr: "Trois heures à regarder la manche à air. Puis elle retombe, et le décollage est de velours.", en: 'Three hours watching the windsock. Then it sags, and the take-off is silk.' }, effects: { waitHours: 3 } },
      { id: 'go', label: { fr: 'Décoller quand même', en: 'Take off anyway' }, outcome: { fr: "Un écart, deux, et une roue à redresser au retour.", en: 'A swerve, then another, and a wheel to straighten when it gets back.' }, effects: { wear: 10 } },
    ],
  },
  {
    kind: 'event', id: 'e-sac', weight: 2,
    title: { fr: 'Un sac en trop', en: 'One bag too many' },
    text: { fr: "Au moment de charger, le receveur vous tend un sac de plus. « Si vous avez la place. »", en: 'As you load up, the postmaster hands you one more bag. "If you have the room."' },
    choices: [
      { id: 'take', label: { fr: 'Le prendre', en: 'Take it' }, outcome: { fr: "Le receveur paie d'avance : quinze francs, et un merci.", en: 'The postmaster pays up front: fifteen francs, and a thank-you.' }, effects: { francs: 15 } },
      { id: 'leave', label: { fr: 'Le laisser pour demain', en: 'Leave it for tomorrow' }, outcome: { fr: "Il attendra. Le receveur hausse les épaules, sans rancune.", en: 'It will wait. The postmaster shrugs, no hard feelings.' }, effects: {} },
    ],
  },
  {
    kind: 'event', id: 'e-pluie', weight: 1,
    title: { fr: 'Averse', en: 'Downpour' },
    text: { fr: "Une averse s'abat sur la piste au moment de partir. Le courrier est sous la bâche, le pilote non.", en: "A downpour hits the strip just as you're about to leave. The mail is under the tarpaulin; the pilot isn't." },
    choices: [
      { id: 'shelter', label: { fr: 'Attendre sous l\'auvent (1 h)', en: 'Wait under the awning (1 h)' }, outcome: { fr: "Une heure sous l'auvent du hangar, avec du cidre des Tilleuls. Personne ne se plaint.", en: 'An hour under the hangar awning with Lindenhollow cider. Nobody complains.' }, effects: { waitHours: 1, morale: 1 } },
      { id: 'go', label: { fr: 'Partir trempé', en: 'Go wet through' }, outcome: { fr: "Le courrier partira à l'heure. Le pilote éternuera pendant deux jours.", en: 'The mail will leave on time. The pilot will sneeze for two days.' }, effects: { morale: -2 } },
    ],
  },
  {
    kind: 'event', id: 'e-bac', weight: 1,
    title: { fr: 'Le bac est en grève', en: 'The ferry is on strike' },
    text: { fr: "Le passeur de Pont-de-Brume ne passe plus. Toute la vallée voudrait voler aujourd'hui, et le pharmacien est déjà au bout du chemin.", en: "The Mistbridge ferryman has stopped running. The whole valley wants to fly today, and the pharmacist is already at the end of the lane." },
    choices: [
      { id: 'raise', label: { fr: 'Le prendre en passager (+20 F, 1 h)', en: 'Take him as a passenger (+20 F, 1 h)' }, outcome: { fr: "Le temps qu'il monte avec sa sacoche et qu'on fasse de la place : une heure. Il paie en liquide et en sirop.", en: 'By the time he climbs in with his satchel and room is made: an hour. He pays in cash and cough syrup.' }, effects: { francs: 20, waitHours: 1 } },
      { id: 'mail', label: { fr: 'Rester au courrier', en: 'Stick to the mail' }, outcome: { fr: "Le courrier d'abord. C'est écrit sur les sacs.", en: "The mail comes first. It says so on the bags." }, effects: { morale: 1 } },
    ],
  },
  {
    kind: 'event', id: 'e-citerne', weight: 1,
    title: { fr: 'La citerne en retard', en: 'The fuel cart is late' },
    text: { fr: "La charrette du carburant aurait dû passer depuis longtemps. Le réservoir de l'aérodrome sonne creux.", en: "The fuel cart should have been here long ago. The aerodrome tank sounds hollow." },
    choices: [
      { id: 'wait', label: { fr: 'L\'attendre (2 h)', en: 'Wait for it (2 h)' }, outcome: { fr: "Deux heures. Le charretier s'excuse : une roue, un fossé, un cheval têtu.", en: 'Two hours. The carter apologises: a wheel, a ditch, a stubborn horse.' }, effects: { waitHours: 2 } },
      { id: 'buy', label: { fr: 'Acheter au garage du village (10 F)', en: 'Buy from the village garage (10 F)' }, outcome: { fr: "Plus cher, mais tout de suite. Le garagiste remplit les bidons en parlant de sa sœur à Moulin-Gris.", en: 'Dearer, but straight away. The garage man fills the cans while talking about his sister in Greymill.' }, effects: { francs: -10 } },
    ],
  },
  {
    kind: 'event', id: 'e-lettre-perdue', weight: 2,
    title: { fr: 'Une lettre sans adresse', en: 'A letter with no address' },
    text: { fr: "Au tri, une enveloppe sans nom ni village. Juste « à celle qui attend ».", en: 'In the sorting, an envelope with no name and no village. Just "to the one who is waiting".' },
    choices: [
      { id: 'ask', label: { fr: 'Demander au village (1 h)', en: 'Ask in the village (1 h)' }, outcome: { fr: "Une heure de porte en porte. Une vieille dame la prend sans un mot et vous serre la main longtemps. Un cachet pour l'album.", en: 'An hour from door to door. An old woman takes it without a word and holds your hand a long time. A stamp for the album.' }, effects: { waitHours: 1, stamps: 1 } },
      { id: 'return', label: { fr: 'La rapporter au bureau', en: 'Take it back to the office' }, outcome: { fr: "La poste la gardera. Quelqu'un la réclamera peut-être.", en: 'The post office will keep it. Someone may claim it.' }, effects: {} },
    ],
  },
  {
    kind: 'event', id: 'e-grain', weight: 1, region: 'saline', needsSeaplane: true,
    title: { fr: 'Un grain annoncé', en: 'A squall on the way' },
    text: { fr: "Le télégraphe de Port-Sel annonce un grain sur la Côte, et le baromètre du hangar dégringole. On ne part pas vers la mer, ou on part vite.", en: 'The Saltharbour telegraph warns of a squall along the Shore, and the hangar barometer is falling fast. Either you stay off the sea, or you go now.' },
    choices: [
      { id: 'wait', label: { fr: 'Le laisser passer (2 h)', en: 'Let it blow over (2 h)' }, outcome: { fr: "Deux heures à regarder la pluie marcher sur la rivière. Le courrier partira sec.", en: 'Two hours watching the rain walk along the river. The mail will leave dry.' }, effects: { waitHours: 2, morale: 1 } },
      { id: 'dash', label: { fr: 'Partir avant le grain', en: 'Beat the squall' }, outcome: { fr: "Le pilote décollera dans la première rafale. Les flotteurs prendront une vague, et le moteur du sel.", en: 'The pilot will take off into the first gust. The floats will take a wave, and the engine some salt.' }, effects: { wear: 8, morale: -1 } },
    ],
  },
  {
    kind: 'event', id: 'e-maree', weight: 2, region: 'saline', needsSeaplane: true,
    title: { fr: 'Basses eaux', en: 'Low water' },
    text: { fr: "La rivière a baissé. Au bout du ponton, la coque touche la vase.", en: 'The river has dropped. At the end of the pontoon, the hull is touching mud.' },
    choices: [
      { id: 'tide', label: { fr: 'Attendre que l\'eau remonte (3 h)', en: 'Wait for the water to rise (3 h)' }, outcome: { fr: "Trois heures. Le passeur raconte les naufrages du siècle dernier, et l'eau revient.", en: "Three hours. The ferryman tells of last century's wrecks, and the water comes back." }, effects: { waitHours: 3, morale: 1 } },
      { id: 'walk', label: { fr: 'Faire tirer la coque (10 F)', en: 'Have the hull hauled out (10 F)' }, outcome: { fr: "Deux gars du village, des cordes, des bottes louées. L'hydravion flotte ; les bottes ne reviennent pas.", en: 'Two lads from the village, ropes, hired boots. The seaplane floats; the boots never come back.' }, effects: { francs: -10 } },
    ],
  },
  {
    kind: 'event', id: 'e-lanterne-eteinte', weight: 1, region: 'archipel',
    title: { fr: 'La lanterne du ponton', en: 'The pontoon lantern' },
    text: { fr: "La lanterne qu'on accroche au ponton a le verre fendu. Sans elle, personne ne rentrera des îles après la tombée du jour.", en: "The glass has cracked on the lantern we hang from the pontoon. Without it, nobody will find their way back from the Isles after dark." },
    choices: [
      { id: 'moon', label: { fr: 'Faire changer le verre (12 F)', en: 'Have the glass replaced (12 F)' }, outcome: { fr: "Le chaudronnier de Pont-de-Brume a un verre de rechange, et une opinion sur tout.", en: 'The Mistbridge tinsmith has a spare glass, and an opinion on everything.' }, effects: { francs: -12 } },
      { id: 'wait', label: { fr: 'Le réparer soi-même (3 h)', en: 'Fix it yourselves (3 h)' }, outcome: { fr: "Trois heures, du mastic et de la patience. La lanterne tient ; les pilotes en sont fiers.", en: 'Three hours, putty and patience. The lantern holds; the pilots are proud of it.' }, effects: { waitHours: 3, morale: 1 } },
    ],
  },
  {
    kind: 'event', id: 'e-fete-lanternes', weight: 2, region: 'archipel',
    title: { fr: 'L\'invitation des îles', en: 'An invitation from the Isles' },
    text: { fr: "Un mot est arrivé avec le courrier : les îles fêtent leurs lanternes, et les pilotes sont invités sur chaque ponton.", en: 'A note came with the mail: the Isles are holding their lantern festival, and the pilots are invited to every jetty.' },
    choices: [
      { id: 'stay', label: { fr: 'Fermer pour la fête (8 h)', en: 'Close for the festival (8 h)' }, outcome: { fr: "On ferme la piste et on y va. Huit heures de musique sur l'eau ; personne ne le regrettera.", en: "The strip closes and everyone goes. Eight hours of music on the water; nobody will regret it." }, effects: { waitHours: 8, morale: 4 } },
      { id: 'mail', label: { fr: 'Le courrier d\'abord', en: 'The mail comes first' }, outcome: { fr: "On envoie un mot et des vœux. Les pilotes soupirent, un peu.", en: 'A note and good wishes go back instead. The pilots sigh, a little.' }, effects: { morale: -1 } },
    ],
  },
  {
    kind: 'event', id: 'e-giboulees', weight: 1, season: 'printemps',
    title: { fr: 'Les giboulées', en: 'Sunshine and showers' },
    text: { fr: "Soleil, grêle, soleil, averse : le ciel change d'avis toutes les dix minutes. La manche à air ne sait plus où se mettre.", en: "Sun, hail, sun, rain: the sky changes its mind every ten minutes. The windsock doesn't know which way to point." },
    choices: [
      { id: 'wait', label: { fr: 'Attendre une éclaircie (1 h)', en: 'Wait for a clear spell (1 h)' }, outcome: { fr: "Une heure sous l'auvent du hangar, à compter les grêlons. L'éclaircie vient ; l'arc-en-ciel aussi.", en: 'An hour under the hangar awning counting hailstones. The clear spell comes; so does the rainbow.' }, effects: { waitHours: 1, morale: 1 } },
      { id: 'go', label: { fr: 'Passer entre deux', en: 'Slip through a gap' }, outcome: { fr: "Le pilote partira dans le soleil et trouvera la grêle plus loin. L'entoilage prendra quelques coups.", en: 'The pilot will leave in sunshine and meet hail on the way. The fabric will take a few knocks.' }, effects: { wear: 4 } },
    ],
  },
  {
    kind: 'event', id: 'e-orage-ete', weight: 1, season: 'ete',
    title: { fr: "L'orage de chaleur", en: 'Heat storm' },
    text: { fr: "Après trois jours de chaleur, un orage monte derrière la crête : un mur gris, des éclairs sans bruit encore.", en: 'After three days of heat, a storm is building behind the ridge: a grey wall, lightning still silent.' },
    choices: [
      { id: 'wait', label: { fr: 'Le laisser passer (2 h)', en: 'Let it pass (2 h)' }, outcome: { fr: "Deux heures de pluie chaude sur la tôle. Après, l'air sent l'herbe coupée et tout le monde respire.", en: 'Two hours of warm rain on the tin roof. Afterwards the air smells of cut grass and everyone breathes again.' }, effects: { waitHours: 2, morale: 1 } },
      { id: 'go', label: { fr: 'Partir devant', en: 'Go ahead of it' }, outcome: { fr: "Le pilote filera avant le front ; la turbulence le rattrapera au retour, et il rentrera secoué.", en: 'The pilot will race ahead of the front; the turbulence will catch up on the way back, and they will come home shaken.' }, effects: { wear: 6, morale: -1 } },
    ],
  },
  {
    kind: 'event', id: 'e-feuilles', weight: 1, season: 'automne',
    title: { fr: 'Les feuilles sur la piste', en: 'Leaves on the strip' },
    text: { fr: "Le vent a couvert la piste de feuilles mouillées. Ça glisse comme du savon.", en: 'The wind has covered the strip in wet leaves. It is as slippery as soap.' },
    choices: [
      { id: 'rake', label: { fr: 'Ratisser (8 F)', en: 'Rake it (8 F)' }, outcome: { fr: "Deux gamins du village ratissent pour huit francs et un tour de hangar. La piste est nette.", en: 'Two village children rake for eight francs and a look round the hangar. The strip is clear.' }, effects: { francs: -8 } },
      { id: 'go', label: { fr: 'Décoller quand même', en: 'Take off anyway' }, outcome: { fr: "L'avion partira en crabe sur dix mètres avant de mordre. Le train souffrira.", en: 'The plane will crab ten metres before it bites. The undercarriage will suffer.' }, effects: { wear: 5 } },
    ],
  },
  {
    kind: 'event', id: 'e-neige', weight: 1, season: 'hiver',
    title: { fr: 'La neige sur la piste', en: 'Snow on the strip' },
    text: { fr: "La neige a tout recouvert. La piste n'est plus qu'une page blanche, et les pierres de balisage ont disparu.", en: 'Snow has covered everything. The strip is a blank page, and the marker stones have vanished.' },
    choices: [
      { id: 'shovel', label: { fr: 'Faire déblayer (15 F)', en: 'Have it cleared (15 F)' }, outcome: { fr: "Le cantonnier vient avec son cheval et sa lame. Une bande nette, et un bol de soupe au café pour lui.", en: 'The roadman comes with his horse and blade. One clean strip, and a bowl of soup at the café for him.' }, effects: { francs: -15 } },
      { id: 'wait', label: { fr: 'Attendre le redoux (3 h)', en: 'Wait for the thaw (3 h)' }, outcome: { fr: "Trois heures au coin du poêle. Le soleil fait le travail, et les pilotes jouent aux cartes.", en: 'Three hours by the stove. The sun does the work, and the pilots play cards.' }, effects: { waitHours: 3, morale: 1 } },
    ],
  },
  {
    kind: 'event', id: 'e-hetre-couche', weight: 1, region: 'cuivre',
    title: { fr: 'Un hêtre en travers', en: 'A beech across the strip' },
    text: { fr: "Un hêtre de la Forêt de Cuivre, tombé du chargement de bois, barre le bout de la piste. Le tronc est plus gros qu'un tonneau.", en: "A Copperwood beech, fallen off the timber load, blocks the end of the strip. The trunk is thicker than a barrel." },
    choices: [
      { id: 'saw', label: { fr: 'Payer les scieurs (18 F)', en: 'Pay the sawyers (18 F)' }, outcome: { fr: "Ils descendent des Scieries avec le passe-partout. Le temps d'un café, la piste est libre et le bois déjà vendu.", en: 'They come down from Millhurst with the crosscut saw. Before the coffee is cold, the strip is clear and the timber already sold.' }, effects: { francs: -18 } },
      { id: 'wait', label: { fr: 'Attendre le débardeur (3 h)', en: 'Wait for the logger (3 h)' }, outcome: { fr: "Le cheval du débardeur arrive à son pas. Trois heures, et une leçon sur la façon de tirer un tronc sans le fâcher.", en: "The logger's horse arrives at its own pace. Three hours, and a lesson in how to pull a trunk without upsetting it." }, effects: { waitHours: 3, morale: 1 } },
    ],
  },
  {
    kind: 'event', id: 'e-sous-bois', weight: 2, region: 'cuivre',
    title: { fr: "L'humidité des sous-bois", en: 'Damp from the woods' },
    text: { fr: "L'humidité de la forêt est descendue jusqu'à la Croisette, et elle est passée sous la porte du hangar. Le moteur tousse comme un charbonnier.", en: "The damp of the woods has come all the way down to Crosslet, and in under the hangar door. Now the engine is coughing like a charcoal-burner." },
    choices: [
      { id: 'dry', label: { fr: 'Le sécher au poêle (12 F)', en: 'Dry it by the stove (12 F)' }, outcome: { fr: "Douze francs de bois dans le poêle. Le moteur repart, tiède et content.", en: 'Twelve francs of firewood by the stove. The engine starts again, warm and content.' }, effects: { francs: -12 } },
      { id: 'go', label: { fr: 'Partir quand même', en: 'Go anyway' }, outcome: { fr: "Il crachera, il hésitera, il prendra. Il faudra regarder les bougies de près.", en: 'It will spit, hesitate, catch. The plugs will need a close look.' }, effects: { wear: 8 } },
    ],
  },
  {
    kind: 'event', id: 'e-poussiere-rouge', weight: 1, region: 'ocre',
    title: { fr: 'La poussière rouge', en: 'Red dust' },
    text: { fr: "Le vent des plateaux est passé par ici : l'avion est orange jusqu'au poste de pilotage. Il y a de l'ocre dans les filtres, dans les gants, et dans le sucrier du café.", en: "The wind off the plateaux has been through here: the plane is orange all the way into the cockpit. There's ochre in the filters, in the gloves, and in the café sugar bowl." },
    choices: [
      { id: 'clean', label: { fr: 'Faire laver les filtres (14 F)', en: 'Have the filters washed (14 F)' }, outcome: { fr: "Quatorze francs de savon noir et deux seaux d'eau. L'eau de rinçage a repeint le bas de la porte.", en: 'Fourteen francs of soft soap and two buckets of water. The rinsing water has repainted the bottom of the door.' }, effects: { francs: -14 } },
      { id: 'go', label: { fr: 'Souffler dessus et partir', en: 'Blow on them and go' }, outcome: { fr: "Un nuage rouge, trois éternuements. L'avion volera ; il grincera un peu.", en: 'A red cloud, three sneezes. The plane will fly; it will grate a little.' }, effects: { wear: 9 } },
    ],
  },
  {
    kind: 'event', id: 'e-mules', weight: 2, region: 'ocre',
    title: { fr: 'Les mules du col', en: 'Mules from the pass' },
    text: { fr: "Un train de mules descendu des plateaux s'est arrêté au bout de la piste. L'herbe y est meilleure que là-haut, et la première a décidé que c'était l'étape.", en: "A mule train down from the plateaux has stopped at the end of the strip. The grass is better than up there, and the lead mule has decided this is where they camp." },
    choices: [
      { id: 'wait', label: { fr: 'Les laisser brouter (2 h)', en: 'Let them graze (2 h)' }, outcome: { fr: "Deux heures d'herbe et de nouvelles du col. Le muletier laisse un fromage sur la barrière, sans rien dire.", en: 'Two hours of grass and news from the pass. The muleteer leaves a cheese on the gate and says nothing about it.' }, effects: { waitHours: 2, morale: 1 } },
      { id: 'oats', label: { fr: "Acheter de l'avoine (10 F)", en: 'Buy some oats (10 F)' }, outcome: { fr: "On pose le seau à l'autre bout du pré. La première mule réfléchit, puis elle y va, et les onze autres avec.", en: 'The bucket goes down at the far end of the field. The lead mule thinks it over, then goes, and the other eleven go with her.' }, effects: { francs: -10 } },
    ],
  },
  {
    kind: 'event', id: 'e-chameau', weight: 2, region: 'verre',
    title: { fr: 'Un chameau dans le pré', en: 'A camel in the meadow' },
    text: { fr: "Une caravane est montée jusqu'ici vendre des tapis, et son chameau s'est couché au milieu de la piste. Il regarde les avions de haut, ce qui, dans sa position, demande du talent.", en: "A caravan has come all this way to sell rugs, and its camel has lain down in the middle of the strip. It is looking down its nose at the planes, which takes some doing from there." },
    choices: [
      { id: 'wait', label: { fr: "Attendre qu'il se lève (2 h)", en: 'Wait for it to get up (2 h)' }, outcome: { fr: "Il se lève au bout de deux heures, parce qu'il l'a décidé. Entre-temps, le chamelier a servi le thé à tout le monde, trois fois.", en: 'It gets up after two hours, because it has decided to. In the meantime the driver has poured tea for everyone, three times over.' }, effects: { waitHours: 2, morale: 1 } },
      { id: 'rug', label: { fr: 'Acheter un tapis (16 F)', en: 'Buy a rug (16 F)' }, outcome: { fr: "Le tapis ira au café. Le chamelier siffle une note, et le chameau se lève aussitôt. C'était donc ça.", en: 'The rug will go in the café. The driver whistles one note, and the camel is up at once. So that was it.' }, effects: { francs: -16 } },
    ],
  },
  {
    kind: 'event', id: 'e-eblouis', weight: 1, region: 'verre',
    title: { fr: 'Du soleil plein les yeux', en: 'Sun in their eyes' },
    text: { fr: "Le désert a renvoyé tant de soleil que tout le monde, ici, voit des taches. Quelqu'un vient de souhaiter le bonjour à un pommier.", en: "The desert has thrown back so much sun that everyone here is seeing spots. Somebody has just said good morning to an apple tree." },
    choices: [
      { id: 'glasses', label: { fr: 'Acheter des lunettes fumées (15 F)', en: 'Buy smoked glasses (15 F)' }, outcome: { fr: "Quinze francs de verre fumé pour toute l'équipe. On y voit très bien. On a surtout l'air de contrebandiers.", en: 'Fifteen francs of smoked glass for the whole team. Everyone can see perfectly well. They do look like smugglers.' }, effects: { francs: -15 } },
      { id: 'wait', label: { fr: 'Fermer les volets (3 h)', en: 'Close the shutters (3 h)' }, outcome: { fr: "Trois heures dans le noir du hangar, à se raconter des histoires. Le pommier, lui, n'a rien répondu.", en: "Three hours in the dark of the hangar, telling stories. The apple tree never did answer." }, effects: { waitHours: 3, morale: 1 } },
    ],
  },
  {
    kind: 'event', id: 'e-attelage', weight: 2, region: 'blanc',
    title: { fr: 'Onze chiens dans le pré', en: 'Eleven dogs in the meadow' },
    text: { fr: "Un attelage est descendu du nord chercher son courrier lui-même, sur un traîneau à roulettes. Les onze chiens ont trouvé la manche à air. Ils tirent tous dans le même sens, ce qui est rare, et admirable, et très embêtant.", en: "A dog team has come down from the north to fetch its own mail, on a sledge fitted with wheels. The eleven dogs have found the windsock. They are all pulling the same way, which is rare, and admirable, and a great nuisance." },
    choices: [
      { id: 'wait', label: { fr: "Attendre qu'ils se lassent (2 h)", en: 'Wait for them to tire of it (2 h)' }, outcome: { fr: "Ils ne se lassent pas. Au bout de deux heures, ils s'endorment, tous les onze, dessus. Vos pilotes aussi, à peu près.", en: "They don't tire of it. After two hours they fall asleep, all eleven, on top of it. So do your pilots, more or less." }, effects: { waitHours: 2, morale: 1 } },
      { id: 'sausages', label: { fr: 'Négocier en saucisses (18 F)', en: 'Negotiate in sausages (18 F)' }, outcome: { fr: "Onze chiens, onze saucisses, une manche à air un peu mâchée. Le meneur vous tend la patte. On signe ainsi, chez lui.", en: 'Eleven dogs, eleven sausages, one windsock, slightly chewed. The lead dog offers you a paw. Where he comes from, that counts as a signature.' }, effects: { francs: -18 } },
    ],
  },
  {
    kind: 'event', id: 'e-bloc', weight: 1, region: 'blanc',
    title: { fr: 'Un cadeau qui goutte', en: 'A present that drips' },
    text: { fr: "La Glacière vous envoie le bonjour : un bloc de glace bleue, posé sur le bureau des départs. Il y a quelque chose dedans. Personne ne veut décoller avant de savoir quoi.", en: "Icebarrow sends its regards: a block of blue ice, now sitting on the dispatch desk. There is something inside it. Nobody is willing to take off until they know what." },
    choices: [
      { id: 'melt', label: { fr: 'Le regarder fondre (3 h)', en: 'Watch it melt (3 h)' }, outcome: { fr: "Trois heures, sept paris, une serpillière. C'était une cuillère. Quelqu'un l'a lavée, et depuis tout le monde veut remuer son café avec.", en: "Three hours, seven bets, one mop. It was a spoon. Somebody washed it, and now everyone wants to stir their coffee with it." }, effects: { waitHours: 3, morale: 1 } },
      { id: 'hammer', label: { fr: 'Le marteau (15 F de vitre)', en: 'The hammer (15 F of windowpane)' }, outcome: { fr: "Une cuillère, trente éclats, une vitre. Quinze francs. On saura, la prochaine fois, que la glace de trois cents ans a du caractère.", en: 'One spoon, thirty splinters, one windowpane. Fifteen francs. Next time you will know that three-hundred-year-old ice has a mind of its own.' }, effects: { francs: -15 } },
    ],
  },
];

export const OPPORTUNITIES: readonly OpportunityCard[] = [
  {
    kind: 'opportunity', id: 'o-martinet', weight: 2,
    title: { fr: "Un Martinet d'occasion", en: 'A second-hand Swift' },
    text: { fr: "Un pilote de Pont-de-Brume raccroche. Son Martinet est en bon état et il le laisse pour un bon prix, à qui en prendra soin.", en: 'A Mistbridge pilot is hanging up his goggles. His Swift is in good shape and he\'ll let it go for a fair price, to someone who will look after it.' },
    offer: { type: 'plane', model: 'martinet', price: 2600 },
  },
  {
    // Poids 1 depuis le 14/10 : c'est le palier du premier mois. Depuis le 27/12, elle vient
    // d'elle-même tant que la compagnie n'a qu'un avion et une place libre (la place attend
    // son avion, `planesAwaited`), et son pilote suit au tirage d'après (`pilotAwaited`).
    kind: 'opportunity', id: 'o-grive', weight: 1,
    title: { fr: 'Une Grive à Moulin-Gris', en: 'A Thrush at Greymill' },
    text: { fr: "Le meunier de Moulin-Gris envoyait sa farine par avion ; il l'envoie maintenant par camion. Sa Grive dort dans la grange, entoilée de frais, avec une odeur de farine qui ne partira jamais.", en: 'The Greymill miller used to send his flour by air; now he sends it by lorry. His Thrush sleeps in the barn, freshly doped, with a smell of flour that will never come out.' },
    offer: { type: 'plane', model: 'grive', price: 1500 },
  },
  {
    kind: 'opportunity', id: 'o-heron', weight: 3,
    title: { fr: 'Le Héron des Messageries', en: "The carriers' Heron" },
    text: { fr: "Les Messageries de Pont-de-Brume remplacent leur trimoteur par deux camions. Le Héron est à vendre : trois moteurs révisés, cinq sacs dans la soute. Il lui faut la grande piste — c'est à ça qu'elle sert.", en: "The Mistbridge carriers are replacing their trimotor with two lorries. The Heron is for sale: three engines overhauled, five bags in the hold. It needs the long strip — that's what the long strip is for." },
    offer: { type: 'plane', model: 'heron', price: 5600 },
  },
  {
    kind: 'opportunity', id: 'o-pilote', weight: 2,
    title: { fr: 'Un pilote de passage', en: 'A pilot passing through' },
    text: { fr: "Quelqu'un boit un café, le sac à ses pieds, et regarde votre piste avec l'air de quelqu'un qui pourrait rester.", en: 'Someone is drinking a coffee, bag at their feet, looking at your strip like someone who might stay.' },
    offer: { type: 'pilot', pilot: 'rotating' },
  },
  {
    kind: 'opportunity', id: 'o-fete', weight: 1,
    title: { fr: 'La fête des Tilleuls', en: 'The Lindenhollow fair' },
    text: { fr: "Le hameau des Tilleuls donne sa fête, des lampions à chaque fenêtre. Il y a du cidre, un bal, et tout le monde demande si les pilotes viendront.", en: 'Lindenhollow is holding its fair, a paper lantern in every window. There is cider, a dance, and everyone is asking whether the pilots will come.' },
    offer: { type: 'fete', morale: 6, cost: 15 },
  },
  {
    kind: 'opportunity', id: 'o-carte', weight: 3,
    title: { fr: 'La vieille carte de Bastien', en: 'Old Bastien\'s map' },
    text: { fr: "En rangeant le hangar, une carte roulée dans un tube : les lignes que Bastien n'a jamais ouvertes, annotées de sa main. Un cachet pour l'album, et une idée pour plus tard.", en: 'Tidying the hangar, a map rolled in a tube: the routes Bastien never opened, annotated in his hand. A stamp for the album, and an idea for later.' },
    offer: { type: 'map', stamps: 1 },
  },
  // ---- Côte de Saline ----
  {
    kind: 'opportunity', id: 'o-sterne', weight: 2, region: 'saline',
    title: { fr: 'Une Sterne à Port-Sel', en: 'A Tern at Saltharbour' },
    text: { fr: "Un hydravion des douanes est réformé à Port-Sel : flotteurs refaits, moteur neuf, et un capitaine qui préfère le vendre à quelqu'un qui portera du courrier plutôt qu'à la ferraille.", en: 'A customs seaplane is being retired at Saltharbour: floats redone, new engine, and a captain who would rather sell it to someone who will carry mail than to the scrapyard.' },
    offer: { type: 'plane', model: 'sterne', price: 3850 },
  },
  {
    kind: 'opportunity', id: 'o-carte-marine', weight: 3, region: 'saline',
    title: { fr: 'La carte marine du gardien', en: 'The keeper\'s sea chart' },
    text: { fr: "Un des gardiens de Brisant vous confie sa vieille carte de la Côte : les passes, les hauts-fonds, et un trait au crayon vers des îles qui n'y figurent pas encore. Un cachet pour l'album.", en: 'One of the Breaker keepers hands you his old chart of the Shore: the channels, the shoals, and a pencil line towards islands that are not on it yet. A stamp for the album.' },
    offer: { type: 'map', stamps: 1 },
  },
  // ---- Archipel des Lanternes ----
  {
    // Le Goéland est l'avion de l'Archipel : il ne vient qu'une fois sa route ouverte.
    // Le 18 octobre, il tombait dès la Côte ouverte, à 6 600 F devant une caisse de
    // 194 F, sans ponton ni route pour lui : une carte qui ne pouvait dire que non.
    kind: 'opportunity', id: 'o-goeland', weight: 2, region: 'archipel',
    title: { fr: 'Un Goéland à Port-Sel', en: 'A Gull at Saltharbour' },
    text: { fr: "La compagnie des bateaux-poste revend son hydravion long-courrier : une coque, deux moteurs, et de quoi tenir jusqu'à la dernière île. Elle veut quelqu'un qui le fera voler, pas quelqu'un qui le revendra.", en: 'The mail-boat company is selling its long-range seaplane: a hull, two engines, enough fuel to reach the last island. They want someone who will fly it, not someone who will sell it on.' },
    offer: { type: 'plane', model: 'goeland', price: 6600 },
  },
  {
    kind: 'opportunity', id: 'o-pilote-iles', weight: 2, region: 'archipel',
    title: { fr: 'Un pilote se présente', en: 'A pilot turns up' },
    text: { fr: "Un pilote attend près du hangar, un sac à l'épaule, et demande si votre compagnie prend encore du monde.", en: 'A pilot is waiting by the hangar with a bag over one shoulder, asking whether your company is still taking people on.' },
    offer: { type: 'pilot', pilot: 'rotating' },
  },
  // ---- Forêt de Cuivre ----
  {
    kind: 'opportunity', id: 'o-pic', weight: 2, region: 'cuivre',
    title: { fr: 'Le Pic du receveur', en: "The postmaster's Woodpecker" },
    text: { fr: "Le receveur de Villechaudron a voulu faire porter le courrier de la forêt par un Pic. Il n'a jamais appris à le piloter. L'avion attend sous une bâche, aile haute et pneus ballons, comme un oiseau qui ne sait pas qu'il vole.", en: "The Kettleby postmaster once meant to have the forest mail carried by a Woodpecker. He never learned to fly it. It waits under a tarpaulin, high wing and balloon tyres, like a bird that doesn't know it can fly." },
    offer: { type: 'plane', model: 'pic', price: 3150 },
  },
  {
    kind: 'opportunity', id: 'o-releve', weight: 3, region: 'cuivre',
    title: { fr: 'Le relevé des clairières', en: 'The clearing survey' },
    text: { fr: "Le garde du Hêtre-Roi vous donne une copie de son relevé : chaque clairière de la forêt, sa longueur au pas, et le côté d'où le vent du soir y descend. Un cachet pour l'album.", en: 'The Kingbeech forester gives you a copy of his survey: every clearing in the forest, its length in paces, and the side the evening wind comes down from. A stamp for the album.' },
    offer: { type: 'map', stamps: 1 },
  },
  {
    kind: 'opportunity', id: 'o-pilote-foret', weight: 2, region: 'cuivre',
    title: { fr: 'Une lettre de candidature', en: 'A letter of application' },
    text: { fr: "Avec le courrier est arrivée une lettre de candidature : un pilote cherche une compagnie et assure savoir voler partout, jour et nuit.", en: 'Among the mail came a letter of application: a pilot is looking for a company and promises to fly anywhere, day or night.' },
    offer: { type: 'pilot', pilot: 'rotating' },
  },
  // ---- Hauts-Plateaux d'Ocre ----
  {
    kind: 'opportunity', id: 'o-milan', weight: 2, region: 'ocre',
    title: { fr: 'Le Milan des meuniers', en: "The millers' Kite" },
    text: { fr: "Les meuniers du Champ-des-Vents ont un planeur de trop : ils en ont construit deux, et il n'y a qu'un vent. Pas de moteur, pas d'essence, de longues ailes de toile. Ils le cèdent à qui saura attendre avec lui.", en: "The Windlow millers have one glider too many: they built two, and there's only one wind. No engine, no fuel, long canvas wings. They'll let it go to someone who knows how to wait with it." },
    offer: { type: 'plane', model: 'milan', price: 2450 },
  },
  {
    kind: 'opportunity', id: 'o-carte-des-vents', weight: 3, region: 'ocre',
    title: { fr: 'La carte des vents', en: 'The map of the winds' },
    text: { fr: "Une meunière vous donne un rouleau de papier huilé : chaque vent du plateau, son nom, son heure et son caractère. Il y en a un qui s'appelle comme elle. Un cachet pour l'album.", en: 'A miller hands you a roll of oiled paper: every wind on the plateau, its name, its hour and its temper. One of them is named after her. A stamp for the album.' },
    offer: { type: 'map', stamps: 1 },
  },
  {
    kind: 'opportunity', id: 'o-pilote-plateaux', weight: 2, region: 'ocre',
    title: { fr: "Quelqu'un sur la route", en: 'Someone on the road' },
    text: { fr: "Un voyageur s'est arrêté au bout du chemin et regarde un avion se poser, jusqu'au bout. Puis il pousse la barrière et demande à qui s'adresser pour voler ici.", en: 'A traveller has stopped at the end of the lane and is watching a plane land, all the way down. Then comes the gate, and a question: who does one talk to about flying here?' },
    offer: { type: 'pilot', pilot: 'rotating' },
  },
  // ---- Désert de Verre ----
  {
    kind: 'opportunity', id: 'o-bernache', weight: 2, region: 'verre',
    title: { fr: 'Livrée au mauvais bout du monde', en: 'Delivered to the wrong end of the world' },
    text: { fr: "Une Bernache construite pour le Grand Blanc, cabine chauffée et tout, livrée au désert par erreur il y a six ans. Elle dort sous une bâche à la Dernière-Fontaine. La pompiste voudrait récupérer la place pour ses melons.", en: "A Brent built for the Great White, heated cabin and all, and delivered to the desert by mistake six years ago. It sleeps under a tarpaulin at Lastwell. The woman at the pump would like the space back for her melons." },
    offer: { type: 'plane', model: 'bernache', price: 8300 },
  },
  {
    kind: 'opportunity', id: 'o-carnet-caravanes', weight: 3, region: 'verre',
    title: { fr: 'Le carnet des caravanes', en: "The caravan's notebook" },
    text: { fr: "Un chamelier vous laisse son carnet : les puits, les étoiles qui les montrent, et combien de pas de l'un à l'autre. À la dernière page, il a noté aussi où il s'était trompé. Un cachet pour l'album.", en: "A camel driver leaves you his notebook: the wells, the stars that point to them, and how many paces from one to the next. On the last page he has also written down where he went wrong. A stamp for the album." },
    offer: { type: 'map', stamps: 1 },
  },
  {
    kind: 'opportunity', id: 'o-pilote-verre', weight: 2, region: 'verre',
    title: { fr: 'Un sac sur l\'épaule', en: 'A bag on one shoulder' },
    text: { fr: "Quelqu'un est arrivé à pied et a fait le tour de chaque avion, les mains dans le dos, sans rien toucher. Puis la question, la même pour tout le monde : « Vous embauchez ? »", en: "Someone has arrived on foot and walked all the way round each plane, hands behind their back, touching nothing. Then the question, the same as everybody's: “Are you hiring?”" },
    offer: { type: 'pilot', pilot: 'rotating' },
  },
  // ---- Grand Blanc ----
  {
    kind: 'opportunity', id: 'o-bernache-nord', weight: 2, region: 'blanc',
    title: { fr: 'Celle qui est arrivée', en: 'The one that arrived' },
    text: { fr: "On avait commandé deux Bernaches pour le Grand Blanc ; une seule est venue. Elle attend à la limite de la glace, moteurs bâchés, avec un nid de laine dans la cabine chauffée. Le chat du poste a prévenu qu'il comptait garder la laine.", en: "Two Brents were ordered for the Great White; only one ever came. It's waiting at the edge of the ice, engines under canvas, with a nest of wool in the heated cabin. The post's cat has let it be known that the wool stays." },
    offer: { type: 'plane', model: 'bernache', price: 8300 },
  },
  {
    kind: 'opportunity', id: 'o-carte-blanche', weight: 3, region: 'blanc',
    title: { fr: 'Une carte presque blanche', en: 'A nearly blank map' },
    text: { fr: "Un vieux géomètre vous donne le travail de sa vie : une grande feuille blanche, six petits points, et dans la marge, l'heure du repas à chacun. Il dit que c'est tout ce qu'il faut savoir. Un cachet pour l'album.", en: "An old surveyor gives you his life's work: a large white sheet, six small dots, and in the margin, what time they eat at each. He says that's all anyone needs to know. A stamp for the album." },
    offer: { type: 'map', stamps: 1 },
  },
  {
    kind: 'opportunity', id: 'o-pilote-nord', weight: 2, region: 'blanc',
    title: { fr: 'Quelqu\'un tape ses bottes', en: 'Someone stamping their boots' },
    text: { fr: "On tape des bottes sur le seuil, longtemps, pour en faire tomber quelque chose qui n'y est plus. Puis la porte s'ouvre d'un doigt : « C'est bien ici, le bureau qui répond aux lettres ? »", en: "Someone is stamping their boots on the doorstep, for a long time, to knock off something that isn't there any more. Then the door opens an inch: “Is this the office that answers its letters?”" },
    offer: { type: 'pilot', pilot: 'rotating' },
  },
];
