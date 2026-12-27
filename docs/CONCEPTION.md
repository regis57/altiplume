# Altiplume — Document de conception

Version 0.1 — 10 octobre 2026. Document vivant : il évolue avec le jeu, et chaque changement notable est consigné dans JOURNAL.md.

---

## 1. Intention

**Altiplume** est un jeu web cozy de gestion d'un aérodrome postal des années 1930, en pixel art 8 bits, jouable au doigt sur téléphone comme à la souris sur PC.

On hérite d'un petit aérodrome en herbe, à moitié ruiné, dans un monde inventé. On le restaure, on recrute des pilotes qui ont chacun leur caractère, et on ouvre des lignes de courrier vers des régions lointaines. Les vols durent du vrai temps : on joue cinq minutes le matin, on revient le soir voir si le courrier est arrivé.

**Trois piliers**, dans cet ordre de priorité :

1. **Le lieu.** L'aérodrome qu'on restaure et qu'on décore. C'est le cœur chaleureux du jeu, ce qui fait qu'on y revient.
2. **Les gens.** Les pilotes, leurs humeurs, leurs histoires. L'attachement émotionnel.
3. **Le réseau.** Les lignes, la rentabilité, l'expansion. La couche gestion, pour l'esprit.

**Ce qu'Altiplume n'est pas :** ni un jeu de stress (rien ne se perd si on ne se connecte pas), ni un jeu de compétition entre joueurs, ni une machine à micro-transactions.

**Promesse en une phrase :** *un aérodrome à soi, au bord du monde, où le courrier arrive toujours.*

---

## 2. Boucle de jeu

### Session courte (2 à 5 minutes, téléphone)
1. Les vols arrivés ont déposé revenus et courrier : on encaisse.
2. Quatre cartes ont été tirées pour la journée : contrats, imprévus, opportunités. Elles prennent la place qui reste dans une main de sept ; on joue ou on défausse celles qu'on veut.
3. On affecte un pilote et un avion à une ligne, on expédie.
4. Éventuellement un achat ou une réparation.

### Session longue (15 à 30 minutes, PC ou tablette)
- Restauration et décoration de l'aérodrome.
- Conversations avec les pilotes, lecture de leurs histoires.
- Planification du réseau : quelles lignes ouvrir, quels avions acheter.
- Événements de saison.

### Le temps réel
Un vol dure de 2 minutes (Pont-de-Brume, avec l'avion le plus rapide) à 1 h 40 (La Veilleuse, au bout du Grand Blanc), aller simple, sans incident ni mauvais temps ; l'hiver allonge tout de 15 %. La première conception prévoyait jusqu'à 8 heures. Le joueur est prévenu à l'arrivée s'il l'a accepté (notification PWA). **Règle absolue : l'absence n'est jamais punie.** Le courrier attend, les pilotes se reposent, rien ne pourrit, rien n'expire.

---

## 3. Le monde

Un continent inventé, sans correspondance avec la géographie réelle. Cela donne au jeu une identité propre et évite toute question de frontière contestée à l'international.

| Région | Caractère | Défi de vol | Palette |
|---|---|---|---|
| **Vallées de Brume** | Région de départ, douce, verte | Brouillard matinal | Verts tendres, gris-bleu |
| **Côte de Saline** | Marais salants, ports, hydravions | Vent de mer, courtes pistes | Blanc crayeux, turquoise |
| **Hauts-Plateaux d'Ocre** | Altitude, air rare, villages perchés | Moteurs qui peinent, froid | Ocre, terre cuite, ciel violet |
| **Archipel des Lanternes** | Chaîne d'îles, sauts courts | Navigation, nuit | Bleu profond, lanternes orange |
| **Forêt de Cuivre** | Forêt dense, peu de pistes | Pannes, atterrissages délicats | Cuivre, vert sombre |
| **Désert de Verre** | Immensité chaude | Longues étapes, carburant | Sable pâle, blanc aveuglant |
| **Grand Blanc** | Glace du nord | Tempêtes, portée maximale | Blanc, bleu glacier |

Chaque région a son type de courrier (plis urgents, colis fragiles, semences, pièces de machine, lettres d'amour), sa météo, ses pilotes natifs et sa musique.

Les noms de lieux sont en français dans la version française et ont des équivalents natifs anglais (Mistvale, Saltshore, Ochre Reach, Lantern Isles, Copperwood, Glass Flats, Great White), jamais des traductions littérales.

---

## 4. Systèmes

### 4.1 L'aérodrome
Des zones à restaurer, chacune débloquant une capacité. Six existent dans le jeu (leurs niveaux et leurs prix sont dans le [Monde](Monde)) :
- **La piste** : longueur = types d'avions utilisables.
- **Le hangar** : nombre d'avions, qualité de l'entretien. Son troisième niveau, le grand hangar, s'appelait « Atelier » jusqu'au 26 décembre 2026 : une place de plus, un entretien moins cher et plus rapide. Son quatrième, le toit relevé (26 décembre 2026), porte le hangar à six places, une par avion de terre prévu au jeu. Un avion se **cède** aussi, pour la moitié de son prix neuf (§4.3).
- **Le ponton** : les hydravions s'y amarrent, et partent pour la Côte, l'Archipel, et L'Eau-Libre au Grand Blanc.
- **La tour** : météo visible, vols de nuit.
- **Le café** (26 décembre 2026) : recrutement des pilotes, moral, lieu des histoires. La carte « pilote de passage » (§4.2) reste ce qui fait venir quelqu'un ; le café fixe entre combien de pilotes on choisit (un, deux, puis trois). Au retour d'un vol, il rend un point de moral à qui en manque, jusqu'à 12 au comptoir et 16 dans la salle du soir : une aide pour ceux qui rentrent, jamais une corvée quotidienne. Et il ouvre les **soirées** (§4.2). Les tables du café restent une décoration.
- **L'atelier** (26 décembre 2026) : améliorations d'avions, réparations rapides. Au deuxième niveau, on monte des moteurs et des réservoirs d'aile, et on remet un avion en état tout de suite ; au troisième, des soutes et des instruments (§4.3).

Puis la décoration pure : fleurs, bancs, drapeaux, enseigne, peintures du hangar. Sans effet sur le jeu, sauf un léger bonus de moral des pilotes. C'est le Stardew en nous.

### 4.2 Les pilotes
- Des pilotes passent au café ; on les recrute avec une carte « pilote de passage ». Ils passent dans l'ordre d'une liste fixe (voir le [Monde](Monde)) ; selon le niveau du café, on choisit entre le premier, les deux premiers ou les trois premiers qui restent. On voit avant d'embaucher ce que font leurs traits et ce qu'ils coûtent par vol. Un pilote ne mène qu'un avion à la fois : tant qu'un avion attend le sien, cette carte vient en tête du tirage (§4.4, « Le hangar attend son pilote »).
- **Traits** (deux par pilote, huit en tout) : Nocturne, Économe, Tête brûlée, Météo dans la peau, Mains d'or, Longues routes, Cœur de village, Porte-bonheur.
- **Fatigue** et **moral** : un pilote fatigué ne vole pas moins bien : après huit heures de vol, il se repose au sol jusqu'à pouvoir repartir ; un pilote heureux casse moins (un quart d'incidents en moins à 20 de moral, un quart de plus à 0). La chance, qui fait venir plus d'opportunités, vient des traits, pas du moral.
- **Affinité** : grandit à chaque vol. Des paliers débloquent des **histoires personnelles** en quelques écrans dialogués. C'est le contenu émotionnel du jeu, celui qu'on écrira avec le plus de soin. Une scène attend aussi ce qu'elle raconte (27 décembre 2026) : une page de l'album, ou un autre pilote (§4.4). Le formulaire d'envoi **propose le pilote reposé avec qui on a le moins volé** (27 décembre 2026, décision de Régis), parmi ceux avec qui un avion libre porte tous les sacs ; on peut toujours en choisir un autre. Avant, il proposait le premier engagé : à accepter son choix, on n'entendait que 23 des 60 scènes en 240 jours. Maintenant, on les entend toutes, pour 1 % de gain net des vols en moins avec un passage par jour, et 3 % avec deux (six joueurs par profil, un robot qui garde le pilote proposé ; cette variante n'est pas dans le dépôt).
- **Soirées** (26 décembre 2026) : au café, dès le comptoir, deux pilotes se parlent, et leurs histoires se répondent. Il faut que les deux soient dans la compagnie et sept vols avec chacun. *Celle d'à côté* attend en plus que Teodor ait raconté toute son histoire : elle en est la suite. Une dernière, *La grande tablée*, réunit six pilotes dans la salle du soir. La première soirée et la grande tablée collent chacune une page à l'album. Les soirées de pilotes qu'on n'a pas encore rencontrés ne se nomment pas : l'écran dit seulement qu'il y en a d'autres.
- Les pilotes ont des noms natifs selon la locale du joueur, et des origines réparties dans les sept régions du monde inventé.

### 4.3 Les avions
Cinq archétypes prévus au départ, trois dans la première version ; deux autres sont venus avec leur région, l'aile haute avec la Forêt et le planeur avec les Hauts-Plateaux. Le long-courrier est là depuis le Désert de Verre, et sert surtout au Grand Blanc :

| Archétype | Portée | Capacité | Vitesse | Fiabilité | Note |
|---|---|---|---|---|---|
| Biplan courrier | courte | faible | lente | bonne | Le premier avion |
| Monoplan rapide | moyenne | faible | rapide | moyenne | Plis urgents |
| Trimoteur | longue | forte | moyenne | bonne | Le cheval de trait |
| Hydravion | moyenne | moyenne | lente | bonne | Obligatoire sur la Côte et l'Archipel |
| Long-courrier | très longue | moyenne | moyenne | fragile | Grand Blanc, Désert |
| Aile haute | moyenne | faible | lente | bonne | Les clairières de la Forêt de Cuivre |
| Planeur | longue | un sac | lente | moyenne | Les corniches des Hauts-Plateaux ; ni moteur, ni carburant |

Usure à chaque vol, entretien au hangar : au sol, l'usure redescend de dix points par heure, une fois et quart plus vite avec l'établi, une fois et demie avec le grand hangar (règle du 18 octobre 2026 ; un avion usé ne le reste pas, l'absence répare). À l'atelier, un franc par point l'efface tout de suite, avion au sol.

**Les pièces de l'atelier** (26 décembre 2026) : quatre par avion (deux pour le planeur, qui n'a pas de moteur), une fois chacune, pour toujours. Un moteur (un dixième de vitesse en plus), un réservoir d'aile (un cinquième de portée en plus, et plus de bidon à emporter dans le Désert), une soute rallongée (un sac de plus), un tableau de bord (un quart d'incidents en moins, et deux fois moins de retards de brume, de vent de mer et de tempête). Leur prix est une part de celui de l'avion, de 10 % pour le tableau de bord à 35 % pour la soute. Le détail est dans le [Monde](Monde) ; ce qu'elles rapportent, au §4.5.

**Le hangar ne ferme aucune région** (26 décembre 2026). Chaque région demande son avion : la Forêt a des clairières où seul le Pic se pose, l'Archipel des îles que seul le Goéland atteint. Or le hangar s'arrêtait à trois places, le ponton à deux, et un avion ne se cédait pas : une place mal employée l'était pour toujours. Compté sur le monde de ce jour, Grive de départ comprise : sur les 10 façons de remplir un hangar à trois places, 6 rendaient la Forêt impossible à finir ; deux Sternes au ponton fermaient l'Archipel. Deux règles y répondent :
- le hangar a un quatrième niveau (2 800 F), à **six places** : autant que le jeu prévoit d'avions de terre. Un test compare les places aux avions du monde, pour ceux qui viendront ;
- un avion se **cède**, pour la moitié de son prix neuf, à dix francs près. C'est toujours moins que sa carte d'occasion : on ne gagne rien à acheter pour céder. Le jeu refuse de laisser partir le dernier avion capable de faire la ligne régulière, celle qui garantit qu'une compagnie sans un franc vole encore, et un avion en vol. Quand tout est bâti et plein, le cap dit de céder un avion. Il le dit jusqu'à la dernière escale, même une fois toutes les routes ouvertes (27 décembre 2026) : le Désert et le Grand Blanc n'ouvrent aucune route, et la fiche s'arrêtait à « Reste l'album ». Sur douze parties entières jouées par un robot qui suit le cap, vingt minutes par jour pendant 240 jours, six ne livraient jamais tout le Grand Blanc, le hangar plein sans la Bernache ; les douze y arrivent maintenant, la première au jour 132, la dernière au jour 208.

### 4.4 Les cartes
Le moteur de variété du jeu, et l'héritage des démos de Tarot et de 8 américain.

- **Main de 7**, tirage de 4 par jour (jour = 24 h réelles ; main de 5 et tirage de 3 jusqu'au 26 décembre 2026). Les jours d'absence tirent aussi leurs cartes, au retour, du plus ancien au plus récent : seules se perdent celles qui n'ont pas la place dans la main (deux jours suffisent à remplir une main vide).
- **Contrats** : une destination, un chargement, un délai souple, une récompense. Le délai souple donne un bonus s'il est tenu, jamais de pénalité s'il ne l'est pas. Il se compte depuis le décollage : une carte attend en main sans rien perdre. Il est large, sauf pour les dix contrats urgents (plus bas).
- **Imprévus** : météo, panne, pilote malade, grève du bac. Ils se résolvent par un choix (payer, attendre, risquer). Attendre ferme la piste, mais n'arrête plus la visite (26 décembre 2026) : les vols se préparent quand même et partent d'eux-mêmes à la réouverture, avec un délai compté à partir de là. Avant, attendre une heure coûtait toute la séance à qui joue vingt minutes.
- **Opportunités** : un avion d'occasion, un pilote de passage, une fête au village.
- **Histoires** : pas de carte. Les trois scènes d'un pilote s'ouvrent par l'affinité, à 3, 7 et 12 vols faits ensemble. Seize des soixante attendent en plus la page de l'album ou le pilote dont elles parlent ; les scènes suivantes attendent avec elles, car une histoire s'écoute dans l'ordre. Aucune ne suppose un avion acheté, une zone bâtie ou une saison : une scène peut s'ouvrir n'importe quand. La liste est dans le [Monde](Monde).

Le tirage est **déterministe côté serveur** (graine par joueur et par jour) : reproductible, auditable, impossible à manipuler depuis le navigateur.

**L'escale attend sa lettre** (14 octobre 2026) : parmi les contrats, ceux d'une escale qui n'a encore jamais reçu de courrier pèsent trois fois plus, sans changer la part des imprévus et des occasions. Sans cette règle, la dernière escale d'une région ne dépendait que de la chance : pour Lanterne-du-Val, 24 % par jour, et un joueur sur dix attendait plus de neuf jours. Avec elle : 48 % par jour, neuf joueurs sur dix en quatre jours.

**Le hangar attend son pilote** (31 octobre 2026) : tant que la compagnie a plus d'avions que de pilotes, la première carte du tirage est une carte d'embauche, sauf si l'une d'elles attend déjà en main. S'il y en a plusieurs dans le paquet (la Forêt, l'Archipel, les Hauts-Plateaux, le Désert et le Grand Blanc ont la leur), le tirage choisit au poids, avec la même graine. Le reste du tirage ne change pas, une main pleine ne reçoit toujours rien, et quand tous les pilotes sont engagés, il n'y a plus de carte d'embauche à tirer. Le constat de Régis, le 31 octobre : deux Grives au hangar, Prosper seul pour les mener, et dix jours sans carte pilote — or un pilote ne mène qu'un avion à la fois, et la seconde Grive restait au sol. Mesuré dans cet état (deux Grives, un pilote, Côte et Forêt ouvertes, main vide), avant la règle : la carte d'embauche ne sortait que 7,7 % des jours, et 45 % des joueurs passaient dix jours sans la voir ; ses dix jours étaient le cas ordinaire.

Ce que la règle change, mesuré le 31 octobre 2026 par un robot qui joue les vraies règles du serveur sans jamais se tromper — ses chiffres sont **un plafond**, pas ceux d'un joueur —, 60 joueurs sur 45 jours, mêmes graines avant et après, avant que chaque contrat paie un quart de plus (l'outil de l'étude ; celui qui en est tiré est depuis dans le dépôt, §4.5, mais il ne rejoue pas ce tableau au chiffre près) :

| Profil | Deux équipages volent : médiane des 60 joueurs | Pas encore au jour 30 (dont : jamais en 45 jours) | Jours avec un avion sans pilote, sur 45 (moyenne) | Gain net des vols par jour (recettes moins salaires et entretien) |
|---|---|---|---|---|
| La compagnie de Régis au 31 octobre, passages réalistes | jour 12 → dès le premier tirage | 8 sur 60 (dont 4) → aucun | 14,5 → 0 | 189,6 → 215,2 F (+13,5 %) |
| Compagnie neuve, deux passages de dix minutes | jour 28 → jour 20 | 23 sur 60 (dont 7) → 11 (dont 3) | 5,3 → 0,3 | 196,4 → 205,5 F (+4,6 %) |
| Compagnie neuve, une heure par jour | jour 29 → jour 23 | 23 sur 60 (dont 8) → 13 (dont 5) | 4,6 → 0,3 | 186,1 → 197,1 F (+5,9 %) |

La médiane compte les 60 joueurs : celui qui n'a pas deux équipages au bout des 45 jours compte parmi les plus lents, il n'est pas écarté. Les profils, aux heures de Paris : **passages réalistes** (P_REALISTE dans l'étude), un passage de dix minutes à 9 h, manqué deux jours sur trois, et un passage de vingt minutes à 18 h, la ligne régulière une fois par passage, le vol le plus proche d'abord ; **deux passages de dix minutes** (P_REGIS), à 8 h et à 18 h ; **une heure par jour** (P_UNE_HEURE), à 18 h. La compagnie de Régis est approchée : deux Grives, Prosper seul, la vallée livrée, la Côte et la Forêt ouvertes, la main vide au départ. Dans les compagnies neuves, le deuxième avion arrive au même jour qu'avant (médiane des 60 joueurs : jour 20 avec deux passages, jour 23 à une heure par jour) : la règle ne fait pas venir l'avion, elle fait venir son pilote, au tirage qui suit l'achat et non le jour même — ce qui laisse 0,3 jour d'avion sans pilote en moyenne.

**L'avion attend sa place** (26 décembre 2026) : une carte d'avion ne se tire que si une place est libre pour lui, au hangar ou au ponton. Le constat de Régis : la carte d'un avion qu'on ne peut pas loger prend une place pour rien. Une carte tirée avant que le hangar se remplisse reste en main. Mesuré par le même robot, compagnie neuve, 60 joueurs sur 45 jours, un seul passage de vingt minutes par jour (profil `un-passage`) :

| Le joueur | Deuxième avion en 45 jours | Jour médian | Gain net des vols par jour |
|---|---|---|---|
| laisse passer les cartes trop chères | 50 sur 60 → 54 sur 60 | 24 → 24 | 168 → 175 F (+4 %) |
| garde la carte de la Grive en main jusqu'à pouvoir la payer | 60 sur 60 → 58 sur 60 | 16 → 17 | 195 → 193 F (−1 %) |

La première ligne vient de l'outil du §4.5 (`--profil un-passage --scenario neuf --jours 45`), sur les règles de ce jour-là : trois cartes par jour, cinq en main ; la seconde, d'une variante du robot faite pour cette étude, qui n'est pas dans le dépôt. La règle aide celui qui joue ses cartes au jour le jour, et coûte un jour à celui qui gardait la carte de la Grive avant d'avoir bâti sa place : il doit maintenant bâtir d'abord.

**Quatre cartes par jour, sept en main** (26 décembre 2026) : la main passe de cinq à sept cartes, et le tirage de trois à quatre par jour. Le constat de Régis, le 31 octobre : « ne faut-il pas donner et tenir plus de cartes ? ». Une carte d'avion gardée en attendant de pouvoir la payer prenait une place sur cinq. Mesuré par le même robot, compagnie neuve, 60 joueurs sur 45 jours, avant → après :

| Profil | Deux équipages volent : jour médian | Deux équipages au bout des 45 jours | Contrats livrés par jour | Cartes perdues par jour, main pleine | Gain net des vols par jour |
|---|---|---|---|---|---|
| Une heure par jour | 19 → 18 | 60 → 59 sur 60 | 1,8 → 2,2 | 0,2 → 0,5 | 261 → 303 F (+16 %) |
| Deux passages de cinq minutes | 20 → 16 | 59 → 58 sur 60 | 1,9 → 2,5 | 0,0 → 0,2 | 251 → 330 F (+32 %) |
| Deux passages de dix minutes | 19 → 14 | 58 → 59 sur 60 | 1,9 → 2,5 | 0,0 → 0,1 | 271 → 348 F (+29 %) |
| Un passage de vingt minutes | 25 → 24 | 54 → 52 sur 60 | 1,5 → 1,6 | 0,7 → 1,3 | 175 → 200 F (+14 %) |

La règle aide surtout celui qui passe deux fois par jour. Celui qui ne passe qu'une fois gagne un peu plus, sans grandir beaucoup plus vite : avec un avion et un pilote, il n'a pas le temps de livrer toutes ses cartes, et il en perd davantage. Une main pleine n'est pas une punition : les cartes perdues sont celles qu'il n'aurait pas pu jouer.

**La place attend son avion** (27 décembre 2026) : l'avion que demande « Le cap » se présente au tirage qui suit, dès que sa place est libre et la piste assez longue pour lui. C'est la règle du pilote, que Régis a voulue garantie le 31 octobre, étendue aux avions. Le constat vient d'une partie rejouée en entier, de la fondation à la dernière escale, une fois les sept régions en place. Depuis la veille, la fiche disait : bâtissez d'abord la place ; la place bâtie, l'avion ne venait que par chance. Main vide, place et piste prêtes, la carte demandée sortait dans 13,5 % des tirages pour la Grive d'occasion, dans 3 à 5 % pour les autres. Avec un passage par jour, le robot attendait la carte de la Sterne un mois en moyenne, et jusqu'à 82 jours, l'argent en caisse et le ponton bâti. Avec la règle, il ne l'attend plus.

- **Quel avion** : celui qui livrerait, au moins cher, une escale ouverte où la flotte ne va pas ; et la Grive d'occasion tant que la compagnie n'a qu'un avion. Il en vient un par tirage, après la carte d'embauche si un pilote manque ; s'ils sont plusieurs à attendre, chacun a la même chance. Les autres avions passent au hasard, comme avant.
- **Un seul avion quand un seul suffit** : la fiche comptait escale par escale, sans voir qu'un même avion pouvait tout faire. Avec deux Grives et une Sterne, le Désert et le Grand Blanc ouverts, elle demandait un Milan, un Héron et son réservoir, puis une Bernache : 17 980 F en tout, alors que la Bernache (8 300 F) va seule à ces onze escales. Un avion qu'il faut de toute façon sert maintenant partout où il va. Comparée à tous les achats possibles (jusqu'à trois avions et deux réservoirs) dans 2 342 états de flotte et d'aérodrome, sa liste coûtait plus que nécessaire dans 1 665 d'entre eux ; elle est aujourd'hui la moins chère dans tous.
- **Ce qui ne change pas** : l'avion se paie, au même prix. Sa carte attend en main que la caisse suive (onze jours en moyenne pour la Sterne, avec un passage par jour). Une main pleine ne reçoit toujours rien.
- **Le bronze et la cloche** : ces deux cargaisons ont leur propre page dans l'album, et ne passaient que par chance (moins de 2 % des jours pour la cloche). Tant que leur page n'est pas collée, elles pèsent trois fois plus, comme l'escale qui attend sa lettre.

Mesuré par le robot du §4.5, compagnie neuve, 60 joueurs sur 45 jours, avant → après :

| Profil | Deuxième avion : jour médian | Un joueur sur dix l'attend encore après le jour | Deux équipages au bout des 45 jours | Cartes perdues par jour, main pleine | Gain net des vols par jour |
|---|---|---|---|---|---|
| Une heure par jour | 17 → 10 | 28 → 12 | 59 → 60 sur 60 | 0,5 → 0,3 | 303 → 329 F (+9 %) |
| Deux passages de cinq minutes | 16 → 10 | 28 → 12 | 58 → 60 sur 60 | 0,2 → 0,0 | 330 → 350 F (+6 %) |
| Deux passages de dix minutes | 14 → 10 | 28 → 12 | 59 → 60 sur 60 | 0,1 → 0,0 | 348 → 365 F (+5 %) |
| Un passage de vingt minutes | 24 → 15 | plus de 45 → 17 | 52 → 60 sur 60 | 1,3 → 0,8 | 200 → 236 F (+18 %) |

Et sur une partie entière. Un second robot, `scripts/partie.mjs`, suit « Le cap » de la fondation à la dernière escale, en ne voyant du jeu que ce que la page reçoit : douze joueurs. Jour médian où tout est livré, avant → après :

| Tout est livré | Un passage de vingt minutes | Deux passages de dix minutes |
|---|---|---|
| Côte de Saline | 83 → 47 | 39 → 31 |
| Forêt de Cuivre | 105 → 63 | 61 → 43 |
| Archipel | 104 → 73 | 66 → 57 |
| Hauts-Plateaux d'Ocre | 127 → 84 | 90 → 63 |
| Désert de Verre | 147 → 110 | 113 → 87 |
| Grand Blanc | 164 → 123 | 131 → 92 |
| Les quarante-deux escales | 176 → 129 | 134 → 92 |
| Les quarante-deux escales, le plus lent des douze joueurs | 208 → 141 | 210 → 116 |

Ce que la règle retire, c'est l'attente sans rien à faire et l'écart entre un joueur chanceux et un autre ; ce qu'il faut gagner pour chaque avion n'a pas bougé d'un franc.

**Un jour unique ne revient pas** (27 décembre 2026) : vingt contrats racontent quelque chose qui n'arrive qu'une fois, comme la première cloche d'une chapelle, un piano, ou une lettre qui attendait depuis trois ans. Ils se tiraient pourtant comme les autres. Dans des parties rejouées sur 240 jours, le marchand de couleurs échangeait ses ocres jusqu'à dix-huit fois « avant la noce de sa fille », et la moufle gauche retrouvait la droite jusqu'à neuf fois. Livrés, ces contrats ne se tirent plus. Tant qu'ils ne le sont pas, on peut les laisser passer : ils repassent. Les autres parlent de ce qui recommence, du courrier, des denrées, une pièce qui casse ; chaque escale en garde au moins un toute l'année, et trois frets lourds reviennent aussi (la farine, le sel, le treuil). La liste est dans le [Monde](Monde).

- **Le premier mois ne change pas** : mêmes jours médians pour la vallée, le deuxième avion et les deux équipages, et moins de 1 % sur le gain net des vols, pour les quatre profils mesurés plus haut.
- **Le rythme d'une partie entière non plus.** Le robot, 48 joueurs cette fois (douze laissent une dizaine de jours au hasard), jour médian avant → après :

| Tout est livré | Un passage de vingt minutes | Deux passages de dix minutes |
|---|---|---|
| Côte de Saline | 46 → 46 | 31 → 32 |
| Forêt de Cuivre | 62 → 63 | 46 → 46 |
| Archipel | 74 → 75 | 60 → 59 |
| Hauts-Plateaux d'Ocre | 84 → 84 | 64 → 66 |
| Désert de Verre | 111 → 111 | 93 → 91 |
| Grand Blanc | 116 → 114 | 94 → 96 |
| Les quarante-deux escales | 118 → 116 | 96 → 98 |
| Les quarante-deux escales, le plus lent des 48 joueurs | 159 → 156 | 124 → 119 |

- **Une longue partie rapporte moins, à la fin.** Ces cartes sont parmi les mieux payées. Sur 240 jours, six joueurs par profil, les recettes des vols baissent de 9 % avec un passage par jour et de 10 % avec deux. L'argent ne manque pas pour autant : au jour 240, tout est livré depuis longtemps, et la caisse du robot garde 153 000 F en moyenne au lieu de 177 000 F avec un passage, 188 000 F au lieu de 221 000 F avec deux.

**Dix contrats sont urgents** (27 décembre 2026) : leur délai va d'un quart d'heure à une heure et quart, la carte porte « Contrat urgent », et son texte dit la limite. Avant, tous les délais étaient larges, de deux heures à quatre jours, et le pire vol possible (l'avion le plus lent, l'hiver, par gros temps, avec un incident) n'usait pas la moitié du sien : la prime tombait à chaque fois, et « Trois heures, dit l'étiquette » ne voulait rien dire. La règle est un choix de Régis :

- **Le délai part toujours du décollage.** Une carte attend en main sans rien perdre, et une absence ne coûte rien. Compter depuis le tirage a été écarté : une lettre gardée pendant une absence aurait perdu sa prime, alors que le jeu promet que « rien ne se perd si vous ne vous connectez pas ».
- **Ce qui décide de la prime** : l'avion d'abord, puis le pilote (« Tête brûlée » va plus vite), l'hiver, la brume ou le vent de mer, et un incident. Livré trop tard, un contrat paie toute sa récompense ; seule la prime manque. Qui arrive à temps, et où : le tableau est dans le [Monde](Monde).
- **L'écran le dit avant l'envoi** : le formulaire propose un avion qui arrivera à temps, s'il y en a un de libre, et écrit si la prime est à portée, si elle dépend du temps qu'il fera, ou si l'avion est trop lent. Les nouvelles de l'arrivée disent quand elle a manqué.
- **Le rythme ne bouge pas.** Le premier mois, mêmes jalons à un jour près, et 1 à 2 % de moins sur le gain net des vols pour les quatre profils mesurés plus haut. Sur une partie entière, le robot livre les quarante-deux escales au jour 117 au lieu de 116 avec un passage par jour, au jour 96 au lieu de 98 avec deux. En chemin, il livre vingt contrats urgents avec un passage, vingt et un avec deux (médianes des 48 joueurs) ; sept et cinq arrivent trop tard pour la prime.

Se rejoue avec `npm run partie -- --profil un-passage --joueurs 48`, puis `--profil deux-passages`.

**Une partie entière à chaque changement** (27 décembre 2026) : ce robot est aussi un test du dépôt. Un joueur du soir, vingt minutes par jour, va de la fondation aux 76 pages de l'album ; la dernière est celle de l'été, et la première livraison d'été ne peut pas venir avant le 21 juin. À chaque geste, le test compare ce que l'écran annonce (un prix, une durée, une prime, un retour, une carte promise pour le lendemain) à ce que le serveur fait. Il échoue si les deux ne disent plus la même chose, ou s'il faut plus de 160 jours pour livrer les quarante-deux escales.

### 4.5 L'économie
Deux monnaies, deux rôles distincts :
- **Francs** : la monnaie courante. Revenus des contrats ; dépenses en carburant, salaires, entretien, construction.
- **Cachets** : la monnaie de prestige. Chaque page de l'album en rapporte un (premier vol, première livraison à une escale, une histoire entendue, une saison, toute une région…) ; une première livraison lointaine en rapporte deux ou trois. Ils ouvrent les routes des régions, et ne servent qu'à ça. On ne peut pas les acheter.

La rentabilité se joue sur le choix des lignes, l'adéquation avion/ligne, le repos des pilotes et l'entretien préventif. Pas de « timers d'énergie » à racheter.

**Ce que rapporte un contrat** (re-mesuré le 27 décembre 2026, sur les règles du jour : le hangar attend son pilote, l'avion attend sa place et la place son avion, quatre cartes par jour et sept en main, chaque contrat paie un quart de plus, un jour unique ne revient pas, dix contrats sont urgents). Le nombre de cartes est fixe, quatre par jour ; ce qui change d'une région à l'autre, c'est ce que vaut chaque carte. Par contrat, les régions lointaines paient beaucoup plus ; par heure de vol, beaucoup moins d'écart, parce que leurs vols sont longs. Chaque ligne nomme l'avion qui a mené les contrats : la Grive n'atteint que deux escales de la Côte et deux de la Forêt, les trois escales sur l'eau demandent la Sterne, et l'Archipel un hydravion.

| Région | Avion | Net moyen par contrat | Aller-retour | Par heure de vol |
|---|---|---|---|---|
| Vallées de Brume | Grive | 88 F | 29 min | 181 F |
| Forêt de Cuivre | Grive | 190 F | 75 min | 153 F |
| Forêt de Cuivre | Pic | 254 F | 95 min | 160 F |
| Côte de Saline | Grive | 189 F | 81 min | 141 F |
| Côte de Saline | Sterne | 278 F | 103 min | 161 F |
| Archipel | Sterne | 361 F | 116 min | 186 F |
| Archipel | Goéland | 469 F | 123 min | 228 F |
| Hauts-Plateaux | Pic | 224 F | 92 min | 146 F |
| Hauts-Plateaux | Milan | 345 F | 130 min | 159 F |
| Désert de Verre | Bernache | 563 F | 115 min | 295 F |
| Grand Blanc | Goéland | 702 F | 166 min | 254 F |
| Grand Blanc | Bernache | 975 F | 190 min | 308 F |

Le net, c'est la récompense, plus la prime quand le délai est tenu, moins le salaire et l'entretien (carburant compris). Hors ligne régulière (11 à 13 F nets, voir le [Monde](Monde)) et hors convois de fret lourd (347 F nets en moyenne, pour deux équipages). Mesuré sur la flotte figée `archipel-goeland` : une Grive, un Pic, une Sterne et un Goéland, quatre pilotes, la Côte livrée et l'Archipel ouvert ; profil `une-heure` ; 60 joueurs sur 30 jours d'automne. Les deux lignes des Hauts-Plateaux viennent d'une autre flotte figée, `plateaux-milan`, mesurée le même jour dans les mêmes conditions : une Grive, un Pic et un Milan, trois pilotes, la Forêt livrée et les Hauts-Plateaux ouverts. Le Pic n'y va qu'aux escales les plus proches. La ligne du Désert vient de `desert-bernache`, dans les mêmes conditions : les mêmes avions plus une Bernache, quatre pilotes, les Hauts-Plateaux livrés et le Désert ouvert. Celles du Grand Blanc viennent de `blanc-bernache` (27 décembre) : une Grive, une Sterne, un Goéland et une Bernache, quatre pilotes, l'Archipel livré et le Grand Blanc ouvert ; la durée compte les tempêtes. L'ancien tableau (13 octobre : 75 F et 29 min dans la vallée, 190 F pour la Forêt, 191 F pour la Côte) ne se rejouait pas. La farine était passée en fret lourd le 12 octobre, et ses lignes de la Forêt et de la Côte supposaient, sans le dire, le Pic et la Sterne.

**Ce qui fait grandir une séance** d'une heure, c'est la **flotte et ses pilotes** : un vol lointain se lance en partant et rapporte pendant l'absence, mais un pilote ne mène qu'un avion à la fois. Gain net des vols par jour, c'est-à-dire recettes moins salaires et entretien, avant imprévus, hors prime d'hiver. Re-mesuré le 27 décembre 2026 sur des flottes figées : ni achat, ni embauche, ni chantier, ni route nouvelle ; la vallée livrée, la Côte et la Forêt ouvertes, l'Archipel, les Hauts-Plateaux, le Désert et le Grand Blanc seulement dans les dernières lignes ; profil `une-heure`, 60 joueurs sur 30 jours d'automne :

| Flotte | Gain net par jour | Scénario |
|---|---|---|
| Une Grive, un pilote | 199 F | `grive-seule` |
| Une Grive et un Pic, un pilote | 218 F | `grive-pic` |
| Deux Grives, deux pilotes | 366 F | `deux-grives-deux-pilotes` |
| Une Grive et un Pic, deux pilotes | 415 F | `grive-pic-deux-pilotes` |
| Une Grive, un Pic et une Sterne, trois pilotes | 501 F | `grive-pic-sterne` |
| Une Grive, un Pic et un Milan, trois pilotes, la Forêt livrée et les Hauts-Plateaux ouverts dès le premier jour | 598 F | `plateaux-milan` |
| Une Grive, un Pic, une Sterne et un Goéland, quatre pilotes, la Côte livrée et l'Archipel ouvert dès le premier jour | 717 F | `archipel-goeland` |
| Une Grive, un Pic, un Milan et une Bernache, quatre pilotes, les Hauts-Plateaux livrés et le Désert ouvert dès le premier jour | 793 F | `desert-bernache` |
| Une Grive, une Sterne, un Goéland et une Bernache, quatre pilotes, l'Archipel livré et le Grand Blanc ouvert dès le premier jour | 1 028 F | `blanc-bernache` |

Un deuxième avion sans deuxième pilote ne rapporte presque rien de plus (+9 %) ; avec lui, le double (+109 %). Plus la flotte est grande, plus les quatre cartes par jour lui profitent : +5 % pour une Grive seule, +21 % pour quatre avions. L'ancienne échelle (13 octobre : environ 125 F avec la Grive seule, 210 F avec un Pic, 235 F avec un deuxième pilote, 330 F avec la Côte et la Sterne, 460 F avec l'Archipel, le Goéland et quatre pilotes) ne se rejouait pas, et elle donnait au deuxième pilote +12 % au lieu de +91 %.

**Ce que rapportent les pièces de l'atelier** (re-mesuré le 27 décembre 2026). Mêmes flottes figées, même profil, 60 joueurs sur 30 jours, les pièces montées dès le premier jour sans être payées ; gain net des vols par jour :

| Pièce montée sur toute la flotte | Une Grive, un pilote | Deux Grives, deux pilotes | Grive, Pic et Sterne, trois pilotes |
|---|---|---|---|
| Aucune | 199 F | 366 F | 501 F |
| Un moteur réalésé | +5 F (+2 %) | +9 F (+2 %) | +5 F (+1 %) |
| Un réservoir d'aile | +3 F (+2 %) | +16 F (+4 %) | +3 F (+1 %) |
| Une soute rallongée | +43 F (+22 %) | +59 F (+16 %) | +60 F (+12 %) |
| Un tableau de bord | +2 F (+1 %) | +3 F (+1 %) | +2 F (0 %) |
| Les quatre | +44 F (+22 %) | +82 F (+22 %) | +76 F (+15 %) |

La soute fait presque tout : un sac de plus ouvre des contrats qu'on laissait passer, et fait tenir dans une Grive le fret lourd de trois sacs. Le moteur et les instruments rapportent peu au robot : ce qui limite sa journée, c'est le nombre de cartes, pas la durée des vols. Les contrats urgents doublent ce que le moteur rapporte à une Grive seule (+2 F avant eux), parce qu'il en livre plus à temps ; cela reste peu. Leur prix a été fixé en conséquence (15 % et 10 % de celui de l'avion, contre 35 % pour la soute). Un joueur y trouve autre chose : un avion rentré avant la fin de la séance, un délai tenu, moins de casse. Le réservoir ne se juge pas en francs : il ouvre des escales. Se rejoue avec `npm run simulation -- --scenario deux-grives-deux-pilotes --jours 30 --pieces soute`.

**Le premier mois** (crible du 14 octobre 2026, re-mesuré les 31 octobre, 26 et 27 décembre). Le 14 octobre, à une heure par jour, la vallée était livrée en cinq jours et la route suivante s'ouvrait dans la foulée ; mais la Grive n'y atteint que deux escales, et le deuxième avion arrivait vers le jour 36. Trois à quatre semaines à rejouer la même vallée, c'était trop. Deux décisions : la **Grive d'occasion** (1 500 F, plus 700 F de hangar) passe deux fois plus souvent dans les cartes, et le cap la signale tant qu'on n'a qu'un avion ; le **Pic et la Sterne baissent d'un huitième** (3 675 F et 4 725 F ; 3 150 F et 3 850 F en occasion). Les chiffres de ce crible ne se rejouent pas, faute d'outil dans le dépôt à l'époque ; ceux qui suivent, si.

Re-mesuré le 27 décembre 2026 : compagnie neuve, profil `une-heure`, 60 joueurs sur 45 jours, du 2 novembre au 16 décembre (60 jours pour le Pic : jusqu'au 31 décembre, les onze derniers en hiver). On donne la médiane, puis le jour après lequel arrive un joueur sur dix :
- la vallée est livrée au jour 5 (un sur dix après le jour 7), et la Côte s'ouvre le même jour ;
- le deuxième avion arrive au jour 11, et deux équipages volent le jour même : le pilote est souvent déjà engagé, sinon il suit au tirage d'après (§4.4). Un joueur sur dix y arrive après le jour 12, et les 60 joueurs y sont tous. C'était le jour 18, un sur dix après le jour 28, avant que la place attende son avion ; le jour 19 avec trois cartes par jour ; et le jour 23 avant que chaque contrat paie un quart de plus ;
- le Pic, quand on le vise sans deuxième Grive (politique `vise-le-pic-sans-grive` : la Forêt d'abord, la carte du Pic gardée en main), arrive au jour 19, et les 60 joueurs l'ont. C'était le jour 24, et 9 joueurs sur 60 ne l'avaient pas au bout des 60 jours, avant que la place attende son avion ;
- en prenant la deuxième Grive quand elle passe (politique `vise-le-pic`, la même pour le reste), le Pic arrive au jour 24, **plus tard** et non plus tôt : la deuxième Grive est là avant lui, le hangar est plein, et il faut d'abord le grand hangar (1 400 F depuis le 26 décembre 2026), bâti au jour 15 ; il faut aussi regagner l'argent de la Grive. Mais elle gagne sa vie entre-temps : 444 F nets par jour, contre 354 F sans elle, et les 60 joueurs ont le Pic au bout des 60 jours. C'était le jour 26, et 4 joueurs sur 60 encore sans lui, avant que la place attende son avion ; le jour 29, et 12 joueurs, avec trois cartes par jour ; le jour 32, et 13 joueurs, avec le grand hangar à 2 000 F.

En deux passages courts par jour, la séance que promet le §2 (profil `deux-passages-courts` : cinq minutes à 8 h et à 18 h), les jalons sont les mêmes : la vallée au jour 5, deux équipages au jour 11, et les 60 joueurs y sont. Le gain net des vols est de 340 F par jour, contre 323 F à une heure par jour, et 358 F en deux passages de dix minutes (profil `deux-passages`) : deux passages de cinq minutes rapportent un peu plus qu'une heure d'affilée.

**Rejouer ces chiffres.** L'outil est `scripts/simulation.mjs` (son mode d'emploi est dans [CONTRIBUTING.md](https://github.com/regis57/altiplume/blob/main/CONTRIBUTING.md)). Ces mesures se rejouent ainsi, au chiffre près :

```
npm run simulation -- --profil une-heure --scenario archipel-goeland --jours 30
npm run simulation -- --profil une-heure --scenario grive-seule --jours 30
npm run simulation -- --profil une-heure --scenario neuf --jours 45
npm run simulation -- --profil une-heure --scenario neuf --politique vise-le-pic-sans-grive --jours 60
npm run simulation -- --profil une-heure --scenario neuf --politique vise-le-pic --jours 60
npm run simulation -- --profil deux-passages-courts --scenario neuf --jours 45
```

La deuxième commande se répète pour chaque scénario du tableau des flottes, la dernière pour le profil `deux-passages`. Le profil `une-heure` joue une heure par jour, à 18 h, heure de Paris ; les jours se comptent depuis la fondation (jour 0) ; les simulations commencent le 2 novembre 2026. **Tous ces chiffres sont un plafond** : ce sont ceux d'un robot qui joue les vraies règles du serveur sans jamais se tromper. Un vrai joueur gagne moins et arrive plus tard ; seuls les écarts entre deux mesures se transposent.

### 4.6 Les saisons
Les saisons suivent le vrai calendrier (printemps le 20 mars, été le 21 juin, automne le 23 septembre, hiver le 21 décembre) : quand il neige chez le joueur, il neige sur la Croisette. Chaque saison change une ou deux règles, jamais plus, et aucune ne punit l'absence : les semences au printemps, moins de brume et de vent de mer l'été, plus de brume l'automne, des vols plus longs mais mieux payés l'hiver. Deux contrats et un imprévu par saison ne se tirent qu'en leur temps ; la scène change de couleurs. Le détail est dans le [Monde](Monde). (L'ébauche d'origine — deux semaines par saison, des fêtes à événements — a été abandonnée le 12 octobre au profit du calendrier réel.)

### 4.7 Pourquoi on revient — les récompenses

Pas de série à ne pas rompre, pas d'énergie à racheter, rien qui punisse l'absence. Ce qui fait revenir, c'est ce qu'on *trouve* en revenant, et ce qu'on *garde*. Six leviers, tous dans la v0.1 sauf mention :

| Levier | Ce que le joueur ressent | Où ça vit |
|---|---|---|
| **Le courrier arrivé** | « Pendant que je dormais, la Grive est rentrée avec quarante francs et une lettre. » Chaque retour est une petite récolte, jamais une corvée. | Vols sans tick, revenus crédités à la lecture |
| **Les quatre cartes du jour** | Une raison d'ouvrir le jeu une fois par jour, parce que la journée est différente — jamais une obligation : la main de sept garde les cartes non jouées. | Tirage déterministe par jour |
| **L'aérodrome qui change** | Une piste roulée, une porte neuve, une enseigne, un banc : du progrès qu'on *voit* à l'écran, qui ne régresse jamais. | Zones et décorations |
| **Les histoires** | Un pilote qui finit par vous raconter d'où il vient. On vole *pour* entendre la suite. C'est le contenu qu'on écrit avec le plus de soin. | Affinité par vol ; scènes à 3, 7, 12 vols |
| **L'album de cachets** | Chaque « première » colle une page dans un album de timbres : premier vol, chaque village, un vol de nuit, dix délais tenus, une histoire entendue, toute la vallée. Une collection à compléter, pas un classement. Les cachets débloquent aussi les régions. | `STAMPS` dans le monde ; dans l'aérodrome, une grille de timbres sur toute la largeur, avec le compte des pages et des cachets gagnés ; chaque page porte sa valeur (+1, +2, +3) |
| **Le compteur mondial** | « Ce mois-ci, les aviateurs du monde ont acheminé 12 408 plis. » On fait partie de quelque chose, sans se comparer à personne. | Agrégat anonyme (section 5) |

En v2 s'ajoutent le défi hebdomadaire volontaire (section 5) et les saisons, dont chaque événement apporte ses cartes et ses cachets rares.

Ce qu'on refuse, et pourquoi : les séries quotidiennes (elles transforment un plaisir en dette), les minuteurs d'énergie (ils vendent du temps), les classements permanents (ils récompensent la disponibilité, pas le jeu). Stardew Valley n'en a aucun et personne n'y joue moins pour autant.

---

## 5. Le social, mesuré

Décision du 10 octobre 2026, consignée dans JOURNAL.md.

- **Au lancement : un compteur mondial anonyme.** « Ce mois-ci, les aviateurs du monde ont acheminé N plis. » Agrégat sans aucune donnée personnelle. Sentiment d'appartenance, zéro compétition.
- **En v2 : un défi hebdomadaire sur inscription volontaire.** Une épreuve standardisée, mêmes conditions pour tous, classement remis à zéro chaque semaine, pseudonyme seul, retrait possible à tout moment.
- **Jamais au lancement : chat, liste d'amis, messagerie.** Ces fonctions imposent modération, obligations DSA et risques pour les mineurs, hors de portée d'un développeur seul.
- **Pseudonymes** : filtre anti-insultes multilingue à l'inscription, bouton de signalement, modification possible.

Tout score, tout compteur vient du serveur. Le navigateur n'envoie que des **intentions** (« expédie ce pilote sur cette ligne »), jamais des résultats.

---

## 6. Génération des noms de compagnie

Le joueur fonde une compagnie ; trois noms lui sont proposés, il peut en tirer d'autres ou écrire le sien (soumis au filtre).

- **Deux banques natives, fr et en**, jamais de traduction automatique. Un nom français traduit sonne traduit.
- **Motifs d'époque par langue** : « {Nom} {Adj} & Cie », « Compagnie des {Lieu} », « Comptoir du {Nom} », « Messageries {Nom} » en français ; « {Adj} {Noun} & Co. », « The {Noun} Line », « {Noun}line Mail Co. », « {Place} Airmail » en anglais.
- **Liste d'exclusion** de marques et compagnies réelles (comparaison sans accents ni casse), étoffée au fil du projet.
- Les motifs français n'emploient que des mots féminins ou masculins déjà accordés (« Brume Dorée », « Comptoir du Zéphyr ») : pas d'accord à calculer. D'autres locales s'ajoutent par simple fichier de banque.
- Implémentation : `packages/server/src/world/names.ts`, déterministe par graine (les trois noms proposés à un joueur sont rejouables), testée sur mille tirages contre la liste d'exclusion.

---

## 7. Direction artistique

- **Résolution interne** de la scène : 320 × 144, dessinée pixel par pixel en SVG par `scripts/scene-build.mjs`. Elle prend la largeur de la page, 16 rem de haut au plus, et sur un écran large elle se recadre en gardant le bas de l'image plutôt que de se déformer ; les panneaux d'interface (cartes, lignes, pilotes) occupent le reste.
- **Interface en DOM/CSS, pas en canvas.** Décision structurante : l'interface d'un jeu de gestion est faite de listes, de cartes et de boutons. En DOM, elle est lisible par les lecteurs d'écran, navigable au clavier, redimensionnable, traduisible. La scène de l'aérodrome est un SVG ; le seul canvas du jeu est le QR code de la connexion.
- **Palette** : 32 couleurs maximum, chaudes, inspirée des affiches de compagnies aériennes des années 1930. Ciel pâle, ocre, laiton, vert-de-gris, bleu brume, rouge cachet. Chaque région emprunte 8 couleurs à la palette commune et en ajoute 4 propres.
- **Sprites** : décor 16 × 16, pilotes 24 × 32, avions 32 × 16 (vue de trois quarts, trois frames d'hélice).
- **Typographie** : une police pixel sous licence OFL pour les titres ; pour le texte courant, une police **lisible** (sans-serif OFL, taille ≥ 16 px CSS), parce que les polices pixel pures échouent aux critères de lisibilité. Un réglage « Tout en pixel » pour les puristes.
- **Animation** : douce, lente, jamais clignotante. Fumée des moteurs, drapeaux au vent, pilotes qui marchent. Tout respecte `prefers-reduced-motion`.
- **La page de l'aérodrome sur grand écran** (14 octobre 2026) : deux colonnes équilibrées, à gauche ce qui vole (les vols, le courrier du jour, les pilotes, le hangar, le livre de bord), à droite ce qui se construit (les zones, les routes) ; en dessous, sur toute la largeur, les collections : les décorations en grille, puis l'album en timbres de même taille, nom et légende sur deux lignes. Sur un PC en 1440 × 900, l'album entier tient dans un écran. Un test de bout en bout le vérifie à chaque PR, sur PC et sur téléphone.

---

## 8. Musique et son

- Synthèse façon puce 2A03 (deux carrés, un triangle), **jouée dans le navigateur par Web Audio** (`packages/client/src/music.ts`) : aucun fichier audio à charger, une boucle de seize mesures sans couture, et une musique qui est du code — entièrement à nous, modifiable note par note. **Quatre thèmes, un par saison** (14 octobre 2026) : la valse de printemps (le thème d'origine, aussi composé en Python dans `tools/music/`), la ritournelle d'été, la berceuse d'automne, le chant d'hiver ; c'est la saison du calendrier qui choisit.
- **Sept thèmes, un par région** (27 décembre 2026), le caractère du lieu dans la partition : voir [Le Monde](MONDE.md), « La musique ». Le jeu a donc onze thèmes, dans `packages/client/src/partitions.ts`.
- **Thème principal** : valse lumineuse en ré majeur, 96 BPM (v2 du 10 octobre).
- **« Au fil du courrier »**, le choix de départ : le thème de la saison, puis celui des régions où un avion est en vol, deux boucles chacun ; un avion qui part vers une région pas encore entendue fait passer son thème à la boucle suivante. Sinon, on choisit son disque : la saison, ou une région ouverte.
- **La nuit** (de 21 h à 6 h, à la montre du joueur), chaque thème a sa variante : un cinquième plus lente, plus basse, sans arpège ni pas, chantée par le triangle.
- Six sons courts (27 décembre 2026) : le moteur qui démarre (ou le treuil, pour le planeur), la cloche d'un retour de sac, le tampon d'un cachet, le papier d'une carte jouée, les pièces d'un achat, le marteau d'un chantier. Jamais d'information portée **uniquement** par le son.
- Volume musique et effets séparés, mémorisés dans le navigateur. Tout est coupé au premier lancement, sur téléphone comme sur PC, et rien ne sonne avant un geste (respect de l'autoplay et du contexte).

---

## 9. Accessibilité (WCAG 2.2 niveau AA)

Objectif ferme, pas une case à cocher. Le choix de l'interface en DOM rend l'essentiel atteignable.

- Contraste ≥ 4,5:1 pour tout texte, ≥ 3:1 pour les éléments d'interface : la palette définit des **paires texte/fond homologuées**, et le pipeline vérifie les contrastes automatiquement.
- Navigation complète au clavier, focus visible, ordre logique.
- Lecteur d'écran : chaque panneau est une région ARIA nommée ; les arrivées de vols annoncées dans une zone `aria-live` polie ; la scène SVG est décorative et cachée aux lecteurs d'écran (`aria-hidden`) : l'état du jeu se lit dans les panneaux.
- Cibles tactiles ≥ 44 × 44 px CSS.
- Aucune information portée par la couleur seule (icône + texte toujours). Exemple : les conditions d'une route fermée portent ✓ ou ✗, la couleur, et « fait » / « manque » pour les lecteurs d'écran.
- Un texte coupé à l'écran (les légendes de l'album, sur deux lignes) reste **entier dans la page** : lu par les lecteurs d'écran, affiché au survol.
- `prefers-reduced-motion` respecté ; pas de clignotement ; animations stoppables.
- Pas de limite de temps punitive : le temps réel des vols ne retire jamais rien.
- Taille de texte ajustable jusqu'à 200 % sans perte.
- Audit automatisé (axe-core) dans le pipeline + test manuel au lecteur d'écran avant chaque version majeure.

---

## 10. Internationalisation

- **FR et EN au lancement**, architecture prête pour d'autres langues.
- Messages au format ICU (pluriels, genres), jamais de concaténation de chaînes.
- Mise en page prête pour les langues de droite à gauche.
- Nombres, dates, durées formatés selon la locale.
- Banques de noms (pilotes, compagnies, lieux) par locale, natives.
- Fichiers de traduction dans le dépôt : sous AGPL, la communauté peut proposer des langues.

---

## 11. Architecture technique

### Vue d'ensemble
```
[Navigateur / PWA]  ──HTTPS──▶  [Cloudflare]  ──Tunnel──▶  [NAS : conteneurs]
 SVG (scène)                      DNS, TLS,                  api  (Node/Fastify)
 DOM (interface)                  anti-DDoS,                 web  (statique)
 Service worker                   cache statique             cloudflared
                                                             sqlite (volume)
```

### Choix
| Couche | Choix | Licence | Pourquoi |
|---|---|---|---|
| Scène | SVG dessiné pixel par pixel, généré par `scripts/scene-build.mjs` | — | Aucune dépendance ; net à toutes les tailles ; les couleurs vivent dans `styles.css` et suivent l'heure et le mode nuit |
| Interface | DOM + CSS, TypeScript sans framework lourd | — | Accessibilité, légèreté, longévité |
| PWA | Service worker, manifest, Web Push écrit dans le dépôt (VAPID + aes128gcm, node:crypto) | — | Installable, notifications « courrier arrivé » ; pas de cache hors-ligne : le serveur fait autorité (décision du 11/10) |
| API | Node 22 LTS + Fastify | MIT | Rapide, léger sur un NAS, écosystème sûr |
| Auth | Code propre au projet (lien magique, sessions) + SimpleWebAuthn pour les passkeys | MIT | Sans mot de passe ; chaque ligne du flux est dans le dépôt et testée (décision du 11/10, voir journal) |
| Base | SQLite via `node:sqlite` (intégré à Node), mode WAL | — | Aucune dépendance native ; un fichier, suffisant jusqu'à des dizaines de milliers de joueurs |
| Emails | Brevo (API) | — | Européen, gratuit à notre échelle |

Migration ultérieure vers Postgres possible sans changer l'application (couche d'accès isolée).

### Simulation autoritative côté serveur
- Le client envoie des **intentions** ; le serveur valide et résout.
- **Pas de tick** : l'état se calcule à la lecture à partir des horodatages (un vol parti à T avec une durée D est arrivé si maintenant ≥ T + D). Aucun cron, aucune charge à vide : idéal pour un NAS.
- RNG déterministe par joueur et par jour, graine côté serveur.
- Pas d'identifiant de requête : un double appui n'expédie pas deux fois parce que le bouton se désactive pendant l'envoi, et que le serveur refuse un avion ou un pilote déjà en vol.

### Modèle de données (esquisse)
`players` (id, email, nickname, locale, created_at, consent_*), `passkeys`, `sessions`, `companies`, `aerodrome_zones`, `pilots`, `planes`, `routes`, `flights` (departed_at, duration_s, outcome_seed), `cards`, `hands`, `ledger` (chaque mouvement de francs, en ajout seulement), `world_stats` (agrégats anonymes).

Le `ledger` (le livre de bord) garde, en ajout seulement, les mouvements de francs depuis la fondation : départs, arrivées, cartes jouées, achats, chantiers ; il note aussi, à zéro franc, les embauches et les routes ouvertes. Il ne porte ni le capital de départ ni les cachets : la caisse et les cachets de la compagnie sont dans `companies`, et les cachets se lisent dans l'album. Il sert à relire une partie, pas à la reconstruire.

### API
REST JSON, versionnée (`/v1`), OpenAPI généré et publié, validation stricte des schémas en entrée (rien n'entre sans schéma).

---

## 12. Sécurité dès la conception

Cible : OWASP ASVS niveau 2.

- **Données minimales** : email, pseudonyme, clé publique de passkey, locale, état du jeu. Pas de mot de passe. Les adresses IP ne vivent que dans les journaux techniques, pour le diagnostic et l'anti-abus : 30 Mo au plus par conteneur, effacés à chaque mise à jour du jeu, sans durée fixe (décision du 18 octobre 2026 : le texte suit le réglage). Pas d'analytique tierce.
- **En-têtes** : CSP stricte sans nonce, parce qu'il n'y a aucun script ni style en ligne, HSTS préchargé, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` minimale, COOP/COEP.
- **Auth** : liens magiques à usage unique, 10 minutes ; passkeys liées au domaine (découvrables, l'authenticateur ne reçoit que le pseudonyme, dix par compte, compteur de signatures vérifié) ; flux QR pour PC avec code à six chiffres à confirmer sur le téléphone, 90 secondes, usage unique, trois secrets distincts (code d'appareil dans le QR — en fragment d'URL —, jeton d'interrogation gardé par le PC, code lisible pour la personne) ; sessions en cookies `HttpOnly`, `Secure`, `SameSite=Lax`.
- **Limitation de débit** par adresse IP (celle que donne Cloudflare, gardée en mémoire sous forme d'empreinte salée) : 120 requêtes d'API et 600 de pages par minute, et des plafonds plus serrés sur l'authentification, les écritures et le contact. En IPv6, l'adresse compte par bloc /64 (celui d'un abonné). En plus, trois liens de connexion au plus par adresse email et par quart d'heure, et un plafond pour tout le jeu, compté par jour (minuit UTC) : 250 liens, dont 150 inscriptions au plus, pour rester sous les 300 courriels par jour de Brevo et garder des liens aux joueurs inscrits (depuis le 18 octobre 2026). Pas de compteur par compte.
- **Serveur autoritatif** sur tout ce qui a une valeur.
- **Secrets** : variables d'environnement sur le NAS, jamais dans Git ; gitleaks bloque tout commit fautif.
- **Chaîne d'approvisionnement** : dépendances épinglées par hachage, Dependabot, audit automatique, liste blanche de licences (MIT, BSD, Apache-2.0, ISC, CC0, OFL), SBOM CycloneDX publié, image Docker signée (cosign) et vérifiée au démarrage, conteneurs non-root en lecture seule.
- **Sauvegardes** chiffrées, quotidiennes, restauration testée chaque trimestre et consignée. Depuis le 27 décembre 2026, une copie se remet en place sans ligne de commande, chaque image rejoue une restauration avant d'être publiée, et un compte effacé depuis la copie est effacé de nouveau, si la base remplacée en garde la trace (voir [Déploiement](Deploiement)).
- **Journalisation** structurée : une ligne par requête, avec la méthode, le chemin sans ce qui suit « ? » et l'adresse IP du visiteur ; Docker garde trois fichiers de 10 Mo, effacés à chaque mise à jour du jeu ; la politique de confidentialité le dit ainsi (pas de durée fixe, 30 Mo au plus, décision du 18 octobre 2026).
- `SECURITY.md` avec contact et délai de réponse ; divulgation responsable bienvenue.

---

## 13. RGPD et conformité

- **Registre des traitements** tenu dans `docs/legal/`.
- **Bases légales** : exécution du contrat pour le compte et le jeu ; consentement pour le futur classement volontaire. Pas de publicité, donc pas de bandeau de consentement (décision du 12/10, § 14).
- **Droits** : export JSON complet en un clic, suppression immédiate en cascade, rectification du pseudonyme, tout depuis les réglages.
- **Conservation** : compte inactif supprimé après 24 mois, avec deux avertissements par email.
- **Mineurs** : âge minimum 15 ans (France), déclaration à l'inscription, langage adapté à tous les âges dans le jeu.
- **Sous-traitants** listés dans la politique de confidentialité : Cloudflare, Brevo. Transferts hors UE documentés. Aucune régie publicitaire.
- **Documents** : mentions légales, CGU, politique de confidentialité (cookies compris), tous en FR et EN. Aucun professionnel du droit ne les a relus, et chaque page le dit (décision de l'auteur, le 27 décembre 2026).
- **Statut** : micro-entreprise dès les premiers revenus.

**Le suivi des textes juridiques.** Chaque changement se note ici, avec sa raison. La politique de confidentialité tient en plus la liste de ses versions, en tête de la page.

| Date | Page | Ce qui change | Pourquoi |
|---|---|---|---|
| 27 décembre 2026 | Les trois | L'annonce d'une relecture par un professionnel, avant l'ouverture publique, devient « Ce texte n'a pas été relu par un professionnel du droit » | Le jeu est ouvert depuis le 12 octobre, et cette relecture n'a pas eu lieu |
| 27 décembre 2026 | CGU, confidentialité | « Pré-alpha » disparaît | Le jeu est en essai, et l'étiquette en haut de chaque page le dit déjà |
| 27 décembre 2026 | CGU | La promesse de redemander l'accord des joueurs après un changement est retirée | Le jeu ne l'a jamais fait : il note la version acceptée à l'inscription, et ne la relit pas |
| 27 décembre 2026 | CGU | Le renvoi vers la plateforme européenne de règlement en ligne des litiges est retiré | Elle est fermée depuis le 20 juillet 2025 ([règlement (UE) 2024/3228](https://eur-lex.europa.eu/eli/reg/2024/3228/oj/fra)) |
| 27 décembre 2026 | Mentions légales | Le champ resté vide est rempli : l'adresse postale n'est pas publiée, Cloudflare la détient | Décision de l'auteur : ce serait l'adresse de son domicile. Le nom de domaine est enregistré chez Cloudflare, qui examine les [demandes motivées](https://developers.cloudflare.com/registrar/whoisrequests/) |

La version des CGU acceptée à l'inscription est notée avec le compte ; un test vérifie que c'est la date écrite en tête de la page.

---

## 14. Monétisation, et ses limites

**Décision du 12 octobre 2026 : pas de publicité.** Ni AdSense, ni publicités
récompensées, ni récupération anti-bloqueur. Le plan d'origine (ci-dessous, barré
dans l'esprit) supposait une régie Google : une seule balise publicitaire aurait
fait tomber `connect-src 'self'`, les trois notes A+ mesurées, l'argument « zéro
traqueur », et imposé un bandeau de consentement. Le jeu coûte une dizaine d'euros
par an ; il n'a pas besoin de vendre l'attention de ses joueurs pour vivre.

- **Buy Me a Coffee, par étapes** — une bière, sur la page de l'auteur. Depuis le
  12/10, le lien existe **sur la page GitHub du dépôt seulement** (`.github/FUNDING.yml` et la section *Soutenir* du
  README) : ceux qui lisent le code peuvent remercier, les joueurs ne voient rien.
  Dans le jeu, plus tard, et alors un lien sortant dans les crédits et les
  réglages, jamais un script embarqué : rien ne se charge depuis chez eux tant
  qu'on n'a pas cliqué. Un don ne donnera jamais d'avantage ; au mieux une plaque
  gravée au café de l'aérodrome, visible et cosmétique.
- **Jamais** : publicité, coffres aléatoires payants, achat de francs ou de
  cachets, timers à racheter.

*Abandonné le 12/10 :* un bandeau AdSense hors de la zone de jeu ; des publicités
récompensées H5 Games Ads ; la récupération anti-bloqueur de Google sur PC.

---

## 15. Périmètre de la première version (v0.1, « la tranche »)

Ce qu'on livre d'abord, pour jouer vite et apprendre vite :

- Une région : les Vallées de Brume, 6 destinations.
- 3 avions (biplan, monoplan, trimoteur), 4 pilotes avec traits et une histoire chacun.
- 20 cartes contrat, 10 cartes imprévu, 4 cartes opportunité.
- Aérodrome : piste et hangar restaurables, 10 décorations.
- Compte sans mot de passe (lien magique + passkey + QR), CGU, confidentialité, export, suppression.
- FR et EN.
- Compteur mondial anonyme.
- Thème musical principal + 6 sons (les six sons sont arrivés le 27 décembre 2026, avec la bande-son complète).
- Pipeline complet, hébergement NAS.

Hors v0.1 : classement, saisons, autres régions. (La publicité, prévue ici à l'origine, est abandonnée : § 14.)

## 16. Feuille de route

| Version | Contenu | Repère | Statut |
|---|---|---|---|
| **v0.1** | La tranche ci-dessus | Jouable par des proches | ✅ 11 octobre 2026 (les [24 heures](Les-24-heures)) |
| **v0.2** | Côte de Saline + Archipel, hydravion, histoires de pilotes, décoration complète | Ouverture publique, en essai | ✅ 12 octobre 2026 (version `0.2.0`) |
| **v0.3** | Saisons et événements, la Forêt de Cuivre, le fret lourd, l'aérodrome qui grandit | Première « année » de jeu | ✅ **17 octobre 2026** (étiquette `v0.3.0`) |
| **v1.0** | Les sept régions, cinq avions, 20 pilotes, bande-son complète | Passage VPS si nécessaire | En cours |
| **Après la v1.0** | Les grands travaux, un par région | Un but pour l'argent de la fin de partie | À écrire |

**Où en est la v1.0** (compté le 27 décembre) : **7 régions** sur 7 ; **8 avions** sur les
cinq demandés, l'objectif est donc dépassé ; **20 pilotes** sur 20, dix femmes et dix hommes ;
**11 thèmes** (quatre saisons, sept régions), leur variante de nuit et six bruitages : la
bande-son est complète. Tout ce que la v1.0 demande est dans le jeu ; sa sortie reste à décider.
Ces nombres ne changent pas : la v1.0 reste définie par eux.

**Le 26 décembre 2026, l'auteur y ajoute deux zones** : le café (recrutement, moral,
histoires) et l'atelier qui améliore les avions. Les deux sont dans le jeu.

**Deux conditions s'y ajoutent, qui ne sont pas du contenu.** « 1.0 » veut dire que le
jeu sort d'essai (`stage` ne dira plus « essai » sur `/v1/version`), et on n'en sort pas
sur un compte de régions :

1. **L'accessibilité mesurée**, pas seulement soignée — avec les outils et avec des
   personnes concernées. C'est la seule ligne encore vide du tableau de [Sécurité](Securite).
2. **Une partie jouée de bout en bout sans trouver de mécanisme qui ment** : c'est le
   crible du jour 4 appliqué à la partie entière, et c'est ce que l'auteur fait depuis
   le jour 5 — le cap et la carte du Héron en sont sortis. Depuis le 27 décembre 2026, un
   robot joue aussi cette partie entière à chaque changement (§4.4).

**Décidé par l'auteur le 27 décembre 2026** : il joue d'abord, quelques jours ou quelques
semaines, puis confirme la v1.0. D'ici là, le jeu reste en essai.

**Après la v1.0 : les grands travaux** (décidé par l'auteur le 27 décembre 2026). Une fois
les sept régions livrées, l'aérodrome bâti et le hangar plein, l'argent s'accumule sans
emploi : au jour 240, la caisse du robot garde environ 150 000 F avec un passage par jour, et
190 000 F avec deux (§4.4). Un grand chantier par région lui donnera un but. C'est du contenu
nouveau : ce qu'on y bâtit, ce qu'il coûte et ce qu'il change restent à écrire. La v1.0 n'en
dépend pas, et ses nombres ne bougent pas.

## 17. Risques et parades

| Risque | Parade |
|---|---|
| Volume de pixel art (sept régions) | Palette commune, tilesets réutilisables, une région à la fois, v0.1 n'en a qu'une |
| Dérive de périmètre d'un développeur seul | Ce document fait foi ; tout ajout passe par une entrée au JOURNAL et un arbitrage |
| Financement | Pas de publicité (décision du 12/10) ; Buy Me a Coffee, plus tard, suffit à couvrir ~10 €/an |
| Bande passante du NAS | Statique servi et mis en cache par Cloudflare ; l'API ne transporte que du JSON léger |
| Conflit de marque tardif | Vérification INPI/EUIPO avant achat ; dépôt INPI envisagé dès les premiers revenus |
| Triche | Serveur autoritatif dès la première ligne, RNG côté serveur, ledger append-only |
| Fuite de données | Il n'y a presque rien à fuir : pas de mot de passe, pas d'IP, pas de profil |
