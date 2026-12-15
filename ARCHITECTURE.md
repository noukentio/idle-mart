# Architecture d'Idle Mart

Idle Mart est du HTML/CSS/JavaScript pur, **sans build et sans dépendance** :
on ouvre `index.html` dans un navigateur, ou on publie le dossier tel quel sur
GitHub Pages. Le code est éclaté en modules à la manière de Faucon Idle :
un squelette HTML fin, une feuille de style, et des scripts classiques
chargés dans l'ordre des dépendances.

## Arborescence

```
idle-mart/
├── index.html          squelette de la page + ordre de chargement des modules
├── style.css           toute la présentation (palette en variables --*)
├── README.md           le jeu : concept, boucles, équilibrage, roadmap
├── ARCHITECTURE.md     ce document
└── js/
    ├── config.js       constantes d'équilibrage (prix, productions, bonus…)
    ├── i18n.js         traductions français / anglais de toute l'interface
    ├── data.js         types de boutique, leurs 10 articles, objectifs, arbre de compétences
    ├── state.js        forme de l'état de partie S et valeurs de départ
    ├── save.js         chargement/migration de la sauvegarde, écriture, hors-ligne
    ├── calculations.js formules pures : production, prix, paliers, signatures
    ├── render.js       tout l'affichage (en-tête, rayons, listes, panneaux)
    ├── actions.js      actions du joueur qui modifient l'état
    └── main.js         branchements des réglages, boucle de jeu, démarrage
```

## Ordre de chargement et dépendances

`index.html` charge les scripts dans cet ordre, et **l'ordre compte** :

1. `config.js` — ne dépend de rien.
2. `i18n.js` — traductions ; la langue choisie vit dans la sauvegarde (`S.lang`), sinon celle du navigateur.
3. `data.js` — lit les constantes (indirectement, via les objectifs).
4. `state.js` — définit `freshState()` et déclare l'état global `S`.
5. `save.js` — charge la sauvegarde dans `S` dès son exécution.
6. `calculations.js` — fonctions pures sur `S`, aucun accès au DOM.
7. `render.js` — lit `S` et les calculs, écrit dans le DOM. Les boutons
   qu'il crée appellent `actions.js`, mais seulement au clic.
8. `actions.js` — modifie `S`, puis appelle `save()` et `render()`.
9. `main.js` — branche les boutons statiques, applique les gains hors-ligne,
   lance la boucle (`requestAnimationFrame`, rendu throttlé à 10/s,
   sauvegarde toutes les 5 s).

Ce sont des **scripts classiques, pas des modules ES** : les déclarations
top-level (`const`, `let`, `function`) sont partagées entre fichiers. C'est
volontaire — le jeu doit fonctionner en ouvrant `index.html` en `file://`,
où les modules ES sont bloqués par CORS. Conséquence : pas de noms en double
entre fichiers, et un fichier ne peut utiliser au chargement que ce que les
fichiers précédents ont défini (dans une fonction appelée plus tard, tout est
disponible).

## Flux de données

```
clic joueur ──► actions.js ──► modifie S ──► save.js (localStorage)
                                  │
boucle main.js ──► calculations.js (production/s) ──► render.js (DOM)
```

- **Un seul état** : l'objet `S` (voir `state.js`). Tout le jeu lit et écrit
  dedans ; `save()` le sérialise tel quel en JSON.
- **Calculs purs** : `calculations.js` ne modifie rien et ne touche pas au
  DOM. Toute question « combien ça rapporte / ça coûte » y trouve sa réponse.
- **Rendu défensif** : `render.js` ne reconstruit une liste de boutons que si
  son contenu visible a changé (signatures `itemsSig`, `signatureSig`).
  Sinon les boutons seraient recréés sous le doigt et les clics se perdraient.

## Sauvegarde et compatibilité

- Clé localStorage : `idle-mart-save-v1` (constante `SAVE_KEY` dans
  `config.js`). **Ne jamais la renommer** : les parties existantes vivent
  dessous.
- `load()` dans `save.js` fusionne la sauvegarde avec `freshState()` champ
  par champ : un champ ajouté dans `state.js` prend sa valeur par défaut sur
  les anciennes parties. C'est comme ça que les signatures de la v2 sont
  arrivées sans casser les sauvegardes v1.
- Ajouter un champ à l'état = l'ajouter dans `freshState()`, vérifier la
  fusion dans `load()` si c'est un objet/tableau imbriqué, et tester le
  chargement d'une ancienne sauvegarde.

## Où modifier quoi

| Je veux… | Fichier |
|---|---|
| Régler un chiffre (prix, production, bonus, seuils) | `js/config.js` |
| Ajouter un type de boutique ou renommer un article | `js/data.js` (`TYPES`) |
| Corriger un texte ou ajouter une langue | `js/i18n.js` |
| Ajouter un objectif permanent | `js/data.js` (`GOALS`) + son effet dans `js/calculations.js` |
| Changer une formule (paliers, vibe, franchise…) | `js/calculations.js` |
| Changer ce qui se passe au clic (achat, relance, sacrifice) | `js/actions.js` |
| Changer l'interface ou les textes affichés | `js/render.js`, `index.html` |
| Changer les couleurs / la mise en page | `style.css` |
| Ajouter un réglage ou toucher à la boucle | `js/main.js` |
| Faire évoluer la sauvegarde | `js/state.js` + migration dans `js/save.js` |

Notes pour les ajouts courants :

- **Nouveau type de boutique** : une entrée dans `TYPES` avec exactement
  10 articles (le dernier est le « SKU du haut » qui pilote la relance et le
  vibe). Maîtrises et signatures suivent automatiquement. Si le type a un
  avantage de spécialisation propre, le brancher dans `calculations.js`
  derrière `specializationActive(type)`.
- **Nouvel objectif** : une entrée dans `GOALS` (`id`, `label`, `bonus`,
  `test(S)`), puis appliquer son effet là où il compte, en testant
  `S.goals.<id>`. Les objectifs débloqués sont permanents.
- **Équilibrage** : tous les chiffres sont dans `config.js`. Les simulations
  de référence (premier run, route vers le ×2) sont décrites dans le README.

## Vérifier une modification

1. Syntaxe de chaque module : `node --check js/*.js`.
2. Ouvrir `index.html`, jouer un début de partie, vérifier qu'une ancienne
   sauvegarde se charge (les signatures/objectifs doivent être conservés).
3. Les points sensibles à retester après un refactor : relance dès 1 article
   du haut, sacrifice à ×2, spécialisation à 10/10 signatures, paliers de
   revenus ×2 à 10/100/1000, gains hors-ligne.

## Cache navigateur (important à chaque version)

`index.html` charge `style.css` et chaque `js/*.js` avec un suffixe
`?v=<version>` (ex. `js/render.js?v=3.4.1`). **À chaque nouvelle version,
incrémenter ce suffixe partout** (et le pied de page dans `index.html` +
`js/i18n.js`). Sans ça, le navigateur peut mélanger un nouvel `index.html`
avec d'anciens scripts en cache et le jeu casse (vécu en v3.4 : façade
sans style, pied de page de l'ancienne version, plus rien ne répondait).
