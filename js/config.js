/* ============================================================
   Idle Mart — js/config.js
   Rôle : toutes les constantes d'équilibrage du jeu, au même endroit.
   Dépend de : rien (chargé en premier).
   Modifier ici si : tu veux régler un chiffre du jeu.
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";


// Clé de sauvegarde localStorage. NE PAS renommer : les parties
// existantes vivent sous cette clé (voir js/save.js).
const SAVE_KEY = "idle-mart-save-v1";

// Articles : 10 emplacements par boutique, du moins cher au SKU du haut.
const COSTS = [10,80,600,4500,34000,260000,2000000,15000000,110000000,850000000];
const PRODS = [0.5,2.5,12,60,320,1800,10500,62000,380000,2400000];
const GROWTH = 1.15; // chaque exemplaire coûte 1,15x le précédent
// Bonus de revenus x2 à 10 exemplaires, un autre à 100, puis 1000, etc.
const MILESTONES = [10,100,1000,10000,100000,1000000];

const START_MONEY = 20;
const VIBE_PER_TOP_ARTICLE = 0.02;   // vibe gagné par article du haut à la relance (rééquilibrage v3.18 : 0,07 faisait exploser la vibe, x517 en fin de partie simulée)
const SIGNATURE_PRICE_MULT = 4;      // prix de vente d'une version Signature
const SPEC_BONUS = 1.25;             // produit spécialisé : +25 % pendant la franchise
const SPEC_MALUS = 0.2;              // autres produits : x0,2 pendant la franchise
const SPEC_MALUS_TREE = 0.4;         // ... x0,4 avec le nœud d'arbre « Malus adouci »
const OBJECTIVE_COST_MULT = 100;     // objectif de revenus = 100 x prix de base du produit spécialisé
const OBJECTIVE_PER_MASTERY = 10;    // ... x10 par type déjà maîtrisé (v3.6 : x5 ; durci en v3.18, les maîtrises 2-5 tombaient en minutes)
const FRANCHISE_RATE = 0.002;        // par boutique en franchise : 0,2 % du pic de production/s
const FRANCHISE_RATE_GOAL = 0.003;   // ...0,3 % après l'objectif « 5 boutiques »
const OFFLINE_RATE = 0.5;
const OFFLINE_CAP_HOURS = 8;
const UNSPENT_POINT_BONUS = 0.10;    // +10 % aux bonus d'arbre par point non dépensé

// Plan semaine v3.7-v3.9 : Signature Or, défis, contrats, points d'arbre.
const GOLD_OBJECTIVE_MULT = 1200;    // objectif Or = 100 x prix de base x1200 (calibré v3.10)
const GOLD_OBJECTIVE_PER_MASTERY = 2; // ... x2 par type maîtrisé (au lieu du x10 Signature)
const GOLD_PRICE_MULT = 12;          // prix de vente d'une version Signature Or (x12 au lieu de x4)
const GOLD_PRICE_MULT_TREE = 18;     // ... x18 avec le nœud « Édition limitée » (Signature x6)
const SACRIFICE_POINTS = 1;          // v3.19 : +1 point par sacrifice de type maîtrisé (ancien sacrifice global +3 supprimé)
const OBJECTIVE_MASTERY_CAP = 5;     // v3.19 : facteur d'objectif plafonné à 5 maîtrises (maxMasteries, voir calculations.js)
const UPGRADED_GOLD_OBJECTIVE_MULT = 10; // v3.19 : objectif Or des types améliorés x10 en plus (simulation SPEC)
const CONTRACT_VIBE = 0.05;          // récompense du contrat quotidien : +0,05 de vibe
const CONTRACT_COST_MULT = 20;       // objectif du contrat = 20 x prix de base du produit
const CONTRACT_PER_MASTERY = 5;      // ... x5 par type maîtrisé (inchangé en v3.18 : le contrat reste décoratif, pas la peine de le durcir)

// Objectif de défi proportionnel au pic (v3.18, rééquilibrage) :
// l'ancien objectif dépendant de l'article spécialisé était trivial
// (spécialiser l'article n°1 : 5 000 € d'objectif face à des M€/s de
// revenu de franchise, défis bouclés en secondes). Désormais
// objectif = objectiveCoeff du défi (js/data.js, calibré par défi
// pour ~6-10 min au palier de déblocage, bazar et Sans vibe inclus)
// x meilleur pic de production jamais atteint (bestPeakPps, jamais
// remis à zéro : un reset dur ou un sacrifice ne rend pas l'objectif
// trivial), figé au lancement du défi et affiché sur sa carte.
// Le plancher couvre les sauvegardes héritées sans pic enregistré.
const CHALLENGE_PEAK_FLOOR = 100000000; // pic de référence minimal (1re maîtrise : ~139 M/s simulés)
// Bazar : formule propre conservée (le pic, construit sur des
// articles de tête, n'a pas de sens pour son assortiment 1-2), mais
// rehaussée x50 en v3.18 : l'ancien x50 donnait 34 s simulées à
// 3 maîtrises sous l'option 1, le x2500 donne ~11 min.
const BAZAR_OBJECTIVE_MULT = 2500;   // objectif = 2500 x prix du rang 7 (2 M€)…
const BAZAR_OBJECTIVE_RANK = 6;      // …x2 par type maîtrisé au-delà de 3…
const BAZAR_OBJECTIVE_VIBE_REF = 16; // …x (1+vibe)/16
