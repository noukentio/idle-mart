/* ============================================================
   Idle Mart — js/data.js
   Rôle : les données du jeu : types de boutique, objectifs, arbre de compétences.
   Dépend de : js/config.js.
   Modifier ici si : tu ajoutes un type, un objectif ou un nœud d'arbre.
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";

// Courbe de revenus par type : production de l'article i multipliée par
// level * curve^(i-4,5). Courbe < 1 : croissance plate, démarrage doux,
// fin lente (boulangerie). Courbe > 1 : croissance exponentielle,
// démarrage rude, fin explosive (hypermarché). difficulty est affichée
// au joueur lors du choix du type (1-5 pour les types originaux,
// 6-10 pour leurs versions améliorées, voir ci-dessous).
const BASE_TYPES = {
  quincaillerie:{label:"Quincaillerie",icon:"🔧",curve:1.06,level:0.92,difficulty:4,items:[
    ["Clous","🔩"],["Marteau","🔨"],["Tournevis","🪛"],["Seau","🪣"],["Règle","📏"],
    ["Clé à molette","🔧"],["Lunettes de protection","🥽"],["Boîte à outils","🧰"],["Échelle","🪜"],["Scie électrique","⚙️"]]},
  epicerie:{label:"Épicerie",icon:"🥬",curve:0.96,level:1.1,difficulty:2,items:[
    ["Pommes du marché","🍎"],["Lait frais","🥛"],["Fromage affiné","🧀"],["Café en grains","☕"],["Miel local","🍯"],
    ["Confiture maison","🍓"],["Huile d'olive","🫒"],["Chocolat fin","🍫"],["Épices rares","🌶️"],["Truffe noire","🍄"]]},
  boulangerie:{label:"Boulangerie",icon:"🥐",curve:0.9,level:1.25,difficulty:1,items:[
    ["Baguette","🥖"],["Croissant","🥐"],["Pain au chocolat","🍫"],["Brioche","🍞"],["Tarte au citron","🍋"],
    ["Éclair","🧁"],["Macarons","🍬"],["Gâteau maison","🍰"],["Pièce montée","🎂"],["Croissant doré","👑"]]},
  maison:{label:"Maison",icon:"🏠",curve:1.0,level:1.0,difficulty:3,items:[
    ["Bougie parfumée","🕯️"],["Plante verte","🪴"],["Coussin moelleux","🛋️"],["Lampe douce","💡"],["Chaise design","🪑"],
    ["Table en chêne","🪵"],["Canapé cosy","🛏️"],["Bibliothèque","📚"],["Piano droit","🎹"],["Véranda","🌿"]]},
  hypermarche:{label:"Hypermarché",icon:"🛒",curve:1.14,level:0.8,difficulty:5,items:[
    ["Caddie","🛒"],["Promo du jour","🏷️"],["Rayon frais","🥩"],["Électroménager","🔌"],["Jouets","🧸"],
    ["Textile","👕"],["Drive","🚗"],["Galerie marchande","🏬"],["Entrepôt géant","🏭"],["Hyper-drive","🚀"]]}
};

// Pseudo-type « bazar » (v3.15, défi Bazar des bonnes affaires) :
// PAS un vrai type — absent de TYPES, donc jamais proposé au choix de
// franchise, jamais compté dans les maîtrises, les objectifs de types
// ni le contrat quotidien. Il n'existe que comme assortiment imposé
// du défi : les 10 articles les moins chers du jeu, soit les cinq
// articles n°1 (10 €) puis les cinq n°2 (80 €), dans l'ordre stable
// des types ci-dessus. Chaque emplacement garde son type et son rang
// d'origine (nom, icône, prix, production, courbe, Signature/Or déjà
// débloqués) ; voir slotOrigin() dans js/calculations.js.
// Versions améliorées (v3.19, décision d'Alexandre) : sacrifier un
// type original maîtrisé débloque définitivement sa version
// améliorée, beaucoup plus dure (difficulté 6-10, courbe raide,
// niveau bas, objectif du produit mis en avant multiplié par
// objectiveMult, objectif Or encore x10 — voir config.js).
// Calibrées par simulation pour l'après-défis : en route tardive
// (5 originales maîtrisées + Or + défis, ~23,35 h), chaque type
// amélioré prend ~3,1 à 4,4 h (maîtrise + Or), total ~41,6 h
// (voir SPEC-v3.md). Anti-spoil : une version améliorée
// n'apparaît nulle part avant le sacrifice de son originale ;
// seul le bouton de sacrifice, visible à la maîtrise, l'annonce.
const UPGRADED_TYPES = {
  fleuriste:{label:"Fleuriste",icon:"🌸",curve:0.98,level:0.6,difficulty:6,upgradedFrom:"boulangerie",objectiveMult:3,items:[
    ["Graines","🌱"],["Bouquet du jour","💐"],["Roses rouges","🌹"],["Tulipes","🌷"],["Tournesols","🌻"],
    ["Orchidée","🌺"],["Couronne de fleurs","💮"],["Jardin vertical","🌿"],["Serre tropicale","🌴"],["Fleur éternelle","✨"]]},
  librairie:{label:"Librairie",icon:"📚",curve:1.02,level:0.45,difficulty:7,upgradedFrom:"epicerie",objectiveMult:5,items:[
    ["Magazine","📰"],["Roman de poche","📖"],["Bande dessinée","💬"],["Atlas illustré","🗺️"],["Collection reliée","📚"],
    ["Manuscrit rare","📜"],["Édition limitée","🔖"],["Bibliothèque privée","🏛️"],["Archive secrète","🗄️"],["Livre d'or","🌟"]]},
  jouets:{label:"Magasin de jouets",icon:"🧸",curve:1.06,level:0.35,difficulty:8,upgradedFrom:"maison",objectiveMult:7,items:[
    ["Toupie","🌀"],["Peluche","🧸"],["Train miniature","🚂"],["Jeu de société","🎲"],["Château de briques","🏰"],
    ["Robot télécommandé","🤖"],["Manège miniature","🎠"],["Parc d'attractions","🎡"],["Usine à jouets","🏭"],["Peluche géante","🐻"]]},
  animalerie:{label:"Animalerie",icon:"🐾",curve:1.1,level:0.28,difficulty:9,upgradedFrom:"quincaillerie",objectiveMult:10,items:[
    ["Graines pour oiseaux","🌾"],["Poisson rouge","🐠"],["Hamster","🐹"],["Perruche","🦜"],["Chat de race","🐱"],
    ["Chien de race","🐶"],["Aquarium récifal","🪸"],["Volière tropicale","🦩"],["Refuge animalier","🏡"],["Licorne","🦄"]]},
  electronique:{label:"Électronique",icon:"🎮",curve:1.16,level:0.2,difficulty:10,upgradedFrom:"hypermarche",objectiveMult:15,items:[
    ["Câble USB","🔌"],["Casque audio","🎧"],["Manette pro","🎮"],["Console rétro","🕹️"],["PC gaming","💻"],
    ["Casque VR","🥽"],["Borne d'arcade","👾"],["Salle e-sport","🏆"],["Studio de jeux","🎬"],["Console du futur","🚀"]]}
};
// TYPES regroupe originaux et améliorés pour les lectures
// (articles, courbe, libellé) ; tout ce qui PROPOSE un type au
// joueur doit filtrer par typeUnlocked() (calculations.js).
const TYPES = {...BASE_TYPES, ...UPGRADED_TYPES};
const BASE_TYPE_KEYS = Object.keys(BASE_TYPES);
const UPGRADED_TYPE_KEYS = Object.keys(UPGRADED_TYPES);
const UPGRADE_OF = Object.fromEntries(
  UPGRADED_TYPE_KEYS.map(k=>[UPGRADED_TYPES[k].upgradedFrom,k]));

const BAZAR_TYPE = "bazar";
// Bazar inchangé (v3.19) : articles des 5 types originaux seulement.
const BAZAR_ITEMS = [0,1].flatMap(rank =>
  BASE_TYPE_KEYS.map(type => ({type:type, rank:rank})));

// Objectifs permanents : conditions concrètes, bonus définitifs.
// Leurs effets sont appliqués dans js/calculations.js.
const GOALS = [
  {id:"rayon25", label:"Posséder 10 exemplaires du premier article (premier palier x2)", bonus:"+10 % de production globale",
   test:s=>s.owned[0]>=10},
  {id:"complete", label:"Stocker au moins 1 exemplaire de chaque article", bonus:"+10 % de production globale",
   test:s=>s.stats.everComplete},
  {id:"relaunch1", label:"Relancer une première boutique", bonus:"le clic vaut 15 % de la production/s au lieu de 10 %",
   test:s=>s.stats.relances>=1},
  {id:"types3", label:"Relancer dans 3 types de boutique différents", bonus:"+15 % de production globale",
   test:s=>Object.keys(s.stats.typesRelaunched).length>=3},
  {id:"stock100", label:"Posséder 100 exemplaires d'un même article", bonus:"coûts -5 %",
   test:s=>s.stats.maxOwnedSingle>=100},
  {id:"franchise5", label:"Ouvrir 5 boutiques en franchise", bonus:"franchise : 0,3 % du pic/s par boutique au lieu de 0,2 %",
   test:s=>s.franchise>=5},
  {id:"signature1", label:"Débloquer un premier produit Signature", bonus:"+10 % de production globale",
   test:s=>Object.values(s.signatures||{}).flat().filter(Boolean).length>=1},
  {id:"spec1", label:"Maîtriser un type de boutique (10/10 produits Signature)", bonus:"+15 % de production globale",
   test:s=>Object.values(s.signatures||{}).some(a=>a.length===10 && a.every(Boolean))},
  {id:"allMastered", label:"Maîtriser les 5 types de boutique (50 produits Signature)", bonus:"révèle l'arbre de compétences",
   test:s=>BASE_TYPE_KEYS.every(k=>(s.signatures[k]||[]).length===10 && s.signatures[k].every(Boolean))},
  // Objectifs des versions améliorées (v3.19) : masqués tant
  // qu'aucune n'est débloquée (anti-spoil, voir renderGoals).
  {id:"upgraded1", label:"Maîtriser une boutique améliorée (10/10 produits Signature)", bonus:"+15 % de production globale",
   test:s=>UPGRADED_TYPE_KEYS.some(k=>(s.signatures[k]||[]).every(Boolean))},
  {id:"allUpgradedMastered", label:"Maîtriser les 5 boutiques améliorées (50 produits Signature)", bonus:"+25 % de production globale",
   test:s=>UPGRADED_TYPE_KEYS.every(k=>(s.signatures[k]||[]).every(Boolean))}
];

// Défis de franchise (v3.8) : runs à contrainte, +1 point d'arbre chacun,
// une seule fois. Réussi en validant un prestige sous la contrainte
// (express : en plus, dans le temps imparti). Les drapeaux sont appliqués
// dans js/calculations.js et js/actions.js. Textes EN dans js/i18n.js.
// Règle stricte (v3.16, décision d'Alexandre) : « les défis ne sont
// pas censés aider à la progression en dehors des points qu'ils
// débloquent ». Une franchise de défi (S.challengeRun) ne rapporte
// ni Signature/Or, ni vibe, ni boutique de franchise, ni pic, ni
// contrat, ni objectif permanent : juste le point. Les
// Signature/Or déjà débloquées s'y appliquent. Sorties durcies
// (v3.17.3/v3.17.4) : abandonner force un reset dur ; reset doux et
// relance ne quittent pas le défi (contrainte et chrono conservés).
// Contrainte « même franchise » (v3.17.5, décision d'Alexandre) :
// les défis faciles du palier 1 (sameFranchise) exigent de rester
// dans la même franchise — relancer ou reset doux fait perdre le
// défi et force un reset dur, comme l'abandon.
// Objectif proportionnel au pic (v3.18) : objectiveCoeff x meilleur
// pic jamais atteint, figé au lancement (voir js/config.js). Les
// coefficients diffèrent par défi parce que la contrainte change la
// part du produit spécialisé dans la production (Sans vibe et le
// bazar, dont les articles sont les moins chers, ont des coefficients
// très bas ; Malus extrême concentre les revenus sur le spécialisé).
// Calibrés par simulation (option 1 : vibe +0,02, objectif x10)
// pour ~6-12 min au palier de déblocage, défis faits dès le
// déblocage ; l'express vise ~6 min quasi-optimal pour garder une
// vraie marge sous sa limite de 10 min. Exception : le bazar garde
// sa formule propre (assortiment d'articles 1-2, le pic n'a pas de
// sens pour lui), rehaussée en v3.18 (voir BAZAR_OBJECTIVE_*).
// Déblocage progressif (v3.11, décision d'Alexandre) : les points de
// compétence sont réservés au milieu/fin de jeu. unlockMasteries = nombre
// de types maîtrisés (10/10 Signature) requis ; la liste des défis
// n'apparaît qu'au premier déblocage. Le déblocage est permanent une
// fois atteint (voir maxMasteries, js/state.js) : un sacrifice ne
// re-verrouille rien.
const CHALLENGES = [
  // Palier 1 type maîtrisé : les défis « doux », milieu de jeu.
  {id:"no_click", label:"Sans clic", desc:"Ni la façade ni le montant ne rapportent rien : que les rayons. Rester dans la même franchise : relancer ou reset doux fait perdre le défi.", noClick:true, sameFranchise:true, objectiveCoeff:900, unlockMasteries:1},
  {id:"mono", label:"Mono-produit", desc:"Achats limités au produit mis en avant. Rester dans la même franchise : relancer ou reset doux fait perdre le défi.", mono:true, sameFranchise:true, objectiveCoeff:900, unlockMasteries:1},
  {id:"no_milestones", label:"Sans paliers", desc:"Les bonus de palier x2 sont désactivés. Rester dans la même franchise : relancer ou reset doux fait perdre le défi.", noMilestones:true, sameFranchise:true, objectiveCoeff:900, unlockMasteries:1},
  // Palier 3 types maîtrisés.
  {id:"malus_extreme", label:"Malus extrême", desc:"Les autres produits chutent à x0,05 quand un produit est mis en avant.", malus:0.05, objectiveCoeff:2400, unlockMasteries:3},
  {id:"no_signature", label:"Sans Signature", desc:"Les bonus Signature et Or sont désactivés.", noSignature:true, objectiveCoeff:175, unlockMasteries:3},
  {id:"no_top", label:"Petits articles", desc:"Interdit d'acheter le dernier article du rayon.", noTop:true, objectiveCoeff:600, unlockMasteries:3},
  {id:"double_objective", label:"Objectif doublé", desc:"L'objectif de revenus du produit mis en avant est doublé.", objectiveMult:2, objectiveCoeff:1800, unlockMasteries:3},
  // Bazar (v3.15, idée d'Alexandre) : type imposé « bazar », les 10
  // articles les moins chers des 5 types. Règle stricte v3.16 :
  // aucun gain de progression, juste le point de défi.
  {id:"bazar", label:"Bazar des bonnes affaires", desc:"Assortiment imposé : les 10 articles les moins chers des 5 types. Tes Signature déjà débloquées s'appliquent, mais aucune nouvelle à gagner, et aucun autre gain de progression : juste le point.", type:"bazar", bazar:true, unlockMasteries:3},
  // Palier 5 types maîtrisés : fin de jeu, avec la révélation de l'arbre.
  {id:"hyper_no_franchise", label:"Hypermarché sans franchise", desc:"Type imposé, revenu de franchise à zéro.", type:"hypermarche", noFranchise:true, objectiveCoeff:900, unlockMasteries:5},
  {id:"bakery_express", label:"Boulangerie express", desc:"Type imposé : valider le prestige en moins de 10 minutes.", type:"boulangerie", timeLimit:600, objectiveCoeff:1500, unlockMasteries:5},
  {id:"no_vibe", label:"Sans vibe", desc:"La vibe accumulée ne compte pas pendant ce run.", noVibe:true, objectiveCoeff:20, unlockMasteries:5},
  // Défi de fin de jeu (v3.20, idée d'Alexandre : « un défi de fin de
  // jeu qui demanderait une spécialisation Or sans bonus de
  // thésaurisation »). Débloqué au premier type amélioré débloqué
  // (premier sacrifice) : à ce stade le joueur connaît l'Or, l'arbre
  // et la thésaurisation, et il lui reste des articles Or dans les
  // autres types. Anti-spoil : invisible avant ce déblocage, comme
  // la deuxième rangée. Spécialisation Or obligatoire, objectif =
  // objectif Or de l'article choisi, thésaurisation désactivée
  // (treeFactor = 1) pendant tout le défi ; les nœuds achetés
  // restent actifs à leur valeur de base, sauf la réduction
  // d'objectif Or de la deuxième rangée (sinon l'objectif ne serait
  // plus l'objectif Or). Règles strictes inchangées.
  {id:"gold_no_hoard", label:"Or sans réserve", desc:"Mise en avant Or obligatoire de l'article n°10 : il doit déjà être en version Signature Or. Objectif : 10 x son objectif Or, au minimum 200 x ton meilleur pic de production. Le bonus de thésaurisation (points non dépensés) est désactivé pendant tout le défi ; les nœuds achetés restent actifs, sauf Édition platine. Aucun gain de progression : juste le point.", goldSpec:true, noHoard:true, unlockUpgrade:true}
];

// Récompenses de palier de défis (v3.20, inspiration Revolution Idle
// partagée par Alexandre, décision : « garder le point de défi,
// ajouter seulement la récompense de palier »). Chaque défi donne
// toujours +1 point ; terminer TOUS les défis d'un palier donne en
// plus une récompense permanente, croissante avec le palier,
// affichée dans Progression une fois le palier débloqué (anti-spoil
// avant). Effets dans js/calculations.js (tierRewardDone).
const CHALLENGE_TIERS = [
  {id:"easy",    unlockMasteries:1},  // Sans clic, Mono-produit, Sans paliers
  {id:"mid",     unlockMasteries:3},  // Malus extrême, Sans Signature, Petits articles, Objectif doublé, Bazar
  {id:"hard",    unlockMasteries:5},  // Hypermarché sans franchise, Boulangerie express, Sans vibe
  {id:"extreme", unlockUpgrade:true}  // Or sans réserve
];
function challengeTierOf(c){
  if(c.unlockUpgrade) return "extreme";
  return c.unlockMasteries>=5 ? "hard" : c.unlockMasteries>=3 ? "mid" : "easy";
}

// Arbre de compétences : points multi-sources (sacrifice de type +1
// répétable après re-maîtrise, défis +1, type Or complet +1
// répétable après sacrifice), ordre de dépense libre. Première
// rangée : 1 point par nœud. Deuxième rangée (v3.20, option A
// d'Alexandre : « deuxième rangée chère après le premier sacrifice »,
// échelle relevée ensuite : « des nœuds nécessitant des centaines de
// points » grâce aux maîtrises répétables) : invisible avant le
// premier sacrifice de type (anti-spoil), effets qualitatifs qui
// changent le jeu plutôt que des +% perdant contre la
// thésaurisation, coûts en dizaines/centaines de points. Les valeurs
// affichées sont les bonus RÉELS, thésaurisation décroissante incluse
// (voir treeFactor()).
const SKILL_TREE = [
  {id:"rev_global",  branch:"Revenus",   label:"Enseigne lumineuse", desc:"+25 % de production globale"},
  {id:"rev_click",   branch:"Revenus",   label:"Vitrine attractive", desc:"clic x3"},
  {id:"rev_paliers", branch:"Revenus",   label:"Rayons pleins",      desc:"paliers de revenus x3 au lieu de x2"},
  {id:"fr_vibe",     branch:"Franchise", label:"Réputation",         desc:"gain de vibe à la relance +50 %"},
  {id:"fr_revenu",   branch:"Franchise", label:"Réseau dense",       desc:"revenu de franchise x2"},
  {id:"fr_depart",   branch:"Franchise", label:"Apport initial",     desc:"départ de franchise à 1 000 €"},
  {id:"sig_prix",    branch:"Signature", label:"Édition limitée",    desc:"versions Signature x6 au lieu de x4, Signature Or x18 au lieu de x12"},
  {id:"sig_malus",   branch:"Signature", label:"Malus adouci",       desc:"autres produits x0,4 au lieu de x0,2 quand un produit est mis en avant"},
  {id:"sig_objectif",branch:"Signature", label:"Clientèle fidèle",   desc:"objectif de revenus du produit mis en avant -30 %"},
  // Deuxième rangée (row:2) — coûts calibrés par simulation (SPEC) :
  // nœuds actifs d'abord (objectif/franchise accessibles avec les
  // points « naturels »), hors-ligne/contrat plus chers : les mettre
  // en premier créait un piège d'achat glouton (dépenser sa réserve
  // dans un effet invisible en route active effondrait le facteur).
  // Les derniers demandent le farm de maîtrises répétables.
  {id:"row2_objective",row:2,cost:10,  branch:"Signature",  label:"Objectif partagé",  desc:"25 % des revenus des autres rayons comptent aussi pour l'objectif du produit mis en avant (hors franchise de défi)"},
  {id:"row2_franchise",row:2,cost:20,  branch:"Franchise",  label:"Franchise doublée", desc:"chaque boutique de franchise compte double dans le revenu de franchise"},
  {id:"row2_offline", row:2, cost:40,  branch:"Hors-ligne", label:"Boutique autonome", desc:"gains hors-ligne à 100 %, plafond 24 h (hors franchise de défi)"},
  {id:"row2_contract",row:2, cost:80,  branch:"Contrat",    label:"Contrat cadre",     desc:"contrat quotidien : récompense de vibe x10 et progression quel que soit le type de boutique en cours (hors franchise de défi)"},
  {id:"row2_gold",    row:2, cost:160, branch:"Signature",  label:"Édition platine",   desc:"objectif Or -75 % (hors défi Or sans réserve) et malus du produit mis en avant supprimé (autres produits x1)"},
  {id:"row2_click",   row:2, cost:320, branch:"Revenus",    label:"Caisse enregistreuse", desc:"le clic rapporte 50 % de la production par seconde"}
];
