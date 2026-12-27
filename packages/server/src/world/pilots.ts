/**
 * Les pilotes. Chacun vient d'une région différente du monde inventé.
 *
 * Leurs histoires sont le contenu émotionnel du jeu : trois scènes chacune, qui
 * s'ouvrent au fil des vols faits ensemble (l'affinité). On les écrit court, à
 * hauteur de comptoir de café, sans grands mots. Les noms de lieux du monde
 * inventé y passent naturellement, dont le chemin de la Croisette.
 */
import type { PilotTemplate } from './types.ts';

export const PILOTS: readonly PilotTemplate[] = [
  {
    id: 'prosper', gender: 'm', age: 44,
    name: { fr: 'Prosper Chickenman', en: 'Prosper Chickenman' },
    origin: { fr: 'Vallées de Brume', en: 'Mistvale' },
    traits: ['weathersense', 'homeheart'],
    portrait: { fr: "Cheveux gris coupés court, blouson de cuir trop grand, un regard qui a déjà lu le ciel avant vous.", en: 'Short grey hair, a leather jacket a size too big, and eyes that have read the sky before you have.' },
    greeting: { fr: "Je volais déjà d'ici quand vous n'étiez pas né. On y va, ou on attend que ça se lève ?", en: 'I was flying out of here before you were born. Shall we go, or wait for it to lift?' },
    wage: 8, starter: true,
    story: {
      title: { fr: 'Le premier jour de brume', en: 'The First Day of Fog' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'La croix au bout du chemin', en: 'The cross at the end of the lane' },
          lines: [
            { who: 'narrator', text: { fr: "Prosper s'arrête à la fourche du chemin de la Croisette, là où la petite croix de pierre penche un peu. Il pose deux doigts dessus, sans y penser.", en: 'Prosper stops at the fork in Crosslet Lane, where the little stone cross leans slightly. He rests two fingers on it, without thinking.' } },
            { who: 'you', text: { fr: "Vous faites ça à chaque fois ?", en: 'You do that every time?' } },
            { who: 'pilot', text: { fr: "Tout le monde le fait. Le vieux Bastien le faisait, c'est lui qui m'a appris à voler. Son père le faisait avant lui, et je crois que lui non plus ne savait pas pourquoi.", en: 'Everyone does. Old Bastien did; he\'s the one who taught me to fly. His father did before him, and I don\'t think he knew why either.' } },
            { who: 'pilot', text: { fr: "Ce n'est pas de la superstition. C'est pour dire au chemin qu'on revient.", en: 'It isn\'t superstition. It\'s to tell the lane we\'re coming back.' } },
            { who: 'narrator', text: { fr: "Il vous regarde. Vous touchez la croix. La brume commence à se lever.", en: 'He looks at you. You touch the cross. The fog begins to lift.' } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Dix heures moins le quart', en: 'A quarter to ten' },
          lines: [
            { who: 'narrator', text: { fr: "Moulin-Gris est noyé. Vous ne voyez pas le bout de la piste. Prosper, lui, regarde ses mains.", en: 'Greymill is drowned in fog. You cannot see the end of the strip. Prosper is looking at his hands.' } },
            { who: 'pilot', text: { fr: "Un quart d'heure. Le temps de boire quelque chose de chaud. Ça lève toujours au quart.", en: 'A quarter of an hour. Long enough for something hot. It always lifts at the quarter.' } },
            { who: 'you', text: { fr: "Comment vous savez ?", en: 'How do you know?' } },
            { who: 'pilot', text: { fr: "Je ne sais pas. Je sens. Ma mère sentait la pluie dans son genou ; moi c'est la brume, dans le dos. Ce n'est pas un don, c'est quarante ans ici.", en: 'I don\'t know. I feel it. My mother felt rain in her knee; with me it\'s fog, in my back. It isn\'t a gift, it\'s forty years here.' } },
            { who: 'narrator', text: { fr: "À dix heures moins le quart, la piste apparaît. Il ne dit rien. Il n'a pas besoin.", en: 'At a quarter to ten, the strip appears. He says nothing. He doesn\'t need to.' } },
          ],
        },
        {
          affinity: 12,
          title: { fr: "Le hangar de Bastien", en: 'Bastien\'s hangar' },
          lines: [
            { who: 'narrator', text: { fr: "Le soir, dans le hangar, Prosper vous montre une marque au crayon sur la poutre, à hauteur d'épaule.", en: 'In the evening, in the hangar, Prosper shows you a pencil mark on the beam, at shoulder height.' } },
            { who: 'pilot', text: { fr: "Bastien mesurait les pilotes ici, le jour de leur premier vol seul. Celle-là, c'est moi, à dix-sept ans. Il disait qu'on ne grandit plus après, sauf vers le haut.", en: 'Bastien measured pilots here, the day of their first solo. That one\'s me, at seventeen. He said you stop growing after that, except upward.' } },
            { who: 'you', text: { fr: "Et la vôtre, où est-elle ?", en: 'And where is yours?' } },
            { who: 'pilot', text: { fr: "Je viens de vous la montrer. Il n'y en a pas d'autre. Il n'a pas eu le temps de prendre un autre élève. Alors, je me suis dit… si le nouveau propriétaire tient la route, je ferai la marque moi-même.", en: 'I just showed you. There isn\'t another. He never got the time to take another student. So I thought… if the new owner is worth it, I\'ll make the mark myself.' } },
            { who: 'narrator', text: { fr: "Il sort un crayon de sa poche. Il le tenait depuis le premier jour.", en: 'He takes a pencil from his pocket. He has been carrying it since the first day.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'ilias', gender: 'm', age: 27,
    name: { fr: 'Ilias Ferrant', en: 'Ilias Ferrant' },
    origin: { fr: "Hauts-Plateaux d'Ocre", en: 'Ochre Reach' },
    traits: ['daredevil', 'thrifty'],
    portrait: { fr: "Grand, maigre, une écharpe rouge délavée qu'il ne quitte pas, et un carnet de comptes dans la poche de poitrine.", en: 'Tall, thin, a faded red scarf he never takes off, and an account book in his breast pocket.' },
    greeting: { fr: "Je vole vite et je dépense peu. Les deux. Vous verrez.", en: 'I fly fast and I spend little. Both. You\'ll see.' },
    wage: 7, starter: false,
    story: {
      title: { fr: 'Le col et la lettre', en: 'The Pass and the Letter' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'La moitié', en: 'Half' },
          lines: [
            { who: 'narrator', text: { fr: "Jour de paie. Ilias compte deux fois, met la moitié dans une enveloppe, écrit une adresse sur les Hauts-Plateaux.", en: 'Payday. Ilias counts twice, puts half in an envelope, writes an address up on the plateaus.' } },
            { who: 'you', text: { fr: "La moitié, chaque fois ?", en: 'Half, every time?' } },
            { who: 'pilot', text: { fr: "Ma mère tient l'auberge du col. L'hiver, il n'y a personne. L'auberge tient parce que je vole. Ce n'est pas triste, c'est un arrangement.", en: 'My mother keeps the inn at the pass. In winter there\'s no one. The inn stands because I fly. It isn\'t sad, it\'s an arrangement.' } },
            { who: 'pilot', text: { fr: "Et puis d'ici, Combe-aux-Rosées, ce n'est qu'à trois lieues du pied du col. Un jour je livrerai l'enveloppe moi-même.", en: 'Besides, from here Dewcombe is only three leagues from the foot of the pass. One day I\'ll deliver the envelope myself.' } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Plein gaz', en: 'Full throttle' },
          lines: [
            { who: 'narrator', text: { fr: "L'avion est rentré chaud, avec un bruit nouveau dans le moteur. Ilias a gagné cinq minutes sur l'horaire et perdu une bougie.", en: 'The plane came back hot, with a new noise in the engine. Ilias gained five minutes on the schedule and lost a spark plug.' } },
            { who: 'you', text: { fr: "Vous économisez sur tout sauf sur le moteur.", en: 'You save on everything except the engine.' } },
            { who: 'pilot', text: { fr: "Sur le col, quand la neige vient, on ne ralentit pas pour ménager le mulet. On passe, ou on reste de l'autre côté jusqu'au printemps. J'ai appris à voler comme ça.", en: 'Up at the pass, when the snow comes, you don\'t slow down to spare the mule. You get through, or you stay on the other side until spring. That\'s how I learned to fly.' } },
            { who: 'pilot', text: { fr: "Mais vous avez raison. Je vais apprendre l'autre façon. Un peu.", en: 'But you\'re right. I\'ll learn the other way. A little.' } },
          ],
        },
        {
          affinity: 12,
          title: { fr: 'Le Grand Blanc, un jour', en: 'The Great White, someday' },
          lines: [
            { who: 'narrator', text: { fr: "Sur la carte dépliée au café, Ilias a tracé au crayon une ligne qui part de la Croisette et monte, monte, jusqu'au bord du papier.", en: 'On the map spread out at the café, Ilias has drawn a pencil line that leaves Crosslet Field and climbs, climbs, to the edge of the paper.' } },
            { who: 'pilot', text: { fr: "Le Grand Blanc, après la dernière lampe. Huit heures de glace, à ce qu'on dit, et pas un village. Personne n'y est jamais allé.", en: 'The Great White, past the last lamp. Eight hours of ice, they say, and not a single village. No one has ever been.' } },
            { who: 'you', text: { fr: "Et vous voulez y aller plein gaz ?", en: 'And you want to go there at full throttle?' } },
            { who: 'pilot', text: { fr: "Non. Avec vous. Quand on fera des moteurs pour ça, et que j'aurai appris à les ménager. Vous voyez, j'écoute. Je mets juste du temps.", en: 'No. With you. Once they build engines for it, and I\'ve learned to nurse one. See, I do listen. I just take my time.' } },
            { who: 'narrator', text: { fr: "Il efface un bout de la ligne, et la retrace, un peu moins droite. Plus prudente.", en: 'He rubs out part of the line and draws it again, a little less straight. More careful.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'garance', gender: 'f', age: 29,
    name: { fr: 'Garance Thuillier', en: 'Garance Thuillier' },
    origin: { fr: 'Pont-de-Brume', en: 'Mistbridge' },
    traits: ['daredevil', 'homeheart'],
    portrait: { fr: "Petite, vive, une écharpe nouée serré et des lunettes d'aviateur remontées sur le front même au sol. Elle parle vite et atterrit court.", en: 'Small, quick, a tightly knotted scarf and flying goggles pushed up on her forehead even on the ground. She talks fast and lands short.' },
    greeting: { fr: "J'ai grandi de l'autre côté de la rivière, à vous regarder vous poser. Vous avez une place, ou je dois encore regarder ?", en: "I grew up on the other side of the river, watching you land. Have you got a seat, or do I keep watching?" },
    wage: 9, starter: false,
    story: {
      title: { fr: "De l'autre côté de la rivière", en: 'The Other Side of the River' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Le quai du marché', en: 'The market quay' },
          lines: [
            { who: 'narrator', text: { fr: "Au retour de Pont-de-Brume, Garance ne descend pas tout de suite. Elle regarde le quai du marché, de l'autre côté de l'eau.", en: 'Back from Mistbridge, Garance does not climb out straight away. She looks at the market quay, on the other side of the water.' } },
            { who: 'pilot', text: { fr: "C'est là que je me mettais. Entre les caisses de poisson, pour que le poissonnier ne me voie pas. De là, on voit toute la piste de la Croisette.", en: "That's where I used to stand. Between the fish crates, so the fishmonger wouldn't see me. From there you can see the whole Crosslet strip." } },
            { who: 'you', text: { fr: "Vous regardiez quoi ?", en: 'What were you watching?' } },
            { who: 'pilot', text: { fr: "Les atterrissages. Un bon, on l'entend avant de le voir : le moteur baisse, et plus rien. J'ai appris à les noter avant de savoir écrire.", en: "The landings. You hear a good one before you see it: the engine drops, and then nothing. I was grading them before I could write." } },
            { who: 'narrator', text: { fr: "Elle saute du marchepied. Vous n'avez pas entendu le moteur baisser, tout à l'heure. Vous ne lui direz pas.", en: 'She jumps down from the step. You did not hear her engine drop just now. You will not tell her.' } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Trop court', en: 'Too short' },
          lines: [
            { who: 'narrator', text: { fr: "Garance se pose aux Tilleuls en deux fois moins de pré qu'il n'en faut. Les vaches n'ont pas bougé. Prosper, lui, a posé sa tasse.", en: 'Garance lands at Lindenhollow in half the meadow it takes. The cows did not move. Prosper, though, has put down his cup.' } },
            { who: 'pilot', text: { fr: "Quoi ? Il restait de la place.", en: 'What? There was room to spare.' } },
            { who: 'you', text: { fr: "Il en restait trois mètres.", en: 'Three metres of it.' } },
            { who: 'pilot', text: { fr: "Trois mètres, c'est trois mètres. Je sais ce que la Grive peut faire. C'est tout ce que j'ai appris sur mon quai : ce que les avions peuvent faire, et ce que les pilotes croient qu'ils peuvent faire. Ce n'est pas pareil.", en: "Three metres is three metres. I know what the Thrush can do. That's all I ever learned on my quay: what planes can do, and what pilots think they can do. They aren't the same." } },
            { who: 'narrator', text: { fr: "Prosper reprend sa tasse. Il ne dit rien, mais il la regarde ranger l'avion, et il hoche la tête une fois.", en: 'Prosper picks up his cup again. He says nothing, but he watches her put the plane away, and nods once.' } },
          ],
        },
        {
          affinity: 12,
          title: { fr: 'La poutre', en: 'The beam' },
          lines: [
            { who: 'narrator', text: { fr: "Un soir, Garance s'arrête devant la poutre du hangar, là où Prosper a sa marque au crayon, à hauteur d'épaule.", en: 'One evening, Garance stops in front of the hangar beam, where Prosper has his pencil mark, at shoulder height.' } },
            { who: 'pilot', text: { fr: "Il m'a expliqué. Bastien mesurait les pilotes ici, le jour de leur premier vol seul. Moi, mon premier vol seul, je l'ai fait à seize ans, sur un appareil qui n'était pas à moi, et personne ne m'a mesurée.", en: "He explained it to me. Bastien measured pilots here, the day of their first solo. My first solo was at sixteen, in a machine that wasn't mine, and nobody measured me." } },
            { who: 'you', text: { fr: "Vous voulez qu'on le fasse maintenant ?", en: 'Do you want us to do it now?' } },
            { who: 'pilot', text: { fr: "Treize ans après ? Oui. Pas pour la marque. Pour la compagnie qu'elle fera à la sienne.", en: "Thirteen years late? Yes. Not for the mark. For the company it'll keep his." } },
            { who: 'narrator', text: { fr: "Prosper sort son crayon. Il l'a sur lui depuis le premier jour.", en: 'Prosper takes out his pencil. He has had it on him since the first day.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'yse', gender: 'f', age: 31,
    name: { fr: 'Ysé Loranne', en: 'Ysé Loranne' },
    origin: { fr: 'Archipel des Lanternes', en: 'Lantern Isles' },
    traits: ['nightowl', 'luckycharm'],
    portrait: { fr: "Petite, vive, une lanterne de cuivre accrochée au sac, et des taches de rousseur comme une carte d'îles.", en: 'Small, quick, a copper lantern hooked to her bag, and freckles like a map of islands.' },
    greeting: { fr: "Je préfère le soir. Le monde est plus honnête quand il faut l'éclairer soi-même.", en: 'I prefer the evening. The world is more honest when you have to light it yourself.' },
    wage: 8, starter: false,
    story: {
      title: { fr: 'Les lanternes du Val', en: 'The Lanterns of the Hollow' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Une lanterne sur six', en: 'One lantern in six' },
          lines: [
            { who: 'narrator', text: { fr: "Lanterne-du-Val, à la nuit tombée. Ysé compte les lumières le long de la piste en se posant. Une sur six est éteinte.", en: 'Lanternhollow, after dark. Ysé counts the lights along the strip as she lands. One in six is out.' } },
            { who: 'pilot', text: { fr: "Chez moi, dans l'Archipel, une lanterne éteinte sur la jetée, c'est quelqu'un qui n'est pas rentré. Ici, c'est juste de l'huile. Je mets du temps à m'y faire.", en: 'Back home, in the Isles, a dead lantern on the jetty means someone didn\'t come back. Here it\'s just oil. It takes me a while to get used to that.' } },
            { who: 'you', text: { fr: "Vous voulez qu'on en apporte, de l'huile ?", en: 'Shall we bring them some oil?' } },
            { who: 'pilot', text: { fr: "Je l'ai déjà mise dans le sac. Un pilote de nuit transporte toujours de la lumière pour les autres. C'est la règle.", en: 'Already in the bag. A night pilot always carries light for others. That\'s the rule.' } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Le bateau-poste', en: 'The mail boat' },
          lines: [
            { who: 'narrator', text: { fr: "Un contrat de lettres d'amour pour Lanterne-du-Val. Ysé lit l'étiquette du sac et sourit d'un côté seulement.", en: 'A contract of love letters for Lanternhollow. Ysé reads the bag\'s label and smiles with one side of her mouth only.' } },
            { who: 'pilot', text: { fr: "Mon père faisait le bateau-poste entre les îles. Il disait que les lettres d'amour pèsent plus lourd que les autres. Il l'a dit jusqu'au soir où le bateau n'est pas rentré.", en: 'My father ran the mail boat between the islands. He said love letters weigh more than the others. He said it right up to the evening the boat didn\'t come back.' } },
            { who: 'pilot', text: { fr: "Je suis venue dans les vallées pour ne plus voir la mer. J'ai trouvé un village qui allume des lanternes. On ne choisit pas ce qui nous suit.", en: 'I came to the valleys so I wouldn\'t have to look at the sea. I found a village that lights lanterns. You don\'t choose what follows you.' } },
            { who: 'you', text: { fr: "On peut donner ce sac à quelqu'un d'autre.", en: 'We can give this bag to someone else.' } },
            { who: 'pilot', text: { fr: "Sûrement pas. Il pèse lourd. C'est pour ça qu'il faut que ce soit moi.", en: 'Certainly not. It\'s heavy. That\'s exactly why it has to be me.' } },
          ],
        },
        {
          affinity: 12,
          title: { fr: 'La lanterne de cuivre', en: 'The copper lantern' },
          lines: [
            { who: 'narrator', text: { fr: "Au café, Ysé décroche la lanterne de cuivre de son sac et la pose entre vos deux tasses.", en: 'At the café, Ysé unhooks the copper lantern from her bag and sets it down between your two cups.' } },
            { who: 'pilot', text: { fr: "C'est celle du bateau. La seule chose qui soit revenue. Je la porte depuis six ans et je ne l'ai jamais allumée.", en: 'It\'s the one from the boat. The only thing that came back. I\'ve carried it six years and never lit it.' } },
            { who: 'pilot', text: { fr: "Je voudrais qu'elle reste ici. Au bout de la piste, du côté du chemin de la Croisette. Pour ceux qui rentrent tard.", en: 'I\'d like it to stay here. At the end of the strip, on the Crosslet Lane side. For those who come home late.' } },
            { who: 'you', text: { fr: "On l'allumera tous les soirs.", en: 'We\'ll light it every evening.' } },
            { who: 'narrator', text: { fr: "Elle hoche la tête. Ce soir-là, pour la première fois, c'est elle qui craque l'allumette.", en: 'She nods. That evening, for the first time, she is the one who strikes the match.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'aurele', gender: 'm', age: 58,
    name: { fr: 'Aurèle Combray', en: 'Aurel Combray' },
    origin: { fr: 'Côte de Saline', en: 'Saltshore' },
    traits: ['goldenhands', 'longhaul'],
    portrait: { fr: "Trapu, les mains tachées d'huile jusqu'aux coudes, une moustache blanche, et une photo d'enfant dans la casquette.", en: 'Stocky, oil-stained to the elbows, a white moustache, and a child\'s photograph tucked in his cap.' },
    greeting: { fr: "J'ai réparé des hydravions trente ans sur la Côte. Votre biplan, c'est une bicyclette. Donnez-le-moi une heure.", en: 'Thirty years fixing seaplanes on the Shore. Your biplane is a bicycle. Give it to me for an hour.' },
    wage: 9, starter: false,
    story: {
      title: { fr: 'Le moteur qui tousse', en: 'The Coughing Engine' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Du fil de fer', en: 'Wire' },
          lines: [
            { who: 'narrator', text: { fr: "La Grive est rentrée avec un bruit de casserole. Aurèle a ouvert le capot, écouté, et sorti de sa poche un rouleau de fil de fer.", en: 'The Thrush came back sounding like a saucepan. Aurel opened the cowling, listened, and took a roll of wire from his pocket.' } },
            { who: 'you', text: { fr: "Du fil de fer ? Sérieusement ?", en: 'Wire? Seriously?' } },
            { who: 'pilot', text: { fr: "Sur la Côte, quand un hydravion tombe en panne, il est sur l'eau. Pas d'atelier à trois lieues. Vous réparez avec ce que vous avez dans les poches, ou vous dérivez jusqu'au large.", en: 'On the Shore, when a seaplane breaks down, it\'s on the water. No workshop three leagues away. You fix it with what\'s in your pockets, or you drift out to sea.' } },
            { who: 'pilot', text: { fr: "Ça tiendra jusqu'à Pont-de-Brume. Après, on fera les choses proprement. Mais d'abord, le courrier.", en: 'It\'ll hold to Mistbridge. After that we\'ll do it properly. But first, the mail.' } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'La photo dans la casquette', en: 'The photograph in the cap' },
          lines: [
            { who: 'narrator', text: { fr: "La photo est tombée de la casquette pendant qu'il se penchait sur le moteur. Une petite fille sur une jetée, les pieds dans l'eau.", en: 'The photograph fell from his cap as he bent over the engine. A little girl on a jetty, feet in the water.' } },
            { who: 'pilot', text: { fr: "Ma petite-fille. Lise. Huit ans. Elle vit sur la Côte avec sa mère. Elle croit que je suis chef mécanicien d'une grande compagnie.", en: 'My granddaughter. Lise. Eight. She lives on the Shore with her mother. She thinks I\'m chief engineer of a great company.' } },
            { who: 'you', text: { fr: "Vous l'êtes. On est juste une petite compagnie.", en: 'You are. We\'re just a small company.' } },
            { who: 'pilot', text: { fr: "Vous voyez ? C'est pour ça que je suis resté. Les gens d'ici disent les choses simplement. Je lui écris chaque semaine. Un de ces jours, je lui porterai la lettre moi-même.", en: 'See? That\'s why I stayed. People here say things plainly. I write her every week. One of these days, I\'ll carry the letter myself.' } },
          ],
        },
        {
          affinity: 12,
          title: { fr: "L'atelier", en: 'The workshop' },
          lines: [
            { who: 'narrator', text: { fr: "Aurèle a rangé le hangar sans qu'on le lui demande. Chaque outil a sa place dessinée au crayon sur la planche.", en: 'Aurel has tidied the hangar without being asked. Every tool has its place drawn in pencil on the board.' } },
            { who: 'pilot', text: { fr: "Sur la Côte, j'avais un atelier comme ça. Je l'ai vendu quand ma femme est partie. Je pensais que je n'en voudrais plus jamais.", en: 'On the Shore I had a workshop like this. I sold it when my wife died. I thought I\'d never want another.' } },
            { who: 'pilot', text: { fr: "Et puis il y a eu ce hangar qui fermait mal, et vos avions qui toussaient, et ce chemin avec sa petite croix où tout le monde pose la main. On aurait dit que l'endroit avait besoin de quelqu'un.", en: 'And then there was this hangar that wouldn\'t shut, and your coughing planes, and that lane with its little cross where everyone rests a hand. It was as if the place needed someone.' } },
            { who: 'you', text: { fr: "Il avait besoin de vous.", en: 'It needed you.' } },
            { who: 'pilot', text: { fr: "Alors on dira que c'est mon atelier. Et je ne le vendrai pas, celui-là.", en: 'Then we\'ll call it my workshop. And this one I\'m not selling.' } },
          ],
        },
      ],
    },
  },
  // ---- v0.2 : deux pilotes de passage, venus de plus loin ----
  {
    id: 'solenn', gender: 'f', age: 36,
    name: { fr: 'Solenn Darrieux', en: 'Solenn Darrieux' },
    origin: { fr: 'Forêt de Cuivre', en: 'Copperwood' },
    traits: ['nightowl', 'goldenhands'],
    portrait: { fr: "Une tresse rousse serrée, des mains tachées de graisse, et une petite lanterne de cuivre accrochée à la ceinture qu'elle ne retire jamais.", en: 'A tight red braid, grease-stained hands, and a small copper lantern hooked to her belt that she never takes off.' },
    greeting: { fr: "On m'a dit que votre compagnie ne craignait pas le soir. La nuit, c'est mon affaire.", en: "I heard your company isn't afraid of the dusk. Night is my business." },
    wage: 10, starter: false,
    story: {
      title: { fr: 'La lanterne de la forêt', en: 'The Forest Lantern' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Ce qu\'on voit la nuit', en: 'What you see at night' },
          lines: [
            { who: 'narrator', text: { fr: "Solenn rentre de Lanterne-du-Val à onze heures du soir, comme si c'était midi. Elle accroche sa petite lanterne au clou du hangar avant de parler.", en: 'Solenn comes back from Lanternhollow at eleven at night as if it were noon. She hangs her little lantern on the hangar nail before she speaks.' } },
            { who: 'you', text: { fr: "Vous n'avez pas peur de la nuit ?", en: "You're not afraid of the dark?" } },
            { who: 'pilot', text: { fr: "Dans la Forêt de Cuivre, la nuit tombe à quatre heures sous les arbres. On apprend à voir autrement : les ombres qui bougent, celles qui ne bougent pas, et la lumière qu'on emporte.", en: "In Copperwood, night falls at four under the trees. You learn to see differently: the shadows that move, the ones that don't, and the light you carry with you." } },
            { who: 'pilot', text: { fr: "Le jour, tout le monde voit tout. La nuit, on ne voit que ce qui compte.", en: 'By day, everyone sees everything. By night, you only see what matters.' } },
            { who: 'narrator', text: { fr: "Elle reprend sa lanterne. Elle ne l'a pas allumée de tout le vol.", en: 'She takes back her lantern. She never lit it the whole flight.' } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Le moteur de son père', en: "Her father's engine" },
          lines: [
            { who: 'narrator', text: { fr: "Un matin, vous trouvez Solenn sous la Grive, qui parle au moteur. Pas fort. Comme à un cheval.", en: 'One morning you find Solenn under the Thrush, talking to the engine. Not loudly. The way you talk to a horse.' } },
            { who: 'you', text: { fr: "Il répond ?", en: 'Does it answer?' } },
            { who: 'pilot', text: { fr: "Toujours. Mon père réparait les scieries de la Forêt. Il disait qu'une machine qui casse, c'est une machine qu'on n'a pas écoutée. J'ai écouté toute mon enfance.", en: "Always. My father fixed the sawmills in the Forest. He said a machine that breaks is a machine nobody listened to. I listened all through my childhood." } },
            { who: 'pilot', text: { fr: "Celui-ci dit qu'il a soif, et qu'il n'aime pas la brume. Comme Prosper.", en: "This one says it's thirsty, and it doesn't like fog. Like Prosper." } },
            { who: 'narrator', text: { fr: "Prosper, derrière vous, ne dit rien. Mais il sourit, ce qui est rare.", en: 'Prosper, behind you, says nothing. But he smiles, which is rare.' } },
          ],
        },
        {
          affinity: 12, needs: { pages: ['s-route-archipel'] },
          title: { fr: 'La lanterne de cuivre', en: 'The copper lantern' },
          lines: [
            { who: 'narrator', text: { fr: "Le soir où vous ouvrez la route des îles, Solenn décroche sa petite lanterne et vous la tend.", en: 'The evening you open the island road, Solenn unhooks her little lantern and holds it out to you.' } },
            { who: 'pilot', text: { fr: "Elle vient de la fabrique de l'Anse-des-Lanternes. Ma mère l'a rapportée de là-bas, avant moi. Elle disait qu'une lanterne, ça ne sert pas à voir : ça sert à être vue.", en: "It comes from the works at Lanterncove. My mother brought it back from there, before I was born. She said a lantern isn't for seeing: it's for being seen." } },
            { who: 'you', text: { fr: "Pourquoi me la donner ?", en: 'Why give it to me?' } },
            { who: 'pilot', text: { fr: "Je ne vous la donne pas. Je la mets au bout de votre ponton. Pour que les îles sachent d'où on vient. Et pour que je retrouve le chemin de la Croisette, la nuit.", en: "I'm not giving it to you. I'm putting it at the end of your pontoon. So the Isles know where we come from. And so I can find Crosslet Lane again at night." } },
            { who: 'narrator', text: { fr: "Elle l'allume. C'est la première fois que vous la voyez allumée.", en: 'She lights it. It is the first time you have seen it lit.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'teodor', gender: 'm', age: 41,
    name: { fr: 'Teodor Vashti', en: 'Teodor Vashti' },
    origin: { fr: 'Désert de Verre', en: 'Glass Flats' },
    traits: ['longhaul', 'luckycharm'],
    portrait: { fr: "Un grand homme calme, la peau tannée, un foulard blanc qu'il garde même sous la pluie. Il compte tout : les lieues, les litres, les étoiles.", en: 'A tall, calm man, sun-tanned, with a white scarf he keeps on even in the rain. He counts everything: leagues, litres, stars.' },
    greeting: { fr: "Je viens de loin et je vais loin. Si vous avez des lignes qui dépassent l'horizon, on peut discuter.", en: 'I come from far and I go far. If you have routes past the horizon, we can talk.' },
    wage: 11, starter: false,
    story: {
      title: { fr: 'Le compte des étoiles', en: 'Counting the Stars' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Les lieues et les litres', en: 'Leagues and litres' },
          lines: [
            { who: 'narrator', text: { fr: "Avant chaque vol, Teodor écrit trois chiffres sur sa manche, au crayon. Il les efface au retour.", en: 'Before every flight, Teodor writes three numbers on his sleeve, in pencil. He rubs them out when he is back.' } },
            { who: 'you', text: { fr: "Qu'est-ce que vous notez ?", en: 'What do you write?' } },
            { who: 'pilot', text: { fr: "Les lieues, les litres, et le nombre d'étoiles que je dois voir avant de faire demi-tour. Dans le Désert de Verre, il n'y a pas de village au bout. Il n'y a que le chiffre.", en: "The leagues, the litres, and the number of stars I must see before turning back. In the Glass Flats there is no village at the end. There is only the number." } },
            { who: 'pilot', text: { fr: "Ici, il y a toujours un village. Je note quand même. Par respect pour le désert.", en: 'Here, there is always a village. I still write it down. Out of respect for the desert.' } },
            { who: 'narrator', text: { fr: "Il efface les chiffres avec le pouce. La manche est grise de tous les vols d'avant.", en: 'He rubs the numbers out with his thumb. The sleeve is grey with all the flights before.' } },
          ],
        },
        {
          affinity: 7, needs: { pilots: ['yse'] },
          title: { fr: 'Le porte-bonheur', en: 'The lucky charm' },
          lines: [
            { who: 'narrator', text: { fr: "Ysé prétend que Teodor a de la chance. Il a traversé un grain sans une goutte, trouvé une pièce rare au marché, et le bac était à quai quand il est arrivé.", en: 'Ysé claims Teodor is lucky. He crossed a squall without a drop, found a rare part at the market, and the ferry was at the quay when he arrived.' } },
            { who: 'you', text: { fr: "C'est le foulard ?", en: 'Is it the scarf?' } },
            { who: 'pilot', text: { fr: "Le foulard est à mon frère. Il est resté dans le désert. La chance, c'est de regarder plus longtemps que les autres avant de décider. Les gens appellent ça de la chance parce qu'ils ne voient pas le regard.", en: "The scarf is my brother's. He stayed in the desert. Luck is looking longer than the others before deciding. People call it luck because they don't see the looking." } },
            { who: 'pilot', text: { fr: "Mais je ne contredis pas Ysé. Ça lui fait plaisir, et ça ne coûte rien.", en: "But I don't contradict Ysé. It makes her happy, and it costs nothing." } },
            { who: 'narrator', text: { fr: "Il remet le foulard droit. Il pleut. Il ne l'enlève pas.", en: 'He straightens the scarf. It is raining. He does not take it off.' } },
          ],
        },
        {
          affinity: 12, needs: { pages: ['s-ile-du-bout'] },
          title: { fr: "La dernière île", en: 'The last island' },
          lines: [
            { who: 'narrator', text: { fr: "Teodor rentre de l'Île-du-Bout à l'aube. Il ne descend pas tout de suite de l'hydravion. Il regarde vers le nord.", en: 'Teodor comes back from Lastholm at dawn. He does not climb out of the seaplane straight away. He is looking north.' } },
            { who: 'pilot', text: { fr: "Il y avait une lettre à la dernière lanterne. Pour quelqu'un parti vers le Grand Blanc. Personne ne l'a prise depuis trois ans.", en: 'There was a letter at the last lantern. For someone gone to the Great White. No one has collected it in three years.' } },
            { who: 'you', text: { fr: "Vous l'avez laissée ?", en: 'Did you leave it?' } },
            { who: 'pilot', text: { fr: "Je l'ai laissée. Et j'en ai mis une à côté. Pour mon frère. Le désert et la glace, c'est le même endroit, vu d'assez haut : un endroit où on ne revient pas, et où quelqu'un pose quand même une lettre.", en: "I left it. And I put one beside it. For my brother. The desert and the ice are the same place, seen from high enough: a place you don't come back from, where someone still leaves a letter." } },
            { who: 'narrator', text: { fr: "Il écrit trois chiffres sur sa manche. Il ne les efface pas, cette fois.", en: 'He writes three numbers on his sleeve. This time, he does not rub them out.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'hedda', gender: 'f', age: 49,
    name: { fr: 'Hedda Vilmorin', en: 'Hedda Vilmorin' },
    origin: { fr: 'Grand Blanc', en: 'Great White' },
    traits: ['longhaul', 'thrifty'],
    portrait: { fr: "Grande, lente à parler, une parka usée jusqu'à la trame et des gants qu'elle ne quitte jamais tout à fait. Elle calcule le carburant à voix haute, par habitude.", en: 'Tall, slow to speak, a parka worn through and gloves she never quite takes off. She counts fuel out loud, from habit.' },
    greeting: { fr: "Je descends du nord. Là-haut, on vole loin ou on ne vole pas. J'ai entendu dire que vous ouvriez des lignes.", en: "I've come down from the north. Up there you fly far or you don't fly. I hear you've been opening routes." },
    wage: 12, starter: false,
    story: {
      title: { fr: 'Ce que le nord garde', en: 'What the North Keeps' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Le litre de trop', en: 'The extra litre' },
          lines: [
            { who: 'narrator', text: { fr: "Avant chaque vol, Hedda vide un peu du réservoir. Un seau, pas plus, qu'elle repose près du hangar.", en: 'Before each flight, Hedda drains a little from the tank. A bucket, no more, which she sets down beside the hangar.' } },
            { who: 'you', text: { fr: "Vous enlevez du carburant ?", en: 'You take fuel out?' } },
            { who: 'pilot', text: { fr: "Je mets ce qu'il faut, plus un quart. Pas plus. Au Grand Blanc, le litre de trop, c'est du poids ; le litre qui manque, c'est la glace. On apprend vite où est la ligne.", en: "I put in what's needed, plus a quarter. No more. In the Great White, the extra litre is weight; the missing litre is the ice. You learn fast where the line is." } },
            { who: 'pilot', text: { fr: "Ici, vous avez des villages partout. Vous n'imaginez pas le luxe que c'est.", en: "Here you have villages everywhere. You have no idea what a luxury that is." } },
            { who: 'narrator', text: { fr: "Elle laisse le seau. Le lendemain, il est vide : quelqu'un a rempli la lampe du hangar avec.", en: 'She leaves the bucket. The next day it is empty: someone has filled the hangar lamp from it.' } },
          ],
        },
        {
          affinity: 7, needs: { pages: ['s-ile-du-bout'], pilots: ['teodor'] },
          title: { fr: 'Les boîtes de la dernière lanterne', en: 'The boxes at the last lantern' },
          lines: [
            { who: 'narrator', text: { fr: "Au retour de l'Île-du-Bout, Hedda pose une petite boîte en fer-blanc sur l'établi. Teodor s'approche sans rien demander.", en: 'Back from Lastholm, Hedda sets a small tin box on the workbench. Teodor comes over without asking anything.' } },
            { who: 'pilot', text: { fr: "Au nord, chaque poste a une boîte comme celle-ci. On y met les lettres pour ceux qui sont partis plus loin. Elles attendent. Parfois trois ans, parfois dix.", en: "Up north, every post has a box like this one. You put in the letters for those who've gone further. They wait. Sometimes three years, sometimes ten." } },
            { who: 'you', text: { fr: "Et ensuite ?", en: 'And then?' } },
            { who: 'pilot', text: { fr: "Ensuite quelqu'un revient, et il y a son nom dessus. Ça arrive. Pas souvent. Mais ça arrive, et ce jour-là il n'y a rien de plus important au monde que cette boîte.", en: "Then someone comes back, and their name is on one. It happens. Not often. But it happens, and on that day there is nothing in the world more important than that box." } },
            { who: 'narrator', text: { fr: "Teodor ne dit rien. Il sort, et il reste longtemps à regarder le nord.", en: 'Teodor says nothing. He goes outside, and stands a long while looking north.' } },
          ],
        },
        {
          affinity: 12, needs: { pages: ['s-sainte-lueur'], pilots: ['solenn'] },
          title: { fr: 'Pourquoi elle est descendue', en: 'Why she came south' },
          lines: [
            { who: 'narrator', text: { fr: "Tard un soir, sous la lanterne de cuivre du ponton, Hedda parle sans qu'on lui demande.", en: 'Late one evening, under the copper lantern on the pontoon, Hedda speaks without being asked.' } },
            { who: 'pilot', text: { fr: "Vingt-deux ans au Grand Blanc. J'ai porté du courrier à des gens que je n'ai jamais vus, dans des endroits qui n'ont pas de nom sur les cartes. Un jour, j'ai posé l'appareil et je me suis dit : je ne sais plus à quoi ressemble quelqu'un qui attend sa lettre.", en: "Twenty-two years in the Great White. I carried mail to people I never saw, in places with no name on the charts. One day I set the machine down and thought: I no longer know what someone waiting for their letter looks like." } },
            { who: 'you', text: { fr: "Et maintenant ?", en: 'And now?' } },
            { who: 'pilot', text: { fr: "Maintenant je le sais. Ils sont douze sur un ponton avec des lanternes de couleur, et ils comptent les hublots. Je volerai encore loin, mais je veux voir qui reçoit.", en: "Now I know. They're twelve on a jetty with coloured lanterns, counting the portholes. I'll still fly far, but I want to see who receives." } },
            { who: 'narrator', text: { fr: "Elle regarde vers le nord, une dernière fois, puis rentre. Elle n'a pas remis ses gants.", en: 'She looks north, one last time, then goes inside. She has not put her gloves back on.' } },
          ],
        },
      ],
    },
  },
  // ---- v0.3 : la Forêt de Cuivre — un homme, une femme ; la parité tient à dix ----
  {
    id: 'gaspard', gender: 'm', age: 52,
    name: { fr: 'Gaspard Sorbier', en: 'Gaspard Sorbier' },
    origin: { fr: 'Villechaudron', en: 'Kettleby' },
    traits: ['weathersense', 'thrifty'],
    portrait: { fr: "Un homme sec aux jambes de marcheur, une besace de cuir en bandoulière même quand elle est vide, et une barbe grise où il reste toujours une feuille rousse.", en: 'A wiry man with a walker\'s legs, a leather satchel across his chest even when it is empty, and a grey beard that always has a copper leaf caught in it.' },
    greeting: { fr: "Trente ans que je porte le courrier de la forêt à pied. On dit que vos avions passent au-dessus. Moi, je connais chaque clairière par en dessous.", en: 'Thirty years carrying the forest\'s mail on foot. They say your planes fly over it. I know every clearing from underneath.' },
    wage: 8, starter: false,
    story: {
      title: { fr: 'Trente ans à pied', en: 'Thirty Years on Foot' },
      scenes: [
        {
          affinity: 3, needs: { pages: ['s-route-cuivre'] },
          title: { fr: 'Par en dessous', en: 'From underneath' },
          lines: [
            { who: 'narrator', text: { fr: "Au-dessus de la Forêt de Cuivre, Gaspard colle le front au hublot. Il ne regarde pas le cap. Il regarde les trous dans les feuilles.", en: 'Over Copperwood, Gaspard presses his forehead to the window. He is not watching the heading. He is watching the gaps in the leaves.' } },
            { who: 'pilot', text: { fr: "Là, le sentier des Charbonnières. Là, la source où je remplissais la gourde. Et là — vous voyez la tache claire ? — le pré où les sangliers m'ont fait monter dans un arbre, l'hiver de mes vingt ans.", en: 'There, the Charwood path. There, the spring where I filled my flask. And there — see the pale patch? — the meadow where the boar sent me up a tree, the winter I turned twenty.' } },
            { who: 'you', text: { fr: "Vous la reconnaissez, d'aussi haut ?", en: 'You can tell, from this high?' } },
            { who: 'pilot', text: { fr: "C'est la même forêt. Simplement, je ne l'avais jamais vue à l'endroit.", en: "It's the same forest. I'd just never seen it right side up." } },
            { who: 'narrator', text: { fr: "Il compte les clairières jusqu'à l'atterrissage, à voix basse, comme on compte des marches dans le noir.", en: 'He counts the clearings all the way down, under his breath, the way you count stairs in the dark.' } },
          ],
        },
        {
          affinity: 7, needs: { pages: ['s-le-hetre-roi'], pilots: ['hedda'] },
          title: { fr: 'Le creux du Hêtre-Roi', en: 'The hollow in the King Beech' },
          lines: [
            { who: 'narrator', text: { fr: "Au Hêtre-Roi, Gaspard descend avant que l'hélice ait fini de tourner. Il va droit à l'arbre — il faut six personnes pour en faire le tour — et passe le bras dans un creux, à hauteur d'homme.", en: 'At Kingbeech, Gaspard climbs down before the propeller has stopped. He goes straight to the tree — it takes six people to ring it with their arms — and reaches into a hollow at head height.' } },
            { who: 'pilot', text: { fr: "Ma boîte aux lettres. Ceux du fond des bois y laissaient leur courrier, et je passais le jeudi. Trois jours de marche pour un aller.", en: 'My letterbox. The people from deep in the woods left their mail in here, and I came by on Thursdays. Three days\' walk, one way.' } },
            { who: 'narrator', text: { fr: "Il en ressort une enveloppe verdie par la mousse. Pas d'adresse. Juste : « Au facteur. »", en: 'He brings out an envelope gone green with moss. No address. Just: "To the postman."' } },
            { who: 'you', text: { fr: "Elle est pour vous ?", en: "It's for you?" } },
            { who: 'pilot', text: { fr: "Depuis que j'ai arrêté, c'est à moi qu'ils écrivent. Pour me dire que le courrier arrive, maintenant, et qu'il arrive vite. Et qu'ils regrettent un peu le jeudi.", en: 'Since I stopped, they write to me. To tell me the mail comes now, and comes fast. And that they miss Thursdays, a little.' } },
            { who: 'narrator', text: { fr: "Le soir, au café, Hedda écoute l'histoire du creux sans rien dire. Puis, seulement : « Chez nous, c'était une boîte en fer-blanc. »", en: 'That evening, in the café, Hedda listens to the story of the hollow without a word. Then, only: "Back home it was a tin box."' } },
          ],
        },
        {
          affinity: 12,
          title: { fr: 'Le sac de Bastien', en: "Bastien's bag" },
          lines: [
            { who: 'narrator', text: { fr: "Gaspard entre au hangar avec un vieux sac de toile sous le bras, raide de poussière, renforcé de cuir aux coins. Sur le rabat, au pochoir à moitié effacé : CROISETTE.", en: 'Gaspard comes into the hangar with an old canvas mailbag under his arm, stiff with dust, leather at the corners. On the flap, in half-faded stencil: CROSSLET.' } },
            { who: 'pilot', text: { fr: "Il y a trente ans, un biplan est passé au-dessus du Hêtre-Roi et a lâché ce sac dans la clairière. Le premier courrier tombé du ciel dans la forêt. J'avais vingt-deux ans ; c'est moi qui l'ai porté le reste du chemin.", en: 'Thirty years ago, a biplane flew over Kingbeech and dropped this bag in the clearing. The first mail that ever fell out of the sky into the forest. I was twenty-two; I carried it the rest of the way.' } },
            { who: 'you', text: { fr: "Bastien.", en: 'Bastien.' } },
            { who: 'pilot', text: { fr: "Il a fait trois passages pour être sûr qu'on l'avait vu. Je lui ai fait signe avec ma casquette, il a battu des ailes. Je ne l'ai jamais rencontré. J'ai gardé le sac en me disant qu'un jour, je le rapporterais.", en: 'He made three passes to be sure someone had seen. I waved my cap and he rocked his wings. I never met him. I kept the bag, telling myself that one day I\'d bring it back.' } },
            { who: 'narrator', text: { fr: "Il l'accroche au clou, sous la poutre aux marques de crayon. Prosper le regarde faire sans un mot. Puis il touche le sac du bout des doigts, comme la croix du chemin de la Croisette.", en: 'He hangs it on the nail, under the beam with the pencil marks. Prosper watches without a word. Then he touches the bag with his fingertips, the way he touches the cross on Crosslet Lane.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'rosalie', gender: 'f', age: 26,
    name: { fr: 'Rosalie Martel', en: 'Rosalie Martel' },
    origin: { fr: 'Haut-Ferrand', en: 'Ferncrest' },
    traits: ['goldenhands', 'homeheart'],
    portrait: { fr: "Des avant-bras de forgeronne, une cicatrice blanche sur le dos d'une main, et un petit marteau de chaudronnier passé à la ceinture, comme d'autres portent un couteau.", en: "A smith's forearms, a white scar across the back of one hand, and a small coppersmith's hammer through her belt, the way other people carry a knife." },
    greeting: { fr: "Mon père tient la forge de Haut-Ferrand. Ça fait des mois que vous portez ses pièces : je suis venue voir qui.", en: "My father keeps the forge at Ferncrest. You've been flying his parts for months — I came to see who." },
    wage: 9, starter: false,
    story: {
      title: { fr: 'La marque au marteau', en: 'The Hammer Mark' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Ce qui sonne encore', en: 'While it still rings' },
          lines: [
            { who: 'narrator', text: { fr: "La Grive est rentrée de Haut-Ferrand le capot cabossé : un caillou levé par le vent de crête. Rosalie ne demande pas d'outil. Elle sort le petit marteau de sa ceinture.", en: 'The Thrush came back from Ferncrest with a dented cowling: a stone thrown up by the ridge wind. Rosalie doesn\'t ask for tools. She takes the little hammer from her belt.' } },
            { who: 'narrator', text: { fr: "Dix minutes, une centaine de coups très légers, et la tôle est lisse.", en: 'Ten minutes, a hundred very light blows, and the metal is smooth.' } },
            { who: 'you', text: { fr: "On aurait changé la pièce.", en: "We'd have replaced the part." } },
            { who: 'pilot', text: { fr: "À Haut-Ferrand, on ne jette pas ce qui sonne encore. Écoutez.", en: "At Ferncrest, you don't throw away anything that still rings. Listen." } },
            { who: 'narrator', text: { fr: "Elle tapote le capot. Il sonne clair, comme une cloche qu'on aurait couchée sur le flanc.", en: 'She taps the cowling. It rings clear, like a bell laid on its side.' } },
          ],
        },
        {
          affinity: 7, needs: { pilots: ['solenn'] },
          title: { fr: 'Le poinçon', en: "The maker's mark" },
          lines: [
            { who: 'narrator', text: { fr: "Rosalie demande à voir la petite lanterne de cuivre de Solenn. Solenn la lui tend sans comprendre. Rosalie la retourne et passe le pouce sur le fond.", en: "Rosalie asks to see Solenn's little copper lantern. Solenn hands it over without understanding. Rosalie turns it upside down and runs her thumb across the base." } },
            { who: 'pilot', text: { fr: "Un marteau et une étoile. C'est le poinçon de ma grand-mère. Elle était chaudronnière à Villechaudron, avant que la famille monte à Haut-Ferrand.", en: "A hammer and a star. That's my grandmother's mark. She was a coppersmith at Kettleby, before the family moved up to Ferncrest." } },
            { who: 'narrator', text: { fr: "Solenn ne dit rien pendant un moment. « Ma mère l'a achetée à la fabrique de l'Anse-des-Lanternes, dit-elle enfin. Au bout du monde. »", en: 'Solenn says nothing for a while. "My mother bought it at the Lanterncove works," she says at last. "At the end of the world."' } },
            { who: 'pilot', text: { fr: "Le cuivre de la forêt part aux îles en feuilles, et revient en lanternes. Ma grand-mère disait qu'on ne sait jamais qui on éclaire.", en: "Copperwood's copper goes out to the Isles in sheets and comes back as lanterns. My grandmother used to say you never know who you're lighting." } },
            { who: 'narrator', text: { fr: "Elle rend la lanterne. Solenn la tient un peu différemment, maintenant.", en: 'She hands the lantern back. Solenn holds it a little differently now.' } },
          ],
        },
        {
          affinity: 12,
          title: { fr: 'La cloche de Sonnefeuille', en: 'The Ringleaf bell' },
          lines: [
            { who: 'narrator', text: { fr: "Un soir, Rosalie déplie sur l'établi un dessin à l'encre : une cloche, ses cotes, son épaisseur, la courbe de ses flancs.", en: 'One evening Rosalie spreads an ink drawing across the workbench: a bell, its measurements, its thickness, the curve of its sides.' } },
            { who: 'pilot', text: { fr: "Les moines de Sonnefeuille fondaient les cloches de toute la forêt. La dernière avait quarante ans. Le vieux frère Anselme voulait en couler une encore, une seule, avant de ne plus pouvoir. Il m'a demandé de l'aider.", en: 'The Ringleaf monks cast the bells for the whole forest. The last one was forty years old. Old Brother Anselm wanted to pour one more — just one — before he no longer could. He asked me to help.' } },
            { who: 'you', text: { fr: "Pour qui ?", en: 'Who is it for?' } },
            { who: 'pilot', text: { fr: "Pour Sainte-Lueur. La chapelle de l'île n'avait pas de cloche : les enfants guettaient le courrier en comptant les hublots. Je voulais qu'ils l'entendent arriver.", en: 'For Glimmerkirk. The island chapel had no bell: the children watched for the mail by counting portholes. I wanted them to hear it coming.' } },
            { who: 'narrator', text: { fr: "Elle pose le doigt sur le chiffre écrit sous la cloche : son poids. Puis elle vous regarde. « Aucun avion ne porte ça tout seul. »", en: 'She puts her finger on the number written under the bell: its weight. Then she looks at you. "There isn\'t a plane that can carry that alone."' } },
          ],
        },
      ],
    },
  },
  // ---- Les Hauts-Plateaux d'Ocre — une femme, un homme ; la parité tient à douze ----
  {
    id: 'nour', gender: 'f', age: 33,
    name: { fr: 'Nour Vasseur', en: 'Nour Vasseur' },
    origin: { fr: 'Le Champ-des-Vents', en: 'Windlow' },
    traits: ['weathersense', 'longhaul'],
    portrait: { fr: "Un foulard clair noué sur la nuque, les yeux plissés par l'habitude du plein vent, et au poignet un ruban de toile qu'elle regarde plus souvent que l'heure.", en: 'A pale scarf tied at the nape, eyes narrowed by years of open wind, and round her wrist a ribbon of canvas she checks more often than the time.' },
    greeting: { fr: "J'ai appris à voler sans moteur. Avec un moteur, j'ai un peu l'impression de tricher. Je m'y ferai.", en: "I learned to fly without an engine. With one, I feel I'm cheating a little. I'll get used to it." },
    wage: 11, starter: false,
    story: {
      title: { fr: 'Le onzième moulin', en: 'The Eleventh Mill' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Le ruban', en: 'The ribbon' },
          lines: [
            { who: 'narrator', text: { fr: "Avant chaque départ, Nour lève le poignet et laisse pendre son ruban de toile. Elle attend qu'il se décide.", en: 'Before every departure, Nour lifts her wrist and lets the canvas ribbon hang. She waits for it to make up its mind.' } },
            { who: 'you', text: { fr: "Nous avons une manche à air, vous savez.", en: 'We do have a windsock, you know.' } },
            { who: 'pilot', text: { fr: "Elle dit d'où vient le vent. Le ruban me dit s'il compte rester.", en: 'That tells you where the wind is from. The ribbon tells me whether it means to stay.' } },
            { who: 'narrator', text: { fr: "Le ruban frémit, retombe, frémit encore. Elle hoche la tête, comme si on lui avait répondu.", en: 'The ribbon stirs, drops, stirs again. She nods, as if someone had answered.' } },
            { who: 'pilot', text: { fr: "Vingt minutes. Après, il ira voir ailleurs. Lui aussi, il a du courrier.", en: "Twenty minutes. After that it'll be off somewhere else. It has its own mail to deliver." } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'La toile', en: 'The canvas' },
          lines: [
            { who: 'narrator', text: { fr: "Il pleut. Nour recoud un accroc dans une aile, à petits points très serrés. Le fil est ciré, l'aiguille est courbe : ce ne sont pas des outils d'aviation.", en: "It's raining. Nour is mending a tear in a wing, in tiny close stitches. The thread is waxed and the needle is curved: these are not an airman's tools." } },
            { who: 'pilot', text: { fr: "C'est l'aiguille de mon père. Il y a onze moulins au Champ-des-Vents, et le onzième, c'était le nôtre.", en: "It's my father's needle. There are eleven mills at Windlow, and the eleventh was ours." } },
            { who: 'you', text: { fr: "C'était ?", en: 'Was?' } },
            { who: 'pilot', text: { fr: "Un hiver, il a démonté les ailes. J'avais quinze ans, je regardais les buses toute la journée. Il a pris la toile, les lattes, tout, et il m'a fait un planeur. Le moulin n'a plus tourné. Il disait qu'il n'avait jamais aimé la farine.", en: "One winter he took the sails down. I was fifteen, and I spent my days watching the buzzards. He took the canvas, the laths, all of it, and built me a glider. The mill never turned again. He used to say he'd never cared for flour." } },
            { who: 'narrator', text: { fr: "Elle coupe le fil avec les dents, et lisse la toile du plat de la main, longtemps.", en: 'She bites off the thread, and smooths the canvas with the flat of her hand, for a long time.' } },
          ],
        },
        {
          affinity: 12, needs: { pages: ['s-champ-des-vents'] },
          title: { fr: 'Dix, et puis onze', en: 'Ten, and then eleven' },
          lines: [
            { who: 'narrator', text: { fr: "Un colis attend dans le hangar, plus long qu'un homme, adressé au Champ-des-Vents. C'est de la toile neuve. Nour a payé le port avec ses trois dernières paies.", en: 'There is a parcel waiting in the hangar, longer than a man is tall, addressed to Windlow. It is new canvas. Nour has paid the postage with her last three wages.' } },
            { who: 'pilot', text: { fr: "Quatre ailes. J'ai fait couper à ses mesures, il les avait notées derrière la porte. Il va dire que c'est de l'argent jeté.", en: "Four sails. I had them cut to his measurements; he'd written them down behind the door. He'll say it's money thrown away." } },
            { who: 'you', text: { fr: "Et ensuite ?", en: 'And then?' } },
            { who: 'pilot', text: { fr: "Ensuite, il ira voir si les cordes tiennent. Juste pour voir.", en: "Then he'll go and see whether the ropes still hold. Just to see." } },
            { who: 'narrator', text: { fr: "Une semaine plus tard, en passant au-dessus du plateau, elle coupe les gaz sans prévenir. Dans le silence, vous comptez ensemble. Dix. Et puis, un peu en retard sur les autres, onze.", en: 'A week later, passing over the plateau, she cuts the engine without a word of warning. In the silence, the two of you count together. Ten. And then, a little behind the others, eleven.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'basile', gender: 'm', age: 63,
    name: { fr: 'Basile Roumieu', en: 'Basile Roumieu' },
    origin: { fr: 'La Haute-Bergerie', en: 'Ewelaw' },
    traits: ['luckycharm', 'homeheart'],
    portrait: { fr: "Une moustache blanche, une veste de laine qui sent la brebis malgré les lavages, et une façon de siffler entre ses dents qui fait lever la tête à tous les chiens du chemin.", en: 'A white moustache, a wool jacket that smells of sheep however often it is washed, and a way of whistling through his teeth that makes every dog on the lane look up.' },
    greeting: { fr: "J'ai laissé le troupeau à mon frère. Quarante ans à regarder passer les autres par en dessous, ça suffit. J'ai mon brevet, et je sais compter.", en: "I've left the flock to my brother. Forty years of watching other people go over is enough. I've got my licence, and I can count." },
    wage: 8, starter: false,
    story: {
      title: { fr: 'Cent douze', en: 'A Hundred and Twelve' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Le compte', en: 'The count' },
          lines: [
            { who: 'narrator', text: { fr: "Tous les soirs, avant de rentrer, Basile fait le tour du terrain en remuant les lèvres. Il touche une aile, une roue, le dossier d'une chaise.", en: 'Every evening, before going in, Basile walks round the field with his lips moving. He touches a wing, a wheel, the back of a chair.' } },
            { who: 'you', text: { fr: "Vous cherchez quelque chose ?", en: 'Have you lost something?' } },
            { who: 'pilot', text: { fr: "Non. Je compte. Les avions, les gens, le chat. Là-haut j'en avais cent douze ; ici, c'est plus vite fait, mais ça bouge davantage.", en: "No. I'm counting. The planes, the people, the cat. Up there I had a hundred and twelve; it's quicker here, but they move about more." } },
            { who: 'narrator', text: { fr: "Il vous regarde, et sa main se pose une seconde sur votre épaule.", en: 'He looks at you, and for a second his hand rests on your shoulder.' } },
            { who: 'pilot', text: { fr: "Vous, je vous compte en dernier. Comme le berger.", en: 'You I count last. Like the shepherd.' } },
          ],
        },
        {
          affinity: 7, needs: { pilots: ['ilias'] },
          title: { fr: 'Cent treize', en: 'A hundred and thirteen' },
          lines: [
            { who: 'narrator', text: { fr: "Au retour d'un vol, Basile raconte sans qu'on lui demande rien, en délaçant ses bottes.", en: 'Back from a flight, Basile starts telling it without being asked, while he unlaces his boots.' } },
            { who: 'pilot', text: { fr: "Un soir de neige, j'ai compté cent treize. J'ai recommencé trois fois. On en perd, des bêtes. On n'en gagne pas.", en: "One snowy night I counted a hundred and thirteen. I did it over three times. You lose animals. You don't gain them." } },
            { who: 'you', text: { fr: "Et alors ?", en: 'And?' } },
            { who: 'pilot', text: { fr: "Un gamin. Sept ans, au milieu des brebis, avec une écharpe rouge et la moitié d'un pain. Il était parti de l'auberge pour voir où dormaient les avions. Je l'ai ramené sur mon dos. Il a compté les virages tout haut, pour savoir ce que ça coûtait.", en: "A boy. Seven years old, in among the ewes, with a red scarf and half a loaf. He'd walked out of the inn to find out where the planes slept. I took him home on my back. He counted the bends out loud, to work out what it cost." } },
            { who: 'narrator', text: { fr: "De l'autre côté du hangar, quelqu'un resserre une écharpe rouge délavée, et fait comme s'il n'avait rien entendu.", en: 'On the other side of the hangar, somebody tightens a faded red scarf and pretends not to have heard.' } },
          ],
        },
        {
          affinity: 12,
          title: { fr: 'Le compte est bon', en: 'All present' },
          lines: [
            { who: 'narrator', text: { fr: "Il est tard, et un avion n'est pas rentré. Rien de grave : du vent, un détour. Tout le monde est allé se coucher, sauf Basile, assis sur la barrière.", en: "It's late, and one plane isn't back. Nothing serious: some wind, the long way round. Everyone has gone to bed except Basile, who is sitting on the gate." } },
            { who: 'you', text: { fr: "Vous n'êtes pas obligé d'attendre.", en: "You don't have to wait up." } },
            { who: 'pilot', text: { fr: "Un compte, ça ne se finit pas à une près. Mon frère m'a écrit : il en a cent douze ce soir. Moi, il m'en manque une.", en: "You can't leave a count one short. My brother's written: he has his hundred and twelve tonight. I've one missing." } },
            { who: 'narrator', text: { fr: "Il siffle, deux coups, entre ses dents. C'est absurde, à cette distance. Un moteur répond, derrière la crête.", en: 'He whistles, twice, through his teeth. It makes no sense, at that distance. An engine answers, behind the ridge.' } },
            { who: 'pilot', text: { fr: "Là. Le compte est bon. On peut fermer.", en: "There. That's everyone. We can shut the gate." } },
          ],
        },
      ],
    },
  },
  // ---- Le Désert de Verre (décembre 2026) ----
  {
    id: 'zelie', gender: 'f', age: 38,
    name: { fr: 'Zélie Marchetti', en: 'Zélie Marchetti' },
    origin: { fr: 'La Soufflerie', en: 'Kilnsand' },
    traits: ['goldenhands', 'thrifty'],
    portrait: { fr: "Les cheveux noués dans un torchon propre, des joues qui se creusent quand elle réfléchit, et sur les avant-bras de petites marques rondes, comme des confettis.", en: 'Hair tied up in a clean tea towel, cheeks that hollow when she is thinking, and small round marks along her forearms, like confetti.' },
    greeting: { fr: "J'ai soufflé du verre pendant quinze ans. Maintenant, j'aimerais bien voir où il va.", en: "I blew glass for fifteen years. Now I'd quite like to see where it goes." },
    wage: 10, starter: false,
    story: {
      title: { fr: 'La bulle', en: 'The Bubble' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Le four du lundi', en: 'The Monday furnace' },
          lines: [
            { who: 'narrator', text: { fr: "Zélie fait le tour du hangar. Devant chaque vitre, elle s'arrête, tape du bout de l'ongle, et écoute.", en: 'Zélie is going round the hangar. At every windowpane she stops, taps it with a fingernail, and listens.' } },
            { who: 'you', text: { fr: "Il y en a une de fêlée ?", en: 'Is one of them cracked?' } },
            { who: 'pilot', text: { fr: "Non, elles sont saines. Celles-ci sont de chez nous. Celle-là, c'est le four trois, un lundi.", en: "No, they're sound. These are ours. That one there is furnace three, on a Monday." } },
            { who: 'you', text: { fr: "Vous entendez que c'était un lundi ?", en: 'You can hear that it was a Monday?' } },
            { who: 'pilot', text: { fr: "Le lundi, on souffle trop fort. On a encore des choses à dire du dimanche.", en: "On Mondays people blow too hard. They've still got things to say about Sunday." } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'En bas, à gauche', en: 'Bottom left' },
          lines: [
            { who: 'narrator', text: { fr: "La lampe du hangar est vieille ; son verre a un défaut, une bulle grosse comme une lentille. Zélie la regarde comme on regarde une photo d'école.", en: "The hangar lamp is an old one, and there's a flaw in its glass, a bubble the size of a lentil. Zélie is looking at it the way you look at a school photograph." } },
            { who: 'pilot', text: { fr: "C'est moi, ça. Pour les vitres des lanternes, on nous demandait du verre sans rien dedans. Moi, j'en laissais une. Toujours en bas, à gauche.", en: "That's one of mine. For lantern panes they wanted glass with nothing in it. I used to leave one. Always bottom left." } },
            { who: 'you', text: { fr: "Personne n'a rien dit ?", en: 'And nobody said anything?' } },
            { who: 'pilot', text: { fr: "Le maître passait les vitres à la lumière. Il voyait très bien. Il les posait sur la pile, et il disait : « Marchetti, on refroidit trop vite, chez vous. »", en: "The master held every pane up to the light. He saw it perfectly well. He'd put it on the pile and say, “Marchetti, you're cooling them too fast.”" } },
            { who: 'pilot', text: { fr: "Quatre mille vitres, à peu près. Elles sont parties dans la paille, éteintes. Je n'en ai jamais vu une allumée.", en: "Four thousand panes, more or less. They went off packed in straw, unlit. I've never seen one with a light behind it." } },
          ],
        },
        {
          affinity: 12, needs: { pages: ['s-route-archipel'] },
          title: { fr: 'La petite tache', en: 'The little spot' },
          lines: [
            { who: 'narrator', text: { fr: "Vous l'avez emmenée dans les îles pour la poste du soir. Sur le ponton, les lanternes s'allument une par une. Zélie n'a pas encore posé son sac.", en: "You've taken her out to the Isles for the evening post. Along the landing stage the lanterns are being lit, one by one. Zélie hasn't put her bag down yet." } },
            { who: 'narrator', text: { fr: "Sur le mur de la poste, en bas, à gauche, il y a une tache de lumière, ronde, pas plus grande qu'une pièce. Quand le vent pousse la lanterne, elle se promène.", en: "On the post office wall, bottom left, there is a spot of light, round, no bigger than a coin. When the wind nudges the lantern, it goes for a walk." } },
            { who: 'narrator', text: { fr: "Une petite fille en chemise de nuit vient poser le doigt dessus, dit quelque chose tout bas, et repart se coucher.", en: 'A small girl in a nightdress comes and puts her finger on it, whispers something, and goes back to bed.' } },
            { who: 'you', text: { fr: "Vous ne lui dites pas que c'est vous ?", en: "Aren't you going to tell her it was you?" } },
            { who: 'pilot', text: { fr: "Non. Elle a sûrement une bien meilleure explication.", en: "No. I'm sure she has a much better explanation." } },
            { who: 'narrator', text: { fr: "Au retour, avant de démarrer, elle tape de l'ongle sur la vitre du poste de pilotage, et elle écoute. « Un jeudi », dit-elle. « Un très bon jeudi. »", en: 'Before starting the engine for home, she taps the cockpit window with a fingernail, and listens. “A Thursday,” she says. “A very good Thursday.”' } },
          ],
        },
      ],
    },
  },
  {
    id: 'idriss', gender: 'm', age: 24,
    name: { fr: 'Idriss Ouari', en: 'Idriss Ouari' },
    origin: { fr: 'Le Grand-Miroir', en: 'Mirrormere' },
    traits: ['daredevil', 'longhaul'],
    portrait: { fr: "Grand, pieds nus dans des bottes trop larges, des lunettes fumées qu'il oublie sur son front, et une façon de regarder par terre qui n'a rien de timide.", en: 'Tall, barefoot inside boots a size too big, smoked glasses forgotten on his forehead, and a way of looking at the ground that has nothing shy about it.' },
    greeting: { fr: "Je vole un peu bas, on vous le dira. Ce n'est pas pour faire le malin. C'est pour la compagnie.", en: "I fly a bit low, they'll tell you. It's not showing off. It's for the company." },
    wage: 10, starter: false,
    story: {
      title: { fr: "L'avion d'en bas", en: 'The Plane Below' },
      scenes: [
        {
          affinity: 3,
          title: { fr: "L'autre", en: 'The other one' },
          lines: [
            { who: 'narrator', text: { fr: "Idriss est rentré par la rivière, si bas que les canards se sont assis. Prosper n'a rien dit, très fort.", en: 'Idriss came home along the river, so low that the ducks sat down. Prosper said nothing, very loudly.' } },
            { who: 'you', text: { fr: "Vous étiez à quelle hauteur ?", en: 'How high were you?' } },
            { who: 'pilot', text: { fr: "Je ne sais pas. Je regardais l'autre.", en: "I don't know. I was looking at the other one." } },
            { who: 'you', text: { fr: "Quel autre ?", en: 'What other one?' } },
            { who: 'pilot', text: { fr: "Celui d'en bas. Au Grand-Miroir, il y en a toujours un. Il fait tout comme vous, à l'envers, et il arrive toujours en même temps. Ici, il ne vient que les jours sans vent. C'est un peu vide, sinon.", en: "The one below. At Mirrormere there always is one. He does everything you do, upside down, and he always gets there when you do. Here he only comes when there's no wind. It's a bit empty otherwise." } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Pieds nus', en: 'Barefoot' },
          lines: [
            { who: 'narrator', text: { fr: "Il balaie le hangar avant le lever du jour, sans qu'on le lui ait demandé, à grands gestes réguliers. Ses bottes sont restées à la porte.", en: "He is sweeping the hangar before daybreak, though nobody asked, in long even strokes. His boots are standing by the door." } },
            { who: 'pilot', text: { fr: "Chez nous, on est douze. On part en ligne, dans le noir, et on pousse le sable d'un bord à l'autre. Pieds nus, pour ne pas rayer. J'ai commencé à six ans, entre ma mère et un monsieur qui chantait.", en: "There are twelve of us back home. You set off in a line, in the dark, and push the sand from one side to the other. Barefoot, so as not to scratch. I started at six, between my mother and a man who sang." } },
            { who: 'pilot', text: { fr: "Mon premier avion, je l'ai vu dans le verre. Entre mes pieds. Je n'ai pas levé la tête : j'ai cru qu'il volait en dessous.", en: "The first plane I ever saw, I saw in the glass. Between my feet. I didn't look up. I thought it was flying underneath." } },
            { who: 'you', text: { fr: "Et votre mère ?", en: 'And your mother?' } },
            { who: 'pilot', text: { fr: "Elle a dit : « Balaie, il va se poser sur toi. »", en: 'She said, “Sweep, or it\'ll land on you.”' } },
          ],
        },
        {
          affinity: 12, needs: { pages: ['s-grand-miroir'] },
          title: { fr: 'Quarante ans de verre', en: 'Forty years of glass' },
          lines: [
            { who: 'narrator', text: { fr: "Sa mère a rendu son balai. Quarante ans, et les genoux. Idriss a demandé l'avion pour l'après-midi, et il a volé haut, pour une fois.", en: "His mother has handed in her broom. Forty years, and her knees. Idriss asked for the plane for the afternoon, and for once he flew high." } },
            { who: 'pilot', text: { fr: "Elle n'était jamais montée. Elle tenait son sac sur ses genoux, avec les deux mains. J'ai mis le soleil dans le dos, pour qu'elle voie tout d'un coup.", en: "She'd never been up. She had her bag on her lap and both hands on it. I put the sun behind us, so she'd see it all at once." } },
            { who: 'you', text: { fr: "Qu'est-ce qu'elle a dit ?", en: 'What did she say?' } },
            { who: 'pilot', text: { fr: "Rien, longtemps. Trois lieues de ciel par terre, et nous au milieu, tout petits. Je me suis dit : ça y est, elle voit ce qu'elle a fait.", en: "Nothing, for a long time. Three leagues of sky on the ground, and us in the middle of it, tiny. I thought: there, now she can see what she's done." } },
            { who: 'pilot', text: { fr: "Et puis elle a tendu le doigt vers un coin, tout au fond. « Là », elle a dit. « Ils ont oublié un bout. »", en: 'And then she pointed to a corner, right over at the far end. “There,” she said. “They\'ve missed a bit.”' } },
            { who: 'narrator', text: { fr: "Il rit encore en rangeant ses lunettes. Il les a mises, ce soir, et il fait presque nuit.", en: "He is still laughing as he puts his glasses away. He has been wearing them this evening, and it's nearly dark." } },
          ],
        },
      ],
    },
  },
  {
    id: 'colombe', gender: 'f', age: 61,
    name: { fr: 'Colombe Aubrac', en: 'Colombe Aubrac' },
    origin: { fr: 'Les Tilleuls', en: 'Lindenhollow' },
    traits: ['thrifty', 'luckycharm'],
    portrait: { fr: "Un chignon blanc sous le casque, un crayon rouge derrière l'oreille, et un regard qui fait rentrer les chemises dans les pantalons.", en: 'A white bun under the helmet, a red pencil behind one ear, and a look that makes people tuck their shirts in.' },
    greeting: { fr: "Trente-quatre ans d'école aux Tilleuls. J'ai appris à voler l'année d'après. J'apporte mes crayons.", en: "Thirty-four years at Lindenhollow school. I learned to fly the year after. I bring my own pencils." },
    wage: 9, starter: false,
    story: {
      title: { fr: 'La leçon de géographie', en: 'The Geography Lesson' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Le crayon rouge', en: 'The red pencil' },
          lines: [
            { who: 'narrator', text: { fr: "Le carnet de vol est ouvert sur la table. Il y a du rouge dans les marges, depuis la première page.", en: 'The logbook is open on the table. There is red in the margins, all the way back to page one.' } },
            { who: 'pilot', text: { fr: "« Atterri », deux t, deux r. Votre Prosper en oublie un sur deux, et jamais le même.", en: "“Taxiing” has two i's. Your Prosper leaves one out, and never the same one." } },
            { who: 'you', text: { fr: "Il pose très bien l'avion, vous savez.", en: 'He does it very well, you know.' } },
            { who: 'pilot', text: { fr: "Je n'en doute pas. Deux roues, deux ailes, deux t, deux r. Dites-le-lui comme ça, il retiendra.", en: "I don't doubt it. Two wheels, two wings, two i's. Put it to him that way and he'll remember." } },
            { who: 'narrator', text: { fr: "Dans la marge du premier vol de Prosper, sous les corrections, elle a écrit aussi, plus petit : « Très bien raconté. »", en: 'In the margin beside Prosper\'s first flight, under the corrections, she has also written, smaller: “Very well told.”' } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Une question', en: 'A question' },
          lines: [
            { who: 'narrator', text: { fr: "Vous volez depuis une heure. Colombe récite à mi-voix ce qui passe dessous, comme une table de multiplication : le col, la rivière, la forêt.", en: "You've been flying for an hour. Under her breath, Colombe is reciting whatever goes by below, like a times table: the pass, the river, the wood." } },
            { who: 'pilot', text: { fr: "J'avais une grande carte au mur, et une baguette. Le Désert de Verre, le Grand Blanc, les îles. Tous les ans, au mois de novembre.", en: "I had a big map on the wall, and a pointer. The Glass Flats, the Great White, the Isles. Every year, in November." } },
            { who: 'pilot', text: { fr: "Un jour, un petit a levé la main. Lucien, les oreilles décollées. « Et vous, madame, vous y êtes allée ? » J'ai dit : « Bien sûr. »", en: "One day a little boy put his hand up. Lucien, with the ears. “And have you been there, miss?” I said, “Of course.”" } },
            { who: 'you', text: { fr: "Et vous y étiez allée ?", en: 'And had you?' } },
            { who: 'pilot', text: { fr: "Je n'avais jamais dépassé Pont-de-Brume. C'est le seul mensonge que j'aie dit en classe. Il m'a duré vingt-deux ans.", en: "I had never been past Mistbridge. It's the only lie I ever told in class. It lasted me twenty-two years." } },
          ],
        },
        {
          affinity: 12, needs: { pages: ['s-route-archipel', 's-route-verre'] },
          title: { fr: 'Au tableau', en: 'Up at the board' },
          lines: [
            { who: 'narrator', text: { fr: "Colombe est retournée à l'école des Tilleuls, un jeudi, en combinaison de vol. On lui avait demandé de parler du courrier. Elle a demandé la carte.", en: 'Colombe went back to Lindenhollow school, one Thursday, in her flying suit. They had asked her to talk about the mail. She asked for the map.' } },
            { who: 'pilot', text: { fr: "La baguette n'avait pas bougé. Le parquet grince toujours devant le Grand Blanc. J'ai commencé par les îles.", en: "The pointer was where I left it. The floorboard still creaks in front of the Great White. I started with the Isles." } },
            { who: 'you', text: { fr: "Et quelqu'un a levé la main ?", en: 'And did somebody put their hand up?' } },
            { who: 'pilot', text: { fr: "Une petite, au deuxième rang. Des oreilles que j'ai reconnues tout de suite. « Et vous, madame, vous y êtes allée ? »", en: "A little girl, second row. I knew those ears at once. “And have you been there, miss?”" } },
            { who: 'narrator', text: { fr: "Elle retire son casque, le pose sur ses genoux, et en fait tomber un peu de sable, qu'elle ramasse soigneusement dans le creux de sa main.", en: 'She takes off her helmet, rests it on her knees, and a little sand falls out of it, which she gathers carefully into the palm of her hand.' } },
            { who: 'pilot', text: { fr: "J'ai dit : « Bien sûr. » C'est curieux. Au mot près, c'était la même réponse.", en: 'I said, “Of course.” It\'s a curious thing. Word for word, it was the same answer.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'corentin', gender: 'm', age: 47,
    name: { fr: 'Corentin Le Bihan', en: 'Corentin Le Bihan' },
    origin: { fr: 'Phare de Brisant', en: 'Breaker Light' },
    traits: ['nightowl', 'weathersense'],
    portrait: { fr: "Une barbe courte et grise, un caban boutonné jusqu'en haut, et des yeux pâles qui se posent un peu plus loin que les vôtres, là où devrait être l'horizon.", en: 'A short grey beard, a pea coat buttoned to the top, and pale eyes that settle a little way beyond yours, where the horizon ought to be.' },
    greeting: { fr: "Dix-neuf ans de phare. Je ne dors plus la nuit. Autant que ça serve à quelqu'un.", en: "Nineteen years in a lighthouse. I've lost the knack of sleeping at night. Might as well be useful to somebody." },
    wage: 11, starter: false,
    story: {
      title: { fr: 'Le phare sans la mer', en: 'A Lighthouse Without a Sea' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Trois éclats', en: 'Three flashes' },
          lines: [
            { who: 'narrator', text: { fr: "Il est deux heures du matin. Corentin est debout au bout de la piste, face à l'ouest, et ses lèvres bougent.", en: "It's two in the morning. Corentin is standing at the end of the strip, facing west, and his lips are moving." } },
            { who: 'you', text: { fr: "Qu'est-ce que vous comptez ?", en: 'What are you counting?' } },
            { who: 'pilot', text: { fr: "Trois éclats, douze secondes de noir. C'est Brisant. On était deux à le garder, quinze jours chacun. J'ai laissé ma quinzaine à ma nièce.", en: "Three flashes, twelve seconds of dark. That's Breaker Light. There were two of us, a fortnight each. I've left my fortnight to my niece." } },
            { who: 'you', text: { fr: "On ne le voit pas, d'ici.", en: "You can't see it from here." } },
            { who: 'pilot', text: { fr: "Non. C'est pour ça que je compte.", en: "No. That's why I'm counting." } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Un avion, une nuit', en: 'A plane, one night' },
          lines: [
            { who: 'narrator', text: { fr: "Au retour de la poste du soir, au-dessus d'une ferme isolée, Corentin incline l'avion d'un côté, puis de l'autre. En bas, une fenêtre est allumée.", en: "Coming back with the evening post, over a farm on its own, Corentin dips one wing, then the other. Down below there is a light in a window." } },
            { who: 'you', text: { fr: "Vous connaissez quelqu'un, là ?", en: 'Do you know someone down there?' } },
            { who: 'pilot', text: { fr: "Non. Un avion est passé au phare, une nuit, il y a longtemps. Il faisait clair, il n'avait pas besoin de moi. Il a fait le tour, et il a balancé les ailes.", en: "No. A plane came by the lighthouse one night, a long time ago. It was clear, he had no need of me. He flew round once, and he rocked his wings." } },
            { who: 'pilot', text: { fr: "Dans un phare, vous savez, on éclaire pour des gens qu'on ne voit pas. On finit par se demander. Celui-là, je l'ai noté dans le registre : « Vu un avion. Il m'a vu. »", en: "In a lighthouse, you see, you keep a light for people you never see. You start to wonder. That one I wrote up in the log: “Saw a plane. It saw me.”" } },
            { who: 'narrator', text: { fr: "La fenêtre s'éteint, puis se rallume. Corentin hoche la tête, et reprend son cap.", en: 'The window goes dark, then lights up again. Corentin nods, and comes back onto his heading.' } },
          ],
        },
        {
          affinity: 12, needs: { pages: ['s-phare-des-sables'] },
          title: { fr: 'La nuit du gardien', en: "The keeper's night off" },
          lines: [
            { who: 'narrator', text: { fr: "Corentin rentre du Phare-des-Sables avec un jour de retard, du sable dans la barbe, et l'air de quelqu'un qui a très bien dormi, ou pas du tout.", en: 'Corentin is back from Sandlight a day late, with sand in his beard, and the look of a man who has slept very well, or not at all.' } },
            { who: 'pilot', text: { fr: "Le gardien n'avait pas pris une nuit depuis six ans. Je lui ai dit d'aller se coucher. C'est le même escalier, vous savez. Cent soixante-deux marches. Je les ai montées sans regarder.", en: "The keeper hadn't had a night off in six years. I told him to go to bed. It's the same staircase, you know. A hundred and sixty-two steps. I went up without looking." } },
            { who: 'pilot', text: { fr: "Il n'y a pas de mer. On s'attend au bruit, et il ne vient pas. Alors j'ai essuyé la lentille, et j'ai attendu quelqu'un.", en: "There's no sea. You keep expecting the noise, and it doesn't come. So I wiped the lens, and waited for somebody." } },
            { who: 'you', text: { fr: "Et quelqu'un est passé ?", en: 'And did somebody come by?' } },
            { who: 'pilot', text: { fr: "Un homme, à pied, vers quatre heures. Il ne s'est pas arrêté. Il a levé la main, comme ça, sans regarder. Il comptait ses pas, il n'allait pas s'interrompre pour moi.", en: "A man on foot, around four. He didn't stop. He put a hand up, like that, without looking. He was counting his steps; he wasn't going to break off for me." } },
            { who: 'narrator', text: { fr: "Il ouvre son carnet de vol, cherche la bonne page, et vous la montre. Il a écrit : « Vu un homme. Il m'a vu. »", en: 'He opens his logbook, finds the page, and shows it to you. He has written: “Saw a man. He saw me.”' } },
          ],
        },
      ],
    },
  },
  // ---- Le Grand Blanc (décembre 2026) : les vingt y sont ----
  {
    id: 'liv', gender: 'f', age: 23,
    name: { fr: 'Liv Sauvageot', en: 'Liv Sauvageot' },
    origin: { fr: 'Les Cheminées', en: 'Stovepipe' },
    traits: ['daredevil', 'goldenhands'],
    portrait: { fr: "Petite, des épaules de ramoneuse, de la suie derrière une oreille, toujours la même. Elle cherche l'échelle avant de chercher la porte.", en: "Small, with a chimney sweep's shoulders and soot behind one ear, always the same ear. She looks for the ladder before she looks for the door." },
    greeting: { fr: "Bonjour. Pardon, je suis passée par le toit. C'est ouvert en bas aussi ?", en: 'Morning. Sorry, I came in by the roof. Is it open downstairs as well?' },
    wage: 10, starter: false,
    story: {
      title: { fr: 'La porte', en: 'The Door' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Par le toit', en: 'By the roof' },
          lines: [
            { who: 'narrator', text: { fr: "Un bruit sur la tôle du hangar. Liv descend par la lucarne, une main sur la poutre, et se reçoit entre deux avions sans faire tomber une vis.", en: 'A noise on the tin of the hangar roof. Liv comes down through the skylight, one hand on the beam, and lands between two planes without disturbing a single screw.' } },
            { who: 'you', text: { fr: "Il y a une porte, vous savez.", en: 'There is a door, you know.' } },
            { who: 'pilot', text: { fr: "Je l'ai vue. Elle est au ras du sol. Chez nous, ça ne mène nulle part.", en: "I saw it. It's at ground level. Where I come from, that doesn't lead anywhere." } },
            { who: 'pilot', text: { fr: "Et puis du toit, on voit qui est là avant d'entrer. Vous étiez en train de parler au moteur.", en: 'Besides, from the roof you can see who is in before you go in. You were talking to the engine.' } },
            { who: 'you', text: { fr: "Ça arrive à tout le monde.", en: 'Everybody does that.' } },
            { who: 'pilot', text: { fr: "Oui. Mais vous attendiez qu'il réponde. C'est pour ça que je reste.", en: "Yes. But you were waiting for it to answer. That's why I'm staying." } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Onze longueurs', en: 'Eleven lengths' },
          lines: [
            { who: 'narrator', text: { fr: "Liv mesure le tuyau du poêle avec son avant-bras. Personne ne le lui a demandé.", en: 'Liv is measuring the stovepipe against her forearm. Nobody asked her to.' } },
            { who: 'pilot', text: { fr: "Quand le ciel donne trop, on rajoute une longueur. À ma naissance, notre cheminée en avait quatre. Elle en a onze.", en: "When the sky overdoes it, we add a length. When I was born our chimney had four. It has eleven now." } },
            { who: 'you', text: { fr: "La maison s'enfonce ?", en: 'Is the house sinking?' } },
            { who: 'pilot', text: { fr: "Non, c'est le reste qui monte. Ma grand-mère dit que la maison n'a pas bougé, et que c'est au ciel de s'expliquer.", en: "No, it's everything else that's coming up. My grandmother says the house hasn't moved, and the sky can explain itself." } },
            { who: 'pilot', text: { fr: "Moi, je ramonais. À chaque longueur, je voyais un peu plus loin. À la onzième, j'ai vu un avion.", en: 'I was the sweep. With every length I could see a little further. At the eleventh I saw a plane.' } },
            { who: 'narrator', text: { fr: "Elle souffle dans le tuyau. Quelque part au-dessus du toit, cela fait une note, et la note est juste.", en: 'She blows into the pipe. Somewhere above the roof it makes a note, and the note is in tune.' } },
          ],
        },
        {
          affinity: 12, needs: { pages: ['s-route-blanc'] },
          title: { fr: 'La couleur', en: 'The colour' },
          lines: [
            { who: 'narrator', text: { fr: "Une lettre des Cheminées. Liv la lit debout, puis elle la lit assise, puis elle vous la tend sans rien dire.", en: 'A letter from Stovepipe. Liv reads it standing up, then she reads it sitting down, then she hands it to you without a word.' } },
            { who: 'narrator', text: { fr: "On a creusé devant chez sa grand-mère pour réparer la pompe. Quatre jours, à quinze. Au fond, il y avait la façade ; et dans la façade, la porte.", en: "They have been digging outside her grandmother's, to mend the pump. Four days, fifteen people. At the bottom was the front of the house, and in the front of the house, the door." } },
            { who: 'pilot', text: { fr: "Personne ne l'avait vue depuis cinquante ans. On se disputait sur la couleur. Tout le monde disait brune.", en: "No one had seen it for fifty years. People used to argue about the colour. Everyone said brown." } },
            { who: 'you', text: { fr: "Et votre grand-mère ?", en: 'And your grandmother?' } },
            { who: 'pilot', text: { fr: "Bleue. Toute seule, pendant cinquante ans. On lui répondait : mais oui, mémé.", en: 'Blue. All on her own, for fifty years. And we used to say: yes, Gran, of course it was.' } },
            { who: 'narrator', text: { fr: "Dans l'enveloppe, il y a un éclat de peinture, grand comme un ongle. Il est très bleu.", en: 'In the envelope there is a flake of paint the size of a fingernail. It is very blue.' } },
            { who: 'narrator', text: { fr: "Le lendemain, on frappe au bureau. C'est Liv, sur le seuil, un peu raide. Elle essuie ses pieds, et elle entre par la porte.", en: 'Next morning there is a knock at the office. It is Liv, on the doorstep, standing rather straight. She wipes her feet, and she comes in by the door.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'evert', gender: 'm', age: 55,
    name: { fr: 'Evert Nordby', en: 'Evert Nordby' },
    origin: { fr: 'Veille-au-Loin', en: 'Farwatch' },
    traits: ['weathersense', 'luckycharm'],
    portrait: { fr: "Long, voûté comme on l'est dans une cabane basse, un crayon attaché au poignet par une ficelle. Il regarde le ciel avant de vous regarder, et s'en excuse.", en: "Long, and stooped the way you get in a low hut, with a pencil tied to his wrist by a string. He looks at the sky before he looks at you, and apologises for it." },
    greeting: { fr: "Quatre degrés, vent d'ouest, visibilité bonne. Pardon. Bonjour. Je cherche une place, probablement.", en: "Four degrees, wind westerly, visibility good. Sorry. Good morning. I'm looking for a job, probably." },
    wage: 10, starter: false,
    story: {
      title: { fr: 'Probablement', en: 'Probably' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Toutes les heures', en: 'Every hour' },
          lines: [
            { who: 'narrator', text: { fr: "Trois heures du matin. Evert sort en chaussettes, lit le thermomètre du hangar, écrit un chiffre et rentre se coucher. À quatre heures, il ressort.", en: 'Three in the morning. Evert comes out in his socks, reads the hangar thermometer, writes down a number and goes back to bed. At four he comes out again.' } },
            { who: 'you', text: { fr: "Personne ne vous le demande, ici.", en: 'Nobody needs you to do that here.' } },
            { who: 'pilot', text: { fr: "Je sais. J'ai essayé de dormir d'une traite. Vers une heure, je me demande combien il fait, et c'est fichu.", en: "I know. I've tried sleeping straight through. Around one I start wondering what the temperature is, and that's that." } },
            { who: 'you', text: { fr: "Et combien il fait ?", en: 'And what is it?' } },
            { who: 'pilot', text: { fr: "Quatre degrés six. Vous voyez : vous aussi, vous vouliez savoir.", en: 'Four point six. You see: you wanted to know as well.' } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Un mercredi', en: 'A Wednesday' },
          lines: [
            { who: 'narrator', text: { fr: "Prosper a demandé à Evert s'il pleuvrait demain. Evert réfléchit depuis si longtemps que Prosper a fini sa soupe.", en: 'Prosper has asked Evert if it will rain tomorrow. Evert has been thinking about it for so long that Prosper has finished his soup.' } },
            { who: 'pilot', text: { fr: "Probablement pas.", en: 'Probably not.' } },
            { who: 'you', text: { fr: "Vous dites toujours « probablement ».", en: 'You always say “probably”.' } },
            { who: 'pilot', text: { fr: "Une fois, j'ai écrit « beau ». Tout court. C'était un mercredi. Onze personnes sont parties en traîneau à une noce, avec le gâteau. La tempête les a gardées trois jours dans une cabane.", en: 'Once I wrote “fine”. Just that. It was a Wednesday. Eleven people set off by sledge for a wedding, with the cake. The storm kept them in a hut for three days.' } },
            { who: 'you', text: { fr: "Ils s'en sont sortis ?", en: 'Did they come through it?' } },
            { who: 'pilot', text: { fr: "Tous. Pas le gâteau. Ils m'invitent chaque année à l'anniversaire de mariage. Sur le carton, ils écrivent : « Il fera probablement beau. »", en: 'All of them. Not the cake. They invite me to the wedding anniversary every year. On the card they write: “It will probably be fine.”' } },
          ],
        },
        {
          affinity: 12,
          title: { fr: 'La corde à linge', en: 'The washing line' },
          lines: [
            { who: 'narrator', text: { fr: "Au café, quelqu'un déplie le journal de la vallée et lit le bas de la page deux : averses en fin de journée. Evert n'a pas levé les yeux, mais son crayon s'est arrêté.", en: 'In the café someone opens the valley paper and reads out the foot of page two: showers towards evening. Evert has not looked up, but his pencil has stopped.' } },
            { who: 'pilot', text: { fr: "Ça, c'est nous. C'est parti de là-haut au crayon, il y a trois jours. Je ne l'avais jamais entendu arriver.", en: "That's us. That left up there in pencil, three days ago. I had never heard it arrive." } },
            { who: 'narrator', text: { fr: "De l'autre côté du chemin de la Croisette, une dame sort, regarde le ciel, qui est entièrement bleu, et rentre son linge. Pièce par pièce, sans se presser.", en: 'Across Crosslet Lane, a woman comes out, looks at the sky, which is entirely blue, and takes in her washing. Piece by piece, in no hurry.' } },
            { who: 'pilot', text: { fr: "Elle l'a cru.", en: 'She believed it.' } },
            { who: 'narrator', text: { fr: "À cinq heures, il pleut. Evert va se mettre dessous, au milieu du pré, et il y reste un bon moment.", en: 'At five it rains. Evert goes and stands in it, in the middle of the meadow, and stays there for quite a while.' } },
            { who: 'narrator', text: { fr: "Cette nuit-là, il dort d'une traite. À trois heures, vous lisez le thermomètre pour lui, et vous notez le chiffre dans son cahier. Au matin, il a ajouté à côté : « probablement ».", en: 'That night he sleeps straight through. At three you read the thermometer for him, and write the number in his notebook. In the morning he has added, beside it: “probably”.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'maud', gender: 'f', age: 34,
    name: { fr: 'Maud Kerjean', en: 'Maud Kerjean' },
    origin: { fr: "L'Île-du-Bout", en: 'Lastholm' },
    traits: ['nightowl', 'longhaul'],
    portrait: { fr: "Grande, calme, un briquet qui claque dans sa poche quand elle réfléchit. Elle allume les lampes en entrant dans une pièce, même à midi.", en: 'Tall and calm, with a lighter that clicks in her pocket when she is thinking. She lights the lamps when she walks into a room, even at noon.' },
    greeting: { fr: "J'allumais la dernière lanterne. Après elle, à ce qu'on disait, il n'y a rien. J'ai fini par avoir envie de vérifier.", en: 'I used to light the last lantern. Beyond it, they said, there was nothing. In the end I wanted to check.' },
    wage: 11, starter: false,
    story: {
      title: { fr: 'Plus loin que la lanterne', en: 'Past the Lantern' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Elle a cligné', en: 'It blinked' },
          lines: [
            { who: 'narrator', text: { fr: "Ce soir, toutes les lampes de la Croisette sont allumées : le hangar, le café, la remise, et celle du perron, que personne n'avait jamais vue marcher.", en: 'Tonight every lamp at Crosslet Field is lit: the hangar, the café, the shed, and the one over the front step, which nobody had ever seen working.' } },
            { who: 'you', text: { fr: "On attend quelqu'un ?", en: 'Are we expecting someone?' } },
            { who: 'pilot', text: { fr: "On attend toujours quelqu'un. Seize ans que j'allume, à la tombée du jour. Personne n'est jamais venu du nord. J'allumais.", en: "You're always expecting someone. Sixteen years I've been lighting up at dusk. Nobody ever came from the north. I lit it all the same." } },
            { who: 'you', text: { fr: "Quelqu'un l'aurait remarqué, si vous aviez oublié ?", en: 'Would anyone have noticed, if you had forgotten?' } },
            { who: 'pilot', text: { fr: "Une fois, le vent l'a soufflée. Je l'ai rallumée dans la seconde. Le lendemain, l'épicier m'a dit : « Elle a cligné, hier soir. »", en: 'Once the wind blew it out. I had it lit again within the second. Next day the grocer said to me, “It blinked, last night.”' } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Se demander', en: 'Wondering' },
          lines: [
            { who: 'narrator', text: { fr: "Au tri du soir, une enveloppe n'a plus d'adresse : la pluie est passée dessus. Maud ne la pose pas avec les perdues. Elle l'approche de la lampe.", en: "In the evening sorting there is an envelope with no address left: the rain has been over it. Maud doesn't put it with the lost ones. She holds it up to the lamp." } },
            { who: 'pilot', text: { fr: "J'en ai gardé une trois ans, sous la lanterne. Pour quelqu'un parti vers le nord. Je la retournais tous les dimanches, pour qu'elle jaunisse des deux côtés.", en: 'I kept one for three years, under the lantern. For someone who had gone north. I turned it over every Sunday, so that it would yellow evenly.' } },
            { who: 'you', text: { fr: "Vous ne l'avez jamais ouverte ?", en: 'You never opened it?' } },
            { who: 'pilot', text: { fr: "On n'ouvre pas. On peut se demander. Ce n'est pas la même chose, et ça dure beaucoup plus longtemps.", en: "You don't open them. You're allowed to wonder. It isn't the same thing, and it lasts a great deal longer." } },
            { who: 'narrator', text: { fr: "Elle incline l'enveloppe. Dans la lumière rasante, on voit encore le creux de la plume : Moulin-Gris, rue du Four. Elle la glisse dans le bon sac, avec l'air de quelqu'un qui a gagné.", en: 'She tilts the envelope. With the light coming in low you can still see where the nib pressed: Greymill, Oven Street. She slips it into the right bag, looking like someone who has won.' } },
          ],
        },
        {
          affinity: 12, needs: { pages: ['s-la-poste-restante'] },
          title: { fr: "La personne qui allume", en: 'The one who lights it' },
          lines: [
            { who: 'narrator', text: { fr: "Maud rentre de La Poste-Restante à l'aube. Elle reste un moment assise dans l'avion, moteurs arrêtés.", en: 'Maud is back from Tillcalled at dawn. She stays sitting in the plane for a while, engines off.' } },
            { who: 'pilot', text: { fr: "La lettre y est. Celle que je retournais le dimanche. Elle a sa boîte, en haut, à droite.", en: 'The letter is there. The one I used to turn on Sundays. It has its own box, top right.' } },
            { who: 'you', text: { fr: "Il n'est pas venu la prendre ?", en: "He hasn't come for it?" } },
            { who: 'pilot', text: { fr: "Il était passé avant elle. Il avait laissé un mot, dans la boîte d'à côté. L'étiquette disait : « Pour la personne qui allume ».", en: 'He had been through before it got there. He had left a note, in the next box along. The label said: “For the one who lights it”.' } },
            { who: 'narrator', text: { fr: "Elle vous le tend. De grosses lettres, écrites avec des gants : « Une nuit, elle a cligné. J'ai eu peur pour vous. Puis elle est revenue, et je suis reparti. »", en: 'She hands it to you. Large letters, written with gloves on: “One night it blinked. I was afraid for you. Then it came back, and I went on.”' } },
            { who: 'narrator', text: { fr: "Ce soir-là, elle allume la lampe du perron, comme d'habitude. Elle la cache de la main, une seconde, et elle la rend.", en: 'That evening she lights the lamp over the front step, as usual. She covers it with her hand, for one second, and gives it back.' } },
          ],
        },
      ],
    },
  },
  {
    id: 'octave', gender: 'm', age: 45,
    name: { fr: 'Octave Pruvost', en: 'Octave Pruvost' },
    origin: { fr: 'Combe-aux-Rosées', en: 'Dewcombe' },
    traits: ['nightowl', 'homeheart'],
    portrait: { fr: "Rond, silencieux, des semelles de feutre cousues sous ses chaussures. Il soulève un peu les portes en les ouvrant, pour les gonds.", en: 'Round and quiet, with felt soles sewn under his shoes. He lifts a door slightly as he opens it, to spare the hinges.' },
    greeting: { fr: "Vingt ans de lait, de quatre heures à sept. Je connais toutes les portes de la Combe, et personne derrière.", en: 'Twenty years on the milk, four till seven in the morning. I know every door in Dewcombe, and nobody behind them.' },
    wage: 8, starter: false,
    story: {
      title: { fr: 'Les bouteilles vides', en: 'The Empties' },
      scenes: [
        {
          affinity: 3,
          title: { fr: 'Sans réveiller', en: 'Without waking anyone' },
          lines: [
            { who: 'narrator', text: { fr: "Quatre heures et demie. Au-dessus du dernier champ, Octave coupe le moteur, et pose l'avion comme on pose une couverture.", en: 'Half past four. Over the last field Octave cuts the engine, and puts the plane down the way you would put down a blanket.' } },
            { who: 'you', text: { fr: "On risque de ne pas nous entendre arriver.", en: "They might not hear us coming." } },
            { who: 'pilot', text: { fr: "C'est l'idée. Une bonne tournée, c'est quand personne ne sait qu'elle a eu lieu.", en: "That's the idea. A good round is one nobody knows has happened." } },
            { who: 'pilot', text: { fr: "Sauf les chiens. Avec les chiens, on a un accord.", en: "Except the dogs. The dogs and I have an understanding." } },
            { who: 'narrator', text: { fr: "Il pose les sacs un par un contre la porte de la poste. Derrière une haie, une queue bat contre un seau, tout doucement.", en: 'He sets the bags down one at a time against the post office door. Behind a hedge a tail is thumping on a bucket, very softly.' } },
          ],
        },
        {
          affinity: 7,
          title: { fr: 'Une au lieu de deux', en: 'One instead of two' },
          lines: [
            { who: 'pilot', text: { fr: "Les gens écrivent au laitier, vous savez. Des petits mots, roulés dans la bouteille vide. « Une de plus, on a du monde. » « Rien jusqu'à lundi. »", en: 'People write to their milkman, you know. Little notes, rolled up in the empty. “One extra, we have company.” “Nothing till Monday.”' } },
            { who: 'pilot', text: { fr: "Rue du Lavoir, au six, il y en avait toujours deux. Et un matin, une seule. J'en ai laissé deux quand même.", en: 'Washhouse Street, number six, there were always two. And then one morning, only one. I left two all the same.' } },
            { who: 'you', text: { fr: "Longtemps ?", en: 'For how long?' } },
            { who: 'pilot', text: { fr: "Tout le mois. Elle me rendait une vide et une pleine. Je reprenais la pleine, et j'en remettais deux. On ne s'est jamais vus.", en: 'The whole month. She would put out one empty and one full. I took back the full one, and left another two. We never met.' } },
            { who: 'narrator', text: { fr: "Il ouvre son carnet de vol. À la première page, il y a un petit papier qui garde l'habitude d'être roulé : « Une seule suffira, maintenant. Merci d'avoir attendu. »", en: 'He opens his logbook. On the first page is a slip of paper that still wants to roll itself up: “One will be enough now. Thank you for waiting.”' } },
          ],
        },
        {
          affinity: 12,
          title: { fr: 'En plein jour', en: 'In broad daylight' },
          lines: [
            { who: 'narrator', text: { fr: "Un carburateur a fait des manières, et voilà Octave à Combe-aux-Rosées à onze heures du matin, en plein soleil, un sac sur l'épaule, avec l'air d'un hibou.", en: 'A carburettor has been making difficulties, and here is Octave in Dewcombe at eleven in the morning, in full sun, a bag on his shoulder, looking like an owl.' } },
            { who: 'narrator', text: { fr: "Rue du Lavoir, il soulève le portillon pour les gonds. Une vieille dame, sur son banc, tourne la tête d'un coup. « C'est vous », dit-elle. « C'est vous, le portillon. »", en: 'In Washhouse Street he lifts the gate, to spare the hinges. An old lady on her bench turns her head sharply. “It\'s you,” she says. “You\'re the gate.”' } },
            { who: 'narrator', text: { fr: "Une porte s'ouvre, puis une autre. En une minute, toute la rue est dehors, à le regarder comme on regarde un voisin revenu de loin.", en: 'A door opens, then another. Within a minute the whole street is out, looking at him the way you look at a neighbour who has been a long time away.' } },
            { who: 'pilot', text: { fr: "Ils m'entendaient. Tous, vingt ans. Moi qui croyais ne pas faire de bruit.", en: "They could hear me. All of them, for twenty years. And I thought I didn't make a sound." } },
            { who: 'you', text: { fr: "Vous les réveilliez ?", en: 'You were waking them up?' } },
            { who: 'pilot', text: { fr: "Non. Ils m'attendaient pour se rendormir.", en: 'No. They were waiting for me, to go back to sleep.' } },
            { who: 'narrator', text: { fr: "Le lendemain, il se pose là-bas avant l'aube, comme toujours. Seulement, il ne coupe plus tout à fait le moteur.", en: "Next day he lands there before dawn, as always. Only he no longer quite cuts the engine." } },
          ],
        },
      ],
    },
  },
];
