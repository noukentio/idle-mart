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
const VIBE_PER_TOP_ARTICLE = 0.07;   // vibe gagné par article du haut à la relance
const SIGNATURE_PRICE_MULT = 4;      // prix de vente d'une version Signature
const SPEC_BONUS = 1.25;             // produit spécialisé : +25 % pendant la franchise
const SPEC_MALUS = 0.2;              // autres produits : x0,2 pendant la franchise
const SPEC_MALUS_TREE = 0.4;         // ... x0,4 avec le nœud d'arbre « Malus adouci »
const OBJECTIVE_COST_MULT = 100;     // objectif de revenus = 100 x prix de base du produit spécialisé
const OBJECTIVE_PER_MASTERY = 5;     // ... x5 par type déjà maîtrisé (plan semaine v3.6)
const FRANCHISE_RATE = 0.002;        // par boutique en franchise : 0,2 % du pic de production/s
const FRANCHISE_RATE_GOAL = 0.003;   // ...0,3 % après l'objectif « 5 boutiques »
const OFFLINE_RATE = 0.5;
const OFFLINE_CAP_HOURS = 8;
const UNSPENT_POINT_BONUS = 0.10;    // +10 % aux bonus d'arbre par point non dépensé

// Plan semaine v3.7-v3.9 : Signature Or, défis, contrats, points d'arbre.
const GOLD_OBJECTIVE_MULT = 1200;    // objectif Or = 100 x prix de base x1200 (calibré v3.10)
const GOLD_OBJECTIVE_PER_MASTERY = 2; // ... x2 par type maîtrisé (au lieu du x5 Signature)
const GOLD_PRICE_MULT = 12;          // prix de vente d'une version Signature Or (x12 au lieu de x4)
const GOLD_PRICE_MULT_TREE = 18;     // ... x18 avec le nœud « Édition limitée » (Signature x6)
const SACRIFICE_POINTS = 3;          // points d'arbre gagnés en sacrifiant les 5 maîtrises
const CONTRACT_VIBE = 0.05;          // récompense du contrat quotidien : +0,05 de vibe
const CONTRACT_COST_MULT = 20;       // objectif du contrat = 20 x prix de base du produit (x5 par type maîtrisé)

// Défi « Bazar des bonnes affaires » (v3.15, idée d'Alexandre) :
// assortiment imposé = les 10 articles les moins chers du jeu (les
// cinq n°1 à 10 € + les cinq n°2 à 80 €, tous types confondus).
// Aucune Signature créditée à la validation (décision d'Alexandre) :
// juste le point de défi. L'objectif classique (100 x 10 €) serait
// trivial à 3 maîtrises ; calibré par simulation gloutonne idle
// (voir SPEC-v3.md) pour un run de ~15-30 min : il suit la vibe et
// les maîtrises du joueur, les deux moteurs de production à ce stade.
const BAZAR_OBJECTIVE_MULT = 50;     // objectif = 50 x prix de l'article de rang 7 (2 M€)…
const BAZAR_OBJECTIVE_RANK = 6;      // …x2 par type maîtrisé au-delà de 3 (en deçà après sacrifice)…
const BAZAR_OBJECTIVE_VIBE_REF = 16; // …x (1+vibe)/16 (vibe typique au déblocage : ~15)
const BAZAR_VIBE_PER_RANK1 = 0.001;  // vibe à la relance : +0,001 par article n°2 possédé (pas d'article du haut au bazar)
