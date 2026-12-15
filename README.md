# Idle Mart — Empire de quartier

Petit idle game de boutique, né d'un prototype vibe-codé avec Rezona, reconstruit en
HTML/JavaScript pur : aucun build, on ouvre `index.html` ou on publie tel quel sur
GitHub Pages. Le code est éclaté en modules (`style.css`, `js/config.js`,
`js/data.js`, `js/state.js`, `js/save.js`, `js/calculations.js`, `js/render.js`,
`js/actions.js`, `js/main.js`) : voir [ARCHITECTURE.md](ARCHITECTURE.md) pour le
rôle de chaque fichier, l'ordre de chargement et où modifier quoi.

## Le concept

On ouvre une boutique d'un type au choix — **Maison, Épicerie, Quincaillerie,
Hypermarché, Boulangerie** — on remplit ses 10 rayons, puis on la **relance**
(rebrand) pour transformer le run en bonus permanents. Le jeu est pensé comme un
croisement entre le prototype d'origine et ce qui fait la force de *Minute
Frontier* : chaque « classe » jouée laisse un bonus permanent qui s'empile.

## Boucles de jeu (v3)

1. **La franchise** — on crée une boutique d'un type au choix (Maison,
   Épicerie, Quincaillerie, Hypermarché, Boulangerie), 10 articles par type,
   coûts x1,15 par exemplaire, **bonus de revenus x2 à 10 unités, un autre à
   100, puis 1000**, etc. Achat x1 / x10 / MAX, clic = 10 % de la
   production/s. La relance gagne le multiplicateur de prix de vente (vibe,
   +0,07 par article du haut) dès 1 unité du dernier article — mais à ce
   niveau ce n'est pas rentable, l'interface le signale.
2. **La spécialisation** — choisie **après la création de la franchise**, sur
   un produit pas encore Signature, ou refusée (aucune variante gagnée cette
   franchise). Le produit spécialisé vaut **+25 %**, les autres chutent à
   **x0,2** pendant la franchise.
3. **Le prestige Signature** — quand les revenus cumulés du produit
   spécialisé atteignent **100 x son prix de base**, on valide le prestige :
   sa version **Signature (prix de vente x4)** est débloquée définitivement,
   la franchise se termine et une nouvelle commence. Chaque acquisition
   reste disponible lors des franchises et des futurs resets.
4. **Les maîtrises** — maîtriser un type = ses **10 produits Signature**
   débloqués. Terminer le jeu = les **50 produits premium**. Pas de menu
   d'achat : la maîtrise est un état.
5. **L'arbre de compétences** — **caché** jusqu'aux 5 maîtrises. On peut
   alors **sacrifier ses boutiques** : signatures, maîtrises, vibe et
   franchise repartent de zéro contre **1 point de compétence**, ordre de
   dépense libre (9 nœuds : Revenus, Franchise, Signature). Chaque point
   **non dépensé** majore les bonus d'arbre débloqués de **+10 %** :
   thésauriser ou dépenser est un vrai choix.
6. **Objectifs permanents** — conditions concrètes et lisibles qui débloquent
   des bonus définitifs survivant aux relances et aux resets.

Sauvegarde automatique en `localStorage` (clé versionnée `idle-mart-save-v1`),
gains hors-ligne à 50 % du rythme normal, plafond 8 h. Reset doux, reset dur
(garde signatures, objectifs et arbre) et suppression complète dans les
réglages. Les sauvegardes v2 sont migrées : signatures conservées, niveaux
de maîtrise convertis en vibe. Tous les bonus affichés sont les bonus
**réels** (effectifs), jamais les valeurs de base.

## Origine

La v3 suit les prompts Rezona d'origine d'Alexandre (captures du
2026-12-15, voir SPEC-v3.md) : spécialisation choisie après la création
d'une franchise et refusable, produit spécialisé légèrement valorisé et
autres produits fortement dévalorisés, objectif de revenus puis validation
du prestige pour débloquer définitivement la version Signature, maîtrise =
tous les produits du type débloqués, arbre de compétences caché jusqu'aux
5 maîtrises, sacrifice des boutiques contre 1 point avec maîtrises
réinitialisées, points non dépensés à +10 % sur les bonus d'arbre.

## Roadmap envisagée

- **Employés / classes** : caissier, stockiste, manager… recrutés par franchise.
- **Clients et événements** : affluence du samedi, client pressé, livraison en
  retard — des micro-décisions qui cassent l'idle pur.
- **Quartiers** : chaque franchise s'installe dans un quartier avec ses propres
  multiplicateurs et ses articles exclusifs.
- Équilibrage chiffré à partir de runs mesurés, comme pour Faucon Idle.

## Lancer

Ouvrir `index.html` dans un navigateur. Sur GitHub Pages : déployer depuis la
branche `main`, dossier racine — le jeu sera à `https://<compte>.github.io/idle-mart/`.
