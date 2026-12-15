# Idle Mart — Empire de quartier

Petit idle game de boutique, né d'un prototype vibe-codé avec Rezona, reconstruit en
HTML/JavaScript pur : aucun build, on ouvre `index.html` ou on publie tel quel sur
GitHub Pages.

## Le concept

On ouvre une boutique d'un type au choix — **Maison, Épicerie, Quincaillerie,
Hypermarché, Boulangerie** — on remplit ses 10 rayons, puis on la **relance**
(rebrand) pour transformer le run en bonus permanents. Le jeu est pensé comme un
croisement entre le prototype d'origine et ce qui fait la force de *Minute
Frontier* : chaque « classe » jouée laisse un bonus permanent qui s'empile.

## Boucles de jeu (v1)

1. **Le run** — 10 articles par type, coûts ×1,15 par exemplaire, paliers ×2 à
   25/50/75/100/150/200/300/400/500 exemplaires. Achat ×1 / ×10 / MAX.
   Cliquer le magasin rapporte 10 % de la production par seconde.
2. **La relance** — condition concrète : stocker au moins 1 exemplaire de chaque
   article. Elle remet les stocks à zéro et donne :
   - **+0,07 de vibe** par exemplaire de l'article du haut (multiplicateur global),
   - **+1 boutique en franchise** (chacune rapporte 1 % du pic de production/s),
   - **+1 maîtrise** du type relancé.
3. **Les maîtrises** — permanentes, par type : +15 % de production dans ce type
   par niveau, et **+3 % global par niveau total** tous types confondus. Roter
   les types de boutique est donc toujours rentable.
4. **Les objectifs** — conditions concrètes et lisibles (25 exemplaires du premier
   article, boutique complète, 3 types relancés…) qui débloquent des bonus
   permanents survivant à tous les resets.
5. **Identité par type** — Quincaillerie : coûts −5 % · Épicerie : clic ×2 ·
   Boulangerie : +25 % les 10 premières minutes du run · Maison : gains
   hors-ligne plafonnés à 12 h au lieu de 8 h · Hypermarché : paliers ×2 dès 20.

Sauvegarde automatique en `localStorage` (clé versionnée `idle-mart-save-v1`),
gains hors-ligne à 50 % du rythme normal, plafond 8 h (12 h en Maison).
Reset doux (garde franchise/vibe/maîtrises), reset dur (garde
maîtrises/objectifs) et suppression complète dans les réglages.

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
