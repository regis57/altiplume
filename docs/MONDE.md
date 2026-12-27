# Le monde d'Altiplume — bible du jeu

Ce document décrit ce qui existe dans le jeu : les lieux, les gens, les machines,
les cartes. Il est écrit en français ; chaque nom a un équivalent **natif** en
anglais, jamais une traduction littérale. Le contenu lui-même vit dans
`packages/server/src/world/`, testé, en deux langues.

## La Croisette

Tout commence au bout du **chemin de la Croisette**. C'est un chemin qui quitte le
village, longe les vergers et monte doucement jusqu'à une piste en herbe. À la
fourche, là où il se sépare de la route de Pont-de-Brume, une petite croix de pierre
penche un peu. Personne ne sait plus qui l'a posée. Les pilotes la touchent du doigt
avant de décoller — pas par superstition, dit Prosper, mais « pour dire au chemin
qu'on revient ».

L'aérodrome du joueur s'appelle **l'Aérodrome de la Croisette** (*Crosslet Field*),
adresse : *Chemin de la Croisette, Vallées de Brume* (*Crosslet Lane, Mistvale*).
On en hérite tel quel : une piste de deux cents pas, un hangar dont la porte ferme
mal, une Grive dans le hangar, et Prosper, qui était déjà là.

*Croisette* : en Lorraine comme en Provence, une « croisette » est une petite croix
— de chemin, de carrefour, de pierre. L'anglais *crosslet* désigne exactement cela
(c'est le mot des blasons pour une petite croix) et sonne comme un vrai nom de
chemin anglais. On n'a pas traduit *Cannes*.

## Les Vallées de Brume (*Mistvale*)

La région de départ. Douce, verte, une rivière lente, des vergers, et un brouillard
qui s'attarde. Six villages, du plus proche au plus lointain.
Les distances sont en **lieues** (l'unité du monde) ; la Grive fait 12 lieues à
l'heure, soit cinq minutes la lieue.

| Village | Anglais | Lieues | Vol (Grive) | Piste | Particularité | Courrier |
|---|---|---|---|---|---|---|
| **Pont-de-Brume** | Mistbridge | 1 | 5 min | moyenne | La ville de marché, le bureau de poste, le journal | lettres, journaux, colis, plis urgents |
| **Les Tilleuls** | Lindenhollow | 1,6 | 8 min | courte | Un pré ; les vaches ont la priorité | semences, colis, lettres |
| **Moulin-Gris** | Greymill | 2,2 | 11 min | moyenne | Le moulin ; la brume s'y attarde, à toute heure | lettres, colis, fragile |
| **Haut-Ferrand** | Ferncrest | 2,8 | 14 min | courte | Perché, forge, vent de crête | pièces, colis, lettres, urgent |
| **Lanterne-du-Val** | Lanternhollow | 3,6 | 18 min | moyenne | Lanternes le long de la piste, poste du soir | lettres d'amour, lettres, fragile |
| **Combe-aux-Rosées** | Dewcombe | 6 | 30 min | longue | Le bout de la vallée, dispensaire, route des plateaux | médicaments, urgent, lettres, colis |

Chaque première livraison vaut un **cachet** (1 pour les proches, 2 pour Haut-Ferrand
et Lanterne-du-Val, 3 pour la Combe). Les six villages livrés collent la page « Toute
la vallée », qui ouvre **deux routes** : la Côte de Saline et la Forêt de Cuivre.

## La Côte de Saline (*Saltshore*) — v0.2

Au bout de la vallée, la route descend vers la mer. Des marais salants découpés en
bassins — des *œillets* —, un port qui sent le goudron, un phare sur ses brisants et
deux îles qu'on n'atteint qu'en se posant sur l'eau. Le vent de mer est franc et
change d'avis ; les pistes sont courtes parce que la terre est chère.

**La route s'ouvre** contre **10 cachets**, une fois la page « Toute la vallée »
dans l'album : c'est le prix d'une carte marine et d'un bail sur un bout de quai. Les
cachets sont la monnaie de prestige ; ils servent à ça. La page « La route de la
Côte » s'ajoute à l'album. Tant que la route est fermée, aucune carte de la Côte ne
se tire : le courrier du jour reste celui de la vallée.

Six escales, de la plus proche à la plus lointaine. Les distances continuent celles
de la vallée (la Combe est à 6 lieues). Trois escales sont des plans d'eau.

| Escale | Anglais | Lieues | Vol (Sterne) | Piste | Particularité | Courrier |
|---|---|---|---|---|---|---|
| **Port-Sel** | Saltharbour | 7,5 | 32 min | moyenne | La capitainerie fait bureau de poste ; vent de mer | lettres, colis, sel, urgent |
| **Les Œillets** | Panbrook | 7,9 | 34 min | courte (une digue) | Le village des sauniers, des jardins sur les digues | sel, semences, lettres |
| **Marais-Blanc** | Whitefen | 9,6 | 41 min | moyenne | Un bourg sur pilotis, un dispensaire, la brume de sel | médicaments, lettres, sel, colis |
| **Anse-aux-Goémons** | Wrackcove | 10,5 | 45 min | **eau** | On se pose entre les bouées, une barque vient | coquillages, lettres, fragile |
| **Phare de Brisant** | Breaker Light | 11,5 | 49 min | **eau** | Deux gardiens ; la nuit, on vise la lumière | lettres, pièces, urgent |
| **Île Sainte-Ambre** | Amber Holm | 13 | 56 min | **eau** | L'île du large, sa chapelle, ses lettres attendues | lettres d'amour, lettres, fragile, coquillages |

Port-Sel et les Œillets sont à portée de la Grive ; Marais-Blanc demande le
Martinet, le Pic, ou la Grive avec un réservoir d'aile ou un pilote de Longues routes
(8 × 1,2 = 9,6) ; les trois escales sur l'eau demandent la **Sterne**. Le réservoir et le
pilote se cumulent, ici comme partout : 8 × 1,2 × 1,2 = 11,5. Chaque première
livraison vaut 2 ou 3 cachets ; les six escales collent « Toute la Côte » (au large, on voit
des lanternes). Le premier amerrissage colle « Sur l'eau ».

**Le vent de mer** (Port-Sel, l'Anse, Sainte-Ambre) ajoute un quart d'heure deux fois
sur cinq (une sur cinq avec « Météo dans la peau »). La brume de Marais-Blanc suit la
règle de Moulin-Gris. Le phare suit celle des lanternes : une arrivée après le
coucher du soleil vaut « Vol de nuit ». La nuit du jeu est celle du joueur : de 21 h à
6 h, à son heure (depuis le 14/10 ; avant, 20 h à 6 h UTC pour tout le monde).

Deux imprévus propres à la Côte (un grain annoncé par le télégraphe, les basses eaux au ponton) et
deux opportunités (une Sterne des douanes réformée à Port-Sel, la carte marine du
gardien) ne se tirent qu'une fois la route ouverte.

## L'Archipel des Lanternes (*Lantern Isles*) — v0.2

Six îles basses au large de la Côte, une lanterne au bout de chaque ponton. La poste
y arrive le soir : le jour appartient aux bateaux, la nuit au courrier. **Tout se
pose sur l'eau**, et quatre îles sur six se volent de nuit — c'est la région du trait
Nocturne. **La route s'ouvre** contre **15 cachets**, une fois « Toute la Côte » dans
l'album.

| Île | Anglais | Lieues | Vol (Goéland) | Particularité | Courrier |
|---|---|---|---|---|---|
| **Île-aux-Fanaux** | Beacon Holm | 14 | 52 min | Douze lanternes, une par famille ; nuit | lettres, colis, lettres d'amour |
| **Grand-Récif** | Long Reef | 15 | 56 min | Un lagon, à quitter avant la marée basse ; vent | coquillages, lettres, pièces |
| **Sainte-Lueur** | Glimmerkirk | 16 | 60 min | La chapelle, l'école, les enfants sur le ponton ; nuit | lettres, journaux, colis, médicaments, fragile (la cloche) |
| **Le Rocher-Noir** | Blackstack | 17 | 64 min | Trois guetteurs, un chien, un sémaphore ; vent | pièces, journaux, lettres, urgent |
| **Anse-des-Lanternes** | Lanterncove | 18 | 68 min | Le bourg, la fabrique de lanternes, la poste de minuit ; nuit | lettres, colis, fragile, urgent |
| **Île-du-Bout** | Lastholm | 19 | 71 min | La dernière île ; après, le Grand Blanc ; nuit | lettres, lettres d'amour, fragile |

La Sterne atteint l'Île-aux-Fanaux (14 lieues, sa portée) ; Grand-Récif et Sainte-Lueur, avec
un réservoir d'aile ou un pilote de Longues routes (14 × 1,2 = 16,8) ; les trois dernières, avec
les deux (20,2). Le **Goéland** atteint tout. Chaque première livraison vaut 3 cachets ; les six îles
collent « Tout l'Archipel ». Deux imprévus (la lanterne du ponton fendue, l'invitation des îles),
une opportunité (un pilote qui se présente au hangar), et le Goéland, vendu à Port-Sel une fois la
route de l'Archipel ouverte (jusqu'au 18 octobre, il venait dès la Côte : à 6 600 F, c'était une
carte qu'on ne pouvait que laisser passer).

## La Forêt de Cuivre (*Copperwood*) — v0.3

Derrière la crête de Haut-Ferrand commence une hêtraie si vieille que ses feuilles
restent aux branches tout l'hiver, couleur de cuivre (les botanistes disent
*marcescence* ; les gens de la forêt disent que les arbres gardent leur monnaie).
Sous elle, une mine : **c'est le cuivre de la forêt que la fabrique de
l'Anse-des-Lanternes martèle en lanternes**, et qui revient éclairer les îles et
jusqu'au ponton de la Croisette. Les deux lanternes de cuivre du jeu, celle d'Ysé et
celle de Solenn, sont nées ici.

**La route s'ouvre** contre **12 cachets**, une fois « Toute la vallée » dans
l'album — comme la Côte, sans l'attendre : **deux routes partent de la vallée**, la
mer ou les arbres, et le joueur choisit par où il grandit. La page « La route de la
forêt » s'ajoute à l'album.

| Escale | Anglais | Lieues | Vol (Pic) | Piste | Particularité | Courrier |
|---|---|---|---|---|---|---|
| **Les Charbonnières** | Charwood | 7 | 32 min | courte | Le camp des charbonniers, les meules qui fument ; sous-bois | lettres, colis, pièces |
| **Villechaudron** | Kettleby | 8 | 37 min | moyenne | Les cent marteaux des chaudronniers, le bureau de poste de la forêt | cuivre, lettres, colis, urgent |
| **Les Scieries** | Millhurst | 9 | 42 min | courte | Trois scieries, le parc à grumes ; le père de Solenn y a réparé toutes les roues ; sous-bois | pièces, lettres, colis |
| **Sonnefeuille** | Ringleaf | 10 | 46 min | **clairière** | L'abbaye, la fonderie de cloches ; les moines sonnent pour guider l'approche ; sous-bois | lettres, fragile, semences, cuivre (le bronze) |
| **Vert-de-Gris** | Verdigris | 11 | 51 min | **clairière** | La vieille mine ; tout y est vert ; sous-bois | pièces, médicaments, lettres, cuivre |
| **Le Hêtre-Roi** | Kingbeech | 12 | 55 min | **clairière** | L'arbre du cœur de la forêt, le creux où le facteur des bois relevait le courrier ; nuit | lettres, lettres d'amour, journaux |

**La clairière** est une piste plus courte qu'une piste courte. Seul le **Pic** s'y
pose ; lui, en revanche, se pose partout sur la terre et décolle de la Croisette
sans qu'on ait roulé la piste. Les Charbonnières et Villechaudron sont à portée de la
Grive ; les Scieries aussi, avec un réservoir d'aile ou un pilote de Longues routes
(8 × 1,2 = 9,6). Le premier atterrissage en clairière colle « Dans la clairière » ; les six escales,
« Toute la forêt ».

**L'humidité des sous-bois** (les Charbonnières, les Scieries, Sonnefeuille,
Vert-de-Gris) multiplie le risque d'incident par **1,5** : les moteurs y toussent.
Un pilote aux Mains d'or compense en partie. Le Hêtre-Roi suit la règle des lanternes :
une arrivée après le coucher du soleil vaut « Vol de nuit ».

Douze contrats, deux imprévus (un hêtre tombé du chargement de bois au bout de la piste, l'humidité qui
fait tousser le moteur) et trois opportunités (le Pic du receveur de Villechaudron,
le relevé des clairières du garde, une lettre de candidature) ne se tirent qu'une fois
la route ouverte. Deux contrats préparent la suite : la cire pour le moule de
Sonnefeuille, et une lettre pour le creux du Hêtre-Roi.

## Les Hauts-Plateaux d'Ocre (*Ochre Reach*) — 26 décembre 2026

Passé Combe-aux-Rosées, une route monte en lacets jusqu'à un col ; derrière le col, la
terre devient rouge, puis jaune, puis violette quand le soir tombe. On y vit perché : un
village taillé dans une falaise d'ocre, onze moulins sur un plateau nu, l'auberge que
tient la mère d'Ilias. **La route s'ouvre** contre **18 cachets**, une fois « Toute la
forêt » dans l'album.

| Escale | Anglais | Lieues | Vol (Milan) | Piste | Particularité | Courrier |
|---|---|---|---|---|---|---|
| **Le Pied-du-Col** | Passfoot | 9,3 | 51 min | moyenne | Le dernier village avant la montée, ses muletiers | lettres, urgent, colis |
| **Roussière** | Ruddlestone | 10,2 | 56 min | courte | Une falaise rouge, une falaise jaune, l'ocre de tous les volets de la vallée ; air rare | ocre, pièces, lettres |
| **L'Auberge du Col** | Highpass Inn | 11,2 | 61 min | **corniche** | La mère d'Ilias, une lampe qui ne s'éteint jamais ; air rare | lettres, colis, journaux |
| **Le Champ-des-Vents** | Windlow | 12,5 | 68 min | courte | Onze moulins qu'on entend de loin ; air rare | pièces, semences, lettres |
| **La Haute-Bergerie** | Ewelaw | 13,5 | 74 min | **corniche** | Le berger siffle deux fois quand le rebord est libre ; air rare | médicaments, lettres, colis |
| **La Table-aux-Étoiles** | Starledge | 14,5 | 79 min | **corniche** | Trois astronomes qui vivent à l'envers, trois lanternes rouges ; nuit | fragile, lettres, urgent |

**La corniche** n'est pas une piste : un rebord d'herbe au-dessus du vide. Seul un planeur
s'y pose, le **Milan**. Lui se pose aussi sur toutes les pistes, mais ni sur l'eau, ni dans
une clairière : ses longues ailes n'y entrent pas. Le Pied-du-Col est à portée du Martinet
et du Pic, et de la Grive avec un réservoir d'aile ou un pilote de Longues routes
(8 × 1,2 = 9,6). Roussière demande le Pic, le Milan, ou la Grive avec les deux (11,5) ; le
Champ-des-Vents, le Milan, ou le Pic avec l'un ou l'autre (12 × 1,2 = 14,4). Le premier
atterrissage sur une corniche colle « Sur la corniche » ; les six escales, « Tous les
plateaux ».

**L'air rare** (Roussière, l'Auberge, le Champ-des-Vents, la Haute-Bergerie) essouffle les
moteurs : un vol y dure **un quart de plus**. Le Milan n'a pas de moteur : le Pic met 59
minutes jusqu'à Roussière, le Milan, moins rapide, 56. La Table-aux-Étoiles suit la règle
des lanternes : une arrivée après le coucher du soleil vaut « Vol de nuit ».

Douze contrats, un fret lourd (le poêle de la bergerie), deux imprévus (la poussière rouge
dans les filtres, un train de mules arrêté au bout de la piste) et trois opportunités (le
Milan des meuniers, la carte des vents, un voyageur qui regarde un avion se poser) ne se
tirent qu'une fois la route ouverte.

## Le Désert de Verre (*Glass Flats*) — 26 décembre 2026

Au sud des plateaux, le sable a fondu autrefois et refroidi d'un seul tenant : une plaine
de verre où l'on voit ses propres roues monter à sa rencontre. C'est le pays de Teodor.
**La route s'ouvre** contre **20 cachets**, une fois « Tous les plateaux » dans l'album.

| Escale | Anglais | Lieues | Vol (Bernache) | Pompe | Particularité | Courrier |
|---|---|---|---|---|---|---|
| **La Dernière-Fontaine** | Lastwell | 14,8 | 49 min | oui | Un puits, une pompe, des palmiers qui penchent | lettres, colis, journaux |
| **La Soufflerie** | Kilnsand | 15,6 | 52 min | **non** | Six fours, les vitres de la vallée et le verre des lanternes des îles | verre, fragile, colis, lettres |
| **Le Grand-Miroir** | Mirrormere | 17,4 | 58 min | **non** | Trois lieues de verre sans un pli, douze balayeurs pieds nus | pièces, lettres, colis |
| **Les Écritoires** | Etchwell | 18,6 | 62 min | **non** | Des lettres gravées sur de petites plaques de verre | verre, lettres, lettres d'amour |
| **Le Puits-qui-Chante** | Hummingwell | 20,4 | 68 min | **non** | Le vent y tient une note, et les caravanes s'y croisent | médicaments, lettres, semences, colis |
| **Le Phare-des-Sables** | Sandlight | 22,6 | 75 min | oui | Un phare à trois semaines de marche de la mer ; nuit | lettres, fragile, pièces, lettres d'amour |

Tout y est grande piste : n'importe quel avion à roues s'y pose, s'il y arrive. Le Milan
atteint la Dernière-Fontaine ; le Héron, La Soufflerie aussi ; avec un réservoir d'aile ou un
pilote de Longues routes (16 × 1,2 = 19,2), Le Grand-Miroir et Les Écritoires ; avec les deux
(23), les six escales. La **Bernache** va partout sans aide.

**Le bidon du retour.** Quatre escales n'ont pas de pompe : on emporte de quoi rentrer, et
le bidon **prend la place d'un sac**. Un réservoir d'aile la rend ; le Milan, qui n'a pas de
moteur, n'emporte rien. L'écran compte les sacs avec le bidon, et dit pourquoi il en manque
un. Une première livraison à plus de vingt lieues colle « Au long cours » ; les six escales,
« Tout le désert ».

Douze contrats, un fret lourd (le cœur du four), deux imprévus (un chameau dans le pré, le
soleil plein les yeux) et trois opportunités (la Bernache livrée au mauvais bout du monde,
le carnet des caravanes, quelqu'un avec un sac sur l'épaule) ne se tirent qu'une fois la
route ouverte.

## Le Grand Blanc (*Great White*) — 27 décembre 2026

Après la dernière île, la mer devient dure, et l'on continue. C'est la septième et dernière
région, le pays de Hedda, et celui qu'Ilias a tracé au crayon sur la carte du café. On n'y
voit pas de village : six postes, et dans chacun un poêle, une boîte en fer-blanc pour les
lettres qui attendent, et quelqu'un qui a entendu le moteur avant vous. **La route s'ouvre**
contre **24 cachets**, une fois « Tout l'Archipel » dans l'album.

| Escale | Anglais | Lieues | Vol | Tempête | Particularité | Courrier |
|---|---|---|---|---|---|---|
| **L'Eau-Libre** | Openwater | 21,5 | 81 min (Goéland) | non | Un port dans la glace, rouvert à la scie chaque matin ; **eau**, vent de mer | pièces, lettres, colis |
| **Les Cheminées** | Stovepipe | 23,4 | 78 min (Bernache) | **oui** | Quatorze tuyaux de poêle qui fument ; le village est dessous, on y entre par le toit | pièces, colis, lettres |
| **La Glacière** | Icebarrow | 25 | 83 min (Bernache) | **oui** | Des blocs bleus rangés par année, et une étagère pour ce qu'on y retrouve | lettres, colis, pièces |
| **Veille-au-Loin** | Farwatch | 26,8 | 89 min (Bernache) | **oui** | Deux personnes lisent le thermomètre toutes les heures, et ne se croisent qu'à la porte | fragile, journaux, lettres, colis |
| **La Poste-Restante** | Tillcalled | 28,4 | 95 min (Bernache) | **oui** | Un mur de petites boîtes ; les lettres n'y sont pas perdues, elles sont en avance | lettres, lettres d'amour, colis |
| **La Veilleuse** | Rushlight | 30 | 100 min (Bernache) | non | Une lampe tournée vers le nord ; **nuit** | colis, lettres, lettres d'amour |

Une première livraison vaut trois cachets à chaque escale. Le **Goéland**, qui a fait
l'Archipel, atteint le port ; les cinq autres postes sont de grandes pistes de glace, à portée
de la **Bernache** seule. Elle se vend ici au même prix qu'au désert (8 300 F) : on peut venir
au Grand Blanc par les îles, sans avoir ouvert la Forêt ni les Plateaux.

**La tempête.** Dans quatre postes, elle se lève **une fois sur deux** (moitié moins avec
« Météo dans la peau » ou un tableau de bord sur l'avion de tête, un quart de moins avec la
vigie ; les saisons n'y changent rien). Le poste garde l'équipage au chaud : **une demi-heure
de plus à l'aller, autant au retour**. L'attente ne fatigue pas, et chaque pilote en revient
avec **un point de moral**. Les nouvelles le disent, la première colle « Au coin du poêle ». La
durée annoncée avant le départ ne la compte pas : personne ne sait encore. Un convoi attend ensemble.

Douze contrats, un fret lourd (un piano pour deux), deux imprévus (onze chiens dans le pré, un
bloc de glace qui goutte) et trois opportunités (la Bernache arrivée seule, une carte presque
blanche, quelqu'un qui tape ses bottes) ne se tirent qu'une fois la route ouverte.

## Le fret lourd — v0.3

Certains courriers pèsent plus qu'aucun avion capable de se poser là-bas n'en
porte : ils partent en **convoi**, à deux avions et deux pilotes. Le joueur choisit
un premier avion ; s'il ne porte pas tous les sacs, le formulaire ouvre un second
équipage (avion d'escorte et pilote). Les deux décollent ensemble et volent au pas
du plus lent ; on paie les deux salaires et les deux entretiens ; chaque avion a son
propre aléa, et un incident retarde tout le convoi ; chaque pilote se fatigue et gagne
en affinité pour lui-même. La récompense est versée une fois, à l'arrivée de la tête.
Le premier convoi colle « Le premier convoi ».

| Contrat | Escale | Sacs | Avions qui s'y posent | Récompense + bonus |
|---|---|---|---|---|
| Sacs de farine | Moulin-Gris | 3 | Grive, Martinet, Pic (2 au plus) | 175 F + 31 |
| Le pressoir des Tilleuls | Les Tilleuls | 3 | Grive, Pic (2) | 188 F + 38 |
| La chaudière du dispensaire | Combe-aux-Rosées | 6 | dont le Héron (5) | 525 F + 75 |
| Sel pour les quais | Port-Sel | 3 | Grive, Martinet, Pic (2) | 413 F + 50 |
| Le treuil de la capitainerie | Port-Sel | 3 | Grive, Martinet, Pic (2) | 475 F + 63 |
| Le bronze de la cloche | Sonnefeuille | 3 | le Pic seul (2) | 650 F + 88 |
| Le poêle de la bergerie | La Haute-Bergerie | 2 | le Milan seul (1) | 700 F + 95 |
| Le cœur du four | La Soufflerie | 5 | Héron (4), Bernache (3), le bidon compris | 1 100 F + 140 |
| La cloche de Sainte-Lueur | Sainte-Lueur | 6 | Sterne (3), Goéland (4) | 1 750 F + 200 |
| Un piano pour deux | Veille-au-Loin | 5 | la Bernache seule (4) | 2 100 F + 240 |

**La cloche** est une chaîne : la cire pour le moule (un contrat ordinaire de
Sonnefeuille), puis le bronze — qui ne se tire qu'une fois Sonnefeuille livrée, et
colle « La coulée » —, puis la cloche elle-même, qui ne se tire qu'après la coulée,
part à deux hydravions vers la chapelle de Sainte-Lueur et colle « La cloche de
Sainte-Lueur ». C'est l'histoire de Rosalie Martel, racontée par les cartes.

**La farine et le sel** étaient du fret lourd sans le savoir : trois sacs, pour des
escales où aucun avion n'en porte plus de deux. Ces deux cartes — et le colis de
Marais-Blanc, ramené à deux sacs — étaient **impossibles à livrer** depuis la v0.1 et
la v0.2. Un test vérifie maintenant que chaque contrat ordinaire se livre avec un
seul avion achetable, et chaque fret lourd avec deux.

**Une soute rallongée change la donne** (26 décembre 2026) : montée à l'atelier, elle
donne un sac de plus, et un fret lourd de trois sacs tient alors dans une seule Grive.
Le tableau ci-dessus compte les avions sans leurs pièces.

## Les saisons — v0.3

Les saisons suivent le calendrier, en temps universel : printemps le 20 mars, été
le 21 juin, automne le 23 septembre, hiver le 21 décembre. Quand il neige chez le
joueur, il neige sur la Croisette. Chaque saison change une ou deux règles, et aucune
ne punit l'absence :

| Saison | Ce qui change | Dans la scène |
|---|---|---|
| **Printemps** | les contrats de semences se tirent deux fois plus souvent | des pétales sur les feuillus, un vert neuf |
| **Été** | brume et vent de mer retardent deux fois moins souvent | des verts profonds, des boutons d'or dans le pré |
| **Automne** | la brume revient une fois et demie plus souvent | les feuillus roussissent, des feuilles qui tombent |
| **Hiver** | les vols durent 15 % de plus, et **tous les tarifs paient 20 % de plus** (la prime de froid) | la neige au sol et sur le toit, le givre, des flocons |

Huit contrats de saison (deux chacune : les greffons et les clochettes blanches ; la
glace des poissonniers et les cartes postales de Sainte-Ambre ; les bondes du cidre
nouveau et les sacs des châtaignes ; les étrennes et le sirop de la Combe) et quatre
imprévus (les giboulées, l'orage de chaleur, les feuilles sur la piste, la neige) ne
se tirent qu'en leur temps. La première livraison de chaque saison colle sa page ;
les quatre réunies collent « Une année » — c'est le repère de la v0.3 : *la première
année de jeu*. Et chaque saison a sa musique (14/10) : la valse de printemps, la
ritournelle d'été, la berceuse d'automne, le chant d'hiver — même puce 8 bits, même
bouton, seule la saison du jour choisit le thème.

## La musique — 27 décembre 2026

Chaque région a son disque, qu'on gagne en ouvrant sa route. Le jeu passe de l'un à l'autre
en suivant les avions (« Au fil du courrier »), ou joue celui qu'on choisit.

| Région | Thème | Anglais | Ce qu'on entend |
|---|---|---|---|
| Vallées de Brume | Le chemin de la Croisette | Crosslet Lane | fa majeur, 92 à la noire : le pas de quelqu'un qui revient |
| Côte de Saline | Sel et vent | Salt and Wind | une gigue ; des bottes sur le quai, la houle dessous |
| Archipel des Lanternes | Une lanterne sur six | One Lantern in Six | un nocturne ; l'arpège s'allume une croche sur six |
| Forêt de Cuivre | Sous les hêtres | Under the Beeches | une ronde en ré mineur ; un marteau au deuxième temps |
| Hauts-Plateaux d'Ocre | Le onzième moulin | The Eleventh Mill | l'arpège tourne en onze croches, la onzième muette |
| Désert de Verre | Deux fois le ciel | Twice the Sky | la seconde moitié est le reflet de la première, note pour note |
| Grand Blanc | Au coin du poêle | By the Stove | huit mesures dehors, dans le vent ; huit dedans, sans lui |

La nuit, à la montre du joueur, tout joue un cinquième plus lentement et plus bas.

## Les avions

| Modèle | Anglais | Type | Portée | Sacs | Vitesse | Fiabilité | Piste | Prix |
|---|---|---|---|---|---|---|---|---|
| **Grive G-2** | Thrush G-2 | biplan courrier | 8 | 2 | 12 l/h | 94 % | courte | 1 800 F (la première est dans le hangar ; une seconde d'occasion, 1 500 F, à Moulin-Gris) |
| **Martinet M-1** | Swift M-1 | monoplan rapide | 10 | 1 | 24 l/h | 86 % | moyenne | 3 200 F (2 600 F en occasion, d'un pilote de Pont-de-Brume qui raccroche) |
| **Héron H-3** | Heron H-3 | trimoteur | 16 | 5 | 15 l/h | 92 % | longue | 6 500 F (5 600 F en occasion, aux Messageries de Pont-de-Brume) |
| **Sterne S-1** | Tern S-1 | hydravion | 14 | 3 | 14 l/h | 90 % | **eau** | 4 725 F (3 850 F en occasion, à Port-Sel) |
| **Goéland G-4** | Gull G-4 | hydravion long-courrier | 22 | 4 | 16 l/h | 91 % | **eau** | 7 800 F (6 600 F en occasion, à Port-Sel) |
| **Pic P-1** | Woodpecker W-1 | monoplan à aile haute | 12 | 2 | 13 l/h | 93 % | **clairière** | 3 675 F (3 150 F en occasion, à Villechaudron) |
| **Milan V-0** | Kite V-0 | planeur postal | 15 | 1 | 11 l/h | 88 % | **corniche** | 2 900 F (2 450 F en occasion, au Champ-des-Vents) |
| **Bernache B-6** | Brent B-6 | long-courrier | 32 | 4 | 18 l/h | 88 % | longue | 9 800 F (8 300 F en occasion, à la Dernière-Fontaine ou au bord du Grand Blanc) |

Huit oiseaux, huit caractères : la Grive pardonne tout, le Martinet file et
casse, le Héron porte et exige une grande piste, la Sterne se pose sur l'eau — et
seulement sur l'eau. Elle ne dort pas au hangar : il lui faut un **ponton**. Le Goéland
porte plus loin et plus lourd, et préfère la nuit calme au vent de mer. Le **Pic** se
pose où se pose un pic : sur cinquante pas, entre les arbres. Il n'est pas rapide ; il
n'a pas besoin de l'être. Il dort au hangar, comme la Grive. Le **Milan** n'a pas de
moteur : il monte au treuil, attend le vent et se pose sur un rebord d'herbe. Il ne coûte
presque rien à faire voler (2 F d'entretien) et ne porte qu'un sac ; quand le vent tombe, il
faut aller le chercher plus loin, et c'est là son incident. Il dort au hangar, lui aussi. La
**Bernache** a deux moteurs, un grand cou noir et une cabine chauffée. Elle va là où les
cartes s'arrêtent, ne passe pas pour solide, et revient de plus loin que les autres.

## Les pilotes

Vingt pilotes, dix femmes et dix hommes, vingt lieux d'origine. Deux pilotes n'ont jamais les
deux mêmes traits.

> **Parité.** La règle du projet, depuis le premier jour. Le renommage du 12 octobre
> (Marthe Vaudrin → Prosper Chickenman, homme) l'avait rompue ; Garance Thuillier et
> Hedda Vilmorin la rétablissent le jour même. La Forêt de Cuivre en amène deux de plus,
> un homme et une femme ; les Hauts-Plateaux, une femme et un homme ; le Désert et le
> Grand Blanc, deux de chaque. Un test la vérifie à chaque PR.

L'ordre du tableau est aussi l'ordre de recrutement : la carte « pilote de passage »
propose le premier qui n'est pas encore embauché, ou les deux ou trois premiers quand le
café s'est agrandi ; les six cartes de ce
genre ne disent donc ni d'où il vient ni où il se présente, pour que le texte ne
démente jamais le pilote qui arrive. Chacun a deux
traits (qui changent des chiffres de la simulation, pas seulement une phrase) et une
histoire en trois scènes qui s'ouvrent à 3, 7 et 12 vols faits ensemble ; seize d'entre
elles attendent aussi ce qu'elles racontent (plus bas).

**Le hangar attend son pilote** (règle du 31/10). Un pilote ne mène qu'un avion à la
fois. Tant que la compagnie a plus d'avions que de pilotes, la première carte du tirage
est l'une de ces six cartes — celle de la vallée, ou, routes ouvertes, celle de la
Forêt, de l'Archipel, des Plateaux, du Désert ou du Grand Blanc, choisie au poids —, sauf si
l'une d'elles attend déjà en main ;
une main pleine ne reçoit aucune carte, celle-ci comprise. Le reste du temps, elles
viennent au hasard du tirage. Avant la règle, avec deux Grives et Prosper seul, Côte et
Forêt ouvertes et la main vide, une carte d'embauche ne sortait que 7,7 % des jours, et
45 % des joueurs passaient dix jours sans en voir une. Quand tous les pilotes sont
engagés, elles ne sortent plus du paquet. Les effets mesurés sont dans la
[Conception](Conception), au §4.4.

| Pilote | Âge | Origine | Traits | Histoire |
|---|---|---|---|---|
| **Prosper Chickenman** | 44 | Vallées de Brume | Météo dans la peau · Cœur de village | *Le premier jour de brume* — la croix du chemin, la brume qui lève au quart, la marque au crayon dans le hangar de Bastien |
| **Ilias Ferrant** | 27 | Hauts-Plateaux d'Ocre | Tête brûlée · Économe | *Le col et la lettre* — la moitié de la paie pour l'auberge du col, plein gaz, le Grand Blanc un jour |
| **Garance Thuillier** | 29 | Pont-de-Brume | Tête brûlée · Cœur de village | *De l'autre côté de la rivière* — le quai du marché, trois mètres de trop, sa marque sur la poutre |
| **Ysé Loranne** | 31 | Archipel des Lanternes | Nocturne · Porte-bonheur | *Les lanternes du Val* — une lanterne sur six, le bateau-poste, la lanterne de cuivre au bout de la piste |
| **Aurèle Combray** (*Aurel*) | 58 | Côte de Saline | Mains d'or · Longues routes | *Le moteur qui tousse* — du fil de fer, la photo dans la casquette, l'atelier qu'il ne vendra pas |
| **Solenn Darrieux** | 36 | Forêt de Cuivre | Nocturne · Mains d'or | *La lanterne de la forêt* — ce qu'on voit la nuit, le moteur de son père, la lanterne de cuivre au bout du ponton |
| **Teodor Vashti** | 41 | Désert de Verre | Longues routes · Porte-bonheur | *Le compte des étoiles* — trois chiffres sur la manche, le foulard du frère, la lettre vers le Grand Blanc |
| **Hedda Vilmorin** | 49 | Grand Blanc | Longues routes · Économe | *Ce que le nord garde* — le litre de trop, les boîtes de la dernière lanterne, pourquoi elle est descendue |
| **Gaspard Sorbier** | 52 | Villechaudron (Forêt de Cuivre) | Météo dans la peau · Économe | *Trente ans à pied* — la forêt vue à l'endroit, le creux du Hêtre-Roi, le sac de Bastien |
| **Rosalie Martel** | 26 | Haut-Ferrand | Mains d'or · Cœur de village | *La marque au marteau* — ce qui sonne encore, le poinçon sur la lanterne de Solenn, la cloche de Sonnefeuille |
| **Nour Vasseur** | 33 | Le Champ-des-Vents (Hauts-Plateaux d'Ocre) | Météo dans la peau · Longues routes | *Le onzième moulin* — le ruban qui dit si le vent compte rester, les ailes du moulin devenues un planeur, dix et puis onze |
| **Basile Roumieu** | 63 | La Haute-Bergerie (Hauts-Plateaux d'Ocre) | Porte-bonheur · Cœur de village | *Cent douze* — le tour du terrain en comptant, le garçon au milieu des brebis, le compte qui n'est bon que quand tout le monde est rentré |
| **Zélie Marchetti** | 38 | La Soufflerie (Désert de Verre) | Mains d'or · Économe | *La bulle* — elle entend quel four a soufflé une vitre, quatre mille panneaux de lanterne avec un défaut en bas à gauche, et la petite tache de lumière qui se promène |
| **Idriss Ouari** | 24 | Le Grand-Miroir (Désert de Verre) | Tête brûlée · Longues routes | *L'avion d'en bas* — son reflet pour compagnie, les douze balayeurs avant l'aube, et sa mère qui voit enfin son travail d'en haut |
| **Colombe Aubrac** | 61 | Les Tilleuls (Vallées de Brume) | Économe · Porte-bonheur | *La leçon de géographie* — le crayon rouge dans le carnet de vol, un seul mensonge en trente-quatre ans d'école, et la même question vingt-deux ans après |
| **Corentin Le Bihan** | 47 | Phare de Brisant (Côte de Saline) | Nocturne · Météo dans la peau | *Le phare sans la mer* — trois éclats, douze secondes de noir ; un avion qui balance les ailes ; une nuit de garde au Phare-des-Sables |
| **Liv Sauvageot** | 23 | Les Cheminées (Grand Blanc) | Tête brûlée · Mains d'or | *La porte* — elle entre par le toit, une cheminée de onze longueurs, et la couleur d'une porte que personne n'avait vue depuis cinquante ans |
| **Evert Nordby** | 55 | Veille-au-Loin (Grand Blanc) | Météo dans la peau · Porte-bonheur | *Probablement* — le thermomètre toutes les heures, la noce du mercredi, et la dame qui rentre son linge |
| **Maud Kerjean** | 34 | L'Île-du-Bout (Archipel des Lanternes) | Nocturne · Longues routes | *Plus loin que la lanterne* — seize ans à allumer, une lettre retournée tous les dimanches, et un mot « pour la personne qui allume » |
| **Octave Pruvost** | 45 | Combe-aux-Rosées (Vallées de Brume) | Nocturne · Cœur de village | *Les bouteilles vides* — le laitier qu'on n'entend pas, une bouteille au lieu de deux, et toute une rue qui attendait son pas pour se rendormir |

Prosper est là dès le premier jour. Les autres passent au café et se recrutent
avec une carte « pilote de passage », ou ses cousines de la Forêt (une lettre de
candidature), de l'Archipel (un pilote qui attend près du hangar), des Plateaux
(quelqu'un sur la route), du Désert (un sac sur l'épaule) et du Grand Blanc (des bottes qu'on
tape sur le seuil). Ils passent dans
l'ordre du tableau : un à la fois devant la cafetière, deux au comptoir, trois dans la
salle du soir, et le joueur choisit parmi ceux-là (26 décembre 2026). **Bastien**,
l'ancien propriétaire, est mort avant le début du jeu ; il n'apparaît que dans ce
que les autres en disent.

### Les fils qui se rejoignent

Les histoires ne sont pas indépendantes : elles se répondent, et il faut que cela
reste vrai quand on en ajoute.

**Chaque scène attend ce qu'elle raconte** (règle du 27/12). Les vols ne suffisaient pas :
vingt pilotes passent dans un ordre fixe, les routes s'ouvrent dans n'importe lequel, et
Teodor pouvait rentrer d'une île où la compagnie n'était jamais allée. Seize scènes sur
soixante attendent donc une page de l'album ou un autre pilote. L'écran le dit : « Histoire ·
attend la page « Île-du-Bout » et Teodor Vashti ». Une histoire s'écoute dans l'ordre : tant
qu'une scène attend, les suivantes attendent avec elle. Une scène déjà lue reste ouverte.

| Scène | Attend |
|---|---|
| Gaspard, 1 | la route de la forêt |
| Gaspard, 2 | Le Hêtre-Roi, et Hedda |
| Solenn, 3 | la route des îles |
| Teodor, 2 | Ysé |
| Teodor, 3 | Île-du-Bout |
| Hedda, 2 | Île-du-Bout, et Teodor |
| Hedda, 3 | Sainte-Lueur, et Solenn |
| Rosalie, 2 | Solenn |
| Basile, 2 | Ilias |
| Nour, 3 | Le Champ-des-Vents |
| Zélie, 3 | la route des îles |
| Idriss, 3 | Le Grand-Miroir |
| Corentin, 3 | Le Phare-des-Sables |
| Colombe, 3 | la route des îles et la route du verre |
| Liv, 3 | la route du nord |
| Maud, 3 | La Poste-Restante |

Pour écrire une scène : elle peut s'ouvrir n'importe quel jour. Elle ne suppose donc ni un
avion acheté (la Grive, elle, est là le premier jour), ni une zone bâtie, ni une saison ; et
si elle nomme un autre pilote ou se passe dans une escale hors de la vallée, elle l'attend.
Un test le vérifie pour les pilotes, les escales, les avions et les saisons ; les zones se
relisent à l'œil.

- **La poutre de Bastien.** Prosper montre sa marque au crayon, à hauteur d'épaule, et
  garde un crayon « depuis le premier jour » : si le nouveau propriétaire tient la route,
  il fera la sienne. Garance, treize ans après son premier vol seul, demande à être mesurée
  elle aussi, et c'est lui qui trace. Les deux scènes s'écoutent dans n'importe quel ordre.
- **Les lettres qui attendent.** Teodor laisse une lettre à la dernière lanterne de
  l'Île-du-Bout, pour un frère resté dans le désert (et le contrat *Une lettre vers le
  Grand Blanc* fait la même chose). Hedda, qui vient du nord, explique ce que deviennent
  ces lettres : elles attendent dans une boîte, parfois dix ans, et parfois quelqu'un
  revient. Elle ne lui donne pas de nouvelles de son frère — elle lui donne la raison
  de continuer à écrire.
- **La lanterne de cuivre.** Solenn la porte à la ceinture, la tient de sa mère, et
  finit par l'accrocher au bout du ponton. C'est sous cette lanterne que Hedda raconte
  pourquoi elle est descendue du Grand Blanc.
- **La croix du chemin.** On la touche avant de décoller « pour dire au chemin qu'on
  revient ». Prosper l'explique au premier chapitre ; tout le monde le fait ensuite.
- **Le sac de Bastien.** Il y a trente ans, Bastien a lâché un sac de courrier dans la
  clairière du Hêtre-Roi — le premier courrier tombé du ciel dans la forêt. Gaspard,
  jeune facteur des bois, l'a porté le reste du chemin et a gardé le sac. Il le
  rapporte, et l'accroche sous la poutre aux marques de crayon. Prosper le touche comme
  la croix du chemin.
- **Les boîtes et les arbres.** Le creux du Hêtre-Roi était la boîte aux lettres du fond
  des bois ; Hedda y reconnaît les boîtes en fer-blanc du nord. Le contrat *Une lettre
  pour le creux de l'arbre* fait vivre ce creux dans le jeu.
- **Le cuivre et les lanternes.** Le cuivre de Vert-de-Gris part aux îles en feuilles et
  revient en lanternes. Rosalie reconnaît sur la lanterne de Solenn le poinçon de sa
  grand-mère, chaudronnière à Villechaudron : « on ne sait jamais qui on éclaire ».
- **La cloche de Sainte-Lueur.** La chapelle de l'île n'a jamais eu de cloche ; les
  enfants comptent les hublots. Rosalie et le vieux frère Anselme veulent en couler une
  à Sonnefeuille — et elle ne tiendra pas dans un seul avion. C'est la porte du fret
  lourd.

- **L'enfant à l'écharpe rouge.** Un soir de neige, Basile a compté cent treize brebis au
  lieu de cent douze : un garçon de sept ans, parti de l'auberge du col pour voir où
  dorment les avions, une écharpe rouge et la moitié d'un pain. Il l'a ramené sur son dos,
  et l'enfant comptait les virages « pour savoir ce que ça coûtait ». Personne ne dit son
  nom. Ilias, l'Économe, porte une écharpe rouge délavée.
- **Le onzième moulin.** Le père de Nour a démonté les ailes de son moulin pour lui faire un
  planeur. L'escale du Champ-des-Vents compte onze moulins ; à la fin de son histoire, le
  onzième tourne de nouveau, un peu en retard sur les autres.
- **Trois chiffres au crayon.** Teodor note trois chiffres sur sa manche avant chaque vol ;
  son frère est resté dans le désert. Dans l'escalier du Phare-des-Sables, il y a trois
  chiffres au crayon, et le gardien peint autour. Un contrat part « de la part de quelqu'un
  qui compte », et Corentin, une nuit, salue du haut du phare un homme qui compte ses pas. Le
  jeu ne dit jamais que c'est lui.
- **La bulle.** Zélie laissait un défaut dans chaque panneau de lanterne, en bas à gauche.
  Dans les îles, une petite fille pose le doigt dessus avant de dormir ; au phare de Brisant,
  les pêcheurs reconnaissent le troisième éclat à son clin d'œil.
- **La carte de l'école.** Colombe a enseigné trente-quatre ans des pays qu'elle n'avait pas
  vus. Sur sa vieille carte, le désert n'était que des « sables » ; Idriss y marque les douze
  balayeurs, et elle écrit le nom.
- **La lettre de trois ans.** Elle attendait sous la dernière lanterne, pour quelqu'un parti
  vers le nord, et c'est Maud qui la gardait. Personne n'est venu ; un contrat (*Trois ans et un
  peu plus loin*) la porte jusqu'à La Poste-Restante, et Maud y trouve un mot : celui qu'elle
  attendait était passé avant. (*Une lettre vers le Grand Blanc* en dépose une autre, à côté.)
- **La pierre reposée.** Teodor avait mis une lettre à côté de l'autre, pour son frère. Maud
  l'avait calée sous une pierre. Un matin, la lettre n'y était plus, la pierre était posée à
  côté, et les pas dans le sable avaient tous la même longueur. Le jeu ne dit pas qui.
- **Les portes sans visage.** Octave et Hedda ont passé vingt ans, chacun de son
  côté, à livrer des gens qu'ils ne voyaient pas. Ils ont trouvé l'un et l'autre la même chose :
  on les attendait.
- **La météo de la page deux.** Le temps qu'il fera dans la vallée part de Veille-au-Loin, au
  crayon, trois jours avant, et arrive par le journal : il n'y a pas de radio dans ce monde.

### Les soirées au café

Dès que le café a son comptoir, deux pilotes engagés se parlent devant le joueur, quand
il a fait sept vols avec chacun (`packages/server/src/world/soirees.ts`). Chaque pilote a
la sienne, toujours un homme et une femme. Une soirée qui continue l'histoire d'un pilote
attend qu'il l'ait racontée jusqu'au bout (`after`) : *Celle d'à côté* dit ce qu'est devenue
la lettre que Teodor dépose dans sa dernière scène.

| Soirée | Qui | Ce qui s'y dit |
|---|---|---|
| *Sur dix* | Prosper et Garance | Les notes qu'elle mettait aux atterrissages, depuis son quai ; et le huit du jour de l'oie |
| *L'huile des lampes* | Ilias et Ysé | Il compte l'huile, elle lui montre ce qu'elle rapporte |
| *À l'oreille* | Aurèle et Solenn | Deux façons d'entendre un moteur qui boite, et le même écrou au bout |
| *La carte trop petite* | Teodor et Hedda | Le désert et la glace, et combien de carburant garder ici |
| *Le défaut* | Zélie et Corentin | Une vitre de phare avec une bulle, une lettre assez raide, et pourquoi on ne l'a pas renvoyée |
| *Au crayon rouge* | Colombe et Idriss | La vieille carte de l'école, douze petits points en ligne, et un trait d'union |
| *Le jeudi* | Gaspard et Rosalie | Le banc de Villechaudron, une boucle de besace, le poinçon de la grand-mère |
| *Le vent de quatre heures* | Nour et Basile | Le même vent a deux noms, à une demi-heure d'écart ; et où finit un chapeau de paille |
| *Celle d'à côté* | Maud et Teodor | Une lettre, une pierre grise, et des pas qui avaient tous la même longueur |
| *Reçu* | Liv et Evert | Ses prévisions arrivaient trois semaines trop tard aux Cheminées ; on pariait dessus, en confiture |
| *La tasse* | Hedda et Octave | Vingt ans de portes, et l'anse d'une tasse tournée du bon côté |
| *La grande tablée* | Prosper et tous les autres | Salle du soir, six pilotes. Du temps de Bastien, on était deux |

## Les traits

| Trait | Anglais | Effet |
|---|---|---|
| Nocturne | Night Owl | Risque de nuit ÷ 4 — plus à l'aise la nuit que le jour |
| Économe | Thrifty | Carburant −15 % |
| Tête brûlée | Daredevil | Vitesse +12 %, fiabilité −8 %, usure +20 % |
| Météo dans la peau | Weather Sense | Retards de brume, de vent de mer et de tempête ÷ 2 |
| Mains d'or | Golden Hands | Usure −25 %, fiabilité +4 % |
| Longues routes | Long Haul | Portée +20 %, fatigue −15 % |
| Cœur de village | Home Heart | Fatigue +25 % sur les vols hors des Vallées de Brume (rien dans la vallée), chance +5 % |
| Porte-bonheur | Lucky Charm | Chance +15 % (plus d'opportunités, moins d'imprévus) |

La chance de la compagnie est celle de son pilote **le plus chanceux** (× 1,15 au plus),
pas le produit de tous : un porte-bonheur suffit, et le jeu garde ses imprévus jusqu'au
bout (règle du 14/10).

## Les cartes

Quatre par jour, dans une main de sept, y compris les jours où le joueur ne vient pas
(règle du 26 décembre 2026 ; trois et cinq jusque-là). Tirage déterministe (graine par joueur et par
jour) : rejouable, auditable, impossible à manipuler depuis le navigateur.

Le monde compte **159 cartes qui se tirent** (compté sur le monde chargé, le 27 décembre
2026) : **111 contrats** — 28 pour la vallée (dont 3 de fret lourd et 6 de saison), 18
pour la Côte (dont 2 de fret lourd et 2 de saison), 13 pour l'Archipel, 13 pour la
forêt, 13 pour les Plateaux, 13 pour le Désert et 13 pour le Grand Blanc (dont 1 de fret lourd
chacun) —, **26 imprévus** (14 pour la vallée, dont 4 de saison ; 2 pour chacune des six autres
régions) et **22 opportunités** (6 pour la vallée, 2 pour la Côte, 2 pour l'Archipel, 3 pour
la forêt, 3 pour les Plateaux, 3 pour le Désert, 3 pour le Grand Blanc).

**Chaque contrat paie un quart de plus** (règle du 31/10) : la récompense et le bonus
des 72 contrats qui se tiraient alors — toutes régions, fret lourd et saisons compris — sont
multipliés par 1,25 et arrondis au franc ; le journal du matin passe de 33 F + 8 à
41 F + 10. Le tirage, lui, n'avait pas changé ce jour-là : c'est chaque carte qui vaut plus. La ligne régulière reste à 25 F sans bonus. Un vol
déjà parti garde le tarif de son départ.

**Un jour unique ne revient pas** (règle du 27/12). Vingt contrats racontent quelque chose qui
n'arrive qu'une fois : livrés, ils ne se tirent plus (`once`, dans
`packages/server/src/world/cards.ts`). Tant qu'on ne les a pas livrés, on peut les laisser
passer, ils repassent. Dans la vallée, le pressoir et la chaudière ; dans la forêt, le bronze ;
dans l'Archipel, la cloche ; sur les Plateaux, l'échange des ocres, la chambre de l'auberge,
l'axe du septième moulin, le miroir de la coupole, le poêle ; dans le Désert, la corde du puits,
les lunettes du doyen, les trois mots sur du verre, le bosquet d'acacias, la lentille de
rechange, le cœur du four ; dans le Grand Blanc, la laine rouge, la moufle gauche, le baromètre,
la lettre de trois ans, le piano. Les autres parlent de ce qui recommence : du courrier, des
denrées, une pièce qui casse, une noce. Chaque escale en garde au moins une toute l'année.

**Les contrats urgents** (règle du 27/12). Dix contrats ont un délai court : la carte porte « Contrat
urgent », et son texte dit le délai. Il se compte depuis le décollage : une carte attend en main sans
rien perdre. Livré trop tard, le contrat paie toute sa récompense, sans la prime. Les délais des autres
contrats vont de deux heures à quatre jours : aucun vol ne les manque, même le plus lent, l'hiver, par
gros temps et avec un incident. Durées de l'aller par temps clair, hors hiver, sans pièce de l'atelier et
avec un pilote qui n'est pas « Tête brûlée » :

| Contrat | Escale | Délai | Récompense + prime | À temps par tous les temps | À temps, sauf vent de mer ou brume | Trop lent |
|---|---|---|---|---|---|---|
| Le télégramme | Haut-Ferrand | 15 min | 101 F + 35 F | Pic 13 min, Grive 14 min | — | Milan 16 min |
| Médicaments pour le dispensaire | Combe-aux-Rosées | 30 min | 156 F + 53 F | Martinet 15 min, Bernache 20 min, Héron 24 min, Pic 28 min, Grive 30 min | — | Milan 33 min |
| Le pli du préfet | Combe-aux-Rosées | 25 min | 166 F + 63 F | Martinet 15 min, Bernache 20 min, Héron 24 min | — | Pic 28 min, Grive 30 min, Milan 33 min |
| Le pli de l'armateur | Port-Sel | 35 min | 188 F + 63 F | Martinet 19 min | Pic 35 min | Grive 38 min, Milan 41 min |
| Le dispensaire du marais | Marais-Blanc | 1 h | 205 F + 63 F | Martinet 24 min | Pic 45 min, Milan 53 min | — |
| La fièvre de Sainte-Lueur | Sainte-Lueur | 1 h 15 | 424 F + 84 F | Goéland 60 min | — | — |
| Le pli du receveur | Villechaudron | 40 min | 195 F + 53 F | Martinet 20 min, Pic 37 min, Grive 40 min | — | Milan 44 min |
| La toux des mineurs | Vert-de-Gris | 1 h | 240 F + 63 F | Pic 51 min | — | — |
| Un mot pour la sage-femme | Le Pied-du-Col | 45 min | 213 F + 55 F | Martinet 24 min, Pic 43 min | — | Milan 51 min |
| La glace des poissonniers | Port-Sel | 40 min | 175 F + 63 F | Martinet 19 min | Pic 35 min, Grive 38 min | Milan 41 min |

Le vent de mer ajoute un quart d'heure (Port-Sel), la brume vingt minutes (Marais-Blanc). L'hiver
rallonge chaque vol de 15 % : la Grive manque alors le télégramme, les médicaments et le pli du
receveur ; un moteur réalésé lui rend le premier. Un incident rallonge de 30 % : lui seul fait manquer
la toux des mineurs, et la fièvre de Sainte-Lueur quand un Goéland porte la quinine. Avec un réservoir
d'aile, la Sterne va aussi à Sainte-Lueur (69 minutes, trop tard l'hiver), et la Grive au Marais-Blanc
(48 minutes, à temps sauf brume).

La liste ci-dessous est celle de la vallée, hors fret lourd et saisons, qui ont leurs
sections.

- **La ligne régulière** : le sac de Pont-de-Brume, toujours disponible, jamais tirée,
  25 F sans bonus ni délai (elle ne compte donc jamais comme un délai tenu). La main vide n'empêche jamais de faire voler quelqu'un (ajoutée le
  11/10 après la première partie de Régis : à 14 h, il n'avait plus rien à expédier).
  **La caisse vide non plus** (règle du 11/10 au soir, après une partie arrêtée à 3 F) :
  la poste avance le salaire et l'entretien (carburant compris), rien n'est débité au
  départ, et le tarif moins l'avance est versé à l'arrivée — jamais moins que zéro. Avec
  Prosper et la Grive : 25 − 14 = 11 F nets par aller-retour ; 12 F (25 − 13) avec
  l'établi du hangar, 13 F (25 − 12) avec le grand hangar, qui baissent l'entretien (calculé le
  31/10/2026 par le serveur, `planDispatch`). C'est le plancher du jeu, pas sa fortune.
- **19 contrats** : une destination, un chargement, un nombre de sacs, une récompense,
  un délai souple (tenu → bonus ; dépassé → rien). Les lointains paient mieux ; chaque
  contrat couvre au moins le salaire et l'entretien d'un vol.
- **10 imprévus** — et **un imprévu en main bloque la piste** : rien ne décolle, ligne
  régulière comprise, tant qu'on n'a pas tranché, et on ne peut pas le « laisser
  passer » (règle du 11/10 : « comment je peux faire décoller son pilote si on a une
  vache sur la piste ? ») : brume tenace, vache sur la piste, moteur qui tousse, pilote
  enrhumé, vent de travers, un sac en trop, averse, le bac en grève, la citerne en
  retard, une lettre sans adresse. Chacun se résout par un choix — payer, attendre,
  risquer — et chaque choix a ses chiffres.
  **Tous les imprévus se passent à l'aérodrome, avant un départ** (règle du 14/10) :
  aucun ne parle d'un vol déjà en l'air ni d'une heure du jour, et **« attendre » ferme
  vraiment la piste** le nombre d'heures écrit sur le bouton ; la carte dit jusqu'à
  quelle heure. Avant, l'attente visait un vol en l'air, et s'il n'y en avait aucun, on
  repartait aussitôt — « Dormir sur place », puis un vol dans la minute.
  **Piste fermée, on prépare quand même ses vols** (règle du 26/12) : l'avion et le pilote
  sont retenus, les frais payés, et le vol décolle de lui-même à la réouverture. Avant,
  l'envoi était refusé jusque-là : pour qui passe vingt minutes par jour, attendre deux
  heures coûtait la visite entière. Le délai du contrat, la nuit, la saison, la fatigue et l'usure se
  comptent depuis le décollage. Si un autre imprévu fait attendre encore, les vols retenus
  au sol attendent d'autant.
- **6 opportunités** : un Martinet d'occasion, une Grive d'occasion, le Héron des
  Messageries, un pilote de passage, la fête des Tilleuls, la vieille carte de Bastien.
  (Jusqu'au 12/10, aucune carte ne vendait le Héron ni une seconde Grive : la grande
  piste ne servait à rien.)

**L'avion attend sa place** (règle du 26/12). Une carte d'avion ne se tire que si une
place est libre pour lui : au hangar pour un avion de terre, au ponton pour un hydravion.
Le premier jour, le hangar n'a qu'une place et la Grive l'occupe, la rive n'a pas de
ponton : aucun avion à vendre ne passe. La place bâtie, les cartes viennent. Jusque-là,
une carte d'avion tombait dans un hangar plein et prenait en main la place d'un contrat,
pour rien. Une carte tirée avant que le hangar se remplisse reste en main : elle peut
attendre un niveau de plus. Le cap dit donc le chantier d'abord, l'avion ensuite. Les
autres conditions n'ont pas changé : la région de la carte est ouverte, et la piste n'est
pas plus courte que d'un cran que celle qu'il demande.

**La place attend son avion** (règle du 27/12). L'avion que demande « Le cap » se présente
au tirage qui suit, dès que sa place est libre et la piste assez longue pour lui : celui
qui livrerait, au moins cher, une escale ouverte où la flotte ne va pas, et la Grive
d'occasion tant que la compagnie n'a qu'un avion. Un avion qu'il faut de toute façon sert
à toutes les escales où il va : la Bernache, qu'il faut pour le Grand Blanc, fait aussi
tout le Désert, et le cap ne demande qu'elle. Il vient un avion par tirage, juste après
la carte d'embauche si un pilote manque ; s'ils sont plusieurs à attendre, chacun a la même
chance. Une main pleine ne reçoit toujours rien. Les autres avions, ceux que le cap ne
demande pas, passent au hasard comme avant. La fiche « Le cap » dit quand vient la carte.
Les effets mesurés sont dans la [Conception](Conception), au §4.4.

## L'aérodrome

Six zones à restaurer :

- **La piste** : pré fauché → piste roulée (900 F, le Martinet se pose) → grande piste
  (2 400 F, le Héron et la Bernache se posent).
- **Le hangar** : porte de travers (1 avion) → porte neuve et établi (700 F, 2 avions,
  entretien ÷ 1,25 et usure qui redescend × 1,25 plus vite) → grand hangar (1 400 F,
  3 avions, ÷ 1,5 et × 1,5 ; 2 000 F jusqu'au 26 décembre 2026, trop cher au milieu du
  jeu, quand le troisième avion attend ; il s'appelait « Atelier » avant que l'atelier ait sa
  propre zone) → toit relevé (2 800 F, 6 avions, le même
  entretien ; depuis le 26 décembre 2026). L'entretien du hangar vaut pour toute la flotte,
  hydravions compris. **On le voit grandir** : au
  premier niveau, de la rouille sur la tôle, la porte qui bâille et une planche qui
  manque ; au deuxième, un appentis contre le mur gauche, l'établi derrière la
  fenêtre ; au troisième, une aile à toit en dents de scie sur la droite, dont la
  cheminée fume ; au quatrième, le toit monte d'un étage, avec une rangée de vitres. La
  peinture du hangar repeint aussi les ajouts. Trois avions se voient sur le terrain ; les
  autres dorment à l'intérieur, et sortent quand une place se vide.
- **Céder un avion** (26 décembre 2026) : il part vers un autre aérodrome contre la moitié
  de son prix neuf, pièces de l'atelier comprises, et sa place se libère, au hangar ou au ponton. Toujours moins que sa
  carte d'occasion et ses pièces : on ne gagne rien à acheter pour céder. Le jeu garde un avion capable
  de faire la ligne régulière, et un avion en vol ne se cède pas.
- **Le ponton** (v0.2) : la rive nue → ponton sur la rivière (1 500 F, un hydravion
  s'amarre) → double ponton et lanterne (2 800 F, deux hydravions : le second au
  ponton flottant du milieu de la rivière). L'hydravion ne compte pas dans les places
  du hangar, et les places du hangar ne comptent pas pour lui.
- **La tour** (v0.3, promise dès la conception) : un poteau → la vigie (1 200 F : on
  monte voir le temps avant chaque départ, et la brume, le vent de mer et la tempête
  retardent un quart moins souvent) → la tour et son feu (3 000 F : un feu tournant balaie la
  vallée la nuit, et les vols de nuit ont près d'un tiers d'incidents en moins : 30 %). Le feu
  clignote dans la scène au crépuscule et la nuit.
- **Le café** (26 décembre 2026) : une cafetière sur une planche, entre deux tonneaux (un
  pilote passe à la fois) → le comptoir (600 F : on choisit entre deux pilotes, et au
  retour d'un vol, qui a moins de 12 de moral en regagne un point) → la salle du soir
  (1 600 F : on choisit entre trois, et le moral remonte jusqu'à 16). Rien à faire
  chaque jour : le café console ceux qui rentrent, il ne réclame pas de visite. Dans la
  scène, il est à gauche de la tour ; ses fenêtres s'allument le soir, et la salle du
  soir tend une guirlande jusqu'aux tables. Les tables, elles, restent une décoration.
- **L'atelier** (26 décembre 2026) : une caisse à outils sous une bâche → la remise du
  mécano (1 200 F : moteurs, réservoirs d'aile, et remise en état tout de suite) → le banc
  d'essai (2 600 F : soutes rallongées et tableaux de bord en plus). Dans la scène, il est
  entre le pigeonnier et le hangar ; sur le banc, une hélice tourne sans avion autour. Ce
  qu'on y fait est à la section suivante.

**À l'atelier.** Quatre pièces, une fois chacune par avion, montées au sol et pour
toujours ; deux seulement pour le Milan, qui n'a ni cylindres ni réservoir : la soute et le
tableau de bord. Leur prix est une part du prix neuf de l'avion, arrondie à dix francs :

| Pièce | Effet | Part du prix | Pour la Grive | Pour le Goéland | Niveau |
|---|---|---|---|---|---|
| **Un moteur réalésé** (*A rebored engine*) | vitesse × 1,1 | 15 % | 270 F | 1 170 F | remise |
| **Un réservoir d'aile** (*A wing tank*) | portée × 1,2 ; plus de bidon à emporter dans le Désert | 25 % | 450 F | 1 950 F | remise |
| **Une soute rallongée** (*A longer hold*) | un sac de plus | 35 % | 630 F | 2 730 F | banc d'essai |
| **Un tableau de bord** (*An instrument panel*) | incidents × 0,75 ; brume, vent de mer et tempête retardent deux fois moins souvent | 10 % | 180 F | 780 F | banc d'essai |

Ce que cela ouvre, compté sur le monde chargé : avec un réservoir, la Grive atteint
Marais-Blanc et Les Scieries, la Sterne Grand-Récif et Sainte-Lueur. Avec une soute
rallongée, la Grive et le Pic portent seuls les fret lourds de trois sacs, le Héron la
chaudière de la Combe et le Milan le poêle de la bergerie ; la cloche de Sainte-Lueur demande toujours un convoi. La carte dit
alors « un de vos avions suffit ». Dans un convoi, la brume, le vent de mer et la tempête comptent les
instruments de l'avion de tête ; chaque avion garde les siens pour ses incidents. La
fiche « Le cap » compte aussi le réservoir : pour Marais-Blanc, l'atelier et un réservoir
pour la Grive (1 650 F) coûtent moins que le Pic et sa place.

**Remettre en état**, dès la remise du mécano : un franc par point d'usure, tout de suite,
avion au sol. On paie l'usure du moment, jamais plus que celle affichée. Le temps fait la
même chose pour rien (dix points par heure) : c'est une aide pour qui veut repartir avec un
avion neuf, pas un passage obligé.

**Les avions sont sur le terrain.** Chaque avion au repos a sa place et son dessin :
la Grive en biplan, le Martinet en monoplan rouge, le Héron en trimoteur de tôle
ondulée, le Pic avec ses pneus ballons, le Milan et ses longues ailes de toile, la Bernache et son
cou noir ; la Sterne au ponton, le Goéland avec sa
coque blanche. Un avion en vol laisse sa place vide, et c'est lui qu'on voit passer dans le
ciel, sous son propre dessin, retourné au retour.

Et douze décorations, sans effet sur la simulation sauf un léger moral : jardinières,
le banc, la manche à air rayée, l'enseigne, le drapeau de la vallée, la boîte aux
lettres au bout du chemin, la lanterne de piste, le pommier, les tables du café, la
peinture du hangar — et, depuis la v0.3, **le pigeonnier** (les pigeons voyageurs
portaient le courrier avant vous ; ils ont droit à une retraite) et **les ruches**
au pied du pommier.

## Les règles du vol (v0.1)

- **Expédier** demande une carte contrat en main, un avion libre qui porte assez de
  sacs, qui peut se poser sur la piste du village **et décoller de la vôtre** (le
  Martinet demande la piste roulée, le Héron et la Bernache la grande piste ; l'hydravion
  part de la rivière), un pilote libre et pas trop fatigué, et de quoi payer le départ (salaire du
  pilote + entretien de l'avion, moins avec « Économe », divisé par 1,25 avec l'établi
  et par 1,5 avec le grand hangar) — sauf sur la ligne régulière, où la poste avance tout.
- **Les chiffres d'un avion** sont ceux de son modèle, avec ses pièces (voir *À l'atelier*) :
  portée, sacs, vitesse et incidents. Dans le Désert, là où il n'y a pas de pompe, un sac de
  moins, sauf avec un réservoir d'aile ou sans moteur.
- **Durée** = distance ÷ vitesse (× « Tête brûlée »), et un quart de plus dans l'air rare des
  Plateaux, sauf pour un planeur. L'aller livre ; le retour dure
  autant ; avion et pilote sont occupés jusqu'au retour.
- **Aléas**, tirés d'une graine par joueur et par vol, donc rejouables : un incident
  (probabilité 1 − fiabilité, aggravée par l'usure ; **× 2 la nuit aux lanternes**, ÷ 4
  pour un pilote Nocturne ; **× 0,75 à 20 de moral, × 1,25 à 0** — un pilote heureux
  casse moins ; **× 1,5 dans les sous-bois de la forêt**, sauf pour un planeur) allonge le vol de 30 % et use l'avion ; la brume de Moulin-Gris ajoute vingt minutes une fois sur deux (une sur
  quatre avec « Météo dans la peau ») ; la tempête du Grand Blanc, une demi-heure une fois sur
  deux, à l'aller comme au retour. Le temps qu'il fait se tire au départ : l'écran donne la durée
  par temps clair, et dit à côté ce que la brume, le vent de mer ou la tempête peuvent y ajouter
  (depuis le 27 décembre 2026 ; avant, un saut de onze minutes en prenait trente et une sans un mot).
- **À l'arrivée** : la récompense, plus le bonus si le délai souple est tenu ; jamais
  de pénalité. Affinité +1 avec le pilote ; moral +1 si à l'heure, −1 si incident, +1 si
  une tempête a retenu l'équipage au chaud.
  La ligne régulière n'a pas de délai : elle n'est jamais « à l'heure » (ni moral, ni
  pas vers la page « À l'heure », ni « délai tenu » à l'arrivée ; règle du 18/10).
- **Fatigue** : elle se compte en **minutes de vol**, aller et retour compris (une tempête passée
  au coin du poêle n'en est pas), au
  trait du pilote près (« Cœur de village » × 1,25 sur les vols qui se posent hors des
  Vallées de Brume, la région de l'aérodrome ; « Longues routes » × 0,85 partout). Un
  saut à Pont-de-Brume pèse dix minutes, un aller-retour à Combe-aux-Rosées une heure, une
  traversée de l'Archipel deux heures et demie. Le pilote se repose quand il a
  **huit heures de vol** dans les bras — quarante-huit sauts à Pont-de-Brume, huit
  allers-retours à Combe-aux-Rosées (Prosper compris : la vallée est chez lui). **En l'air,
  rien ne s'efface ; au sol, une minute de repos efface deux minutes de vol** : une
  longue journée se rattrape dans l'après-midi, pas le lendemain. L'écran ne montre pas la fatigue d'un pilote qui
  peut encore voler : un pilote au repos apparaît « trop fatigué » dans la liste du
  formulaire d'expédition, avec le temps qui reste avant qu'il reprenne son service.
  (Le serveur envoie la fatigue en crans d'une heure de vol, dix au plus ; l'écran ne
  les affiche pas.)
- **Usure** (sur 100) : chaque vol use l'avion de 5 points au départ, 20 avec un
  incident (× 1,2 avec « Tête brûlée », × 0,75 avec « Mains d'or »), et certains
  imprévus l'usent au sol ; à 100, sa fiabilité perd un quart. **En l'air, rien ne se
  répare ; au sol, l'usure redescend de dix points par heure**, × 1,25 avec l'établi
  et × 1,5 avec le grand hangar, jamais sous zéro (règle du 18/10 ; avant, elle ne
  redescendait jamais). Un avion usé jusqu'à 100 est remis à neuf en dix heures, en six
  heures quarante au grand hangar, et tout de suite à l'atelier, contre des francs. L'écran affiche l'usure à jour à chaque visite.
- **Cartes** : quatre par jour de jeu (minuit UTC), dans la place qui reste d'une main
  de sept. Les jours d'absence tirent aussi les leurs, au retour, du plus ancien au
  plus récent (le serveur ne remonte que deux jours : 4 + 4 remplissent une main
  vide) ; une compagnie neuve ne tire que le jour de sa fondation. Ce qu'on n'a pas
  la place de prendre, quelqu'un d'autre l'a porté : ce n'est pas une perte. Une
  carte défaussée ne revient pas le jour même.
- **L'escale attend sa lettre** (14 octobre 2026) : parmi les contrats du tirage, ceux
  d'une escale qui n'a encore jamais reçu de courrier pèsent **trois fois plus**. Les
  contrats gardent ensemble le même poids, donc ni plus ni moins d'imprévus. Sans
  cette règle, la dernière escale d'une région ne dépendait que de la chance. Depuis le
  27 décembre 2026, elle vaut aussi pour les deux cargaisons qui ont leur propre page, le
  bronze et la cloche, tant que cette page n'est pas collée. Et vingt contrats, qui racontent
  un jour unique, ne reviennent plus une fois livrés.

## L'album de cachets

Douze pages pour la vallée : Fondation, Premier vol, une par village, Vol de nuit,
À l'heure (dix délais de contrat tenus), Une histoire, Toute la vallée. Neuf pour la Côte : La
route de la Côte, une par escale, Sur l'eau, Toute la Côte. Huit pour l'Archipel : La
route des îles, une par île, Tout l'Archipel. Neuf pour la forêt : La route de la
forêt, une par escale, Dans la clairière, Toute la forêt. Neuf pour les Plateaux : La route
du col, une par escale, Sur la corniche, Tous les plateaux. Neuf pour le Désert : La route
du verre, une par escale, Au long cours, Tout le désert. Neuf pour le Grand Blanc : La route du
nord, une par escale, Au coin du poêle, Tout le Grand Blanc. Trois pour le fret lourd :
Le premier convoi, La coulée, La cloche de Sainte-Lueur. Cinq pour l'année : une par
saison, et Une année. Deux pour le café : Une soirée au café, La grande tablée.
Une pour l'atelier : Première pièce. Une collection, pas un classement.

**Ce que vaut une page.** Chaque page vaut **un cachet** ; une première livraison
lointaine en vaut deux ou trois (chaque région le précise plus haut). Les cachets ne se
dépensent qu'à ouvrir une route, et une route demande deux choses : son prix en
cachets, et la page « toute la région » de la précédente. Une route fermée dit les
deux, chacune avec son état, et nomme les escales qui restent à livrer. Dans l'album,
chaque page porte sa valeur sur son bord (+1, +2, +3), et l'album affiche la somme : « 10
pages sur 76 · 13 cachets gagnés ».

## Ce qui viendra (prévu, pas encore écrit)

**Avions.** Les sept régions du document de conception sont toutes desservies, avec huit
avions. Un **autogire** reste en débat :
il se pose n'importe où, ce qui rendrait les niveaux de piste inutiles — le Pic en a
pris la part raisonnable.

**Pilotes.** Vingt, dix femmes et dix hommes : le nombre prévu pour la v1.0. S'il en vient
d'autres, ce sera par paires, une femme et un homme.

**Au-delà.** Rien. Les sept régions du document de conception sont dans le jeu.

## Ce qu'on commence avec

300 francs, 0 cachet, une Grive, Prosper. Et le chemin.
