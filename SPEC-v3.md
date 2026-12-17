# Idle Mart — spécification v3 (d'après les prompts Rezona d'Alexandre)

Source : captures de l'historique de prompts Rezona transmises le 2026-12-15.
Ce document extrait les règles d'origine et signale où la v2.1.1 divergeait.
**Implémenté en v3 le 2026-12-15** avec les chiffres proposés ci-dessous,
à confirmer en playtest.

## Les règles d'origine

### Franchise et spécialisation

- La spécialisation se choisit **après la création d'une nouvelle franchise**
  (donc au début du run, pas en cours de route).
- Le joueur peut choisir de **ne pas se spécialiser** : il ne gagnera
  simplement pas de variante à la fin de la franchise actuelle.
- Se spécialiser, c'est sacrifier sa progression pour un produit (ex. le
  jambon) : **sa valeur augmente légèrement, celle des autres produits chute
  fortement** pendant la franchise.
- Une fois un **objectif de revenus** atteint, le joueur **valide le
  prestige** et obtient définitivement la version **Signature** du produit
  spécialisé, variante améliorée permanente.
- Les prochaines spécialisations débloquent d'autres produits Signature.
  Chaque acquisition reste disponible lors des franchises et des futurs
  resets.
- Bonus de revenus **×2 à 10 unités, un autre à 100, puis 1000**, etc.
- La relance pour gagner le multiplicateur de prix de vente est possible dès
  **1 unité du dernier article**, mais le gain est alors trop faible pour
  être rentable.

### Maîtrises et fin de partie

- **Maîtriser un type de magasin = tous ses produits Signature débloqués**
  (10/10). Pas de menu d'achat de produits : la maîtrise est un état, pas
  une monnaie.
- « Terminer le jeu » = débloquer **tous les produits premium** (les
  50 versions Signature).
- L'**arbre de compétences est caché** jusqu'à ce que le joueur maîtrise
  tous les types de magasin.
- Une fois toutes les maîtrises obtenues, le joueur peut **sacrifier ses
  boutiques** : repartir de zéro avec **1 point de compétence** à dépenser
  dans l'arbre.
- Le sacrifice **réinitialise les maîtrises** (donc les collections
  Signature), et le joueur **choisit l'ordre** dans lequel il dépense ses
  points.
- Chaque point de compétence **non dépensé** octroie **+10 % dans les bonus
  d'arbre déjà débloqués** : thésauriser ou dépenser est un vrai choix.

### Principe de progression

- La progression ne doit pas être trop frustrante pour quelqu'un qui
  découvre le jeu (contrairement à Faucon Idle, volontairement dur).
  Simulation du 2026-12-15 : première Signature en ~1 min 30, maîtrise
  d'un type en ~2,6 h en enchaînant les articles dans l'ordre. Le
  coefficient d'objectif est donc gardé à 100x le prix de base.

### Interface

- Afficher les **bonus réels** (effectifs) sur l'arbre de compétences et
  l'interface principale, au lieu des valeurs de base.
- Interface propre pour un joueur lambda, **aucune fonctionnalité admin**.

## Divergences de la v2.1.1 en ligne

| Sujet | v2.1.1 actuelle | Règle d'origine |
|---|---|---|
| Signature | sacrifier le multiplicateur vibe ×2, choisir un article | spécialiser un produit en début de franchise, atteindre un objectif de revenus, valider le prestige |
| Spécialisation | avantage de type actif à 10/10 signatures | choix de produit par franchise, bonus léger / malus fort sur les autres, refus possible |
| Maîtrises | niveaux permanents +15 %/+3 % gagnés par relance | état binaire : type maîtrisé à 10/10 Signature |
| Arbre de compétences | absent | caché jusqu'aux 5 maîtrises, sacrifice des boutiques contre 1 point, points non dépensés +10 % |
| Avantages de type | inventés (coûts −5 %, clic ×2…) | absents des prompts d'origine |

## Implémentation v3 (chiffres retenus, à confirmer en playtest)

### Boucle franchise

1. Nouvelle franchise : choix du type de magasin, puis choix de la
   spécialisation parmi les produits **non encore Signature** du type, ou
   « aucune spécialisation ».
2. Pendant la franchise : produit spécialisé **+25 %** de valeur, autres
   produits **×0,2**. (À valider : « légèrement » / « fortement ».)
3. Objectif de revenus : revenus cumulés du produit spécialisé pendant la
   franchise ≥ **100 × son prix de base** (de 1 000 € pour le premier
   article à 85 Md€ pour le SKU du haut). Barre de progression affichée.
   (À valider : assiette et coefficient.)
4. Objectif atteint : bouton « Valider le prestige » → le produit devient
   Signature définitivement (**prix de vente ×4**, comme en v2), la
   franchise se termine et une nouvelle commence. Le multiplicateur vibe
   gagné à la relance suit la règle actuelle (+0,07 par article du haut).
5. Sans spécialisation, la franchise se termine par une relance classique,
   sans variante gagnée.

### Maîtrises et arbre

- Type maîtrisé à 10/10 Signature ; les niveaux de maîtrise et les
  avantages de type de la v2 disparaissent.
- Les 5 types maîtrisés révèlent l'arbre de compétences et le bouton
  « Sacrifier ses boutiques » : reset des signatures, du vibe et de la
  franchise, **+1 point de compétence**, arbre et points conservés.
- Arbre proposé (9 nœuds, 1 point chacun, ordre libre) :
  - Revenus : +25 % global · clic ×3 · paliers de revenus ×3 au lieu de ×2
  - Franchise : gain de vibe +50 % · revenu de franchise ×2 · départ de run à 1 000 €
  - Signature : versions Signature ×6 au lieu de ×4 · malus de spécialisation adouci (×0,4) · objectif de revenus −30 %
- Points non dépensés : bonus d'arbre effectifs = bonus de base ×
  1,1^(points non dépensés), affichés en valeurs réelles partout.

### Sauvegarde

- Même clé `idle-mart-save-v1`, migration : signatures conservées,
  maîtrises recalculées depuis les collections, spécialisation en cours
  nulle, arbre vide. Les niveaux de maîtrise v2 sont abandonnés (ou
  convertis en vibe, à valider).

## Idées écartées

- Gestion de ville : placer les boutiques maîtrisées sur une carte pour
  obtenir des passifs selon leur placement. Idée envisagée puis
  abandonnée par Alexandre (2026-12-15) : elle ne s'intègre pas à la
  boucle de gameplay existante, ce serait limite un nouveau jeu. Ne pas
  l'implémenter sans
  qu'il la relance lui-même.

## Courbes de revenus par type (v3.5, demande d'Alexandre 2026-12-15)

Chaque type a sa courbe : production de l'article i multipliée par
`level × curve^(i−4,5)`. Boulangerie plate et facile (0,90 / ×1,25,
difficulté 1), épicerie douce (0,96 / ×1,10, diff. 2), maison équilibrée
(1,00 / ×1,00, diff. 3), quincaillerie raide (1,06 / ×0,92, diff. 4),
hypermarché exponentiel (1,14 / ×0,80, diff. 5). Difficulté et profil
affichés sur les cartes de choix, triées de la plus facile à la plus dure.
Simulation (joueur optimal, idle pur, type frais) : première Signature de
~49 s (boulangerie) à ~3,7 min (hypermarché), maîtrise d'un type entre
2,1 h et 2,4 h pour tous — la difficulté change le profil, pas un mur.

## Plan semaine (décision d'Alexandre, 2026-12-15)

Cible : un joueur acharné (~25 h actives) finit en une semaine.
Direction choisie : chiffres + Signature Or + défis (+ contrats
quotidiens, points d'arbre multi-sources). v3.6 = socle chiffres :
franchise 0,2 % du pic par boutique (0,3 % après l'objectif 5 boutiques),
objectif de spécialisation ×5 par type déjà maîtrisé, note de version
dans les réglages.

## Signature Or (v3.7), défis (v3.8), contrats (v3.9) — implémentés 2026-12-15

- **Signature Or** : un produit déjà Signature peut être re-spécialisé ;
  objectif = x50 l'objectif normal du moment (donc aussi x5 par type
  maîtrisé), validation = version Or permanente **x12** au lieu de x4
  (x18 avec le nœud « Édition limitée », qui donne Signature x6 : le
  rapport Or/Signature reste x3). Carte dorée, nom « … Signature Or »,
  compteurs Or /10 par type et /50. Un type 10/10 Or donne **+1 point
  d'arbre, une seule fois par type** (suivi `goldPointAwarded`, conservé
  même après sacrifice). Le sacrifice réinitialise Signatures ET Or.
- **Défis de franchise** (10) : Sans clic, Mono-produit, Malus extrême
  (x0,05), Hypermarché sans franchise, Boulangerie express (prestige
  en < 10 min, chrono au choix de la spécialisation), Sans Signature,
  Sans paliers, Sans vibe, Petits articles (dernier article interdit),
  Objectif doublé. Démarrer abandonne la franchise en cours
  (confirmation), type imposé ou au choix ; abandonner un défi force
  un reset dur (v3.17.3). Réussi en validant un prestige sous contrainte : **+1 point
  d'arbre**, une fois par défi. Relancer sans valider démarre une
  nouvelle franchise sous le même défi (v3.17.4).
- **Contrat quotidien** : un par jour, graine déterministe par date
  locale (même contrat pour tous ce jour-là, aucun serveur) : type +
  produit + objectif de revenus du produit = 20 x prix de base, x5 par
  type maîtrisé au moment de la génération, puis figé. Progression
  suivie en jeu, au clic et hors-ligne quand on joue le bon type.
  Récompense **+0,05 de vibe**, réclamable une fois ; non réclamé à
  minuit = perdu, nouveau contrat le lendemain.
- **Points d'arbre multi-sources** : sacrifice des 5 maîtrises **+3**
  (au lieu de +1 ; remplacé en v3.19 par le sacrifice par type +1,
  voir section dédiée), chaque défi +1, chaque type 10/10 Or +1. L'arbre
  est visible dès qu'on détient des points, sans attendre les 5
  maîtrises. Finir le jeu = 50 Signature + 50 Or + 10 défis + arbre
  complet.
- Sauvegardes v3.6 migrées sans perte (champs Or/défis/contrat à zéro),
  SAVE_KEY inchangée, note de version v3.9 dans les réglages.

## Verrou et calibration Or (v3.10, décision d'Alexandre 2026-12-15)

« Verrouille l'Or à la maîtrise du type, puis calibre. » Simulation
gloutonne idle pur (sans clics ni arbre, courbes par type, franchise
0,2 %/0,3 %), route C = Signatures puis Or de chaque type (route
guidée), route A = 50 Signatures puis 50 Or. Avant (Or x50 héritant du
x5 par maîtrise) : C 20,8 h mais A ~2,8 jours — la route naturelle
était un mur, l'entrelacement avant maîtrise finissait en 13,3 h.

Variantes testées (objectif Or = 100 x prix de base x M x B^maîtrises) :

| Variante | Route C | Route A |
|---|---|---|
| x50, 5^m (v3.9) | 20,8 h | ~2,8 j |
| x50, plafond 5^2 | 7,2 h | 8,4 h (Or quasi gratuit) |
| x50, 3^m | 8,2 h | 17,3 h |
| x200, 3^m | 15,1 h | 39,8 h |
| x350, 2,5^m | 14,7 h | 32,1 h |
| x500, 3^m | 24,2 h | ~2,5 j |
| x800, 2^m | 15,4 h | 26,9 h |
| x1000, 2^m | 17,7 h | 31,1 h |
| **x1200, 2^m (retenu)** | **19,5 h** | **34,5 h** |
| x50, 5^m x 1,05^Or obtenus | ~3,1 j | ~6,9 j (explosif) |

Retenu : **objectif Or = 100 x prix de base x1200 x 2^types maîtrisés**
(`GOLD_OBJECTIVE_MULT`, `GOLD_OBJECTIVE_PER_MASTERY` dans config.js).
Route guidée C ~19,5 h simulées (clics/arbre/défis raccourcissent le
réel, cible semaine ~25 h actives), route A 34,5 h : plus longue mais
pas absurde. La phase Or n'est pas gratuite (l'essentiel des 19,5 h).

Verrou : la re-spécialisation Or n'est proposée (carte désactivée
« 🔒 Signature Or débloquée à la maîtrise du type », retirée en
v3.12 pour ne pas spoiler) et autorisée
(garde-fou dans `chooseSpecialization`) que si le type courant est
maîtrisé (10/10 Signature). Migration : une franchise Or déjà en cours
d'un type non maîtrisé (possible en v3.9) reste terminable — le verrou
ne porte que sur le choix d'une nouvelle spécialisation Or, l'objectif
en cours suit la nouvelle calibration.

## Déblocage progressif des défis (v3.11, décision d'Alexandre 2026-12-15)

« Les défis se débloquent sous conditions, les points de compétences
sont réservés au milieu/fin de jeu » + « la liste n'apparaît qu'au
déblocage du premier ». Avant, les 10 défis étaient ouverts dès la
première franchise : des points d'arbre (et la révélation de l'arbre)
étaient accessibles bien avant le milieu de partie.

Paliers, en types maîtrisés (10/10 Signature), champ
`unlockMasteries` dans `js/data.js` :

- **1 type maîtrisé** : Sans clic (`no_click`), Mono-produit (`mono`),
  Sans paliers (`no_milestones`) — les défis « doux », milieu de jeu.
- **3 types maîtrisés** : Malus extrême (`malus_extreme`), Sans
  Signature (`no_signature`), Petits articles (`no_top`), Objectif
  doublé (`double_objective`).
- **5 types maîtrisés** : Hypermarché sans franchise
  (`hyper_no_franchise`), Boulangerie express (`bakery_express`),
  Sans vibe (`no_vibe`) — fin de jeu, avec la révélation de l'arbre.

Règles :

- Section défis **entièrement masquée** tant qu'aucun défi n'est
  débloqué (0 maîtrise) : ni titre, ni teaser. Elle apparaît dès la
  première maîtrise.
- Une fois la section visible, les défis encore verrouillés sont
  affichés avec leur condition (« 🔒 Débloqué à 3 types maîtrisés »,
  FR/EN), sans bouton de démarrage ; garde-fou dans `startChallenge`.
- **Déblocage permanent** : `maxMasteries` (plus grand nombre de
  types maîtrisés jamais atteint, dans la sauvegarde) pilote les
  paliers. Un sacrifice remet les maîtrises à zéro mais ne
  re-verrouille aucun défi débloqué, réussi ou en cours, et les
  points déjà gagnés sont conservés — le sacrifice n'est pas puni.
- Toast FR/EN quand une maîtrise franchit un palier (« Nouveaux
  défis débloqués : … ») ; au palier 5, le toast de révélation de
  l'arbre suit au lieu de l'écraser.
- Migration v3.10 : `maxMasteries` reconstruit au chargement
  (maîtrises actuelles, palier des défis déjà réussis ou en cours,
  5 si un sacrifice a déjà eu lieu), SAVE_KEY inchangée, rien perdu.

## Anti-spoil Or (v3.12, décision d'Alexandre 2026-12-15)

« Ne spoile pas les versions Or tant qu'il reste des produits
Signature non débloqués » — portée **par type** : l'Or d'un type
n'apparaît qu'à sa maîtrise (10/10 Signature).

- Choix de spécialisation : avant la maîtrise, un produit déjà
  Signature n'apparaît simplement pas comme choix (plus de carte
  verrouillée) ; le garde-fou d'action v3.10 reste.
- Compteurs Or /10 : affichés seulement pour un type maîtrisé (ou
  ayant déjà des Or, ou franchise Or héritée en cours). Compteur
  global /50 et mentions Or des textes d'aide (maîtrises, boutons
  reset, nœud « Édition limitée », défi « Sans Signature ») :
  seulement après la première maîtrise — révélation **permanente**
  (`maxMasteries >= 1`), y compris après un sacrifice ; mais les
  compteurs par type ne reviennent qu'à la re-maîtrise de chaque
  type. La description du choix de spécialisation ne mentionne
  l'Or que pour le type courant maîtrisé.
- Révélation : toast à la validation de la 10ᵉ Signature d'un type
  (« 🏆 … Ses versions Signature Or sont débloquées »), en file avec
  les toasts défis/arbre (succession toutes les 3,8 s, aucun
  écrasement).
- Note de version v3.12 neutre (« ajustements d'affichage de la
  progression ») ; l'ancienne note v3.11 ne mentionnait pas l'Or
  mais est remplacée. Objectifs : aucun ne mentionnait l'Or.
- Migration inchangée (SAVE_KEY, champs existants) : un joueur ayant
  déjà maîtrises/Or ne voit rien disparaître.

## Interface en onglets (v3.13, décision d'Alexandre 2026-12-15)

« Réorganiser l'interface en menus : les options toujours ouvertes me
gênent » — onglets **Boutique / Progression / Compétences / Réglages**.

- **Barre d'onglets fixe en bas** de l'écran (pouce, téléphone
  d'abord ; Alexandre joue sur Android), `safe-area-inset-bottom`
  respectée. L'en-tête (argent, production/s, façade cliquable,
  rayons et petits clients) reste **toujours visible** au-dessus.
- **En-tête compact hors Boutique (v3.13.1, retour playtest
  captures)** : sur Progression/Compétences/Réglages, l'en-tête se
  réduit à argent + production/s sur une ligne (détail
  rayons/franchise/vibe, façade et rayons/clients masqués en CSS,
  classe `compact`) pour que le contenu de l'onglet soit visible
  immédiatement, sans scroller. En Boutique, en-tête complet
  inchangé. Transition douce padding/taille d'argent (coupée par
  `prefers-reduced-motion`). Les petits clients ne spawnent pas
  scène masquée et reprennent au retour en Boutique.
- **Clic sur le montant hors Boutique (v3.13.2, demande
  d'Alexandre)** : la façade masquée en compact, la ligne
  argent + rythme entière devient cliquable (zone tactile généreuse,
  mention « 👆 +X € », aria-label avec le gain réel, focusable
  Entrée/Espace) et déclenche exactement la même action que le clic
  façade (10 % de production/s, 15 % après l'objectif relance, ×3
  avec le nœud arbre ; défi Sans clic bloque les deux zones ;
  spécialisation et contrat progressent comme un clic normal ;
  +€ flottant au point de clic). En Boutique, seul la façade est
  cliquable, le montant ne l'est pas.
- **Changement d'onglet = retour en haut de page** (v3.13.1,
  `scrollTo` doux, instantané si `prefers-reduced-motion`), y
  compris la bascule forcée vers Boutique quand un choix bloquant
  apparaît.
- **Bandeau hors-ligne fermable** (v3.13.1) : bouton × (aria-label
  FR/EN) et auto-masquage après 12 s, pour ne pas repousser le
  contenu indéfiniment.
- **🏪 Boutique** : choix de type/franchise, modes d'achat, articles,
  relance, spécialisation.
- **📈 Progression** : maîtrises, contrat du jour, défis (section
  toujours masquée avant la 1re maîtrise, v3.11), objectifs.
- **🌳 Compétences** : arbre + sacrifice. Onglet **absent** tant que
  l'arbre n'est pas révélé (`treeVisible()`), anti-spoil cohérent
  avec v3.11/v3.12.
- **⚙️ Réglages** : renommer, langue, resets, suppression, note de
  version.
- **Choix bloquant** (type ou spécialisation en attente) : bascule
  automatique sur Boutique à son apparition ; le joueur peut ensuite
  aller voir ailleurs, un badge « ! » sur Boutique le rappelle. Même
  badge quand l'objectif de spécialisation est atteint (validation
  prête).
- **Badges** sobres, mis à jour sur place, masqués sur l'onglet
  actif : Progression = contrat réclamable + défis nouvellement
  débloqués non vus (palier vu conservé dans la sauvegarde,
  `seenChallengeLevel`, effacé en ouvrant Progression) ;
  Compétences = points de compétence disponibles.
- **Onglet actif conservé** dans la sauvegarde (`activeTab`,
  migration v3.12 : défaut Boutique, valeur inconnue → Boutique,
  Compétences sauvegardé mais arbre non révélé → Boutique au rendu,
  pas de badge défis rétroactif). Sauvegarde supprimée → Boutique.
- Accessibilité : `role=tablist/tab/tabpanel`, `aria-selected`,
  tabindex itinérant, flèches ←/→ et Début/Fin.
- Anti-clignotement strict : changer d'onglet ne bascule que
  `hidden`/classes, aucune liste n'est reconstruite ; les rendus
  continuent de mettre à jour les sections cachées sur place.
- Note de version v3.13 neutre anti-spoil (ne nomme pas l'onglet
  Compétences), remplacée en v3.13.1 puis v3.13.2 par des notes
  tout aussi neutres (en-tête discret, bandeau fermable, clic sur
  le montant hors Boutique).
  Libellés d'onglets FR/EN.
- **Thème de page par type (v3.14, demande d'Alexandre sur capture :
  quincaillerie = accents orange)** : les accents CSS suivent la
  couleur de façade du type en cours, via variables
  (`--accent`, `--accent-dark` lisible en texte, `--accent-soft`,
  `--accent-softer`, `--accent-ink`, `--accent-glow`) posées par
  `body[data-theme="<type>"]` dans `style.css`, attribut mis à jour
  par `renderTheme()` à chaque rendu — simple attribut, aucune
  reconstruction. Palettes : quincaillerie orange `#e8a13d`,
  épicerie vert `#57b96a`, boulangerie rose `#f2a7c3`, maison bleu
  `#6aa9e8`, hypermarché violet `#a678e8` ; sans type choisi,
  thème générique gris (v3.16.6, voir section dédiée ci-dessous).
  Repeints : onglet
  actif, boutons primaires et d'achat, modes d'achat sélectionnés,
  barres de progression, titres de cartes, bordures de cartes,
  ligne compacte cliquable, badges d'onglets, focus, fond de page
  très légèrement teinté. **Couleurs sémantiques conservées** :
  danger/sacrifice rouge, bonus palier violet, Signature Or doré,
  vibe violet. Le thème suit le type courant : nouvelle franchise
  d'un autre type = nouveau thème, relance même type inchangée,
  reset/sacrifice sans type = gris générique. Transition douce,
  coupée par `prefers-reduced-motion`.

## Défi « Bazar des bonnes affaires » (v3.15, idée d'Alexandre 2026-12-15)

« Un défi dans lequel les articles seraient tous ceux qui valent le
moins cher, indépendamment du type de boutique qui les vend
normalement. » Alexandre a tranché : **aucune Signature créditée,
juste le point de défi** — et précisé : les Signature déjà
débloquées sont disponibles/appliquées pendant le run, mais le défi
ne doit permettre d'en débloquer aucune nouvelle (explicite dans la
description du défi FR/EN).

- **Palier** : déblocage à **3 types maîtrisés** (milieu de jeu,
  avec Malus extrême / Sans Signature / Petits articles / Objectif
  doublé) ; 11e défi, +1 point d'arbre une fois, comme les autres.
- **Assortiment imposé** : les 10 articles les moins chers du jeu =
  les cinq articles n°1 (10 €) puis les cinq n°2 (80 €) des 5 types,
  dans l'ordre stable des types (quincaillerie, épicerie,
  boulangerie, maison, hypermarché). Pseudo-type `bazar` absent de
  `TYPES` : jamais proposé au choix de franchise, jamais compté
  dans les maîtrises, les objectifs de types ni le contrat
  quotidien (aucune progression de contrat au bazar). Chaque
  emplacement garde nom, icône, prix, production, courbe et bonus
  Signature/Or **déjà débloqués** de son article d'origine
  (`slotOrigin()` dans `js/calculations.js`, `BAZAR_ITEMS` dans
  `js/data.js`) ; pastille du type d'origine (icône + nom, couleur
  de sa façade) dans la liste, les rayons et le choix de
  spécialisation. Façade 🧺 « Bazar », auvent arc-en-ciel, thème de
  page corail + fond multi-teintes discret (pas la couleur d'un
  type).
- **Spécialisation** : choix parmi les 10 articles du bazar, même
  déjà Signature/Or d'origine (bonus conservé), ou refus — refuser
  = pas de validation possible, défi non réussi ; reset doux ou
  relance pour re-choisir une spécialisation, toujours dans le défi
  (v3.17.4), abandon = reset dur (v3.17.3). **Objectif adapté** (100 × 10 € serait trivial à
  3 maîtrises) : `2500 × prix du rang 7 (2 M€) × 2^(types maîtrisés−3) (×50 en v3.15, rehaussé ×50 en v3.18 : l'ancien donnait 34 s simulées à 3 maîtrises sous l'option 1, le nouveau ~11 min)
  × (1+vibe)/16`, −30 % avec le nœud « Clientèle fidèle »,
  identique quel que soit l'article spécialisé, affiché honnêtement
  au choix. Calibration par simulation gloutonne idle pur (achat au
  meilleur retour, paliers réclamés, spécialisation sur le meilleur
  article signé, objectifs de bonus permanents inclus) : objectif
  plat de 100 M€ = 15 min au scénario typique (vibe 15, franchise
  2 M€/s) mais 45 min en bas (vibe 5, 0,2 M€/s) et 5,6 min en haut
  (vibe 40, 10 M€/s) ; la formule adaptée donne **11–30 min** dans
  presque tous les scénarios (bas 18 min / 37,5 M€, typique 15 min /
  100 M€, haut 11 min / 256 M€, 4 maîtrises 22 min, 5 maîtrises
  30 min, après sacrifice sans vibe ni Signature 22 min / 0,8 M€).
  Seul cas long : attendre 5 maîtrises avec une vibe faible
  (~48 min) — choix du joueur. Constantes dans `js/config.js`
  (`BAZAR_OBJECTIVE_*`).
- **Fin de franchise** : valider le prestige sous le défi = défi
  réussi (+1 point, toast), vibe et boutique de franchise comme
  d'habitude, **signatures/gold strictement inchangés**. Relancer
  sans valider démarre une nouvelle franchise bazar sous le même
  défi, sans gain (v3.17.4) ; abandonner le défi en cours force un
  reset dur (v3.17.3, bazar inclus). **Vibe de relance** : pas d'article du
  haut au bazar, donc **+0,001 par article n°2 possédé**
  (emplacements 5 à 9, majoré par le nœud « Réputation ») ; un run
  complet en stocke quelques centaines, gain comparable à une
  relance normale. Condition de relance : posséder au moins
  1 article n°2.
- **Robustesse** : recharger en pleine franchise bazar fonctionne
  (`S.type="bazar"` persisté, type inconnu → retour au choix) ;
  soft reset garde le bazar (spécialisation à rechoisir), hard
  reset/sacrifice/suppression repartent sans boutique ; anti-spoil
  Or préservé (description du défi sans mention Or, variante
  neutre du texte de spécialisation avant révélation) ;
  anti-clignotement inchangé (structures reconstruites seulement
  sur changement de type/spécialisation/signatures/langue) ;
  FR/EN complet (« Bargain Bazaar »). SAVE_KEY inchangée, README
  inchangé, note de version v3.15.

## Règle stricte des défis (v3.16, décision d'Alexandre 2026-12-15)

« Les défis ne sont pas censés aider à la progression en dehors des
points qu'ils débloquent. » Option **stricte** choisie : aucun gain
de progression pendant une franchise de défi, juste le point. La
règle du bazar v3.15 (aucune Signature créditée) est généralisée à
tous les défis et à toutes les fuites de progression.

- **Marquage** : une franchise démarrée comme défi est marquée
  `S.challengeRun=true`. Depuis la v3.17.4, le reset doux et la
  relance ne lèvent plus la contrainte et ne quittent plus le défi
  (voir « Sorties de défi » ci-dessous) ; le marquage ne survit
  seul que dans les sauvegardes héritées d'avant la v3.17.3
  (défi abandonné par reset doux à l'époque) : la franchise reste
  alors une franchise de défi jusqu'à sa fin, sans gain.
- **Abandon de défi** (v3.17.3, décision d'Alexandre : « L'abandon
  d'un défi force un reset dur ») : le bouton d'abandon (Progression)
  demande une confirmation explicite FR/EN annonçant le reset dur
  forcé et ses conséquences exactes, puis applique exactement le
  reset dur des Réglages (code factorisé `hardReset()`) :
  franchise/vibe/pic à zéro, défi et marque de franchise de défi
  effacés, retour à l'écran de choix du type avec les règles
  v3.17.1/v3.17.2 (re-choix du type, perte des Signatures du type
  abandonné si changement de type avant maîtrise, y compris après
  rechargement ; même type ou maîtrise obtenue = aucune perte).
  Annuler la confirmation laisse le défi intact. C'est une pénalité,
  pas un contournement : aucun gain de progression, le point est
  perdu. Bazar et types imposés/libres, sous verrou (défi hérité) et
  en choix libre : même règle. Migration : sauvegarde avec `activeChallenge` →
  `challengeRun=true` ; franchise bazar en cours → `true` aussi (le
  bazar ne naît que d'un défi) ; sans boutique ni défi actif, pas
  de marquage. Hard reset, sacrifice et suppression repartent sans
  marquage ; la franchise suivant une franchise de défi est normale
  et regagne tout.
- **Sorties de défi** (v3.17.4, décision d'Alexandre : « Le reset
  doux et la relance ne quittent pas le défi, sauf si cela viole une
  contrainte » ; « Relance = nouvelle franchise sous le même
  défi ») : le **reset doux** remet les stocks à zéro et rouvre le
  choix de spécialisation, mais défi actif, contrainte appliquée en
  continu, marque de franchise de défi et **chrono express
  conservés** (il démarre au premier choix de spécialisation,
  marqueur `challengeTimerStarted`, jamais remis à zéro ensuite).
  La **relance** démarre une nouvelle franchise du **même type**
  (imposé, libre déjà choisi, ou bazar) sous le **même défi** :
  aucun gain de relance (ni vibe, ni boutique de franchise), pas
  d'écran de choix du type ni de cartes défis, re-choix de
  spécialisation, confirmation explicite toujours demandée. La
  validation sous contrainte termine le défi (réussi, ou express
  raté hors délai) ; seul l'abandon explicite en sort, au prix du
  reset dur. **Contrainte « même franchise »** (v3.17.5, décision
  d'Alexandre : « Pour les défis faciles, on peut ajouter une
  contrainte explicite demandant de rester dans la même
  franchise » ; sanction choisie : « Relance ou reset doux = défi
  perdu, reset dur forcé ») : les trois défis faciles du palier 1
  (Sans clic, Mono-produit, Sans paliers, drapeau `sameFranchise`)
  portent cette contrainte explicite dans leur description FR/EN
  (cartes de choix, Progression, écran de spécialisation), visible
  avant de s'engager. Pendant ces défis, relance et reset doux
  restent cliquables mais font **perdre le défi** : confirmation
  explicite (défi et point perdus, conséquences exactes du reset
  dur comme l'abandon, perte de Signatures si changement de type
  avant maîtrise), annulation = défi intact, confirmation = même
  `hardReset()` factorisé. Garde d'action dans `endFranchise`
  (relance) et `softReset()` (reset doux extrait du handler), pas
  seulement dans l'UI. Les autres défis (paliers 3 et 5, bazar)
  gardent le comportement v3.17.4. Défi facile hérité en cours ou
  déjà réussi : contrainte appliquée pareil (rejouabilité
  inchangée). **Audit par défi** : hors cette contrainte explicite,
  aucune contrainte n'est violée par ces deux actions ainsi
  conservées — Sans clic, Mono-produit et Sans paliers sont
  désormais perdus par relance/reset doux au titre de la contrainte
  « même franchise » (leurs contraintes propres resteraient
  sinon respectées : clic boutique à zéro, garde d'achat suit la
  spécialisation, paliers toujours bloqués), Malus extrême et
  Objectif doublé (lus depuis
  le défi actif à chaque calcul, objectif de revenus reparti à
  zéro), Sans Signature (bonus toujours désactivés), Petits
  articles (dernier article toujours interdit ; la relance, qui
  exige cet article, est donc simplement impossible dans ce défi),
  Bazar (assortiment imposé conservé, objectif adapté inchangé),
  Hypermarché sans franchise (revenu de franchise toujours à
  zéro, relance sans boutique de franchise), Boulangerie express
  (chrono conservé, jamais remis à zéro), Sans vibe (vibe toujours
  ignorée, relance sans gain de vibe). Migration : sauvegarde
  héritée boutique de défi ouverte sans marqueur de chrono → chrono
  considéré déjà démarré, jamais remis à zéro par un re-choix.
- **Gelés pendant le run** : validation du prestige sans Signature,
  sans Or, sans point Or de type complet ; aucune vibe de relance
  (bazar inclus : la vibe par article n°2 de la v3.15 disparaît),
  aucune boutique de franchise, stats de relance/types relancés
  inchangées ; **pic de production gelé** (il alimente le revenu de
  franchise) ; contrat quotidien sans progression et réclamation
  bloquée pendant le run (message clair, réclamable après la
  franchise si toujours le même jour, badge de réclamation masqué) ;
  aucun objectif permanent débloqué, stats qui les alimentent
  gelées (`maxOwnedSingle`, `everComplete`, `totalEarned`) ;
  relancer dans le même défi ne rapporte rien non plus. Aucun toast de
  gain en fin de franchise de défi : seul le toast du point (ou de
  l'échec express).
- **Permis pendant le run** : gagner de l'argent, faire progresser
  l'objectif de spécialisation (c'est le défi lui-même), paliers ×2
  du run, clic, gains hors-ligne en argent/objectif. Les
  Signature/Or **déjà débloquées s'appliquent** pendant le run
  (règle bazar généralisée) ; dépenser des points d'arbre déjà
  détenus reste possible.
- **Objectif de spécialisation en défi** : objectif proportionnel
  au pic figé au lancement (v3.18, voir section rééquilibrage ;
  bazar : sa formule propre rehaussée), **jamais l'objectif Or**
  même si l'article est déjà Signature. Choix de spécialisation : tous les articles proposés
  (déjà Signature/Or compris, leur bonus aide), textes FR/EN
  honnêtes — aucune variante à gagner, juste le point. Boutons
  relance/validation : gains affichés à zéro / mention explicite.
  Intro de la section défis : la règle stricte énoncée clairement
  FR/EN. Anti-spoil Or préservé (variantes neutres avant
  révélation, une spécialisation signée en défi n'est pas une
  course à l'Or).
- SAVE_KEY inchangée, README inchangé, note de version v3.16.
  (La section Bazar ci-dessus décrit la v3.15 : sa vibe de relance
  et sa boutique de franchise sont remplacées par cette règle.)

## Correctif anti-gel (v3.16.1, bug rapporté le 2026-12-16)

« L'écran s'est figé après avoir validé ma première signature. »
Aucune boucle infinie dans le chemin nominal (balayage de 28
scénarios : spécialisations, onglets, modes, montants extrêmes,
10e Signature, Or, relance, fin de défi). Trois mécanismes
produisaient un écran figé ou immobile, tous corrigés :

- **Revenu de franchise pendant le choix** : après une validation,
  l'écran de choix affichait « +X/s » (revenu de franchise) mais
  l'argent ne progressait pas — le tick ne créditait que boutique
  ouverte et spécialisation choisie. La v3.16.1 avait alors fait
  tomber le revenu de franchise aussi pendant le choix du type /
  de la spécialisation, en jeu et hors-ligne. **Amendé en
  v3.16.5** (décision d'Alexandre, voir section dédiée ci-dessous) :
  la boutique n'étant pas ouverte pendant les choix, aucun revenu
  ne tombe et l'affichage annonce +0/s, boutique fermée. Le titre
  « ⭐ X Signature débloqué ! » n'est plus écrasé par le titre
  générique du choix (conservé).
- **Boucle increvable** : le prochain `requestAnimationFrame` est
  programmé en premier et le tick est contenu par un try/catch ;
  avant, la moindre exception (rendu, sauvegarde) tuait la boucle
  définitivement. `save()` avale ses erreurs d'écriture (quota,
  navigation privée) au lieu d'interrompre l'action en cours.
- **Sauvegarde héritée normalisée** au chargement (objectifs,
  stats, stocks, spécialisation, contrat, chiffres) : un champ
  null/invalide ne fait plus throw chaque rendu. Signatures de
  structure posées après construction réussie (un échec transitoire
  réessaie au rendu suivant), maîtrises/objectifs mis en cache
  (plus de `innerHTML` reconstruit toutes les 100 ms).
- SAVE_KEY inchangée : au rechargement, la Signature débloquée est
  retrouvée et l'écran de choix est fonctionnel.

## Correctif anti-gel, la vraie cause (v3.16.2, bug récurrent 2026-12-16)

« À nouveau bloqué au troisième déblocage », gel total (boutons et
scroll inertes). Reproduit dans un vrai Chrome headless avec une
partie type Alexandre (quincaillerie, ~916 M€, 2 Signatures,
spécialisation sur le 3e article) : la validation elle-même passe,
mais le sélecteur `document.querySelectorAll("[data-type]")` de
`renderChoices` attrapait aussi la façade persistante `#clickBtn`,
qui portait `data-type` pour son CSS. Chaque reconstruction de
l'écran de choix lui empilait un listener `openShop` supplémentaire.
Taper la façade sur l'écran de choix (gros bouton des 10 %) faisait
alors croître les listeners en exponentielle — mesuré : 2 → 3 → 5 →
9 → 17 → … → 257 en 8 taps, chacun déclenchant save + rendu complet
— jusqu'au gel total du thread principal sur téléphone. En pleine
partie, un tap façade réinitialisait en plus la boutique (stocks à
zéro, retour au choix de spécialisation).

Correctif à la racine, défense en profondeur :

- l'attribut de la façade devient `data-facade-type` (JS + CSS) :
  plus aucune collision avec les cartes de choix ;
- tous les sélecteurs de liaison de listeners des listes
  reconstruites sont scopés à leur conteneur (`#typeGrid`,
  `#items`, `#challengesList`, `#skillGrid`, `#shelves`) ;
- `openShop` refuse tout type invalide (garde d'action) ;
- sauvegarde héritée avec `type:""` normalisée en `null` au
  chargement (déjà le cas) : au rechargement, écran de choix
  fonctionnel, Signatures préservées. SAVE_KEY inchangée.

## Anti-spoil objectifs (v3.16.3, demande d'Alexandre 2026-12-16)

L'objectif « Maîtriser les 5 types » affichait « révèle l'arbre de
compétences » dès le début dans l'onglet Progression. Avant la
révélation de l'arbre (`treeVisible()`), son bonus devient « ??? »
(choix d'Alexandre) ;
le texte complet n'apparaît qu'une fois l'arbre révélé. La signature
de cache du rendu des objectifs inclut l'état de révélation, donc la
bascule se fait sans rechargement. Aucun autre objectif ne nomme un
système caché (Or, défis, arbre). Sauvegarde inchangée.

## Anti-spoil Réglages (v3.16.4, demande d'Alexandre 2026-12-16)

Suite de la v3.16.3 : les Réglages nommaient l'arbre (et les défis)
dès le début. Les listes « gardés » des resets doux/dur, l'aide des
réglages et les confirmations (reset doux/dur, suppression) sont
construites dynamiquement selon les révélations : l'Or n'est nommé
qu'après `goldRevealed()`, les défis qu'une fois leur section
apparue (`challengesVisible()`, 1re maîtrise ou défi hérité),
l'arbre qu'après `treeVisible()`. Textes complets d'origine une
fois tout révélé, FR/EN, bascule à chaque rendu sans rechargement ;
défauts statiques d'`index.html` = état le plus tôt. Même audit :
l'aide des maîtrises nommait « arbre complet » dès la 1re maîtrise,
elle a désormais un état intermédiaire (Or connu, arbre caché).
Restent assumés : l'aide et les récompenses des défis nomment le
« point de compétence » dès l'apparition de la section (récompense
annoncée du défi), et les titres de l'onglet/section Compétences
vivent dans des éléments `hidden` jusqu'à la révélation.
Sauvegarde inchangée.

## Boutique fermée pendant les choix (v3.16.5, décision d'Alexandre 2026-12-16)

« Pendant le choix de franchise, la boutique n'est pas ouverte,
elle ne devrait pas pouvoir générer des revenus » — périmètre
choisi : les deux choix, type puis spécialisation. La v3.16.1
créditait le revenu de franchise pendant ces écrans (en jeu et
hors-ligne) pour corriger une impression de gel ; le vrai gel
était la collision de sélecteur corrigée en v3.16.2, ce revenu
est donc retiré proprement :

- `shopOpen()` (`js/calculations.js`) = type choisi ET
  spécialisation choisie ou refusée. `pps()` — le rythme
  réellement actif — vaut 0 tant que la boutique est fermée ;
  `shopPps()`/`franchisePps()` restent les composantes théoriques.
- Tick à gain 0 pendant les deux choix ; gains hors-ligne à 0 si
  le jeu est fermé sur un écran de choix (pas de bandeau) ; clic
  façade et clic montant compact sans effet (façade désactivée,
  hint 🚫, légende « Boutique fermée », aucun floater).
- Affichage honnête : rythme « +0/s », décomposition remplacée
  par « ⏸ Boutique fermée — revenus en pause » (nombre de
  boutiques et vibe toujours affichés : c'est un état, pas un
  flux), FR/EN.
- Contrat, objectifs permanents et stats ne progressent pas
  pendant les choix (déjà le cas, revérifié) ; dès la
  spécialisation choisie ou refusée, tout repart normalement.
- Couvre tous les chemins qui mènent à un écran de choix : début
  de partie, relance, validation du prestige, sacrifice, resets
  doux/dur, suppression, démarrage de défi (type libre ou imposé,
  bazar inclus). Sauvegarde inchangée.

## Apparence générique sans type (v3.16.6, demande d'Alexandre 2026-12-16)

« L'apparence de la boutique ressemble à une quincaillerie quand
aucun type n'a été choisi. Il faudrait une apparence générique, un
thème gris et pas d'objet en vitrine. » Deux replis quincaillerie
subsistaient : les vitrines de la façade et les rayons affichaient
ses objets quand `S.type` était null, la façade gardait ses
couleurs orange par défaut et la page son thème menthe d'origine.

- **Aucun type choisi** (début de partie, entre franchises, après
  sacrifice/reset/suppression) : façade générique grise (enseigne
  au nom choisi par le joueur, logo 🏪, auvent/porte/bordures
  gris, aucun nom de type), **vitrines vides**, rayons vides,
  thème de page gris (fond, cartes, accents, onglet actif,
  badges, boutons, barres — contrastes vérifiés : texte d'accent
  et onglet actif lisibles). Défauts statiques d'`index.html`
  déjà gris et vides avant le premier rendu.
- **Type connu** (y compris pendant le choix de spécialisation,
  boutique fermée mais type choisi) : façade, thème et objets du
  type comme avant ; bazar inchangé (arc-en-ciel). Retour au gris
  générique dès qu'on repasse sans type, sans rechargement.
- Sauvegarde inchangée.

## Verrou de type et défis sur l'écran de choix (v3.17.0, design d'Alexandre 2026-12-16)

« Je n'avais pas prévu qu'il soit possible de changer de type de
boutique entre chaque relance, mais après une maîtrise. » Variante
retenue par Alexandre : **verrouillé jusqu'à maîtrise, puis choix
libre du type suivant** (variante écartée : re-verrouiller sur
chaque type suivant jusqu'à sa maîtrise).

- Tant qu'aucun type n'est maîtrisé (10/10 Signature), le joueur
  reste sur le type choisi au départ (`S.lockedType`) : relance et
  validation enchaînent directement sur le choix de spécialisation
  du même type, sans écran de choix du type. L'écran de
  spécialisation explique le verrou (« 🔒 Quincaillerie jusqu'à sa
  maîtrise (3/10 Signature)… », FR/EN, sans spoiler Or/défis/arbre)
  et les cartes du choix initial annoncent l'engagement.
- Garde d'action : `openShop` d'un autre type refusé tant que
  verrouillé, hors franchise de défi. **Le reset dur est la porte
  de sortie du verrou** (v3.17.1, correction d'Alexandre : « Le
  reset dur réinitialise la boutique, et par conséquent permet de
  re-choisir son type ») : il efface `lockedType` en plus de la
  franchise/vibe/pic, retour à l'écran de choix du type,
  objectifs/défis/arbre conservés ; le type alors choisi
  re-verrouille si toujours aucune maîtrise. Un marqueur
  `typeChoiceAfterHardReset` fait survivre ce re-choix à un
  rechargement sur l'écran de choix (sinon la migration v3.17
  re-déduirait le verrou depuis les Signatures conservées) ; il est
  effacé dès qu'un type normal est choisi (un défi lancé depuis
  l'écran de re-choix ne le consomme pas). Confirmation et aide des
  réglages annoncent le re-choix (FR/EN, anti-spoil v3.16.4
  respecté). Suppression et sacrifice inchangés.
- **Fermeture d'exploit** (v3.17.2, décision d'Alexandre : « Cela
  ne doit pas permettre de débloquer des signatures puis changer
  de boutique sans avoir la maîtrise » ; solution retenue :
  « Re-choix possible, mais les Signatures du type abandonné sont
  perdues »). Sous verrou, le type abandonné par le reset dur est
  mémorisé (`abandonedTypeAfterHardReset`, survit au rechargement
  et à un défi lancé depuis l'écran de re-choix ; déduit pour les
  sauvegardes v3.17.1 posées sur cet écran). Choisir un type
  différent efface les Signatures du type abandonné (et ses
  éventuels Or, par robustesse), avec toast de confirmation ;
  re-choisir le même type ne fait rien perdre. Après une maîtrise
  (choix libre), le reset dur ne fait rien perdre. Avertissement
  avant le point de non-retour : confirmation du reset dur avec
  le nombre exact de Signatures en jeu, mention sur l'écran de
  re-choix et sur chaque carte de type (conserver/perdre).
  Objectifs permanents déjà débloqués conservés.
- **Reset doux** (précision d'Alexandre, même jour : « Le reset
  doux, lui, doit permettre de rechoisir la spécialisation ») :
  même type, retour au choix de spécialisation — sous verrou,
  en choix libre, après refus de spécialisation, et en franchise
  de défi (la contrainte est levée, la marque de défi v3.16 est
  conservée jusqu'à la fin de la franchise).
- À la validation de la 10e Signature (première maîtrise), le
  verrou tombe : écran de choix du type, choix libre à chaque
  relance ensuite (y compris revenir sur le type maîtrisé pour
  l'Or), toast « 🔓 Choix du type débloqué » dans la file de toasts
  existante (après révélation Or/défis débloqués).
- Sacrifice : maîtrises à zéro, `lockedType` effacé, le prochain
  type choisi re-verrouille jusqu'à la prochaine première maîtrise
  (supersédé en v3.19 : sacrifice par type, choix libre pour
  toujours après la première maîtrise, voir section dédiée).
- Migration sans perte : maîtrise déjà obtenue = choix libre ;
  sinon type verrouillé déduit du champ, du type de la franchise
  normale en cours, ou du type comptant le plus de Signatures
  (partie d'Alexandre : quincaillerie 3/10 → verrouillé
  quincaillerie). Sauvegarde posée sur l'écran de choix du type :
  enchaînement direct sur la spécialisation du type verrouillé.
  Aucune Signature et aucune franchise en cours : choix initial
  encore libre.
- Contrat quotidien : il peut cibler un autre type pendant le
  verrou ; il ne progressera simplement pas ce jour-là (assumé).
  L'objectif « relancer dans 3 types » devient atteignable après
  le déverrouillage.

« Je préfère que le lancement d'un défi se substitue au choix de
type de boutique, présent dans la même interface » (Alexandre,
même jour) :

- Les défis sont des **cartes de l'écran de choix de franchise**,
  au même niveau que les types (bordure pointillée, contrainte,
  récompense +1 point, état réussi/verrouillé avec condition).
  Choisir un défi remplace le choix d'un type pour cette franchise.
  Les cartes apparaissent sur l'écran de choix du type et sur
  celui de spécialisation (boutique pas encore ouverte) — ce
  second cas couvre l'après-sacrifice, où le type est re-verrouillé
  mais les défis restent débloqués.
- On ne lance plus un défi depuis Progression en abandonnant la
  franchise en cours : la section défis de Progression devient
  informative (liste, conditions, réussites, abandon d'un défi en
  cours), sans bouton de lancement. Garde d'action :
  `startChallenge` refusé boutique ouverte ou pendant une
  franchise de défi.
- Flux : carte défi à type imposé/bazar → spécialisation directe ;
  défi à type libre → choix du type (le défi reste actif, annoncé
  sur l'écran) puis spécialisation. Fin de défi : retour au choix
  libre, ou au type verrouillé si toujours aucune maîtrise.
- Cohérence anti-spoil : les défis se débloquent à 1 maîtrise,
  moment où le choix du type devient libre ; avant toute maîtrise,
  aucun défi visible nulle part. Le badge Progression « nouveaux
  défis » s'éteint quand les cartes ont été vues sur l'écran de
  choix comme sur Progression.

## Rééquilibrage (v3.18.0, option 1 choisie par Alexandre le 2026-12-16)

Vérification d'équilibrage du 2026-12-16 (v3.17.5) : début sain,
mais milieu/fin effondrés — route guidée finie en 8,05 h idle
contre ~25 h visées, maîtrises 2-5 en 82 s à 3,7 min, défis en
secondes, arbre complet sans sacrifice. Cause principale : la
vibe (+0,07/article de tête) montait à 516 (production ×517) et
le revenu de franchise suivait le pic. Alexandre a choisi
l'option 1, plus le correctif d'objectif de défi :

- **Vibe de relance/validation : +0,02 par article de tête**
  (au lieu de +0,07 ; nœud « Réputation » +50 % inchangé). La vibe
  déjà accumulée dans les sauvegardes est conservée telle quelle.
- **Objectif de spécialisation Signature : 100 × prix de base
  ×10 par type déjà maîtrisé** (au lieu de ×5). Objectif Or
  inchangé (100 × prix ×1200 ×2/maîtrise). Contrat quotidien
  inchangé (20 × prix ×5/maîtrise, `CONTRACT_PER_MASTERY`).
- **Objectif de défi proportionnel au pic** : l'ancien objectif
  dépendant de l'article spécialisé était trivial (article n°1 :
  5 000 € face à des M€/s de franchise). Désormais objectif =
  `objectiveCoeff` du défi × **meilleur pic jamais atteint**
  (`bestPeakPps`, jamais remis à zéro — reset dur et sacrifice ne
  rendent pas l'objectif trivial ; plancher 100 M/s pour les
  sauvegardes héritées), ×2 pour Objectif doublé, −30 % avec
  « Clientèle fidèle ». Même objectif quel que soit l'article
  spécialisé, **affiché sur la carte du défi avant engagement et
  figé au lancement** (`challengeObjective`, conservé au reset
  doux, à la relance dans le défi et au rechargement). Pas de
  coefficient uniforme : les défis qui retirent un multiplicateur
  inclus dans le pic (Sans vibe, Sans Signature) ou concentrent
  les revenus (Malus extrême) ont leurs coefficients, calibrés
  par simulation sous l'option 1 pour ~6-12 min au déblocage,
  défis faits dès le déblocage : faciles 900 (8,4-9,7 min),
  Malus extrême 2400 (6,5 min), Sans Signature 175 (7,2 min),
  Petits articles 600 (5,7 min), Objectif doublé 1800 ×2
  (6,2 min), Hypermarché sans franchise 900 (7,5 min),
  Boulangerie express 1500 (5,8 min quasi-optimal, vraie marge
  sous la limite de 10 min — 1800 × pic uniforme la rendait
  impossible à 11,4 min), Sans vibe 20 (9,1 min). **Bazar :
  formule propre conservée** (le pic n'a pas de sens pour son
  assortiment 1-2), rehaussée ×50 (`BAZAR_OBJECTIVE_MULT`
  50 → 2500, ~11 min à 3 maîtrises).
- **Re-simulation** (joueur greedy quasi-optimal, idle, défis dès
  le déblocage, arbre dépensé au mieux ; scripts dans
  `~/workspace/proactivity/idle-mart-v318-sim/`) : route guidée
  facile → expert **23,35 h** (avant : 8,05 h ; option 1 sans le
  correctif défis : 22,13 h, les défis valent maintenant ~86 min
  au total), départ quincaillerie 24,17 h, départ hypermarché
  verrouillé 24,69 h, clics 2/s : 16,25 h. Début inchangé :
  1re Signature 49 s (boulangerie) à 3,7 min (hypermarché),
  1re maîtrise 2,54 h. Répartition : Or boulangerie 8,96 h (le
  gros morceau, assumé dans l'option 1), maîtrises 2-5 de
  7,6 min à 2,09 h, phases Or ensuite 35-77 min, vibe finale
  ~161. Points d'arbre toujours surabondants (16 pour 9 nœuds,
  7 restants) : le rôle du sacrifice reste le point ouvert.
- Sauvegarde inchangée de clé, migration sans perte
  (`bestPeakPps` déduit du pic, objectif de défi hérité figé au
  chargement), note de version v3.18.0 FR/EN.

## Boutiques améliorées et sacrifice par type (v3.19.0, décisions d'Alexandre le 2026-12-16)

« Nouveaux types de boutique après sacrifice », « 1 nouveau type par
sacrifice, 5 sacrifices au total », « un sacrifice débloque la
version améliorée de la boutique (boulangerie débloque fleuriste par
exemple) et le fleuriste doit être beaucoup plus dur que la
boulangerie puisqu'elle arrive après les défis », « sacrifice par
type maîtrisé, les autres types sont conservés ». Types choisis par
Alexandre (première vague proposée, sans lien thématique avec les
originales), par ordre de difficulté des originales :

| Originale | Améliorée | Difficulté | Courbe | Niveau | Objectif × |
|---|---|---|---|---|---|
| 🥐 Boulangerie | 🌸 Fleuriste | 6 | 0,98 | 0,60 | 3 |
| 🥬 Épicerie | 📚 Librairie | 7 | 1,02 | 0,45 | 5 |
| 🏠 Maison | 🧸 Magasin de jouets | 8 | 1,06 | 0,35 | 7 |
| 🔧 Quincaillerie | 🐾 Animalerie | 9 | 1,10 | 0,28 | 10 |
| 🛒 Hypermarché | 🎮 Électronique | 10 | 1,16 | 0,20 | 15 |

- **Sacrifice par type** (remplace l'ancien sacrifice global +3,
  qui n'avait pas de raison d'être : 16 points pour 9 nœuds).
  Bouton dans **Maîtrises**, visible seulement sur un type original
  maîtrisé (10/10 Signature) dont la version améliorée n'est pas
  encore débloquée, jamais en franchise de défi ; il annonce ce
  qu'il débloque, confirmation explicite FR/EN. Effets :
  Signatures et Or **de ce type** réinitialisés (re-maîtrisable
  ensuite), version améliorée débloquée **définitivement**
  (`S.unlockedUpgrades`), **+1 point d'arbre**, autres types /
  vibe / franchise / défis / arbre conservés. Franchise du type
  sacrifié en cours : elle se termine, retour au choix du type ;
  franchise d'un autre type : inchangée. Une seule fois par type :
  re-maîtriser l'originale ne permet pas de re-sacrifier (pas de
  farm de points) ; le point Or déjà gagné reste gagné.
- **Types améliorés** : 10 articles FR/EN chacun, façade et thème
  propres (magenta, sépia, turquoise, olive, indigo), difficulté
  affichée au choix en étoiles au-delà de l'échelle (★★★★★+1 à +5)
  avec mention « boutique améliorée — objectifs ×N, pensée pour
  l'après-défis ». Signatures et Or comme les types normaux (Or
  verrouillé à la maîtrise du type amélioré, anti-spoil Or par
  type inchangé), objectif de spécialisation multiplié par le
  facteur du tableau, objectif Or encore ×10.
- **Anti-spoil** : une version améliorée n'apparaît nulle part
  avant le sacrifice de son originale — ni choix de type, ni
  maîtrises, ni contrat quotidien, ni objectifs, ni textes. Seul
  le bouton de sacrifice, à la maîtrise, l'annonce. Après
  déblocage, elle apparaît au choix de franchise comme les autres,
  après les originales (tri par difficulté).
- **Cohérence système** :
  - Compteurs premium dynamiques : /50 au départ, +10 par version
    débloquée, jusqu'à /100 ; le dénominateur ne spoile rien.
  - Objectif « maîtriser les 5 types » = les 5 **originales**
    (inchangé, révèle l'arbre) ; deux objectifs cachés jusqu'au
    premier déblocage : maîtriser une boutique améliorée (+15 %
    global), maîtriser les 5 améliorées (+25 % global).
  - Facteur d'objectif (Signature ×10, Or ×2, contrat ×5, bazar
    ×2) : suit désormais le **maximum de maîtrises jamais atteint,
    plafonné à 5** — sacrifier ne fait pas baisser les objectifs,
    maîtriser les améliorées ne les fait pas exploser, et la route
    sans sacrifice est inchangée. Les maîtrises améliorées comptent
    dans `masteredCount`/`maxMasteries` (paliers de défis
    inchangés : 1/3/5, permanents).
  - Contrat quotidien : ne cible que des types débloqués ; une
    version améliorée débloquée peut être ciblée.
  - Bazar inchangé (articles des 5 originales), verrou de type
    inchangé avant la première maîtrise — mais après, le choix du
    type reste libre pour toujours : sacrifier son unique type
    maîtrisé ne re-verrouille pas sur la version améliorée, qu'on
    peut reporter après les défis. Perte de Signatures par reset
    dur inchangée (avant première maîtrise seulement).
  - Migration sans perte, `SAVE_KEY` inchangée : ancien sacrifice
    global déjà fait = points conservés, `maxMasteries` 5, aucune
    version débloquée d'office (re-maîtriser puis sacrifier chaque
    type) ; déblocage déduit si Signatures/Or/franchise d'un type
    amélioré existent ; contrat ciblant un type verrouillé
    invalidé.
- **Simulation** (joueur greedy quasi-optimal idle, scripts dans
  `~/workspace/proactivity/idle-mart-v319-sim/`) : route tardive =
  route v3.18 complète (23,35 h : 5 maîtrises + Or + défis), puis
  5 sacrifices, maîtrise + Or de chaque améliorée, re-maîtrise +
  Or des originales : **41,57 h** au total. Chaque améliorée :
  fleuriste 3,72 h + 39 min d'Or, librairie 3,05 h + 34 min,
  jouets 2,77 h + 29 min, animalerie 2,70 h + 27 min,
  électronique 3,18 h + 29 min ; re-maîtrises des originales
  ~12 min au total (vibe/franchise de fin de partie). Sans le
  multiplicateur d'objectif, la neige vibe/franchise rendait les
  améliorées triviales dès la deuxième (total 29,97 h avec ×2
  uniforme) ; ×3 uniforme par type croissant (3/5/7/10/15) donne
  un vrai morceau de fin de partie chacune, sans mur. Tenter une
  améliorée dès son déblocage précoce est possible mais lent
  (fleuriste ~3 h de maîtrise juste après la boulangerie, son Or
  est un mur à ce stade : à reporter, le choix du type libre le
  permet). Points d'arbre : 26 au total (11 défis + 10 types Or +
  5 sacrifices) pour 9 nœuds — le surplus reste un point ouvert,
  mais le sacrifice a maintenant sa raison d'être : le déblocage.

## Deuxième rangée, maîtrises répétables, thésaurisation décroissante, défi Or (v3.20.0, décisions d'Alexandre le 2026-12-16)

Enchaînement des décisions : option A de la note points d'arbre
(« deuxième rangée chère après le premier sacrifice »), puis
« les maîtrises sont répétables après sacrifice », « re-maîtriser
redonne le point d'arbre », « il est possible de créer des nœuds
nécessitant des centaines de points grâce à cela », « la
thésaurisation pourrait devenir plus faible à mesure de
l'accumulation des points », « après 10 points (=100 % de bonus)
les suivants doivent être plus faibles », et « un défi de fin de
jeu qui demanderait une spécialisation Or sans bonus de
thésaurisation ».

### Thésaurisation décroissante

Remplace le composé `1,1^points non dépensés` (×2,59 à 10 points,
×5,05 à 17, ×137 à 50 — dépenser punissait, et des centaines de
points farmés auraient explosé le facteur) :

- 10 premiers points non dépensés : **+10 % chacun en additif**,
  facteur **×2 à 10 points** (passage composé → additif annoncé
  dans la note de version).
- Au-delà : bonus supplémentaire asymptotique
  `3 × (1 − exp(−(p−10)/30))`, chaque point apporte moins que le
  précédent, facteur maximal **×5**.
- Facteurs : 5 pts ×1,50 · 10 ×2,00 · 17 ×2,62 · 50 ×4,21 ·
  100 ×4,85 · 300 ×5,00. Gain du prochain point affiché dans
  Compétences avec le facteur réel ; valeurs réelles des nœuds
  inchangées de principe.
- Migration : points gagnés/dépensés conservés, `SAVE_KEY`
  inchangée ; le facteur d'une partie avancée baisse (17 points :
  ×5,05 → ×2,62), annoncé FR/EN dans la note de version.

### Maîtrises répétables

Le cycle sacrifice → re-maîtrise → re-sacrifice d'un type original
est **répétable** : +1 point à chaque sacrifice, version améliorée
déjà débloquée conservée, Signatures/Or du type réinitialisés à
chaque fois. Le bouton d'un type déjà sacrifié annonce le point
répétable. **Choix documenté : le point Or de type (10/10 Or) est
aussi répétable** — le sacrifice réinitialise l'Or du type, le
refaire entièrement redonne son point (`goldPointAwarded` du type
effacé au sacrifice). Un cycle complet des 5 originales rapporte
donc 10 points (5 sacrifices + 5 types Or refaits).

### Deuxième rangée d'arbre

Invisible avant le premier sacrifice de type (anti-spoil, comme
les boutiques améliorées) ; après, visible dans Compétences avec
coûts et effets, ordre de dépense libre. Effets qualitatifs qui
changent le jeu, pas des +% perdant contre la thésaurisation :

| Nœud | Coût | Effet |
|---|---|---|
| Objectif partagé | 10 | 25 % des autres rayons comptent pour l'objectif |
| Franchise doublée | 20 | chaque boutique de franchise compte double |
| Boutique autonome | 40 | gains hors-ligne 100 %, plafond 24 h |
| Contrat cadre | 80 | contrat quotidien : vibe ×10, progression tout type |
| Édition platine | 160 | objectif Or −75 %, malus de spécialisation supprimé (×1) |
| Caisse enregistreuse | 320 | clic = 50 % de la production/s |

Total 630 points : les nœuds actifs d'abord (objectif/franchise
accessibles avec les points « naturels » de la route, ~26),
hors-ligne/contrat plus chers — les mettre en premier créait un
piège d'achat glouton mesuré par simulation (dépenser sa réserve
dans un effet invisible en route active effondrait le facteur de
thésaurisation) ; l'impact sur le facteur est affiché avant
achat. Les derniers demandent le farm de maîtrises répétables.
Audit règle stricte des défis : Boutique autonome, Contrat cadre
et Objectif partagé sont **inactifs en franchise de défi**
(hors-ligne/contrat/objectif y restent calibrés) ; Franchise
doublée et Caisse enregistreuse y agissent comme les nœuds de
première rangée équivalents (revenu/clic, aucun gain de
progression) ; Édition platine supprime le malus en défi (sauf
Malus extrême, qui impose son ×0,05) mais sa réduction d'objectif
Or ne s'applique pas au défi Or sans réserve.

### Défi « Or sans réserve »

Défi de fin de jeu, **débloqué au premier type amélioré débloqué
et 5 maîtrises atteintes un jour** — à ce stade le joueur connaît
l'Or, l'arbre et la thésaurisation, et il lui reste des articles
Or dans les autres types (sacrifier son unique type maîtrisé plus
tôt ne laisserait aucun type éligible). Invisible avant
(anti-spoil, pas de carte verrouillée). La simulation a montré
que l'objectif Or librement choisi était une formalité : article
n°1 Or bouclé en quelques secondes face au revenu de franchise
basé sur le pic, article n°10 en 5-9 min, et de moins en moins en
reportant le défi. Calibration retenue, esprit conservé :
**spécialisation Or obligatoire sur l'article n°10** (seuls les
types dont le n°10 est Or sont proposés, gardes d'action incluses,
pas de refus de spécialisation), objectif =
**max(10 × objectif Or du n°10, 200 × meilleur pic)** — plancher
qui rend le défi robuste au report — **thésaurisation désactivée**
pendant tout le défi (`treeFactor = 1`, affiché dans
Compétences ; la coupure multiplie la durée par ~2,7 à l'article
10). Les nœuds achetés restent actifs à leur valeur de base, sauf
Édition platine (entièrement inactive ici) et les nœuds déjà
exclus des défis (Objectif partagé, Boutique autonome, Contrat
cadre). Durées simulées au déblocage (état 23,35 h, idle) :
hypermarché 20,2 min, boulangerie 34,6 min ; ~moitié à 2 clics/s ;
reporté en fin de partie, le plancher pic maintient ~21-38 min
idle. Règles strictes inchangées : aucun gain hors le point,
lancement depuis l'écran de choix, abandon = reset dur, reset
doux/relance restent dans le défi (même type, re-choix Or). Si
aucun article n°10 Or n'existe, la carte est affichée mais non
lançable, raison explicite.

### Simulation

Joueur greedy quasi-optimal idle, scripts dans
`~/workspace/proactivity/idle-mart-v320-sim/` (route tardive,
défis dès déblocage, récompenses de palier incluses) :

- **Courbe** : une asymptote haute à décroissance rapide
  (×8, tau 10) restaurerait la route de référence (40,94 h) mais
  chaque point après 10 vaudrait bien plus que +10 %, contre la
  règle d'Alexandre. La courbe retenue (×5, tau 30, marginal
  ≤ +10 % après 10) ralentit la phase améliorées sans farm :
  route complète sans farm **79,56 h** (référence v3.19 :
  41,57 h), mais la phase avant sacrifices est inchangée voire
  plus rapide (22,45 h contre 23,35 h, récompenses de palier).
- **Avec le farm, qui est la boucle prévue** : 1 cycle
  (re-maîtrise + Or + sacrifice des 5 originales, 10 points)
  après les 5 sacrifices → route **40,29 h** en thésaurisant,
  **35,83 h** en achetant Objectif partagé en gardant 10 points
  de réserve : dépenser (avec réserve) bat thésauriser, sans
  effondrer la route. 3 cycles → **31,76 h**, Objectif partagé
  et Franchise doublée achetés.
- **Piège mesuré** : acheter gloutonnement dès le premier
  sacrifice, surtout des nœuds invisibles en route active
  (hors-ligne/contrat bon marché), effondre le facteur et la
  route (jusqu'à ~299 h simulées). D'où les coûts finaux (nœuds
  actifs d'abord, hors-ligne 40 / contrat 80) et l'impact sur le
  facteur affiché avant achat.
- **Coût d'un point farmé** : cycle 1 ≈ 4,3 h pour 10 points
  (~26 min/point, dominé par la première re-maîtrise), cycle 2
  ≈ 29 min, cycle 3 ≈ 14 min, ensuite quelques minutes par cycle
  — la vibe et la franchise empilées rendent les re-maîtrises
  quasi instantanées. Les 630 points de la rangée complète
  demandent ~63 cycles : quelques heures de farm actif simulé,
  mais des milliers d'actions réelles au téléphone (100
  franchises par cycle) — horizon post-game en pratique, pas en
  temps simulé. **Garde-fou proposé, non appliqué** (à valider
  par Alexandre) : objectif de re-maîtrise croissant à chaque
  répétition du même type (×2 par répétition ramènerait le point
  vers quelques minutes durablement), si les centaines de points
  doivent signifier un vrai long terme.
- **Défi Or sans réserve** : voir calibration ci-dessus
  (20-35 min idle au déblocage, robuste au report grâce au
  plancher pic).

### Récompenses de palier de défis

Inspiration Revolution Idle partagée par Alexandre (paliers
d'épreuves, récompense de palier complet), décision : « garder le
point de défi, ajouter seulement la récompense de palier ».
Chaque défi donne toujours +1 point, aucune récompense par défi.
Terminer tous les défis d'un palier donne une récompense
permanente, affichée dans Progression (« Récompense pour avoir
terminé tous les défis de ce palier : … », compteur x/y, marquée
obtenue), visible seulement une fois le palier débloqué
(anti-spoil). Elle tombe à la validation du dernier défi du
palier (toast en file après celui du point), règles strictes
inchangées :

| Palier | Défis | Récompense |
|---|---|---|
| Facile (1 maîtrise) | Sans clic, Mono-produit, Sans paliers | malus de spécialisation adouci : autres produits ×0,3 (×0,5 avec Malus adouci) |
| Intermédiaire (3 maîtrises) | Malus extrême, Sans Signature, Petits articles, Objectif doublé, Bazar | objectif de spécialisation −15 % en plus, hors défis |
| Difficile (5 maîtrises) | Hypermarché sans franchise, Boulangerie express, Sans vibe | gain de vibe à la relance +50 % |
| Extrême (premier sacrifice + 5 maîtrises) | Or sans réserve | thésaurisation renforcée : facteur maximal ×7 au lieu de ×5 |

## Condition du 10e article à partir de la 2e maîtrise (v3.21.0, décision d'Alexandre le 2026-12-16)

Dans le prototype Rezona, débloquer l'article Signature demandait le
compteur de revenus **et** d'avoir possédé au moins une fois le 10e
article. Alexandre : « cette condition augmente drastiquement le
temps de déblocage des premiers articles » (le 10e coûte 850 M€, la
première Signature tombe en ~1 min), donc compromis : « condition
seulement à partir de la 2e maîtrise ». Intention : « ça devrait
pousser les joueurs à faire des défis avant de tenter la deuxième
maîtrise » — le palier facile se débloque à 1 maîtrise, fenêtre
naturelle pour engranger points et récompense de palier avant que la
condition ne s'applique.

Règle exacte (`topItemConditionApplies` / `canValidatePrestige`,
js/calculations.js, seuil `TOP_ITEM_CONDITION_MASTERIES = 2`) :

- À partir de **2 types maîtrisés**, valider le prestige exige, en
  plus de l'objectif de revenus, de **posséder au moins 1 exemplaire
  du 10e article du type dans la franchise en cours**. Avant :
  inchangé, premières Signatures rapides préservées.
- Le seuil suit le **maximum de maîtrises jamais atteint**
  (`maxMasteries`), comme les facteurs d'objectif : sacrifier un
  type ne permet pas de contourner la condition.
- Portée : franchises normales, **Signatures et Or**, types
  originaux et améliorés. L'Or a déjà des objectifs énormes,
  posséder le 10e y est banal (simulation ci-dessous).
- **Jamais en franchise de défi** (bazar inclus) : l'objectif y est
  proportionnel au pic, aucun gain de progression n'y est en jeu
  (règle stricte), et Petits articles (10e article interdit à
  l'achat) comme Mono-produit rendraient la condition impossible.
- Interface : condition annoncée à l'écran de spécialisation avant
  engagement, état coché/non coché sous la jauge d'objectif, bouton
  de validation désactivé avec la raison (« Possède aussi le 10e
  article : … »), FR/EN. Anti-spoil : rien ne la mentionne avant
  2 maîtrises.
- Aucun nouveau champ de sauvegarde : la condition se déduit de
  `maxMasteries` et du stock du 10e article, migration sans perte.

Simulation (`~/workspace/proactivity/idle-mart-v321-sim/sim321.py`,
route v3.20 finale rejouée avec/sans condition, joueur greedy
quasi-optimal) : route totale **inchangée, 35,83 h** dans les deux
cas ; 370 franchises soumises à la condition, **aucune retardée** —
à ce stade de la partie, le joueur greedy possède déjà le 10e
article quand l'objectif de revenus tombe (revenu de franchise et
rentabilité du 10e). Première Signature du 3e type : 18 s, inchangée.
Pas de mur nouveau ; la condition mord surtout le joueur qui
spécialiserait un petit article pour valider sans développer sa
boutique, ce qui est l'esprit du prototype.

Fenêtre défis vérifiée : les 3 défis faciles se débloquent à la
1re maîtrise (~2,5 h en boulangerie), durées simulées v3.18 de
8,4 à 9,7 min chacun (~27 min au total), pour +3 points — les
premiers points d'arbre de la partie — et la récompense de palier
(malus de spécialisation ×0,3). La condition ne s'appliquant
qu'une fois la 2e maîtrise **terminée**, la fenêtre couvre aussi
toute la 2e maîtrise ; les défis eux-mêmes sont exemptés de la
condition. Fenêtre réelle et rentable, cohérente avec l'intention.

## Défilement interne (v3.21.1, bug itch.io signalé par Alexandre le 2026-12-17)

Sur mobile, itch.io lance un jeu « Mobile friendly » en plein écran dans une iframe **sans scrollbars** (option « Enable scrollbars » décochée par défaut) : un document plus haut que l'écran ne peut pas défiler du tout — Alexandre ne pouvait pas scroller. Reproduit en iframe 900×1150 `scrolling="no"` sur viewport 390×844 : document du jeu 1795 px, `scrollY` du jeu figé à 0, seuls les 1150 premiers px atteignables.

Correctif côté jeu, sans dépendre du réglage itch : le corps fait exactement la hauteur du viewport (`100dvh`), `<main>` est le conteneur qui défile (`overflow-y:auto`), la barre d'onglets est un élément flex toujours visible en bas au lieu d'être `position:fixed` au bas de l'iframe. Tous les retours en haut (changement d'onglet, relance, défi) passent par `scrollGameTop()`. Comportement identique en pleine page (GitHub Pages) et dans l'iframe, quelle que soit sa hauteur ; le réglage d'embed itch (900×1150, mobile d'abord) n'a pas besoin de changer, et « Enable scrollbars » peut rester décoché.
