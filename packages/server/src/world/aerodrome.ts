/**
 * L'aérodrome : ce qu'on restaure (et qui change le jeu), ce qu'on décore (et qui
 * ne change que le moral — c'est le Stardew en nous). Plus l'album de cachets :
 * les « premières » qui valent une page.
 */
import type { Decoration, Stamp, Zone } from './types.ts';

export const ZONES: readonly Zone[] = [
  {
    id: 'runway',
    name: { fr: 'La piste', en: 'The runway' },
    levels: [
      { level: 1, cost: 0, runway: 'short', name: { fr: 'Pré fauché', en: 'Mown meadow' }, description: { fr: "Deux cents pas d'herbe, un peu de boue au bout. Le biplan s'en contente.", en: 'Two hundred paces of grass, a little mud at the end. The biplane makes do.' } },
      { level: 2, cost: 900, runway: 'medium', name: { fr: 'Piste roulée', en: 'Rolled strip' }, description: { fr: "Roulée, drainée, balisée de pierres blanches. Le Martinet peut se poser.", en: 'Rolled, drained, marked with white stones. The Swift can land.' } },
      { level: 3, cost: 2400, runway: 'long', name: { fr: 'Grande piste', en: 'Long runway' }, description: { fr: "Allongée jusqu'au ruisseau, avec une manche à air neuve. Place au Héron et à la Bernache.", en: 'Extended to the brook, with a new windsock. Room for the Heron and the Brent.' } },
    ],
  },
  {
    id: 'hangar',
    name: { fr: 'Le hangar', en: 'The hangar' },
    levels: [
      { level: 1, cost: 0, planes: 1, maintenance: 1, name: { fr: 'Porte de travers', en: 'Crooked door' }, description: { fr: "Un seul avion y tient, et la porte ferme mal. On répare avec ce qu'on a.", en: 'One plane fits, and the door never shuts. Repairs with whatever is to hand.' } },
      { level: 2, cost: 700, planes: 2, maintenance: 1.25, name: { fr: 'Porte neuve, établi', en: 'New door, workbench' }, description: { fr: "Deux avions au sec, un établi, de vrais outils. L'entretien coûte moins, et l'usure s'efface plus vite.", en: 'Two planes in the dry, a bench, real tools. Upkeep costs less, and wear comes off sooner.' } },
      { level: 3, cost: 1400, planes: 3, maintenance: 1.5, name: { fr: 'Grand hangar', en: 'Big hangar' }, description: { fr: "Trois avions, un treuil, et un coin où quelqu'un a dessiné la place de chaque outil au crayon. L'entretien coûte encore moins, et l'usure s'efface plus vite encore.", en: 'Three planes, a hoist, and a corner where someone has pencilled the place of every tool. Upkeep costs less again, and wear comes off faster still.' } },
      // Une place par avion de terre du jeu : aucune région ne demande plus d'avions que le
      // hangar n'en abrite (26/12, `hangar.test.ts`).
      { level: 4, cost: 2800, planes: 6, maintenance: 1.5, name: { fr: 'Toit relevé', en: 'Raised roof' }, description: { fr: "Six avions. On a relevé le toit d'un étage : les petits s'accrochent aux poutres, les grands dorment dessous. L'entretien ne change pas ; les hirondelles, elles, ont pris le meilleur coin.", en: "Six planes. The roof has gone up a storey: the small ones hang from the beams, the big ones sleep underneath. Upkeep stays the same; the swallows have taken the best corner." } },
    ],
  },
  {
    id: 'ponton',
    name: { fr: 'Le ponton', en: 'The pontoon' },
    levels: [
      { level: 1, cost: 0, seaplanes: 0, name: { fr: 'La rive', en: 'The bank' }, description: { fr: "La rivière passe au bout de la piste, lente et assez large. Rien n'y est amarré. Pas encore.", en: 'The river runs past the end of the strip, slow and wide enough. Nothing is moored there. Not yet.' } },
      { level: 2, cost: 1500, seaplanes: 1, name: { fr: 'Ponton sur la rivière', en: 'River pontoon' }, description: { fr: "Des planches sur pilotis, deux bollards, une échelle. Un hydravion peut s'y amarrer — et partir pour la Côte.", en: 'Planks on piles, two bollards, a ladder. A seaplane can moor here — and leave for the Shore.' } },
      { level: 3, cost: 2800, seaplanes: 2, name: { fr: 'Double ponton et lanterne', en: 'Double pontoon and lantern' }, description: { fr: "Un second ponton en face du premier, et une lanterne de cuivre au bout, pour rentrer de nuit. Deux hydravions à quai.", en: 'A second pontoon facing the first, and a copper lantern at the end, for coming home at night. Two seaplanes moored.' } },
    ],
  },
  {
    // La tour : la zone que la conception promettait depuis la v0.1 (« la tour, le café et
    // l'atelier viendront »). Elle ne fait pas voler plus loin ; elle fait voler plus tranquille.
    id: 'tour',
    name: { fr: 'La tour', en: 'The tower' },
    levels: [
      { level: 1, cost: 0, name: { fr: 'Un poteau', en: 'A post' }, description: { fr: "Un poteau planté au bord du pré, et personne en haut. On regarde le ciel depuis le seuil du hangar, en plissant les yeux.", en: 'A post at the edge of the meadow, and nobody up it. You read the sky from the hangar doorstep, squinting.' } },
      { level: 2, cost: 1200, weather: 0.75, name: { fr: 'La vigie', en: 'The lookout' }, description: { fr: "Une plate-forme sur quatre poteaux, une échelle, une longue-vue et un baromètre. Quelqu'un monte voir le temps avant chaque départ : la brume, le vent de mer et la tempête surprennent un quart moins souvent.", en: 'A platform on four posts, a ladder, a telescope and a barometer. Someone climbs up to check the weather before every departure: fog, sea wind and storms catch you out a quarter less often.' } },
      { level: 3, cost: 3000, weather: 0.75, night: 0.7, name: { fr: 'La tour et son feu', en: 'The tower and its beacon' }, description: { fr: "Une vraie tour, une pièce vitrée en haut, et un feu tournant qui balaie la vallée la nuit. On rentre de nuit en visant la Croisette : les vols de nuit cassent près d'un tiers moins.", en: 'A real tower, a glazed room at the top, and a turning beacon that sweeps the valley at night. You come home in the dark aiming for Crosslet: night flights break down almost a third less often.' } },
    ],
  },
  {
    // Le café : le lieu que les histoires racontaient déjà. On y choisit qui on embauche,
    // on s'y remet d'un mauvais vol, et le soir, les pilotes s'y parlent (soirees.ts).
    id: 'cafe',
    name: { fr: 'Le café', en: 'The café' },
    levels: [
      { level: 1, cost: 0, candidates: 1, name: { fr: 'Une cafetière', en: 'A coffee pot' }, description: { fr: "Un réchaud, une cafetière cabossée, une planche sur deux tonneaux. On appelle ça le café, par politesse. Il y passe un pilote à la fois.", en: 'A stove, a dented coffee pot, a plank across two barrels. People call it the café, to be polite. Pilots drop by one at a time.' } },
      { level: 2, cost: 600, candidates: 2, comfort: 12, name: { fr: 'Le comptoir', en: 'The counter' }, description: { fr: "Quatre murs, un vrai comptoir, du café chaud à toute heure. Deux pilotes de passage s'y arrêtent, et vous choisissez. Au retour d'un vol, celui qui n'a pas le moral en regagne un peu, jusqu'à 12. Et le soir, on y parle.", en: 'Four walls, a proper counter, hot coffee at all hours. Two passing pilots stop by, and you choose. After a flight, anyone low on morale gets a little back, up to 12. And in the evenings, people talk.' } },
      { level: 3, cost: 1600, candidates: 3, comfort: 16, name: { fr: 'La salle du soir', en: 'The evening room' }, description: { fr: "Une salle de plus, un poêle, des tables qu'on peut pousser les unes contre les autres. Vous choisissez entre trois pilotes, le moral remonte jusqu'à 16 au fil des retours, et il y a enfin de la place pour tout le monde.", en: 'Another room, a stove, tables you can push together. You choose between three pilots, morale climbs back up to 16 flight by flight, and at last there is room for everyone.' } },
    ],
  },
  {
    // L'atelier : promis dès la conception. On y monte des pièces (pieces.ts) et on y remet
    // un avion en état sans attendre. Le troisième niveau du hangar portait son nom jusqu'ici.
    id: 'atelier',
    name: { fr: "L'atelier", en: 'The workshop' },
    levels: [
      { level: 1, cost: 0, name: { fr: 'Une caisse à outils', en: 'A box of tools' }, description: { fr: "Des clefs dépareillées sous une bâche. De quoi resserrer un écrou, pas de quoi améliorer un avion.", en: 'Odd spanners under a tarpaulin. Enough to tighten a nut, not to improve a plane.' } },
      { level: 2, cost: 1200, parts: ['moteur', 'reservoir'], name: { fr: 'La remise du mécano', en: "The mechanic's shed" }, description: { fr: "Quatre murs, une forge, un tour à métaux. On y monte des moteurs réalésés et des réservoirs d'aile, et on y remet un avion en état sans attendre.", en: 'Four walls, a forge, a lathe. This is where rebored engines and wing tanks get fitted, and where a tired plane is put right without waiting.' } },
      { level: 3, cost: 2600, parts: ['moteur', 'reservoir', 'soute', 'instruments'], name: { fr: "Le banc d'essai", en: 'The test bench' }, description: { fr: "Une hélice qui tourne sans avion autour, des cadrans, un silence quand quelqu'un écoute. On y rallonge les soutes et on y monte des tableaux de bord.", en: 'A propeller turning with no plane around it, dials, a hush when someone is listening. Holds get longer here, and instrument panels go in.' } },
    ],
  },
];

export const DECORATIONS: readonly Decoration[] = [
  { id: 'd-fleurs', cost: 20, morale: 1, name: { fr: 'Jardinières', en: 'Flower boxes' }, description: { fr: "Des géraniums sous les fenêtres du hangar. Prosper dit que ça ne sert à rien. Il les arrose.", en: 'Geraniums under the hangar windows. Prosper says they are pointless. He waters them.' } },
  { id: 'd-banc', cost: 30, morale: 1, name: { fr: 'Le banc', en: 'The bench' }, description: { fr: "Un banc face à la piste, pour regarder rentrer les avions.", en: 'A bench facing the strip, to watch the planes come home.' } },
  { id: 'd-manche', cost: 25, morale: 1, name: { fr: 'Manche à air rayée', en: 'Striped windsock' }, description: { fr: "Rouge et blanche, comme sur la Côte. On la voit depuis le village.", en: 'Red and white, like on the Shore. You can see it from the village.' } },
  { id: 'd-enseigne', cost: 60, morale: 2, name: { fr: "L'enseigne", en: 'The sign' }, description: { fr: "Le nom de la compagnie peint sur une planche, au-dessus de la porte du hangar. Ça y est, ça existe.", en: 'The company name painted on a board above the hangar door. There — it exists.' } },
  { id: 'd-drapeau', cost: 35, morale: 1, name: { fr: 'Le drapeau de la vallée', en: 'The valley flag' }, description: { fr: "Vert et gris-bleu, une plume au milieu. Il claque les jours de vent de crête.", en: 'Green and grey-blue, a feather in the middle. It snaps on ridge-wind days.' } },
  { id: 'd-boite', cost: 15, morale: 1, name: { fr: 'Boîte aux lettres', en: 'Letter box' }, description: { fr: "Au bout du chemin de la Croisette, pour ceux qui n'osent pas entrer.", en: 'At the end of Crosslet Lane, for those who don\'t dare come in.' } },
  { id: 'd-lanterne', cost: 40, morale: 2, name: { fr: 'Lanterne de piste', en: 'Strip lantern' }, description: { fr: "Une lanterne de cuivre au bout de la piste, côté chemin. Pour ceux qui rentrent tard.", en: 'A copper lantern at the end of the strip, lane side. For those who come home late.' } },
  { id: 'd-pommier', cost: 45, morale: 1, name: { fr: 'Le pommier', en: 'The apple tree' }, description: { fr: "Un pommier des Tilleuls, planté près du banc. Il donnera dans trois ans. On a le temps.", en: 'A Lindenhollow apple tree planted by the bench. It will fruit in three years. There is time.' } },
  { id: 'd-cafe', cost: 80, morale: 3, name: { fr: 'Tables du café', en: 'Café tables' }, description: { fr: "Deux tables et des chaises dépareillées devant le café. C'est là que les histoires se racontent.", en: 'Two tables and mismatched chairs in front of the café. This is where the stories get told.' } },
  { id: 'd-pigeonnier', cost: 60, morale: 2, name: { fr: 'Le pigeonnier', en: 'The dovecote' }, description: { fr: "Un pigeonnier sur son mât, entre la manche à air et le drapeau. Les pigeons voyageurs portaient le courrier avant vous ; ils ont droit à une retraite.", en: 'A dovecote on its pole, between the windsock and the flag. Carrier pigeons took the mail before you did; they have earned a retirement.' } },
  { id: 'd-ruches', cost: 45, morale: 1, name: { fr: 'Les ruches', en: 'The beehives' }, description: { fr: "Deux ruches au pied du pommier. La cire de Lanterne-du-Val sert à mouler des cloches ; celle-ci fera des bougies pour le café.", en: 'Two hives at the foot of the apple tree. Lanternhollow wax goes into casting bells; this lot will make candles for the café.' } },
  { id: 'd-peinture', cost: 120, morale: 3, name: { fr: 'Peinture du hangar', en: 'Hangar paint' }, description: { fr: "Vert de gris, avec la porte en rouge cachet. On le voit depuis Pont-de-Brume, paraît-il.", en: 'Verdigris, with the door in postmark red. They say you can see it from Mistbridge.' } },
];

/**
 * L'album de cachets : chaque « première » y colle une page. Pas de classement,
 * pas de série à ne pas rompre — seulement des choses qu'on a faites une fois,
 * et qu'on peut regarder.
 */
export const STAMPS: readonly Stamp[] = [
  { id: 's-fondation', name: { fr: 'Fondation', en: 'Founding' }, description: { fr: "Le jour où la compagnie a eu un nom.", en: 'The day the company got a name.' } },
  { id: 's-premier-vol', name: { fr: 'Premier vol', en: 'First flight' }, description: { fr: "Le premier sac parti de la Croisette.", en: 'The first bag out of Crosslet Field.' } },
  { id: 's-pont-de-brume', name: { fr: 'Pont-de-Brume', en: 'Mistbridge' }, description: { fr: "Première livraison à la ville de marché.", en: 'First delivery to the market town.' } },
  { id: 's-les-tilleuls', name: { fr: 'Les Tilleuls', en: 'Lindenhollow' }, description: { fr: "Première livraison au hameau des vergers.", en: 'First delivery to the orchard hamlet.' } },
  { id: 's-moulin-gris', name: { fr: 'Moulin-Gris', en: 'Greymill' }, description: { fr: "Première livraison sous la brume.", en: 'First delivery under the fog.' } },
  { id: 's-haut-ferrand', name: { fr: 'Haut-Ferrand', en: 'Ferncrest' }, description: { fr: "Première livraison sur la crête.", en: 'First delivery on the ridge.' } },
  { id: 's-lanterne-du-val', name: { fr: 'Lanterne-du-Val', en: 'Lanternhollow' }, description: { fr: "Première livraison aux lanternes.", en: 'First delivery to the lanterns.' } },
  { id: 's-combe-aux-rosees', name: { fr: 'Combe-aux-Rosées', en: 'Dewcombe' }, description: { fr: "Première livraison au bout de la vallée.", en: 'First delivery to the end of the valley.' } },
  { id: 's-nuit', name: { fr: 'Vol de nuit', en: 'Night flight' }, description: { fr: "Un atterrissage aux lanternes, après le coucher du soleil.", en: 'A landing by lantern light, after sunset.' } },
  { id: 's-delai', name: { fr: 'À l\'heure', en: 'On time' }, description: { fr: "Dix délais souples tenus. On commence à compter sur vous.", en: 'Ten soft deadlines met. People are starting to count on you.' } },
  { id: 's-histoire', name: { fr: 'Une histoire', en: 'A story' }, description: { fr: "Un pilote vous a raconté sa première histoire.", en: 'A pilot told you their first story.' } },
  { id: 's-atelier', name: { fr: 'Première pièce', en: 'First part' }, description: { fr: "Un avion est sorti de l'atelier un peu meilleur qu'il n'y était entré.", en: 'A plane came out of the workshop a little better than it went in.' } },
  { id: 's-soiree', name: { fr: 'Une soirée au café', en: 'An evening at the café' }, description: { fr: "Deux pilotes se parlaient, et vous étiez à leur table.", en: 'Two pilots were talking, and you were at their table.' } },
  { id: 's-grande-tablee', name: { fr: 'La grande tablée', en: 'The long table' }, description: { fr: "Un soir, toutes les tasses y étaient.", en: 'One evening, all the cups were there.' } },
  { id: 's-vallee', name: { fr: 'Toute la vallée', en: 'The whole valley' }, description: { fr: "Les six villages des Vallées de Brume ont reçu votre courrier. Deux routes attendent : la Côte de Saline et la Forêt de Cuivre.", en: 'All six villages of Mistvale have had your mail. Two roads now await you: Saltshore and Copperwood.' } },
  // La Côte de Saline
  { id: 's-route-saline', name: { fr: 'La route de la Côte', en: 'The Shore road' }, description: { fr: "Une carte marine, un bail sur un bout de quai : la Côte de Saline est ouverte.", en: 'A sea chart, a lease on a bit of quay: Saltshore is open.' } },
  { id: 's-port-sel', name: { fr: 'Port-Sel', en: 'Saltharbour' }, description: { fr: "Première livraison au port.", en: 'First delivery to the harbour.' } },
  { id: 's-les-oeillets', name: { fr: 'Les Œillets', en: 'Panbrook' }, description: { fr: "Première livraison sur la digue des salines.", en: 'First delivery on the salt-pan dyke.' } },
  { id: 's-marais-blanc', name: { fr: 'Marais-Blanc', en: 'Whitefen' }, description: { fr: "Première livraison au bourg sur pilotis.", en: 'First delivery to the town on stilts.' } },
  { id: 's-anse-aux-goemons', name: { fr: 'Anse-aux-Goémons', en: 'Wrackcove' }, description: { fr: "Première livraison entre les bouées.", en: 'First delivery between the buoys.' } },
  { id: 's-phare-de-brisant', name: { fr: 'Phare de Brisant', en: 'Breaker Light' }, description: { fr: "Première livraison aux gardiens du phare.", en: 'First delivery to the lighthouse keepers.' } },
  { id: 's-ile-sainte-ambre', name: { fr: 'Île Sainte-Ambre', en: 'Amber Holm' }, description: { fr: "Première livraison à l'île du large.", en: 'First delivery to the island offshore.' } },
  { id: 's-hydravion', name: { fr: 'Sur l\'eau', en: 'On the water' }, description: { fr: "Le premier amerrissage de la compagnie.", en: 'The company\'s first landing on water.' } },
  { id: 's-cote', name: { fr: 'Toute la Côte', en: 'The whole Shore' }, description: { fr: "Les six escales de la Côte de Saline ont reçu votre courrier. Au large, des lanternes.", en: 'All six stops on Saltshore have had your mail. Out at sea, lanterns.' } },
  // L'Archipel des Lanternes
  { id: 's-route-archipel', name: { fr: 'La route des îles', en: 'The island road' }, description: { fr: "La carte des passes, une lanterne de cuivre : l'Archipel des Lanternes est ouvert.", en: 'The chart of the channels, a copper lantern: the Lantern Isles are open.' } },
  { id: 's-ile-aux-fanaux', name: { fr: 'Île-aux-Fanaux', en: 'Beacon Holm' }, description: { fr: "Première livraison aux douze lanternes.", en: 'First delivery to the twelve lanterns.' } },
  { id: 's-grand-recif', name: { fr: 'Grand-Récif', en: 'Long Reef' }, description: { fr: "Première livraison dans le lagon.", en: 'First delivery in the lagoon.' } },
  { id: 's-sainte-lueur', name: { fr: 'Sainte-Lueur', en: 'Glimmerkirk' }, description: { fr: "Première livraison aux enfants du ponton.", en: 'First delivery to the children on the jetty.' } },
  { id: 's-le-rocher-noir', name: { fr: 'Le Rocher-Noir', en: 'Blackstack' }, description: { fr: "Première livraison aux guetteurs.", en: 'First delivery to the watchers.' } },
  { id: 's-anse-des-lanternes', name: { fr: 'Anse-des-Lanternes', en: 'Lanterncove' }, description: { fr: "Première livraison à la fabrique de lanternes.", en: 'First delivery to the lantern works.' } },
  { id: 's-ile-du-bout', name: { fr: "Île-du-Bout", en: 'Lastholm' }, description: { fr: "Première livraison à la dernière île.", en: 'First delivery to the last island.' } },
  { id: 's-archipel', name: { fr: "Tout l'Archipel", en: 'The whole Isles' }, description: { fr: "Les six îles ont reçu votre courrier. Après, il n'y a plus que la mer — et le Grand Blanc.", en: 'All six islands have had your mail. Beyond, only the sea — and the Great White.' } },
  // La Forêt de Cuivre
  { id: 's-route-cuivre', name: { fr: 'La route de la forêt', en: 'The forest road' }, description: { fr: "Un droit de passage signé par les gardes, une place sur le champ de foire de Villechaudron : la Forêt de Cuivre est ouverte.", en: 'A right of way signed by the foresters, a berth on the Kettleby fairground: Copperwood is open.' } },
  { id: 's-les-charbonnieres', name: { fr: 'Les Charbonnières', en: 'Charwood' }, description: { fr: "Première livraison dans la fumée des meules.", en: 'First delivery through the kiln smoke.' } },
  { id: 's-villechaudron', name: { fr: 'Villechaudron', en: 'Kettleby' }, description: { fr: "Première livraison aux cent marteaux.", en: 'First delivery to the hundred hammers.' } },
  { id: 's-les-scieries', name: { fr: 'Les Scieries', en: 'Millhurst' }, description: { fr: "Première livraison sur le parc à grumes.", en: 'First delivery on the log yard.' } },
  { id: 's-sonnefeuille', name: { fr: 'Sonnefeuille', en: 'Ringleaf' }, description: { fr: "Première livraison dans le verger des moines, au son des cloches.", en: "First delivery to the monks' orchard, to the sound of bells." } },
  { id: 's-vert-de-gris', name: { fr: 'Vert-de-Gris', en: 'Verdigris' }, description: { fr: "Première livraison à la mine verte.", en: 'First delivery to the green mine.' } },
  { id: 's-le-hetre-roi', name: { fr: 'Le Hêtre-Roi', en: 'Kingbeech' }, description: { fr: "Première livraison au cœur de la forêt.", en: 'First delivery to the heart of the forest.' } },
  { id: 's-clairiere', name: { fr: 'Dans la clairière', en: 'Into the clearing' }, description: { fr: "Le premier atterrissage de la compagnie entre les arbres.", en: "The company's first landing among the trees." } },
  // Hauts-Plateaux d'Ocre
  { id: 's-route-ocre', name: { fr: 'La route du col', en: 'The pass road' }, description: { fr: "Une boussole neuve et un manteau de laine contre dix-huit cachets. Au-dessus du col, la terre change de couleur.", en: 'A new compass and a wool coat for eighteen stamps. Above the pass, the earth changes colour.' } },
  { id: 's-pied-du-col', name: { fr: 'Le Pied-du-Col', en: 'Passfoot' }, description: { fr: "Première livraison sous les lacets.", en: 'First delivery below the hairpins.' } },
  { id: 's-roussiere', name: { fr: 'Roussière', en: 'Ruddlestone' }, description: { fr: "Première livraison entre la falaise rouge et la jaune.", en: 'First delivery between the red cliff and the yellow.' } },
  { id: 's-auberge-du-col', name: { fr: "L'Auberge du Col", en: 'Highpass Inn' }, description: { fr: "Première livraison à la lampe de la mère d'Ilias.", en: "First delivery to the lamp Ilias's mother keeps." } },
  { id: 's-champ-des-vents', name: { fr: 'Le Champ-des-Vents', en: 'Windlow' }, description: { fr: "Première livraison aux onze moulins.", en: 'First delivery to the eleven mills.' } },
  { id: 's-haute-bergerie', name: { fr: 'La Haute-Bergerie', en: 'Ewelaw' }, description: { fr: "Première livraison au deuxième coup de sifflet.", en: 'First delivery, on the second whistle.' } },
  { id: 's-table-aux-etoiles', name: { fr: 'La Table-aux-Étoiles', en: 'Starledge' }, description: { fr: "Première livraison à trois lanternes rouges.", en: 'First delivery to three red lanterns.' } },
  { id: 's-corniche', name: { fr: 'Sur la corniche', en: 'On the ledge' }, description: { fr: "Le premier atterrissage de la compagnie sans moteur, là où il n'y a pas de piste.", en: "The company's first landing without an engine, where there is no strip at all." } },
  // Le Désert de Verre
  { id: 's-route-verre', name: { fr: 'La route du verre', en: 'The glass road' }, description: { fr: "Une gourde, des lunettes fumées et un bidon contre vingt cachets. Au sud, l'horizon brille.", en: 'A flask, smoked glasses and a fuel can for twenty stamps. To the south, the horizon shines.' } },
  { id: 's-derniere-fontaine', name: { fr: 'La Dernière-Fontaine', en: 'Lastwell' }, description: { fr: 'Première livraison entre le puits et la pompe.', en: 'First delivery between the well and the pump.' } },
  { id: 's-la-soufflerie', name: { fr: 'La Soufflerie', en: 'Kilnsand' }, description: { fr: 'Première livraison à la lueur des fours.', en: 'First delivery by the light of the furnaces.' } },
  { id: 's-grand-miroir', name: { fr: 'Le Grand-Miroir', en: 'Mirrormere' }, description: { fr: "Première livraison sur trois lieues de verre balayé.", en: 'First delivery on three leagues of swept glass.' } },
  { id: 's-les-ecritoires', name: { fr: 'Les Écritoires', en: 'Etchwell' }, description: { fr: "Première livraison sous les arcades où l'on grave les lettres.", en: 'First delivery under the arches where letters are engraved.' } },
  { id: 's-puits-qui-chante', name: { fr: 'Le Puits-qui-Chante', en: 'Hummingwell' }, description: { fr: 'Première livraison au campement qui accorde ses luths sur un puits.', en: 'First delivery to the camp that tunes its lutes to a well.' } },
  { id: 's-phare-des-sables', name: { fr: 'Le Phare-des-Sables', en: 'Sandlight' }, description: { fr: "Première livraison à la seule lumière du désert.", en: 'First delivery to the only light in the desert.' } },
  { id: 's-long-cours', name: { fr: 'Au long cours', en: 'The long haul' }, description: { fr: "La première livraison à plus de vingt lieues. On part avec un thermos plein, on rentre avec une histoire.", en: 'The first delivery more than twenty leagues out. You leave with a full flask and come home with a story.' } },
  // Les saisons : une page pour la première livraison de chacune, et une pour l'année entière
  { id: 's-printemps', name: { fr: 'Premier printemps', en: 'First spring' }, description: { fr: "Une livraison au-dessus des vergers en fleur.", en: 'A delivery over the orchards in blossom.' } },
  { id: 's-ete', name: { fr: 'Premier été', en: 'First summer' }, description: { fr: "Une livraison sous un ciel sans brume.", en: 'A delivery under a sky without fog.' } },
  { id: 's-automne', name: { fr: 'Premier automne', en: 'First autumn' }, description: { fr: "Une livraison dans les feuilles rousses.", en: 'A delivery through the copper leaves.' } },
  { id: 's-hiver', name: { fr: 'Premier hiver', en: 'First winter' }, description: { fr: "Une livraison dans la neige, les mains dans les poches.", en: 'A delivery through the snow, hands in pockets.' } },
  { id: 's-annee', name: { fr: 'Une année', en: 'A year' }, description: { fr: "Quatre saisons sur la piste de la Croisette. Le chemin vous connaît.", en: 'Four seasons on the Crosslet strip. The lane knows you now.' } },
  // Le fret lourd
  { id: 's-convoi', name: { fr: 'Le premier convoi', en: 'The first convoy' }, description: { fr: "Deux avions partis ensemble pour un seul courrier, et rentrés ensemble.", en: 'Two planes out together for a single load, and home together.' } },
  { id: 's-fonderie', name: { fr: 'La coulée', en: 'The pour' }, description: { fr: "Le bronze est arrivé à Sonnefeuille. Frère Anselme a rallumé le four.", en: 'The bronze has reached Ringleaf. Brother Anselm has lit the furnace again.' } },
  { id: 's-cloche', name: { fr: 'La cloche de Sainte-Lueur', en: "Glimmerkirk's bell" }, description: { fr: "Elle sonne au-dessus de l'eau quand le courrier arrive. Les enfants ne comptent plus les hublots.", en: "It rings out over the water when the mail comes in. The children don't count portholes any more." } },
  { id: 's-foret', name: { fr: 'Toute la forêt', en: 'The whole wood' }, description: { fr: "Les six escales de la forêt ont reçu votre courrier. Sous les hêtres, on connaît maintenant le bruit de votre moteur.", en: 'All six stops in the wood have had your mail. Under the beeches, they know the sound of your engine now.' } },
  { id: 's-ocre', name: { fr: 'Tous les plateaux', en: 'The whole Reach' }, description: { fr: "Les six villages perchés ont reçu votre courrier. Les meuniers disent qu'ils vous entendent venir au silence que vous faites.", en: 'All six perched villages have had your mail. The millers say they can hear you coming by the silence you make.' } },
  { id: 's-verre', name: { fr: 'Tout le désert', en: 'The whole Flats' }, description: { fr: "Les six escales du verre ont reçu votre courrier. Là-bas, chacun de vos avions compte double.", en: 'All six stops on the glass have had your mail. Down there, every plane of yours counts twice.' } },
  // Le Grand Blanc
  { id: 's-route-blanc', name: { fr: 'La route du nord', en: 'The north road' }, description: { fr: "Deux paires de gants, un poêle de secours et beaucoup de thé contre vingt-quatre cachets. La carte s'arrête là ; la route, non.", en: 'Two pairs of gloves, a spare stove and a great deal of tea for twenty-four stamps. The map stops there. The road does not.' } },
  { id: 's-l-eau-libre', name: { fr: "L'Eau-Libre", en: 'Openwater' }, description: { fr: 'Première livraison dans un port ouvert à la scie.', en: 'First delivery in a harbour opened with saws.' } },
  { id: 's-les-cheminees', name: { fr: 'Les Cheminées', en: 'Stovepipe' }, description: { fr: 'Première livraison par le toit.', en: 'First delivery through the roof.' } },
  { id: 's-la-glaciere', name: { fr: 'La Glacière', en: 'Icebarrow' }, description: { fr: "Première livraison entre deux murs de glace bleue.", en: 'First delivery between two walls of blue ice.' } },
  { id: 's-veille-au-loin', name: { fr: 'Veille-au-Loin', en: 'Farwatch' }, description: { fr: "Première livraison là où l'on écrit le temps de la semaine.", en: "First delivery where the week's weather is written." } },
  { id: 's-la-poste-restante', name: { fr: 'La Poste-Restante', en: 'Tillcalled' }, description: { fr: 'Première livraison au mur des boîtes en fer-blanc.', en: 'First delivery to the wall of tin boxes.' } },
  { id: 's-la-veilleuse', name: { fr: 'La Veilleuse', en: 'Rushlight' }, description: { fr: 'Première livraison à la dernière fenêtre allumée.', en: 'First delivery to the last lit window.' } },
  { id: 's-tempete', name: { fr: 'Au coin du poêle', en: 'By the stove' }, description: { fr: "Une tempête s'est levée, et on vous a gardés. Quelqu'un a sorti les cartes, quelqu'un d'autre la soupe.", en: 'A storm got up, and they kept you. Somebody brought out the cards, somebody else the soup.' } },
  { id: 's-blanc', name: { fr: 'Tout le Grand Blanc', en: 'The whole White' }, description: { fr: "Les six postes ont reçu votre courrier. Vous savez maintenant à quoi ressemble quelqu'un qui attend sa lettre.", en: 'All six posts have had your mail. Now you know what someone waiting for a letter looks like.' } },
];
