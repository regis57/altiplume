/**
 * Les soirées au café : des histoires à plusieurs voix.
 *
 * Chaque pilote a la sienne (pilots.ts) ; ici, deux pilotes se parlent, et leurs
 * histoires se répondent. Une soirée s'ouvre quand le café a son comptoir, que ceux
 * qu'elle réunit sont dans la compagnie, et qu'on a assez volé avec chacun. Comme les
 * scènes des pilotes, elles ne sont pas dans le catalogue public : elles se gagnent.
 */
import type { Evening } from './types.ts';

/** Le nombre de vols faits avec chacun des pilotes d'une soirée : celui de leur deuxième scène. */
export const EVENING_AFFINITY = 7;

export const EVENINGS: readonly Evening[] = [
  {
    id: 'so-sur-dix', pilots: ['prosper', 'garance'], level: 2, crew: 2,
    title: { fr: 'Sur dix', en: 'Out of ten' },
    lines: [
      { who: 'narrator', text: { fr: "Il est tard. Garance a posé ses lunettes sur le comptoir, Prosper son blouson sur la chaise d'à côté. Personne n'a l'intention de rentrer.", en: "It's late. Garance has put her goggles on the counter, Prosper his jacket on the next chair. Nobody has any intention of going home." } },
      { who: 'prosper', text: { fr: "Sur ton quai, gamine. Tu notais les atterrissages. Les miens aussi, je suppose.", en: "On that quay of yours, kid. You used to mark the landings. Mine too, I suppose." } },
      { who: 'garance', text: { fr: "Surtout les vôtres. Les jours de brume, il n'y avait que vous.", en: "Yours most of all. On foggy days there was nobody else." } },
      { who: 'prosper', text: { fr: "Et alors ?", en: "Well?" } },
      { who: 'garance', text: { fr: "Sept. Souvent sept. Huit, le jour de la foire.", en: "Seven. Mostly seven. Eight, the day of the fair." } },
      { who: 'narrator', text: { fr: "Prosper regarde le fond de sa tasse. Vous, vous regardez ailleurs.", en: "Prosper looks into the bottom of his cup. You look somewhere else." } },
      { who: 'prosper', text: { fr: "Le jour de la foire, j'avais une oie à bord. J'ai fait attention à l'oie.", en: "The day of the fair, I had a goose on board. I was being careful for the goose." } },
      { who: 'garance', text: { fr: "Je sais. On l'entendait du quai. C'est pour ça, le huit.", en: "I know. You could hear it from the quay. That's what the eight was for." } },
      { who: 'narrator', text: { fr: "Il rit — un petit bruit sec, qu'il garde d'habitude pour lui. Puis il demande, l'air de rien, combien elle mettrait à celui de ce matin.", en: "He laughs — a short dry sound he usually keeps to himself. Then he asks, as if it hardly mattered, what she'd give this morning's." } },
      { who: 'garance', text: { fr: "Neuf. Mais vous aviez touché la croix. Ça compte dans la note.", en: "Nine. But you'd touched the cross. That goes into the mark." } },
    ],
  },
  {
    id: 'so-l-huile', pilots: ['ilias', 'yse'], level: 2, crew: 2,
    title: { fr: "L'huile des lampes", en: 'Lamp oil' },
    lines: [
      { who: 'narrator', text: { fr: "Ilias a ouvert son carnet entre deux tasses. Il compte la paie, les bougies de la Grive, l'huile des lampes. Il s'arrête sur l'huile.", en: "Ilias has opened his account book between two cups. He goes through the wages, the Thrush's spark plugs, the lamp oil. He stops at the oil." } },
      { who: 'ilias', text: { fr: "Quatre litres ce mois-ci. Pour deux lampes.", en: "Four litres this month. For two lamps." } },
      { who: 'yse', text: { fr: "Trois, avec celle que je laisse à la fenêtre.", en: "Three, with the one I leave in the window." } },
      { who: 'ilias', text: { fr: "Pour qui ? Tout le monde est rentré.", en: "Who for? Everyone's home." } },
      { who: 'yse', text: { fr: "Hier, vous êtes rentré à la nuit. Vous avez visé quoi ?", en: "You came in after dark yesterday. What did you aim for?" } },
      { who: 'narrator', text: { fr: "Ilias ouvre la bouche, puis la referme. Il feuillette le carnet en arrière, jusqu'à la veille.", en: "Ilias opens his mouth, then shuts it again. He leafs back through the book, to the day before." } },
      { who: 'ilias', text: { fr: "Vingt minutes de mieux que prévu. J'avais écrit : bon vent.", en: "Twenty minutes better than planned. I'd put it down to a good wind." } },
      { who: 'yse', text: { fr: "C'était l'huile.", en: "It was the oil." } },
      { who: 'narrator', text: { fr: "Il raye « huile » dans la colonne des dépenses. Il réfléchit, puis il l'écrit de l'autre côté, avec ce qui rapporte.", en: "He crosses “oil” out of the spending column. He thinks it over, then writes it on the other side, with the things that pay." } },
    ],
  },
  {
    id: 'so-a-l-oreille', pilots: ['aurele', 'solenn'], level: 2, crew: 2,
    title: { fr: "À l'oreille", en: 'By ear' },
    lines: [
      { who: 'narrator', text: { fr: "Un moteur passe au-dessus de la vallée, loin, dans le noir. Aurèle et Solenn lèvent la tête en même temps.", en: "An engine goes over the valley, far off, in the dark. Aurèle and Solenn look up at the same moment." } },
      { who: 'aurele', text: { fr: "Quatre cylindres. Il y en a un qui boite.", en: "Four cylinders. One of them's limping." } },
      { who: 'solenn', text: { fr: "Le troisième. Et il a soif.", en: "The third. And it's thirsty." } },
      { who: 'aurele', text: { fr: "Un moteur n'a pas soif. Il a un carburateur mal réglé.", en: "Engines don't get thirsty. They get badly set carburettors." } },
      { who: 'solenn', text: { fr: "C'est ce que je dis.", en: "That's what I said." } },
      { who: 'you', text: { fr: "Vous arrivez au même endroit, alors ?", en: "So you end up in the same place?" } },
      { who: 'aurele', text: { fr: "Au même écrou. Elle en l'écoutant, moi en démontant tout. Sauf qu'à moi, il reste toujours une vis.", en: "At the same nut. She gets there by listening, I get there by taking it all apart. Only I always have a screw left over." } },
      { who: 'solenn', text: { fr: "Mon père disait qu'il faut être deux. Un qui écoute, un qui ouvre. Il a cherché l'autre toute sa vie.", en: "My father used to say it takes two. One to listen, one to open it up. He spent his whole life looking for the other one." } },
      { who: 'narrator', text: { fr: "Le bruit s'éloigne vers Pont-de-Brume. Aurèle pousse sur la table son rouleau de fil de fer, comme on offre du tabac. Solenn en coupe un bout, et le met dans sa poche.", en: "The sound fades towards Mistbridge. Aurèle slides his roll of wire across the table, the way you'd offer someone tobacco. Solenn cuts herself a length and puts it in her pocket." } },
    ],
  },
  {
    id: 'so-la-carte-trop-petite', pilots: ['teodor', 'hedda'], level: 2, crew: 2,
    title: { fr: 'La carte trop petite', en: 'The map that was too small' },
    lines: [
      { who: 'narrator', text: { fr: "Teodor et Hedda ont étalé la carte sur deux tables. Elle n'est pas assez grande : le désert sort par le bas, le Grand Blanc par le haut.", en: "Teodor and Hedda have spread the map over two tables. It isn't big enough: the desert runs off the bottom, the Great White off the top." } },
      { who: 'hedda', text: { fr: "Un quart de plus que ce qu'il faut. Jamais davantage.", en: "A quarter more than you need. Never more than that." } },
      { who: 'teodor', text: { fr: "Chez nous, un tiers. Le sable vous fait faire des détours.", en: "A third, where I come from. Sand sends you the long way round." } },
      { who: 'hedda', text: { fr: "La glace aussi. Mais elle prévient.", en: "So does ice. But ice gives you warning." } },
      { who: 'you', text: { fr: "Et ici ? Combien ?", en: "And here? How much?" } },
      { who: 'narrator', text: { fr: "Ils se regardent. On ne leur avait jamais posé la question à tous les deux.", en: "They look at each other. No one had ever put the question to both of them at once." } },
      { who: 'teodor', text: { fr: "Ici, de quoi aller et de quoi rentrer. Le reste, je le garde pour m'arrêter en chemin.", en: "Here, enough to get there and enough to get back. Whatever's left, I keep for stopping on the way." } },
      { who: 'hedda', text: { fr: "Tous ces villages. Autant d'endroits où quelqu'un vous donnerait de la soupe.", en: "All these villages. Every one of them a place where somebody would give you soup." } },
      { who: 'narrator', text: { fr: "Elle replie la carte. Un instant, le désert et la glace se touchent, bord contre bord. Puis elle la range.", en: "She folds the map up. For a moment the desert and the ice touch, edge to edge. Then she puts it away." } },
    ],
  },
  {
    id: 'so-le-jeudi', pilots: ['gaspard', 'rosalie'], level: 2, crew: 2,
    title: { fr: 'Le jeudi', en: 'Thursdays' },
    lines: [
      { who: 'narrator', text: { fr: "On est jeudi. Gaspard a gardé l'habitude d'être attendu quelque part le jeudi ; ce soir, c'est au café.", en: "It's Thursday. Gaspard has never lost the habit of being expected somewhere on a Thursday; tonight it's the café." } },
      { who: 'rosalie', text: { fr: "Ma grand-mère ne frappait jamais le cuivre le jeudi. À Villechaudron, elle disait : sinon, on n'entend pas venir le facteur.", en: "My grandmother never beat copper on a Thursday. In Kettleby, she used to say, you'd miss the postman coming." } },
      { who: 'gaspard', text: { fr: "Une maison basse, au bout de la rue ? Avec un banc devant ?", en: "A low house, at the end of the street? With a bench out front?" } },
      { who: 'rosalie', text: { fr: "Elle l'a laissé en partant. Trop lourd.", en: "She left it behind when they moved. Too heavy." } },
      { who: 'gaspard', text: { fr: "Je m'y asseyais pour relacer mes souliers. Une dame m'apportait un verre d'eau, sans rien dire. Un jour, elle a pris ma besace, et elle me l'a rendue avec une boucle neuve. Elle n'a pas voulu d'argent.", en: "I used to sit on it to do up my boots. A lady would bring me a glass of water and not say a word. One day she took my satchel, and gave it back with a new buckle on it. She wouldn't take any money." } },
      { who: 'narrator', text: { fr: "Il pose la besace sur la table et la tourne vers la lampe. Sur la boucle, presque effacés : un marteau et une étoile.", en: "He sets the satchel on the table and turns it to the lamp. On the buckle, almost worn away: a hammer and a star." } },
      { who: 'narrator', text: { fr: "Rosalie ne dit rien. Elle frotte la boucle avec sa manche, doucement, jusqu'à ce que l'étoile revienne.", en: "Rosalie says nothing. She rubs the buckle with her sleeve, gently, until the star comes back." } },
    ],
  },
  {
    id: 'so-le-bon-vent', pilots: ['nour', 'basile'], level: 2, crew: 2,
    title: { fr: 'Le vent de quatre heures', en: "The four o'clock wind" },
    lines: [
      { who: 'narrator', text: { fr: "La porte du café bat. Nour et Basile se tournent vers elle en même temps, du même côté, avec la même grimace.", en: 'The café door bangs. Nour and Basile turn towards it at the same moment, on the same side, pulling the same face.' } },
      { who: 'basile', text: { fr: "Celui-là, chez nous, on l'appelle le Voleur. Il passe à quatre heures et il prend les chapeaux.", en: 'We call that one the Thief, where I come from. Comes by at four and takes the hats.' } },
      { who: 'nour', text: { fr: "Chez nous, c'est la Meunière. Elle passe à quatre heures et demie. C'est elle qui finit la journée.", en: "We call her the Miller's Wife. She comes by at half past four. She's the one who finishes the day's work." } },
      { who: 'you', text: { fr: "C'est le même vent ?", en: 'Is it the same wind?' } },
      { who: 'nour', text: { fr: "Il lui faut une demi-heure pour aller de chez lui à chez moi.", en: 'It takes half an hour to get from his place to mine.' } },
      { who: 'narrator', text: { fr: "Basile compte quelque chose sur ses doigts. Il s'arrête, regarde Nour, recompte.", en: 'Basile is counting something on his fingers. He stops, looks at Nour, and counts again.' } },
      { who: 'basile', text: { fr: "Dites. Il y a vingt ans, j'ai perdu un chapeau de paille. Avec un ruban bleu.", en: 'Tell me. Twenty years ago I lost a straw hat. It had a blue ribbon.' } },
      { who: 'nour', text: { fr: "Sur l'aile du troisième moulin. Il y a tourné tout un été. On croyait que c'était un cadeau.", en: 'On the sail of the third mill. It went round there all summer. We thought it was a present.' } },
      { who: 'narrator', text: { fr: "La porte bat encore. Basile se lève et la cale avec une chaise, sans se presser, comme on raccompagne quelqu'un.", en: 'The door bangs again. Basile gets up and wedges it with a chair, taking his time, the way you see a visitor out.' } },
    ],
  },
  {
    id: 'so-le-defaut', pilots: ['zelie', 'corentin'], level: 2, crew: 2,
    title: { fr: 'Le défaut', en: 'The flaw' },
    lines: [
      { who: 'narrator', text: { fr: "Corentin raconte une tempête. Le troisième panneau de la lanterne de Brisant avait cassé ; il avait tenu la nuit avec une couverture et de la ficelle.", en: 'Corentin is telling the one about the storm. The third pane of the lantern room at Breaker Light had gone; he had got through the night with a blanket and some string.' } },
      { who: 'corentin', text: { fr: "On nous en a envoyé un neuf. Trois semaines d'attente, et il avait un défaut. Une bulle.", en: "They sent us a new one. Three weeks' wait, and there was a flaw in it. A bubble." } },
      { who: 'zelie', text: { fr: "En bas, à gauche.", en: 'Bottom left.' } },
      { who: 'narrator', text: { fr: "Corentin repose sa tasse.", en: 'Corentin puts down his cup.' } },
      { who: 'corentin', text: { fr: "J'ai écrit pour me plaindre. Une lettre assez raide.", en: 'I wrote to complain. It was a fairly stiff letter.' } },
      { who: 'zelie', text: { fr: "Très raide. « Un phare n'est pas une guirlande. » On l'a gardée au mur, entre le four deux et le four trois.", en: "Very stiff. “A lighthouse is not a string of fairy lights.” We kept it on the wall, between furnace two and furnace three." } },
      { who: 'you', text: { fr: "Et vous l'avez renvoyé, ce panneau ?", en: 'And did you send the pane back?' } },
      { who: 'corentin', text: { fr: "Non. Le temps que la réponse arrive, les pêcheurs s'y étaient faits. Au troisième éclat, il y avait comme un clin d'œil. Ils disaient qu'on reconnaissait Brisant à ça.", en: "No. By the time an answer came, the fishermen had got used to it. On the third flash there was a sort of wink. They said that was how you could tell it was Breaker Light." } },
      { who: 'narrator', text: { fr: "Zélie regarde le fond de sa tasse pendant un bon moment. Puis elle demande s'il reste du café, d'une voix tout à fait ordinaire.", en: 'Zélie studies the bottom of her cup for quite some time. Then she asks whether there is any coffee left, in a perfectly ordinary voice.' } },
    ],
  },
  {
    id: 'so-au-crayon-rouge', pilots: ['colombe', 'idriss'], level: 2, crew: 2,
    title: { fr: 'Au crayon rouge', en: 'In red pencil' },
    lines: [
      { who: 'narrator', text: { fr: "Colombe a rapporté la vieille carte de l'école, celle qu'on allait jeter. Elle tient toute la table, avec quatre tasses aux coins.", en: 'Colombe has brought back the old school map, the one they were going to throw out. It covers the whole table, with a cup at each corner.' } },
      { who: 'idriss', text: { fr: "C'est chez moi, là. Il n'y a rien d'écrit.", en: "That's home, there. There's nothing written on it." } },
      { who: 'colombe', text: { fr: "Il y a écrit « sables ». Je l'ai fait réciter à deux cents enfants.", en: 'It says “sands”. I had two hundred children learn that by heart.' } },
      { who: 'narrator', text: { fr: "Elle prend le crayon derrière son oreille, le regarde, et le lui tend. Les conversations baissent un peu, au comptoir.", en: 'She takes the pencil from behind her ear, looks at it, and holds it out to him. At the counter, the talk drops a little.' } },
      { who: 'narrator', text: { fr: "Idriss ne dessine pas de maison. Il fait douze petits points, bien en ligne.", en: "Idriss doesn't draw a house. He makes twelve small dots, in a neat row." } },
      { who: 'colombe', text: { fr: "Qu'est-ce que c'est ?", en: 'What are those?' } },
      { who: 'idriss', text: { fr: "Les balayeurs. Sans eux, c'est vraiment du sable.", en: "The sweepers. Without them it really is just sand." } },
      { who: 'narrator', text: { fr: "Elle écrit le nom dessous, de sa belle ronde : Grand-Miroir, avec un trait d'union.", en: 'She writes the name underneath in her round schoolroom hand: Mirrormere, all in one word.' } },
      { who: 'idriss', text: { fr: "Ma mère l'écrit sans.", en: 'My mother writes it as two.' } },
      { who: 'narrator', text: { fr: "Colombe Aubrac considère le trait d'union pendant un temps très long. Puis elle cherche sa gomme.", en: 'Colombe Aubrac considers the word for a very long time. Then she reaches for her eraser.' } },
    ],
  },
  {
    id: 'so-grande-tablee', pilots: ['prosper'], level: 3, crew: 6,
    title: { fr: 'La grande tablée', en: 'The long table' },
    lines: [
      { who: 'narrator', text: { fr: "On a poussé les tables les unes contre les autres. Il manquait des chaises : quelqu'un a pris une échelle, quelqu'un d'autre une caisse de pommes.", en: "The tables have been pushed together. There weren't enough chairs: somebody fetched a ladder, somebody else an apple crate." } },
      { who: 'prosper', text: { fr: "Du temps de Bastien, on était deux. On appelait déjà ça une tablée.", en: "In Bastien's day there were two of us. We called that a full table." } },
      { who: 'you', text: { fr: "Et maintenant ?", en: "And now?" } },
      { who: 'prosper', text: { fr: "Maintenant, il faut lever la voix pour avoir le sel.", en: "Now you have to raise your voice to get the salt." } },
      { who: 'narrator', text: { fr: "On parle du vent, de la soupe, d'un chien des Tilleuls qui attend l'avion de dix heures. Personne ne parle de moteurs avant le fromage, et c'est un record.", en: "They talk about the wind, the soup, a dog in Lindenhollow that waits for the ten o'clock plane. Nobody mentions engines until the cheese, which is a record." } },
      { who: 'narrator', text: { fr: "Quand la cafetière est vide, personne ne se lève. Prosper compte les tasses, à voix basse. Il recompte.", en: "When the coffee pot is empty, nobody gets up. Prosper counts the cups under his breath. He counts them again." } },
      { who: 'prosper', text: { fr: "Elles y sont toutes.", en: "They're all here." } },
      { who: 'narrator', text: { fr: "Dehors, la lampe du hangar est restée allumée. Ce soir, elle n'attend personne.", en: "Outside, the hangar lamp has been left burning. Tonight it isn't waiting for anyone." } },
    ],
  },
];
