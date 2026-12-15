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

## Boucles de jeu (v2)

1. **Le run** — 10 articles par type, coûts ×1,15 par exemplaire, bonus de revenus **×2 à 10 exemplaires, un autre à 100, puis 1000**, etc.
   (puissances de 10, par article). Achat ×1 / ×10 / MAX.
   Cliquer le magasin rapporte 10 % de la production par seconde.
2. **La relance** — possible dès **1 exemplaire du dernier article**, mais le
   gain est alors si faible que ce n'est pas rentable (l'interface le signale
   et conseille de viser 5 articles du haut ou plus). Elle remet les stocks à
   zéro et donne :
   - **+0,07 de vibe** par exemplaire de l'article du haut (multiplicateur global),
   - **+1 boutique en franchise** (chacune rapporte 1 % du pic de production/s),
   - **+1 maîtrise** du type relancé.
3. **Les maîtrises** — permanentes, par type : +15 % de production dans ce type
   par niveau, et **+3 % global par niveau total** tous types confondus. Roter
   les types de boutique est donc toujours rentable.
4. **Les objectifs** — conditions concrètes et lisibles (10 exemplaires du premier
   article, boutique complète, 3 types relancés…) qui débloquent des bonus
   permanents survivant à tous les resets.
5. **Articles signature** — chaque article a sa version signature (10 par
   type, 50 au total). À partir d'un multiplicateur vibe **×2**, on peut le
   **sacrifier** (retour à ×1) pour définir un article signature de la
   boutique en cours : il se vend **×4** pour toujours, badge ⭐ dans les
   rayons, et survit aux relances comme aux resets (sauf suppression).
6. **Spécialisation par type** — active dès que les **10 articles signature
   du type** sont débloqués, et seulement à ce moment-là : Quincaillerie
   coûts −5 % · Épicerie clic ×2 · Boulangerie +25 % les 10 premières minutes
   du run · Maison gains hors-ligne plafonnés à 12 h au lieu de 8 h ·
   Hypermarché paliers de revenus à 5/50/500 au lieu de 10/100/1000.

Sauvegarde automatique en `localStorage` (clé versionnée `idle-mart-save-v1`),
gains hors-ligne à 50 % du rythme normal, plafond 8 h (12 h en Maison).
Reset doux (garde franchise/vibe/maîtrises/signatures), reset dur (garde
maîtrises/objectifs/signatures) et suppression complète dans les réglages.
Les sauvegardes v1 sont migrées automatiquement (signatures à zéro).

## Origine

La couche signature/spécialisation vient du briefing d'Alexandre sur son
prototype Rezona (2026-12-15) : prestige en multiplicateur de prix de vente
gagné par la relance dès 1 unité du dernier article (peu rentable à ce
niveau), sacrifice du multiplicateur à partir de ×2 pour définir un article
signature vendu plus cher, spécialisation active quand tous les articles
signature du type sont débloqués. Chaque article a sa version signature.
Hypothèse retenue en v2, à confirmer en playtest : le sacrifice consomme
tout le multiplicateur (retour à ×1) et la version signature vend à ×4.

## Roadmap envisagée

- **Employés / classes** : caissier, stockiste, manager… recrutés par run, dont
  les niveaux laissent des bonus permanents empilables (le cœur Minute Frontier).
- **Clients et événements** : affluence du samedi, client pressé, livraison en
  retard — des micro-décisions qui cassent l'idle pur.
- **Quartiers** : chaque franchise s'installe dans un quartier avec ses propres
  multiplicateurs et ses articles exclusifs.
- **Arbre de compétences** dépensé en points de franchise.
- Équilibrage chiffré à partir de runs mesurés, comme pour Faucon Idle.

## Lancer

Ouvrir `index.html` dans un navigateur. Sur GitHub Pages : déployer depuis la
branche `main`, dossier racine — le jeu sera à `https://<compte>.github.io/idle-mart/`.
