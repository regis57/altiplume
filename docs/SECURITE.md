# Sécurité — le protocole de vérification externe

Ce qu'une personne extérieure peut vérifier sur altiplume.com avec des outils
gratuits, ce que la conception attend, ce qui a été mesuré, et quoi faire quand
l'écart existe. Rien ici ne demande un secret ni un accès au NAS : tout se lit
depuis Internet. C'est voulu — « secured by design » doit pouvoir se constater
de l'extérieur.

La partie automatisable tourne chaque semaine (`.github/workflows/securite.yml`,
`node scripts/securite-check.mjs altiplume.com --strict`) et à la demande ; le
tableau ci-dessous est la référence humaine, mise à jour à chaque interlude.
Depuis le 12 octobre, quatre contrôleurs regardent aussi **de l'intérieur** — l'image,
l'application démarrée, le code, les dépendances — à chaque PR : voir
[Les contrôles automatiques](#les-contrôles-automatiques-12-octobre-2026).

## Secure by design, puis vérifié de l'extérieur

Le jeu a été conçu avec ses garanties (pas de mot de passe, aucun port ouvert,
CSP sans inline, rien de tiers — voir en bas de page). Mais une garantie qu'on
ne mesure pas n'est qu'une intention. Ce tableau est la mesure : ce que les
plateformes ont vu **avant** l'interlude du 11 octobre, ce qui a été changé, et
ce qu'elles ont vu **après**. Chaque résultat « après » a été lu réellement, à
l'heure indiquée ; ce qui n'a pas été lancé est marqué **non effectué**, sans
fard. C'est un effort continu : le tableau se remet à jour à chaque interlude,
et le contrôle hebdomadaire sonne quand un point redescend.

### Les résultats (11 octobre 2026)

| Domaine | Outil | Ce qu'il vérifie | Attendu | Avant (16 h 30) | Ce qui a été fait | Après (17 h 10) | Statut |
|---|---|---|---|---|---|---|---|
| En-têtes HTTP | [Mozilla HTTP Observatory](https://developer.mozilla.org/en-US/observatory/analyze?host=altiplume.com) | CSP, HSTS, cookies, Referrer-Policy, X-Content-Type-Options, COOP/CORP, redirection | A ou A+ | **B+ (80/100)**, 11 tests sur 12 : `http://altiplume.com` répondait 200 au lieu de rediriger (−20) | Cloudflare « Always Use HTTPS » ; le serveur redirige aussi en 301 ; CSP `default-src 'none'`, COEP | **A+ (140/100)**, 12 tests sur 12 | ✅ vérifié |
| En-têtes HTTP | [securityheaders.com](https://securityheaders.com/?q=altiplume.com&followRedirects=on) | Même famille, grille différente | A ou A+ | **A**, « plafonné : servi en HTTP sans redirection » | Idem | **A+**, six en-têtes reconnus, aucun avertissement | ✅ vérifié |
| CSP | [Google CSP Evaluator](https://csp-evaluator.withgoogle.com/) | Faiblesses de la politique | Aucune alerte haute | Aucune alerte haute ; deux remarques : `script-src 'self'` et Trusted Types absents | `default-src 'none'`, `worker-src`, `require-trusted-types-for 'script'` + politique unique « altiplume » côté client, vérifiée dans Chromium par le parcours de bout en bout | **Quatorze directives vertes** (lu le 11/10 à 19 h, après redéploiement) ; une seule remarque, informative : `script-src 'self'` « peut poser problème si vous hébergez du JSONP, AngularJS ou des fichiers déposés par les utilisateurs » — rien de cela n'existe dans le jeu | ✅ vérifié
| TLS | [Qualys SSL Labs](https://www.ssllabs.com/ssltest/analyze.html?d=altiplume.com) | Protocoles, suites, chaîne, HSTS | A ou A+ | **B** sur les quatre adresses : TLS 1.0 et 1.1 acceptés par Cloudflare (défaut) | Cloudflare « Minimum TLS Version : 1.2 » | **A+ sur les quatre adresses** (IPv4 et IPv6), TLS 1.2 et 1.3 seulement, HSTS présent | ✅ vérifié |
| Email | [MXToolbox](https://mxtoolbox.com/SuperTool.aspx?action=dmarc%3aaltiplume.com) / DNS | SPF, DKIM, DMARC | SPF `-all`, DKIM, DMARC ≥ quarantine, **un seul** enregistrement SPF | DKIM Brevo publié ; **SPF absent** ; DMARC `p=none` | Deux enregistrements DNS. Le 11/10 au soir, ajout de `include:_spf.mx.cloudflare.net` **dans le même** enregistrement SPF : deux SPF sur un nom seraient invalides et feraient tomber les liens de connexion | SPF `v=spf1 include:spf.brevo.com include:_spf.mx.cloudflare.net -all` ; DKIM `brevo1`/`brevo2` ; DMARC `p=quarantine` | ✅ vérifié |
| Certificats | DNS CAA | Quelles autorités peuvent émettre pour le domaine | Celles de Cloudflare seulement | Aucun CAA | Enregistrements CAA | Présents (contrôle externe vert) | ✅ vérifié |
| HTTP → HTTPS | contrôle externe (`scripts/securite-check.mjs`) | Premier saut en clair | 301 vers https | 200 sans redirection | Cloudflare + serveur | 301 vers `https://altiplume.com/` ; aucun cookie avant connexion | ✅ vérifié |
| Courrier entrant | DNS (MX), test depuis une boîte externe | Que `@altiplume.com` reçoive, et par Cloudflare seulement | Aucun serveur de courrier attendu | Pas de MX : le domaine ne recevait rien | Cloudflare Email Routing (gratuit) : `bonjour@altiplume.com` redirigé vers la boîte de l'éditeur ; le contrôle hebdomadaire n'accepte que les MX `*.mx.cloudflare.net` et alerte sur tout autre | Trois MX Cloudflare ; message de test envoyé depuis une adresse externe et bien reçu (11/10) | ✅ vérifié |
| Surface réseau | DNS ; [Shodan](https://www.shodan.io/) ou `nmap` sur l'adresse domestique | Ports ouverts chez l'auteur | Aucun service exposé | `altiplume.com` → Cloudflare seulement, pas de MX ; adresse domestique non publiée | — | DNS vérifié ; `nmap`/Shodan depuis l'extérieur (mode opératoire corrigé le 13/10, ci-dessous) | **13/10, GRC ShieldsUP depuis la maison, IPv4.** Premier balayage (19 h 16) : **2 ports ouverts, 80 et 443**, sur 1 056 testés ; corrigés, puis nouveau balayage (21 h 18) : **0 ouvert, 0 fermé, 1 056 invisibles, `TruStealth: PASSED`**, aucune réponse au ping. Test UPnP : aucune réponse aux sondes. Voir « Un constat du 13 octobre » plus bas | ✅ ports 0 à 1055 **et** 5000, 5001, 32400 (accès au NAS, service de médias), IPv4, après correction ; pas d'adresse IPv6 sur la box ; ❌ Shodan : non effectué |
| Application web | [OWASP ZAP](https://www.zaproxy.org/) 2.17.0, passif | Injections évidentes, cookies, en-têtes, fuites, contenus réfléchis | Zéro alerte haute | — | 12/10 : ZAP en CI (`zap.yml`) sur l'image démarrée en production, à chaque PR, à chaque fusion et chaque lundi ; échec sur toute alerte moyenne ou haute non examinée | **0 haute, 0 moyenne réelle** sur 58 adresses (12/10, en local puis CI verte sur la PR #59 et sur `main`) ; 2 faux positifs justifiés, 2 informations | ✅ vérifié (CI) ; contre le site public : mis en place le 13/10, chaque lundi (job `zap-public` de `securite.yml` depuis le 14/10, pour ne plus apparaître « ignoré » dans les vérifications des PR) ; arrêté par le défi de Cloudflare du 2 au 16/11 (voir *Constaté le 8 novembre 2026*) ; vert du 17/11 au 14/12 (voir *Constaté le 15 décembre 2026*) ; de nouveau arrêté par le défi le 21/12 (voir *Constaté le 22 décembre 2026*) |
| Authentification | [webauthn.io](https://webauthn.io/), lecteur de passkeys du navigateur | Passkey liée à altiplume.com, découvrable, refuse un autre domaine | Clé liée au domaine | Tests de bout en bout (authenticateur virtuel) : `rpId`, seconde clé USB, refus d'un autre domaine — à chaque PR | — | Idem (CI) ; 13/10 : l'auteur confirme que la connexion par passkey fonctionne depuis le premier jour sur de vrais appareils, **Windows et iPhone** (constat manuel, sans outil) | ✅ vérifié (CI, appareils réels) |
| Dépendances | `npm audit`, licences (CI) ; [Socket](https://socket.dev/) | Vulnérabilités connues, paquets suspects, licences | 0 vulnérabilité | 0 (CI, à chaque PR) | 12/10 : application GitHub Socket installée sur ce seul dépôt, `socket.yml` | 0 (CI du 12/10) ; Socket : rapport de projet ✅ sur `main` (12/10, 21 h 04) | ✅ vérifié (CI, Socket) ; OSV-Scanner écarté (redondant, voir plus bas) |
| Image Docker | [Trivy](https://trivy.dev/) 0.69.3 ; `gh attestation verify` | Vulnérabilités de l'image, secrets, provenance | 0 critique ; attestation valide | Attestation signée à chaque publication (CI) | 12/10 : Trivy avant chaque publication (`release.yml`) et chaque lundi sur l'image publiée ; npm, npx, corepack et yarn retirés de l'image | **0 critique corrigeable** : verdict vert sur la PR #58 et à la publication du 12/10 (21 h 05) ; élevées listées dans le résumé du job *Release* | ✅ vérifié (CI) |
| Code | CodeQL (GitHub) ; [Opengrep](https://github.com/opengrep/opengrep) (reprise libre de Semgrep) | Injections, HTML non échappé, cryptographie faible, secrets, Dockerfile, workflows | Aucune alerte ouverte ; 0 ERROR | CodeQL : 3 analyses vertes par PR, 0 alerte ouverte | 12/10 : Opengrep v1.30.1 en CI (`opengrep.yml`) à chaque PR ; trois familles de règles hors sujet écartées avec leur raison ; la seule écriture HTML du client annotée | CodeQL : 0 alerte ; Opengrep : **0 ERROR**, 28 avertissements lus, aucun réel (12/10) | ✅ vérifié (CI) |
| Accessibilité | [axe-core](https://github.com/dequelabs/axe-core) 4.14.1 (le moteur d'axe DevTools), en CI ; Lighthouse, [WAVE](https://wave.webaim.org/) à la main | Contrastes, sémantique, étiquettes et noms, focus, langue déclarée, cibles tactiles | 0 infraction WCAG 2.2 niveau A et AA ; ≥ 95 ; zéro erreur WAVE | — | 14/10 : conditions d'une route dites en mots (✓/✗, et « fait »/« manque » pour les lecteurs d'écran) ; légendes de l'album gardées entières dans la page ; mise en page testée à chaque PR, sur PC et téléphone (`scripts/e2e-mise-en-page.mjs`). **17/10** : axe-core à chaque PR (`scripts/e2e-accessibilite.mjs`, job *accessibilité* de `ci.yml`) sur 10 des 13 pages du jeu et 2 états d'écran (12 mesures par combinaison), en français et en anglais, sur PC et téléphone, en thème clair et sombre ; la première passe a trouvé trois défauts, corrigés le jour même (le bouton de langue et l'étiquette de version avaient un nom lu qui ne reprenait pas leur texte visible ; l'encre du cachet était à 4,47 de contraste pour 4,5 exigé, et la même couleur à 3,9 en thème sombre) | **0 infraction** sur 96 mesures, 2 304 règles satisfaites, 104 points qu'un outil ne tranche pas — presque tous des textes posés sur le dégradé du ciel, dont il ne sait pas lire le fond (remesuré le 27/12, en local : 2 272 règles jusque-là ; la CI le refait à chaque PR). Sans les trois correctifs : 112 infractions | ✅ vérifié (CI, outils) sur ces 10 pages et 2 états ; `/approuver`, `/lien-envoye` et `/version` : 0 infraction sur 40 mesures le 22/12, à la main, hors CI ; au lecteur d'écran et au clavier seul, **avec des personnes concernées : reste à constater** ; Lighthouse, WAVE ❌ non effectués |
| PWA et performance | Lighthouse, [WebPageTest](https://www.webpagetest.org/) | Manifeste, service worker, icônes, chargement | Installable ; ≥ 90 | Installée et notifiant sur iPhone, Android, PC (constaté le 11/10) ; score non mesuré | — | — | ❌ non effectué (score) |
| Vie privée | [Blacklight](https://themarkup.org/blacklight), [webbkoll](https://webbkoll.dataskydd.net/) | Traqueurs, cookies tiers, requêtes sortantes | Aucun traqueur, un seul cookie | Par construction (`connect-src 'self'`, aucune ressource tierce ; depuis le 17/11/2026, une seule exception, le compteur de visites sans cookie de Cloudflare, que Cloudflare insère lui-même) ; Observatory : « cookies not found » | 13/10 : test de parcours `scripts/e2e-tiers.mjs`, à chaque PR : échoue sur la moindre requête vers un autre domaine, violation de la CSP ou cookie étranger | **Blacklight, 13/10/2026 à 18 h 39 (Paris)**, mobile, serveur californien : 0 traqueur publicitaire, 0 cookie tiers, pas de pistage par empreinte (canvas), pas d'enregistreur de session, pas de capture de frappe, pas de pixel Facebook, TikTok ni X, pas de remarketing Google. Parcours local : 193 requêtes, toutes vers l'aérodrome, 1 cookie, le nôtre (remesuré le 27/12 ; 194 jusque-là) | ✅ vérifié (Blacklight) ; webbkoll ❌ non effectué |
| Confidentialité du compte | [Have I Been Pwned](https://haveibeenpwned.com/DomainSearch) (domaine) | Fuite associée au domaine | Néant | — | Mode opératoire ci-dessous | — | ❌ non effectué |

**Bilan du 11 octobre** : les mesures externes qui notaient le site sont
passées de B+ / A / B à **A+ / A+ / A+**, l'évaluateur CSP n'a plus qu'une remarque informative, le courrier est authentifié de bout en
bout (SPF, DKIM, DMARC), et le contrôle hebdomadaire est vert.

**Bilan du 12 octobre** : ZAP, Trivy, Opengrep et Socket sont passés de « non
effectué » à **vérifié, et revérifié à chaque PR** : aucune alerte haute ni
moyenne réelle sur l'application, aucune faille critique corrigeable dans
l'image, aucune trouvaille bloquante dans le code, rapport Socket vert. Restent
« non effectué », dans cet ordre proposé : Lighthouse/WAVE (accessibilité,
promise depuis la conception — mesurée avec les personnes concernées),
nmap depuis l'extérieur, HIBP.

**Bilan du 13 octobre** : Blacklight a été passé sur altiplume.com (zéro partout),
et le même contrôle tourne désormais à chaque PR ; la passkey est confirmée sur
Windows et iPhone depuis le premier jour ; ZAP visite aussi le site public chaque
lundi ; OSV-Scanner est **écarté** (voir plus bas). Restent « non effectué » :
l'accessibilité, HIBP, Shodan.

**Le fait marquant du 13 octobre** : le balayage de ports a trouvé **deux ports ouverts
sur l'adresse de la maison, 80 et 443**, alors que la conception dit « aucun port
ouvert ». Corrigés le soir même, puis revérifiés (voir plus bas).

**Bilan du 14 octobre (le jeu, rejoué)** : trois retouches de jeu et de présentation
(l'album, le tirage, les routes), sans rien ouvrir de neuf vers l'extérieur : le test
« aucune requête tierce » reste vert, 194 requêtes, toutes vers l'aérodrome. La nouvelle
règle de tirage (« l'escale attend sa lettre ») vit côté serveur, dans le tirage
déterministe : le navigateur ne peut ni la voir venir ni la forcer. L'accessibilité
progresse, sans être encore mesurée : l'état de chaque condition d'une route est dit en
mots aux lecteurs d'écran, pas seulement par la couleur, et les légendes de l'album
restent entières dans la page. Un test de mise en page rejoint les contrôles de chaque PR.

**Le fait marquant du soir (14 octobre)** : la sauvegarde hors du NAS existe, et sa
restauration a été essayée pour de bon (voir « Un constat du 14 octobre » plus bas). Elle
a aussi montré un écart avec ce qui est promis aux joueurs : la rotation choisie gardait
trop longtemps. Corrigé le soir même ; la mesure définitive viendra à la première
rotation de nuit.

**Bilan du 17 octobre (l'accessibilité, mesurée par les outils)** : la conception
promettait un audit automatisé dans le pipeline (§ 9) ; il existe. axe-core passe à
chaque PR sur dix des treize pages du jeu (accueil, aide, contact, confidentialité,
CGU, mentions légales, connexion, vérification du lien, aérodrome, compte), plus deux
états d'écran (le lien envoyé, la fondation de la compagnie), en français et en anglais, sur PC et sur
téléphone, en thème clair et en thème sombre : **96 mesures, 0 infraction** aux règles
WCAG 2.2 de niveau A et AA, 2 272 règles satisfaites. Les trois autres pages
(`/approuver`, `/lien-envoye`, `/version`) ne sont pas dans ce parcours. Elles ont été
mesurées à la main le 22 décembre 2026, en local, avec le même moteur et les mêmes règles,
dans les deux langues, sur les deux écrans et les deux thèmes ; `/approuver` dans ses trois
états (sans code, code à confirmer, écran accepté) : **40 mesures, 0 infraction**, 872
règles satisfaites, 40 points qu'un outil ne tranche pas. La CI ne les refait pas. La première passe en avait trouvé
112, de trois sortes, corrigées le jour même : le bouton de langue (« EN », « FR ») et
l'étiquette de version (« essai v0.3.0 ») portaient un nom pour lecteur d'écran qui ne
reprenait pas leur texte visible ; l'encre du cachet « lien envoyé » était à 4,47 de
contraste pour 4,5 exigé, et en thème sombre la même couleur, à 3,9 sur le cachet et à
4,49 ailleurs, servait aussi au compte de l'album et au bouton de suppression du compte.
Ce que l'outil ne tranche pas (104 points, presque tous des textes posés sur le dégradé
du ciel, dont il ne sait pas lire le fond) et ce qu'il ne voit pas — la lecture réelle au
lecteur d'écran, le jeu au clavier seul — reste à constater, avec des personnes
concernées. Lighthouse et WAVE restent à passer à la main.

**Bilan du 18 octobre (la revue du code)** : le code a été relu contre ce que la
conception, les pages et ce manifeste promettent. La revue a trouvé des défauts de
sécurité et de vie privée ; ils sont décrits ici **après** leur correction, sans détail
exploitable. Les correctifs ont été fusionnés le 18 octobre entre 15 h 40 et 16 h 35
(PR #125, #126, #129). Le NAS a été redéployé le même jour ; la page `/v1/version`
affichait une version qui les contient tous (`bc093e6`).

- **Le serveur, quatre durcissements (#125).**
  - Les notifications ne partent plus que vers les services de notification des
    navigateurs (Google, Mozilla, Apple, Microsoft), avec un délai maximal et sans
    suivre de redirection ; un abonnement vers une autre adresse est refusé, et retiré
    s'il existait.
  - La limite de débit compte les requêtes sur l'adresse transmise par Cloudflare, et
    non plus sur un en-tête que le visiteur peut écrire lui-même.
  - Le journal technique écrit le chemin des requêtes sans ce qui suit « ? ».
  - À l'inscription et à la connexion, la réponse ne dépend plus de ce que le serveur
    sait de l'adresse saisie.

  Contre-épreuve : les neuf tests de `fuites.test.ts` échouent sur le code d'avant.
- **Les contrôles de la CI (#126).** Ils pouvaient rester verts alors qu'ils auraient
  dû échouer :
  - Le contrôle du lundi ne pouvait pas échouer, parce que son résultat passait par un
    `| tee` qui rendait toujours « réussi ». Les verdicts verts de ce contrôle avant le
    18 octobre ne prouvent donc rien ; seules les mesures relevées à la main dans le
    tableau du haut tiennent.
  - Trivy ne bloquait un secret dans l'image que s'il était classé « critique » ; il le
    bloque maintenant quelle que soit sa gravité, à la publication et chaque lundi.
  - Chaque adresse du domaine, IPv4 et IPv6, est comparée aux plages publiées par
    Cloudflare, et n'est plus recopiée dans le rapport public.

  Contre-épreuves : une étape qui échoue rend 0 sans le correctif, 1 avec ; une fausse
  clé passe l'ancienne règle de Trivy et bloque la nouvelle ; une adresse hors
  Cloudflare passe l'ancienne vérification et échoue à la nouvelle.
- **Les données effacées (#129).** Un compte supprimé disparaissait des tables, mais
  son adresse email restait lisible dans le fichier de la base, et donc dans chaque
  sauvegarde. Désormais :
  - la base écrase ce qu'elle efface ;
  - elle se récrit entièrement à chaque démarrage du serveur ;
  - le NAS redémarre chaque semaine.

  Une sauvegarde faite avant le redéploiement du 18 octobre sort de la rotation en six
  jours au plus (trois copies sur le NAS, trois versions sur le disque USB), soit au
  plus tard le 24 octobre — en fait sept jours, soit le 25 : le disque USB garde quatre
  versions (constaté les 20 et 31 octobre, voir le bilan des sauvegardes, point 8). Contre-épreuve : les tests nouveaux de `comptes.test.ts`
  échouent sur le code d'avant.

**Le même jour, en fin d'après-midi (les décisions déléguées par l'auteur)** : trois
autres écarts relevés par la revue ont été corrigés, fusionnés entre 17 h 45 et 17 h 56
(PR #137, #138, #139), et mis en ligne le soir même avec le reste de la journée (la page
`/v1/version` affichait `e4f85745de6f`).

- **Le quota de courriels (#137).** Brevo envoie 300 courriels par jour pour tout le
  jeu ; une seule source pouvait les épuiser, et plus personne ne recevait de lien de
  connexion jusqu'au lendemain. Désormais : 250 liens par jour au plus (minuit UTC),
  dont 150 inscriptions, pour garder des liens aux joueurs inscrits ; le plafond
  atteint, la réponse ne dit pas qui est inscrit. En IPv6, la limite de débit compte
  par bloc /64, la part d'un abonné. Contre-épreuve : quatre des cinq tests de
  `budget.test.ts` échouent sans le correctif.
- **Le code envoyé aux joueurs (#138).** Les bibliothèques du client (QR code,
  passkeys, polices) étaient rangées en dépendances de développement : ni `npm audit`
  ni la liste stricte des licences ne les voyaient. Elles sont désormais de
  production : 135 paquets de production vérifiés au lieu de 103. L'image n'en
  embarque pas davantage. Contre-épreuve : `dependances.test.ts` échoue sur l'ancien
  `package.json`.
- **L'image publiée (#139).** Celle qu'on vérifiait n'était pas celle qu'on publiait :
  une seconde construction partait sur le registre. Désormais l'image publiée est
  reprise par son empreinte et revérifiée (démarrage, Trivy) avant de recevoir
  `latest`. Constaté sur la publication de 17 h 57 : la revérification a tourné, et
  `latest` désigne exactement l'empreinte vérifiée.

**Constaté le 26 octobre** : le contrôle du lundi a tourné à 12 h 10 (heure de Paris), sur
le commit `68c057d`, et ses trois jobs (contrôle externe, image publiée, ZAP sur le site
public) sont **verts**. L'image qu'il a examinée est celle qui tourne en ligne (révision
`68c057d`, construite le 20 octobre), qui contient fastify 5.12.7. Seul le verdict des
trois jobs est constaté, pas le détail de chaque alerte.

**Reste à constater** :
- qu'une copie de la base sur le NAS, prise après le redéploiement, ne contient plus
  l'adresse d'un compte effacé : vérifié par les tests, pas encore sur un vrai fichier.

### Les contrôles automatiques (12 octobre 2026)

Le tableau du haut regarde le site **de l'extérieur**. Ceux-ci regardent **de
l'intérieur** : l'image, l'application démarrée, le code, les dépendances. Tous
gratuits, tous dans GitHub Actions ou une application GitHub, aucun secret.

| Contrôleur | Où | Quand | Ce qui bloque | Mesuré le 12/10 |
|---|---|---|---|---|
| **Trivy** 0.69.3 | `release.yml` (job *docker*) ; `securite.yml` (job *image publiée*) | Avant chaque publication d'image, PR comprises ; chaque lundi sur `latest` | Une faille **critique** déjà corrigée en amont, ou un secret dans l'image, quelle que soit sa gravité (depuis le 18/10) : **l'image n'est pas publiée** ; sur `main`, l'image publiée est revérifiée par son empreinte avant de recevoir `latest` (depuis le 18/10) | 0 critique corrigeable ; vert sur la PR #58 et sur `main` |
| **OWASP ZAP** 2.17.0, passif | `zap.yml` ; plan `.github/zap/plan.yaml` | Chaque PR qui touche l'appli, chaque fusion, chaque lundi | Une alerte **moyenne ou haute** non déclarée faux positif (avec sa raison) dans le plan | 58 adresses ; 0 haute ; 0 moyenne réelle ; vert sur la PR #59 et sur `main` |
| **Opengrep** v1.30.1 | `opengrep.yml` | Chaque PR, chaque fusion | Une trouvaille de niveau **ERROR** | 0 ERROR, 28 avertissements lus ; vert sur la PR #60 et sur `main` |
| **Socket** | Application GitHub, réglée par `socket.yml` | Chaque PR qui touche une dépendance ; rapport à chaque fusion | Contrôle « Socket Security » sur la PR (paquet malveillant, script d'installation, accès réseau inattendu, nom imité…) | Rapport de projet vert sur `main` (12/10) |
| CodeQL | Configuration par défaut de GitHub | Chaque PR | Une alerte | 0 alerte ouverte |
| `npm audit`, licences | `ci.yml` | Chaque PR | Une faille élevée ; une licence hors liste | 0 ; licences conformes |
| Aucune requête tierce | `ci.yml` (job *aucune requête tierce*), `scripts/e2e-tiers.mjs` | Chaque PR | Une requête vers un autre domaine, une violation de la CSP, un cookie étranger | 193 requêtes, toutes vers l'aérodrome ; un cookie, le nôtre (remesuré le 27/12 ; 194 jusque-là) |
| Mise en page | `ci.yml` (job *mise en page*), `scripts/e2e-mise-en-page.mjs` | Chaque PR | Sur PC, l'album déborde d'un écran ou une page sort de sa case ; sur téléphone, la page défile sur le côté | Album en 868 px pour 900 ; 10 timbres par rangée sur PC, 3 sur téléphone (remesuré le 27/12, l'album compte 76 pages ; 656 px et 8 par rangée le 14/10) |
| Accessibilité | `ci.yml` (job *accessibilité*), `scripts/e2e-accessibilite.mjs` (axe-core 4.14.1) | Chaque PR | Une infraction aux règles WCAG 2.0, 2.1 ou 2.2 de niveau A ou AA, sur l'une des 10 pages ou des 2 états mesurés, dans l'une des deux langues, sur PC ou téléphone, en thème clair ou sombre | 96 mesures, 0 infraction, 2 304 règles satisfaites ; 104 points laissés à l'œil humain (remesuré le 27/12 ; 2 272 règles jusque-là) |

**Ce que ZAP a relevé, et pourquoi ce n'est pas un défaut :**

| Alerte | Niveau | Verdict |
|---|---|---|
| Absence de jeton anti-CSRF (`/aerodrome`) | Moyen | Faux positif : c'est un `<form method="dialog">`, qui ferme une boîte de dialogue dans la page et n'envoie rien. Les vrais envois passent par l'API, qui n'accepte que du JSON, avec un cookie `SameSite=Lax`. |
| Message d'erreur de débogage (`/cgu`) | Faible | Faux positif : « still under construction » est une phrase des CGU anglaises (le jeu est en essai). |
| Attribut HTML contrôlable (`/aide?lang=en`) | Info | Vérifié : seul `en` est accepté ; `?lang="zz` donne `lang="fr"`, rien n'est recopié. |
| Commentaire « suspect » dans le JavaScript | Info | Le mot « User » dans le code minifié. |
| « ZAP errors logged » (2) | Indication | Reproduit en local le 14/10, ce ne sont pas des défauts du site : « pas de vérification des mises à jour depuis plus de 3 mois » (voulu : ZAP tourne en `-silent`, version épinglée) et « impossible de créer un profil Firefox » (l'intégration navigateur de ZAP, qu'on n'utilise pas). Depuis le 14/10, le journal de ZAP part avec les rapports et ses erreurs s'affichent dans le résumé du job. |

Contre-épreuve : sans les deux déclarations de faux positifs, le plan échoue
bien. Le garde-fou mord.

**Ce qu'Opengrep a relevé.** Premier passage, toutes règles : 150 trouvailles,
dont 2 ERROR. 105 venaient de trois familles de règles qui ne concernent pas ce
code, écartées dans le workflow avec leur raison : jQuery (il n'y en a pas : `$`
y est un raccourci pour `getElementById`), React/i18next (le dictionnaire est
maison), `replaceAll` « non portable » (Node 22 et les navigateurs actuels
l'ont). Les 2 ERROR étaient une seule ligne : `i18n.ts`, l'unique écriture HTML
du client, depuis le dictionnaire embarqué et par la politique Trusted Types —
voulue, annotée. Les 28 restantes ont été lues : gabarits d'e-mails (chaque
valeur échappée), gabarits de construction, images Docker non épinglées par
empreinte (suivi par Dependabot ; épinglage prévu).

**Les machines de la CI, figées elles aussi.** Depuis le 14 octobre, chaque job tourne sur une image nommée, plus sur `ubuntu-latest` : GitHub fait passer `latest` à Ubuntu 26 à partir du 19 octobre, et plusieurs contrôles s'appuient sur ce que l'image fournit (Chrome pour les parcours, Java pour ZAP). **Le 18 octobre**, les dix-huit jobs passent de `ubuntu-24.04` à `ubuntu-26.04`, dans une PR dédiée, un jour avant la bascule de `latest` : l'image 26.04 est servie par GitHub depuis le 17 septembre (Chrome, Java 11 à 25, Docker fournis), et la CI entière l'a essayée sur cette PR avant la fusion.

**La chaîne d'approvisionnement des contrôleurs eux-mêmes.** En mars 2026, l'action
GitHub de Trivy a été compromise (étiquettes réécrites) et le binaire 0.69.4
piégé. D'où la règle suivie ici, pour les quatre : aucune action tierce ; le
binaire officiel, pris dans la release du projet, **d'une version qui a quelques
semaines de recul**, et son **empreinte SHA-256** inscrite dans le workflow et
vérifiée à chaque exécution (Trivy : fichier de sommes de la release ; ZAP :
`ZapVersions.xml` du projet ; Opengrep : signature Sigstore vérifiée avant
épinglage). Les règles d'Opengrep sont épinglées par commit. Dependabot ne met
pas ces versions à jour : on les change à la main, avec la même vérification.

### Ce que le contrôle hebdomadaire vérifie tout seul

`.github/workflows/securite.yml` (lundi 07 h 17 à Paris, et à la demande dans
l'onglet Actions) lance `node scripts/securite-check.mjs altiplume.com --strict` :
Observatory (note et tests échoués), SSL Labs (note, protocoles), DNS (SPF,
DKIM, DMARC, CAA, adresses, MX), les en-têtes réellement servis, la redirection
HTTP → HTTPS, l'absence de cookie à l'accueil. Il doit échouer tant qu'un point est
sous l'attendu — premier passage le 11 octobre à 17 h 03 : **vert**. Jusqu'au 18 octobre,
il ne pouvait pas échouer (voir le bilan du 18 octobre) ; le premier passage qui le
peut est celui du lundi 19 octobre (le lundi tombe le 19, pas le 20 : une erreur de
date, corrigée le 20 octobre). Constaté : il a tourné ce jour-là à 12 h 49 (heure de
Paris), sur le commit `531879f`, avec ses trois jobs (contrôle externe, image publiée,
ZAP sur le site public) sur Ubuntu 26.04, et il est **vert**. Il est le premier
capable d'échouer et le premier sur Ubuntu 26. Le détail de chaque alerte n'a pas été
relu ce jour-là : seul le verdict des trois jobs est constaté.

**Constaté le 7 novembre 2026 : le contrôle externe et ZAP ont échoué, arrêtés avant
le jeu.** Lancé à la main à 18 h 53 UTC sur le commit `4ff257d`, le contrôle de sécurité
a reçu des **403** là où le jeu répond 401, 404 ou 200 (le serveur ne répond jamais 403 à
ces adresses : code relu), et des en-têtes qui ne sont pas les nôtres à l'accueil (plus de
CSP ni de HSTS). Le contrôle de l'image (Trivy) est resté vert. Relu depuis un autre
réseau le même jour, le site répond comme prévu, avec ses en-têtes. L'analyse de Cloudflare
sur les 24 dernières heures compte **78 défis du « Bot Fight Mode »** et 2 pages de
l'« AI Labyrinth » : c'est la piste, mais **le lien avec cette exécution reste à constater**
(Cloudflare → Sécurité → Événements, à 18 h 53 UTC). Le contrôle dit désormais « défi de
Cloudflare » au lieu de conseiller un redéploiement qui n'y changerait rien.

**Constaté le 8 novembre 2026 : c'est un défi de Cloudflare.** Lancé à la main à 00 h 53
UTC sur le commit `db8e4f2`, le contrôle externe a reçu à l'accueil un **403** portant
`cf-mitigated : challenge` : Cloudflare a présenté un défi anti-robot à la machine de
GitHub, et le jeu n'a pas reçu la demande. ZAP a reçu des 403 aux mêmes adresses
que la veille. Les onze autres points du contrôle externe et Trivy sont verts. Le premier
passage arrêté ainsi est celui du lundi 2 novembre (le dernier vert, celui du 26 octobre).
**Reste à constater** : le service de Cloudflare qui pose ce défi (Sécurité → Événements),
le « Bot Fight Mode » restant la piste.

**Décision de l'auteur, le 8 novembre 2026 : le « Bot Fight Mode » reste actif**, et le
rouge qu'il provoque chaque lundi est **attendu**. Sur l'offre gratuite de Cloudflare, ce
réglage ne connaît pas d'exception : on le garde pour tout le site ou on le coupe pour tout
le site. Le garder continue de défier les robots connus ; le prix est que, chaque lundi, deux points ne
sont plus vérifiés depuis GitHub :

- les **en-têtes servis**, comparés un à un à `security.ts` (la note d'Observatory, prise
  depuis le réseau de Mozilla, continue, elle, de les noter chaque lundi) ;
- **ZAP contre le site public** (ZAP contre l'image démarrée, `zap.yml`, continue à chaque
  PR, à chaque fusion et chaque lundi).

Comment lire le passage du lundi :

| Ce que montre le résumé | Ce que c'est |
|---|---|
| *contrôle externe* rouge, avec **une seule** ligne ✗ : « En-têtes servis — non vérifiés : défi de Cloudflare » | **normal** (le défi) |
| *zap (altiplume.com)* rouge, avec des « Received : 403 » et « status code returned : 403 » dans le journal | **normal** (le défi) |
| toute **autre** ligne ✗ du contrôle externe | un vrai écart : suivre sa colonne « À faire » |
| *image publiée (Trivy)* rouge | un vrai écart, jamais lié au défi |
| ZAP qui va au bout et signale une alerte | un vrai écart : le lire, comme sur l'image |

Si l'auteur coupe un jour ce réglage, le premier passage vert qui suit se date ici.

**Constaté le 15 décembre 2026 : le contrôle du lundi est de nouveau vert, et il va
jusqu'au jeu.** Lu dans GitHub Actions ce jour-là : le dernier passage rouge est celui du
lundi 16 novembre (contrôle externe et ZAP sur le site public rouges, Trivy vert) ; le
premier passage vert est celui du 17 novembre, lancé à la main à 8 h 19 (heure de Paris)
sur le commit `568f3a8` ; les quatre lundis suivants (23 et 30 novembre, 7 et 14
décembre) sont verts, trois jobs sur trois. Le passage du 14 décembre, parti à 23 h 45
(heure de Paris — GitHub l'a lancé en retard) sur le commit `861eb32`, n'a pas rencontré
le défi : les onze points du contrôle externe sont ✓, dont « En-têtes servis — tous
présents » et la version en ligne (`861eb32`, celle de `main`) ; ZAP a visité le site
public (58 adresses) et rend un verdict vert ; Trivy est vert. Les deux points que la
décision du 8 novembre disait « plus vérifiés depuis GitHub » le sont donc de nouveau.
**Reste à constater** : ce qui a changé le 17 novembre — le réglage « Bot Fight Mode »
n'a pas été relu dans Cloudflare (Sécurité → Bots). Tant que ce n'est pas lu, le tableau
ci-dessus reste le mode d'emploi si un lundi rouge revient.

**Constaté le 22 décembre 2026 : le défi est revenu le lundi 21.** Le passage du 21
décembre, parti à 14 h 03 (heure de Paris) sur le commit `e95c7c8`, est rouge sur deux
jobs, et correspond aux deux premières lignes du tableau ci-dessus : au contrôle externe,
une seule ligne ✗, « En-têtes servis — non vérifiés : défi de Cloudflare », les dix autres
points ✓ ; ZAP contre le site public a reçu des 403. Trivy est vert. Relu le 22 décembre à
14 h 36 UTC depuis un autre réseau que celui de GitHub : en-têtes servis tous présents,
aucun cookie à l'accueil, redirection vers HTTPS (les quatre points qui passent par un
service tiers n'ont pas pu être mesurés de là). **Reste à constater** : pourquoi le défi
n'est pas présenté à tous les passages (Cloudflare, Sécurité → Bots et Événements).

**Constaté le 28 décembre 2026 : le défi encore, le lundi 28.** Le passage du 28
décembre, parti à 15 h 24 (heure de Paris — GitHub l'a lancé en retard) sur le commit
`fc6c027`, est rouge sur les deux mêmes jobs, et correspond encore aux deux premières
lignes du tableau ci-dessus : au contrôle externe, une seule ligne ✗, « En-têtes servis —
non vérifiés : défi de Cloudflare », dix points ✓, et la note de SSL Labs pas encore
rendue à cette heure-là ; ZAP contre le site public a reçu des 403. Trivy est vert. C'est
le deuxième lundi rouge de suite. Relu le même jour à 14 h 33 UTC depuis un autre réseau
que celui de GitHub : en-têtes servis tous présents, aucun cookie à l'accueil, redirection
vers HTTPS (les quatre points qui passent par un service tiers n'ont pas pu être mesurés
de là). **Reste à constater**, inchangé : pourquoi le défi n'est pas présenté à tous les
passages.

securityheaders.com et l'évaluateur CSP n'ont pas d'API : ils se relancent à la
main.

### Les réglages faits à la main le 11 octobre (Cloudflare, gratuits)

Faits le 11 octobre : HTTPS forcé, TLS 1.2 au minimum, SPF, DMARC et CAA. Le mode
opératoire complet, à jour et refaisable sur un autre domaine, est le chapitre
[Cloudflare, pas à pas](#cloudflare-pas-à-pas) ci-dessous.

## Cloudflare, pas à pas

Tout ce qui se règle chez Cloudflare pour qu'un domaine serve un jeu hébergé sur un NAS
domestique, **sans ouvrir aucun port** : du domaine acheté au prix coûtant jusqu'à la
coexistence avec un second projet sous un sous-domaine. Les valeurs secrètes (jeton du
tunnel, clés) n'apparaissent nulle part ici : elles vivent dans le fichier `.env` de
chaque projet, sur le NAS, et dans le gestionnaire de mots de passe de l'auteur. Les
noms de menus sont ceux de l'interface d'octobre 2026 ; ils bougent parfois, la logique
reste.

> **`<nom-de-domaine>`** : à remplacer partout par votre domaine. Pour l'instance de
> l'auteur, c'est `altiplume.com`.

### 1. Le domaine (environ 10 € par an)

1. Créer un compte Cloudflare (gratuit) : mot de passe unique, tiré du gestionnaire de
   mots de passe, et **vérification en deux étapes** (application ou clé de sécurité).
   Ce compte tient le domaine, le DNS, le certificat et le tunnel : c'est la clé de tout.
2. **Domain Registration → Register Domains** : chercher le nom, acheter le `.com`.
   Cloudflare le vend **au prix coûtant** (environ 10 € par an, sans marge, renouvelé au
   même prix) ; les coordonnées du titulaire sont masquées dans l'annuaire public.
   Laisser le **renouvellement automatique** activé : un domaine qui expire, c'est le jeu
   et le courrier qui s'arrêtent, et le nom qui peut partir.
3. Garder le plan **Free** sur le domaine. Rien d'autre n'est payant ici.

Le tunnel exige que le DNS soit chez Cloudflare ; acheter le domaine au même endroit
évite tout transfert.

### 2. Les réglages de la zone (gratuits)

1. **SSL/TLS → Edge Certificates** :
   - **Always Use HTTPS : On** ;
   - **Minimum TLS Version : TLS 1.2** ;
   - **TLS 1.3** : laissé actif (par défaut) ;
   - **Universal SSL : ne jamais le désactiver.** Le certificat couvre le domaine et ses
     sous-domaines d'un niveau. Le jeu demande aux navigateurs de ne plus jamais revenir
     au HTTP, sous-domaines compris (HSTS, `includeSubDomains; preload`, envoyé par le jeu
     lui-même) : sans certificat, le domaine et tous ses sous-domaines deviendraient
     inaccessibles, sans moyen pour le visiteur de passer outre.
2. **DNS → Settings → DNSSEC : activé** (fait le 16 octobre 2026). Le domaine étant
   enregistré chez Cloudflare, il n'y a rien à recopier chez un autre registrar.
3. **DNS → Records → CAA** : seules ces autorités peuvent émettre un certificat pour le
   domaine, en `issue` et en `issuewild` : `letsencrypt.org`, `pki.goog`,
   `digicert.com`, `ssl.com` (celles qu'utilise Cloudflare). Les sous-domaines en héritent.

### 3. Le tunnel : le NAS sort, rien n'entre

1. **Zero Trust → Networks → Tunnels → Create a tunnel**, type **Cloudflared**, un nom
   par projet (ici `nas-altiplume`).
2. Cloudflare propose une commande d'installation : ne pas la lancer. N'en garder que le
   **jeton** (la longue chaîne après `--token`). C'est un **secret** : il va dans le
   `.env` du projet sur le NAS (`TUNNEL_TOKEN=…`), jamais dans le dépôt ni dans une
   conversation. Le conteneur `cloudflared` du projet le lit au démarrage
   (voir [Déploiement](Deploiement)).
3. **Public Hostname** : sous-domaine vide, domaine `<nom-de-domaine>`, service **HTTP**,
   adresse `api:3000` (le nom du service dans `docker-compose.yml` ; le conteneur
   `cloudflared` le joint par le réseau privé du projet). Cloudflare crée lui-même
   l'enregistrement DNS (un CNAME *proxied*, nuage orange).
4. Côté NAS : **aucun `ports:`** dans le `docker-compose.yml`, aucune redirection dans
   la box. Le tunnel est une connexion **sortante** ; le balayage de ports le vérifie
   de l'extérieur (voir le constat du 13 octobre).
5. Contrôle : la page du tunnel affiche **Healthy** et une réplique active.
6. Si le jeton fuit : supprimer le tunnel et en créer un autre (nouveau jeton), puis
   remplacer `TUNNEL_TOKEN` dans le `.env` et redémarrer le projet.

### 4. Le courrier : recevoir et envoyer, sans serveur de mail

1. **Recevoir** (`bonjour@<nom-de-domaine>`) : **Email → Email Routing**, l'activer ;
   Cloudflare ajoute ses MX, sa clé DKIM et son SPF. Ajouter l'adresse de destination
   (la boîte personnelle, confirmée par courriel), puis une **adresse personnalisée**
   qui y renvoie.
2. **Envoyer** (les liens de connexion) : Brevo, voir [Démarrage](Demarrage), section 4.
   Ses enregistrements (deux CNAME DKIM et un TXT de vérification) se collent tels quels
   dans **DNS → Records**, avec le nuage **gris** (non *proxied*) pour les CNAME.
3. **Un seul SPF.** Un domaine ne peut avoir qu'un enregistrement SPF : celui-ci réunit
   les deux services, `v=spf1 include:spf.brevo.com include:_spf.mx.cloudflare.net -all`.
   Deux SPF séparés invalideraient les deux.
4. **DMARC** : `_dmarc` en TXT, `v=DMARC1; p=quarantine; rua=mailto:rua@dmarc.brevo.com`.
   Passer à `p=reject` quand les rapports n'ont plus montré de rejet légitime pendant une
   semaine (décision de l'auteur : pas encore).

### 5. Vérifier de l'extérieur

À refaire après chaque changement de zone, avec des outils publics et gratuits :

- **Mozilla HTTP Observatory**, **securityheaders.com**, **SSL Labs** : A+ attendu sur
  les trois (le tableau en tête de cette page) ;
- **internet.nl** : DNSSEC, IPv6, courrier (SPF, DKIM, DMARC) et HTTPS en un test ;
- **dnsviz.net** : la chaîne DNSSEC, maillon par maillon ;
- **MXToolbox** : SPF et DMARC lus comme un serveur de courrier les lit ;
- le **balayage de ports** (mode opératoire plus bas) : aucun port ouvert.

### 6. Un second projet sous un sous-domaine

Depuis le 16 octobre, un second site vit sous le domaine d'Altiplume, sur le même NAS. La
règle : **deux projets qui partagent un domaine, pas une maison.**

Mise en place :

1. **Un tunnel par projet**, chacun avec son jeton. On pourrait ajouter un *Public
   Hostname* au tunnel existant ; un tunnel séparé permet de couper ou de régénérer l'un
   sans toucher l'autre.
2. **Un projet Container Manager, un dossier et un `.env` par site** (`docker/altiplume`,
   `docker/<second-projet>`) ; chacun son réseau Docker (celui que crée son
   `docker-compose`) ; aucun `ports:` ; aucun montage du dossier ou du `.env` de l'autre.
3. **Le sous-domaine d'un seul niveau** (`second.<nom-de-domaine>`) : il est couvert par le
   certificat universel ; un deuxième niveau (`a.b.<nom-de-domaine>`) ne le serait pas.
4. **S'il n'envoie pas de courrier, le dire** : un MX nul (`0 .`), un SPF `v=spf1 -all`
   et un DMARC `v=DMARC1; p=reject;` sur le sous-domaine. Personne ne peut alors écrire
   en son nom.

Les points à vérifier :

- [ ] **HTTPS partout.** Le HSTS d'Altiplume couvre les sous-domaines : le second site
      doit répondre en HTTPS, toujours (c'est le cas derrière le tunnel).
- [ ] **Les cookies.** Un sous-domaine peut poser un cookie pour tout le domaine. Le
      cookie de session d'Altiplume porte le préfixe `__Host-` (16 octobre 2026), que
      les navigateurs refusent à un sous-domaine ; le second site n'a pas à poser de
      cookie avec `Domain=<nom-de-domaine>`, et préfixe les siens de la même façon.
- [ ] **Les en-têtes de sécurité.** Ils sont propres à chaque application : passer le
      second site à l'Observatory à part (A+ le 16 octobre).
- [ ] **Les réglages de zone sont communs.** HTTPS forcé, TLS minimum, DNSSEC, CAA,
      règles de pare-feu : un changement fait pour l'un s'applique à l'autre ; relire
      les deux sites après chaque modification.
- [ ] **La surveillance.** Un moniteur UptimeRobot par site, s'il doit être suivi.
- [ ] **Les données.** Si le second site recueille des données personnelles, il lui
      faut sa page de confidentialité, sa ligne au registre et ses sauvegardes : celles
      d'Altiplume ne le couvrent pas.
- [ ] **Les secrets.** Deux jetons de tunnel, deux `.env`, rangés séparément ; aucun
      dans un dépôt, une capture ou une conversation.

## Le référencement, sans rien exposer (16 octobre 2026)

Les moteurs de recherche ne voient que ce qu'on leur montre, et on ne leur montre que
les pages publiques : l'accueil, l'aide, le contact, les textes juridiques. Elles sont
listées dans `/sitemap.xml`, en français et en anglais (`?lang=en`), reliées par
`hreflang` pour qu'un moteur ne les compte pas en double. `/robots.txt` interdit le
reste : l'API, les sondes, l'aérodrome, le compte, et les pages de connexion (un lien
de connexion indexé serait un lien périmé affiché au monde). Ces mêmes pages portent
`noindex` dans leur en-tête : un test vérifie que les deux listes concordent. L'accueil
porte une fiche JSON-LD (un jeu, gratuit, dans le navigateur, sous AGPL) : ce sont des
données, pas un script, la CSP n'y change rien. Rien de tout cela ne dit quoi que ce
soit de plus que le menu du site.

À faire une fois, à la main : déclarer `https://altiplume.com/sitemap.xml` dans la
Google Search Console et les Bing Webmaster Tools (vérification du domaine par un
enregistrement DNS TXT chez Cloudflare, qu'on peut retirer ensuite). C'est le seul
geste qui ne se fait pas dans le dépôt.

## Modes opératoires (à la main, hors CI)

**Relancer un contrôle automatique.** Onglet *Actions* du dépôt → *ZAP*,
*Opengrep* ou *Sécurité* → *Run workflow*. Le rapport est dans le résumé du
job (et, pour ZAP, en pièce jointe : Markdown et JSON, gardés 30 jours).

**ZAP contre le site public (passif, sans attaque).** Automatique depuis le
13 octobre : job `zap-public` de `securite.yml`, chaque lundi et à la demande (*Actions* →
*Sécurité* → *Run workflow*), jamais sur une PR. Même plan et même verdict que sur
l'image (échec sur toute alerte moyenne ou haute non examinée). Une alerte propre
à Cloudflare, si elle apparaît, se lit, se justifie et se déclare dans
`.github/zap/plan.yaml`, avec sa raison. À la main, depuis un poste avec Docker
(version fixée, jamais `stable` ni `latest`) :
```
docker run --rm -t ghcr.io/zaproxy/zaproxy:2.17.0 zap-baseline.py -t https://<nom-de-domaine> -I
```

**Trivy sur l'image, à la main.** Version fixée — surtout pas `latest`, qui a
servi le binaire piégé en mars 2026 :
```
docker run --rm aquasec/trivy:0.69.3 image --severity HIGH,CRITICAL ghcr.io/regis57/altiplume:latest
```
Puis `gh attestation verify oci://ghcr.io/regis57/altiplume:latest --owner regis57`
pour vérifier que l'image vient bien du dépôt (SLSA, signé par GitHub).

**Surface réseau, depuis l'extérieur.** Ce qu'on veut savoir : de l'extérieur,
l'adresse publique de la maison laisse-t-elle entrer quelqu'un ? Attention : un
outil qui teste « l'adresse d'où l'on vient » ne vaut que s'il est lancé depuis
la maison. Depuis un téléphone en 4G, il testerait l'adresse de l'opérateur.
- *Le plus simple, depuis un ordinateur ou un téléphone **sur le Wi-Fi de la
  maison*** : [GRC ShieldsUP](https://www.grc.com/shieldsup) → *Proceed* →
  *All Service Ports* (1 056 premiers ports seulement : ajouter la sonde de ports
  personnalisés, *User Specified Custom Port Probe*, pour ce qui est au-delà, par
  exemple `5000,5001,32400`), puis *Test UPnP Exposure* (une box
  qui ouvre des ports toute seule est le piège classique). Attendu : tous les
  ports « Stealth », UPnP non exposé. Le test vient des serveurs de GRC, donc de
  l'extérieur.
- *Avec `nmap`* : relever l'adresse publique de la maison (depuis le Wi-Fi), couper
  le Wi-Fi du téléphone, puis scanner cette adresse avec une application de scan de
  ports qui accepte une adresse saisie (par exemple « Network Tools » de Hurricane
  Electric). `nmap -Pn <adresse>` doit rendre tous les ports « filtered ». À noter :
  l'adresse publique ne se range ni dans le dépôt, ni dans une PR, ni dans un secret
  de dépôt ; et si la box a une adresse IPv6, la tester aussi.
- Shodan : chercher l'adresse ; aucun service ne doit apparaître.

**Blacklight.** [themarkup.org/blacklight](https://themarkup.org/blacklight) →
`https://<nom-de-domaine>`, appareil *Mobile*, lieu *Europe* puis *Californie*. Le
résultat attendu est « 0 » partout. Le contrôle continu (`scripts/e2e-tiers.mjs`)
dit la même chose à chaque PR, sans passer par un service extérieur.

**HIBP domaine.** Ajouter `<nom-de-domaine>` dans « Domain search » (vérification
par TXT DNS ou par email), puis vérifier qu'aucune adresse n'y est associée.
Rappel : même en cas de fuite, le jeu ne stocke aucun mot de passe, et les
jetons sont des empreintes SHA-256 inutilisables telles quelles.

**Socket.** Le tableau de bord du projet est sur [socket.dev](https://socket.dev/dashboard)
(connexion avec GitHub). L'accès se retire à tout moment : GitHub → *Settings* →
*Applications* → *Installed GitHub Apps* → *Socket Security* → *Configure*.

## Un constat du 13 octobre : deux ports ouverts, et leur fermeture

Ce qui s'est passé, sans l'adresse (qui n'entre jamais dans le dépôt) :

1. **Le constat.** Premier balayage depuis la maison, vu de l'extérieur : les ports
   **80 et 443** répondaient. Une visite de l'adresse dans un navigateur a montré une page
   d'erreur « 403 » du serveur web du NAS : aucune page de connexion, aucun contenu,
   mais un service joignable depuis Internet, donc reconnaissable.
2. **Ce que ça n'était pas.** Pas le jeu : Altiplume sort par le tunnel Cloudflare et
   n'a besoin d'aucun port ouvert. Et rien n'indique d'intrusion.
3. **La correction.** Redirection des ports 80 et 443 retirée de la box et du NAS (le
   tunnel rend inutiles aussi bien la redirection que le certificat à renouveler par
   le port 80).
4. **La revérification.** Nouveau balayage, deux heures après : zéro port ouvert sur
   les 1 056 premiers, aucune réponse au ping, `TruStealth: PASSED`. Sonde sur
   les ports 5000, 5001 et 32400 (accès au NAS, service de médias à distance) : trois
   invisibles. La box n'a pas d'adresse IPv6, donc rien à tester de ce côté. Le jeu
   n'en dépend pas : il sort par le tunnel.

**La leçon.** « Aucun port ouvert » était écrit dans la conception depuis le premier
jour ; c'était une intention, pas une mesure, et la mesure l'a démentie. Désormais
elle est datée. **À refaire** : après tout changement de la box ou du NAS, et une fois
par trimestre ; le service de médias à distance reste fermé tant qu'il n'est pas
décidé de l'ouvrir.

## Un constat du 14 octobre : la sauvegarde hors du NAS

1. **Le constat.** Jusqu'à ce soir, la copie quotidienne de la base (30 copies, contrôlée à
   chaque nuit) vivait sur le NAS lui-même. Elle protège d'une erreur ou d'une base
   abîmée, pas de la perte du NAS ou de son disque. La copie hors du NAS était une
   intention, écrite dans la conception depuis le début ; ce n'était pas un fait.
2. **Ce qui a été mis en place.** Une tâche Hyper Backup, nommée `altiplume`, copie chaque
   jour à 03 h 05 (cinq minutes après la copie du jeu) sur un disque USB branché au NAS.
   La copie est **chiffrée côté client** : le mot de passe est dans le gestionnaire de
   mots de passe de l'auteur et il n'existe aucun moyen de le récupérer. Au premier jour,
   la copie ne pèse que quelques kilo-octets. Seul le dossier des sauvegardes de la base
   est copié : dans la fenêtre de la tâche, `sauvegardes` est coché, `docker` et
   `altiplume` sont en sélection partielle, `journal` est décoché. Le fichier `.env`
   (jeton du tunnel, clés) ne quitte donc pas le NAS.
3. **Ce qui a été mesuré.** Une restauration d'essai depuis la tâche, le 14 octobre : l'écran
   de fin indique « Réussi ». Une sauvegarde jamais restaurée n'est qu'une hypothèse ;
   celle-ci a été restaurée une fois.
4. **L'écart constaté.** La rotation de la tâche est en « Smart Recycle » (versions
   horaires, puis journalières, puis hebdomadaires, gardées longtemps). Or la page de
   confidentialité et le registre des traitements annoncent que les sauvegardes sont
   gardées 30 jours, et qu'un compte effacé en disparaît au plus tard 30 jours après.
   Chaque version de la copie contient déjà les trente copies de la base : en
   Smart Recycle, un compte effacé peut donc survivre des mois, voire des années, sur le
   disque USB. Entre la création de la tâche et la correction (quelques heures, sur une
   tâche vieille d'un jour), cette promesse n'était donc pas tenue pour la copie USB.
5. **La correction, faite le 14 octobre au soir.** Rotation « à partir des versions les
   plus anciennes », **3 versions** au plus, lue sur la fenêtre des paramètres de la tâche.
   Une donnée ne dépasse alors guère la durée de conservation du NAS plus 2 jours sur le
   disque, plus le ménage interne de Hyper Backup, qui n'est pas instantané. Elle s'applique à la prochaine sauvegarde
   (cette nuit, 03 h 05), qui supprime les versions en trop. **Reste à constater** : la
   liste des versions de la tâche (icône horloge) n'en compte plus que 3 au plus. Ce
   constat sera daté ici, et la page de confidentialité relue à ce moment-là.

6. **La décision de l'auteur, le même soir : la durée est de 3.** Trois copies sur le NAS
   (au lieu de trente), trois versions sur le disque USB : un compte effacé disparaît des
   sauvegardes au plus tard **6 jours** après (3 sur le NAS, puis 3 sur le disque).
   `scripts/nas-backup.sh`, la page de confidentialité (en français et en anglais), le
   registre des traitements et le manifeste disent la même chose. Contrepartie assumée :
   on ne peut revenir qu'à trois jours en arrière. Le script collé dans la tâche
   planifiée du NAS devait être recollé le soir même ; il ne l'a pas été. Le 15 au matin,
   le dossier gardait sept copies, la tâche contenait encore `GARDER=30` ; recollé et
   relu le 15 à 17 h 40. La version USB de la nuit du 15 contient encore les copies du
   11 octobre et sort de la rotation vers le 18 : d'ici là, la promesse des 6 jours n'est
   pas tenue pour elles.
7. **Constaté le 18 octobre à 3 h 06, côté NAS.** Le dossier des sauvegardes contient
   **trois copies**, et trois seulement : celles des 16, 17 et 18 octobre, prises à
   3 h 00 (284, 292 et 300 Ko). Les copies du 11 au 15 sont sorties de la rotation. La
   promesse des trois copies sur le NAS est tenue, mesurée après trois exécutions de la
   tâche corrigée. Côté disque USB, le nombre de versions **reste à constater** (point 5).
8. **Constaté le 20 et le 31 octobre, côté disque USB : quatre versions.** La liste des
   versions de la tâche en compte **4** les deux fois (du 17 au 20 octobre, puis du 28 au
   31), toutes réussies, alors que la rotation est réglée sur 3 (relu le 20 octobre sur la
   fenêtre des paramètres). Hyper Backup garde donc une version de plus que le réglage. La
   promesse des 6 jours n'était pas tenue de un jour pour la copie USB. **Décision de
   l'auteur, le 31 octobre : on garde quatre versions**, et la promesse devient **7 jours
   au plus** (3 sur le NAS, puis 4 sur le disque) : la page de confidentialité (en français
   et en anglais), le registre des traitements, le mode opératoire et les consignes du
   dépôt le disent depuis le même jour. Le point 5 est levé.

**La leçon.** Une copie qui n'a jamais été restaurée et une durée de conservation qu'on
ne relit pas après l'avoir réglée sont deux intentions de plus. Désormais : la restauration
d'essai est refaite **chaque trimestre** (date notée dans [Déploiement](Deploiement)), et
toute modification de la rotation se relit contre la page de confidentialité.

## Remettre une copie en place (27 décembre 2026)

1. **Le constat.** Remettre une copie en place demandait un terminal sur le NAS, que
   l'auteur n'utilise pas : le jour d'une base abîmée, la sauvegarde n'aurait pas suffi. Et
   le mode opératoire disait qu'un compte effacé depuis la copie reviendrait, sans qu'on
   puisse savoir lequel. C'était faux : le journal d'audit garde 90 jours le numéro d'un
   compte effacé, sans nom ni adresse.
2. **Ce qui a été mis en place.** Une tâche du NAS, `scripts/nas-restaurer.sh` (voir
   [Déploiement](Deploiement)). Telle quelle, elle ne fait qu'un essai : le jeu démarre sur
   la copie, dans un conteneur à part, sans réseau, donc sans pouvoir écrire à personne.
   Elle ne remplace la base que si l'auteur y a écrit la date du jour, et une seule fois.
3. **Ce qui ne revient pas.** Un compte effacé depuis la copie est effacé de nouveau, et son
   adresse n'est plus dans le fichier. Un appareil déconnecté ou une passkey retirée depuis
   ne reviennent pas non plus. Une limite, dite par la tâche elle-même : tout cela se lit
   dans la base remplacée. Si elle est illisible, ou si le jeu est reparti d'une base vide,
   ce qui a été retiré depuis la copie peut revenir.
4. **Ce qui a été mesuré.** `scripts/verifier-restauration.sh` joue les deux scripts du NAS
   avec l'image du jeu : sauvegarde, essai, tâche lancée deux fois, copie abîmée refusée,
   retour à la base d'avant si le jeu ne repart pas, copie remise en place, retour en arrière,
   base du jeu abîmée, NAS neuf. Dix-neuf défauts introduits exprès dans le script ont tous été
   vus. Une image qui ne sait pas remettre sa propre sauvegarde en place n'est pas publiée.
5. **Ce que le NAS a refusé, le jour même.** Le Planificateur de tâches n'accepte pas plus de
   8 192 caractères, et le script en comptait 10 663 : la tâche n'a pas pu être créée. Rien ne
   vérifiait cette limite. Le code qui échange les bases est passé dans l'image du jeu, où il
   est contrôlé comme le reste du serveur ; le script collé tient de nouveau dans la limite, et un
   test refuse désormais tout script du NAS trop long.
6. **Ce que le premier essai a montré.** Créée le même jour, la tâche s'est arrêtée au bout de
   trois secondes, sans toucher au jeu : le Docker du NAS n'a pas suivi le réglage qui ouvre à
   tous le dossier provisoire de l'essai, et le jeu ne pouvait pas y écrire. Ce dossier est
   maintenant donné à l'utilisateur du jeu, et la vérification joue aussi ce cas.
7. **Constaté le 27 décembre 2026, à 14 h 29** : avec ce réglage, l'essai réussit sur le NAS, en
   dix secondes. Le jeu a démarré sur la copie de la nuit ; joueurs, compagnies et dernier
   départ y sont les mêmes que dans le jeu en service, qui n'a pas été touché.
8. **Reste à constater** : un vrai remplacement de la base sur le NAS. Il n'est joué que par la
   vérification, avec chaque image, avant sa publication.

## La revue du 28 décembre 2026 : dix-huit attaques connues

Le serveur a été relu et éprouvé, sur une copie locale, contre dix-huit attaques connues des
sites web. **Aucune n'a ouvert un compte ni montré les données d'un joueur.** Cinq points ont
été resserrés ; ils sont décrits ici **après** leur correction (PR #230, fusionnée et redéployée
le même jour ; `/v1/version` affichait `1c9f17dacdfe`).

- **Redirection vers HTTPS** : elle ne mène que vers l'adresse du site écrite dans la
  configuration, quoi que dise la requête.
- **Limite de débit** : elle compte par route, et compte aussi les adresses inconnues.
- **Réponses de l'API** : aucune ne se garde dans un cache, sauf celles dont la route le permet.
  Lu en ligne le même jour : `/v1/account` répond `no-store`.
- **Demande de connexion** : la réponse part après un même délai, que l'adresse soit inscrite ou
  non.
- **Pseudonymes** : sont refusés ceux qui ne se voient pas, ceux qui mêlent dans un même mot des
  alphabets qui se ressemblent, et ceux qui se lisent comme un nom réservé.

| Attaque | Ce qui la tient |
|---|---|
| Rafales HTTP/2 (*Rapid Reset*) | Elles s'arrêtent chez Cloudflare ; limite de débit derrière |
| Lien ou code rejoué | Un lien, un défi ou un code ne sert qu'une fois ; testé |
| Expression régulière qui gèle le serveur | Entrées courtes et bornées, expressions simples |
| Requête glissée dans une autre | Lecture stricte par Node, seule entrée par le tunnel ; **relu, pas éprouvé en réel** |
| Cache empoisonné, adresse falsifiée, pseudonyme trompeur, délai bavard | Les cinq points ci-dessus ; testés |
| Données d'un autre joueur | Chaque lecture et chaque écriture est filtrée par compagnie ou par compte |
| Jetons devinables | Générateur cryptographique de Node ; le hasard du jeu ne sert jamais à un jeton |
| Prototype d'objet visé, modèle injecté | Corps refusé ; aucun moteur de modèles, courriels échappés |
| SAML, GraphQL, JWT de session, chiffrement CBC, XML reçu, WebSocket | Sans objet : rien de tout cela n'est utilisé |

`packages/server/test/attaques.test.ts` rejoue les cinq points à chaque PR, avec le lien rejoué
et le prototype d'objet.

## Avant la v1.0 (27 décembre 2026)

**Décision de l'auteur, le 27 décembre 2026 : le jeu reste en essai.** Tout ce que la v1.0
demande est dans le jeu, mais « 1.0 » veut dire qu'il sort d'essai, et cela se constate
(voir la feuille de route, § 16 de la [Conception](Conception)). L'auteur joue d'abord,
quelques jours ou quelques semaines, puis confirme la v1.0, ou non.

| Ce qu'il faut avoir constaté | Où on en est le 27 décembre |
|---|---|
| Aucune infraction WCAG 2.2 A ou AA, vue par les outils | ✅ à chaque PR sur dix pages, à la main sur les trois autres |
| Le jeu au lecteur d'écran et au clavier seul, avec des personnes concernées | **reste à constater** |
| Une partie entière où le jeu fait ce qu'il annonce, jouée par le robot du dépôt | ✅ à chaque PR (`scripts/partie.mjs`) |
| La même chose, vue par une personne qui joue | **reste à constater** : l'auteur s'y met |
| Une copie de la base se remet en place | ✅ à chaque image ; sur le NAS, l'essai a réussi, le vrai remplacement reste à constater |

## La supervision (15 octobre 2026)

Jusqu'ici, la supervision était « plus tard ». Elle existe, en petit. **UptimeRobot** (offre
gratuite) interroge toutes les 5 minutes, de l'extérieur, deux adresses publiques : la page
d'accueil et `/v1/version` (qui prouve que le jeu lui-même tourne, pas seulement le tunnel).
Une page de statut publique les montre ; elle n'affiche que ces deux noms et leur état :
aucune adresse de l'auteur, aucun courriel, aucune donnée de joueur. Le service ne reçoit
rien d'autre que ce qu'un visiteur peut lire.

Autour, l'auteur est déjà prévenu par ses propres moyens : DSM si une tâche échoue,
l'onduleur en cas de coupure de courant. **Reste à constater** : une alerte réelle d'UptimeRobot
(les moniteurs sont verts, aucune panne n'est encore arrivée), et un courriel de test de
DSM, pour que ces alertes ne soient pas des intentions de plus.

## Ce qui a été écarté, et pourquoi

**OSV-Scanner** (Google). Écarté le 13 octobre : il ne dirait rien que les trois
contrôles déjà en place ne disent pas. Il lit `package-lock.json` et compare à la
base OSV, qui rassemble pour npm les mêmes avis de sécurité que ceux de GitHub, déjà
lus par `npm audit` (à chaque PR — y compris, depuis le 18 octobre, les
bibliothèques envoyées aux navigateurs, qu'il ne voyait pas avant) ; Trivy relit les dépendances de l'image
elle-même, chaque semaine ; Socket regarde ce que font les paquets, ce qu'aucune
base d'avis ne voit. Un quatrième lecteur des mêmes avis ne trouverait pas plus,
demanderait un binaire de plus à épingler et à tenir à jour, et ferait échouer la CI
deux fois pour la même cause. À reconsidérer le jour où le projet embarquerait autre
chose que du npm.

**Une alarme de sauvegarde** (signal à la fin du script, service Healthchecks.io).
Écartée le 15 octobre : le script sait la faire (voir [Déploiement](Deploiement)), mais
l'auteur ne l'active pas. Une tâche qui échoue est déjà signalée par DSM, une coupure par
l'onduleur, un site muet par UptimeRobot. Le seul cas non couvert est une tâche désactivée
par erreur alors que le site tourne ; le test de restauration trimestriel le verrait en
trois mois au pire, pour une copie de trois jours. Un compte de plus chez un tiers, pour ce
seul cas, ne valait pas son entretien. À reconsidérer si la sauvegarde cessait un jour
d'être simplement une copie de la base.

## Ce que le code garantit, indépendamment des outils

- Aucun port ouvert : le NAS sort vers Cloudflare par un tunnel ; rien n'entre.
- Pas de mot de passe ; jetons stockés en empreinte ; sessions `HttpOnly`,
  `Secure`, `SameSite=Lax`, et les écritures n'acceptent que du JSON (anti-CSRF).
- Le cookie de session porte le préfixe `__Host-` (depuis le 16 octobre 2026) : un
  autre site vit désormais sous `*.altiplume.com`, et un sous-domaine peut déposer un
  cookie pour tout le domaine. Le navigateur refuse un cookie `__Host-` qui ne vient
  pas du nom exact, en HTTPS, sans `Domain` : aucun sous-domaine ne peut poser une
  fausse session. Il ne peut pas non plus écrire à la place d'un joueur : les écritures
  sont en JSON, et le navigateur bloque ces requêtes faute d'autorisation CORS.
- CSP `default-src 'none'` sans inline, Trusted Types exigés : une XSS n'aurait
  ni script à exécuter ni puits d'injection à atteindre.
- COOP/COEP/CORP : le document est isolé des autres origines ; aucune ressource
  tierce, donc aucune requête tierce (vie privée par construction) — sauf, depuis le
  17/11/2026, le compteur de visites sans cookie de Cloudflare, que Cloudflare insère
  lui-même dans les pages : seule origine extérieure admise par la CSP.
- Schémas AJV stricts sur chaque entrée, limitation de débit sur chaque action —
  deux compteurs par personne depuis le 12/10 : 120 requêtes par minute sur l'API,
  600 sur les pages et leurs fichiers ; la clé est une empreinte de l'adresse, salée
  au démarrage, gardée en mémoire seulement, et depuis le 18/10 c'est l'adresse
  transmise par Cloudflare —, journal d'audit sans donnée personnelle.
- Depuis le 18/10 : le journal technique écrit le chemin des requêtes sans ce qui suit
  « ? » ; à l'inscription et à la connexion, la réponse ne dépend pas de ce que le
  serveur sait de l'adresse saisie ; les notifications ne partent que vers les services
  de notification des navigateurs ; la base écrase ce qu'elle efface et se récrit à
  chaque démarrage.
- Depuis le 18/10 aussi : 250 liens de connexion par jour au plus, dont 150
  inscriptions, et la limite de débit compte une adresse IPv6 par bloc /64 ; le code
  envoyé aux navigateurs est audité comme de la production ; l'image qui reçoit
  `latest` est celle qui a été vérifiée, reprise par son empreinte.
- Le formulaire de contact n'est pas un relais : le destinataire vient de la
  configuration du serveur, jamais du navigateur ; rien n'est écrit en base (donc
  aucune injection SQL possible — il n'y a pas de requête) ; sujet et adresse sont
  nettoyés de tout caractère de contrôle, le message est échappé dans la version
  HTML du courriel ; champ-piège, délai minimum de rédaction et trois envois par
  heure et par adresse IP tiennent les robots à distance, sans captcha ni tiers.
- Dépendances auditées (npm audit, Socket), licences contrôlées, code relu
  (CodeQL, Opengrep), application visitée (ZAP), image scannée (Trivy) et
  attestée : à chaque PR. L'image finale n'embarque ni npm ni aucun autre
  gestionnaire de paquets, et ne publie pas si Trivy y trouve une faille
  critique corrigeable.
