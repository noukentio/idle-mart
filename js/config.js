/* ============================================================
   Idle Mart — js/config.js
   Rôle : toutes les constantes d'équilibrage du jeu, au même endroit.
   Dépend de : rien (chargé en premier).
   Modifier ici si : tu veux régler un chiffre du jeu (prix, productions, bonus).
   Script classique (pas de module ES) : les déclarations
   top-level sont partagées entre fichiers, chargés dans
   l'ordre indiqué par index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";

// Clé de sauvegarde localStorage. NE PAS renommer : les parties
// existantes vivent sous cette clé (voir js/save.js).
const SAVE_KEY = "idle-mart-save-v1";

// Articles : 10 emplacements par boutique, du moins cher au SKU du haut.
// COSTS[i] = prix du premier exemplaire, PRODS[i] = revenus de base /s.
const COSTS = [10,80,600,4500,34000,260000,2000000,15000000,110000000,850000000];
const PRODS = [0.5,2.5,12,60,320,1800,10500,62000,380000,2400000];
// Chaque exemplaire supplémentaire coûte GROWTH fois le précédent.
const GROWTH = 1.15;
// Bonus de revenus x2 à 10 exemplaires, un autre à 100, puis 1000, etc.
const MILESTONES = [10,100,1000,10000,100000,1000000];

const START_MONEY = 20;              // trésorerie de départ d'un run
const VIBE_PER_TOP_ARTICLE = 0.07;   // vibe gagné par article du haut à la relance
const SACRIFICE_MIN_MULTIPLIER = 2;  // multiplicateur vibe minimal pour signer un article
const SIGNATURE_PRICE_MULT = 4;      // prix de vente d'un article signature
const MASTERY_IN_TYPE_BONUS = 0.15;  // +15 % par niveau de maîtrise dans le type joué
const MASTERY_GLOBAL_BONUS = 0.03;   // +3 % global par niveau de maîtrise total
const FRANCHISE_RATE = 0.01;         // par boutique en franchise : 1 % du pic de production/s
const FRANCHISE_RATE_GOAL = 0.015;   // …1,5 % une fois l'objectif « 5 boutiques » débloqué
const OFFLINE_RATE = 0.5;            // gains hors-ligne à 50 % du rythme normal
const OFFLINE_CAP_HOURS = 8;         // plafond hors-ligne (12 h si spécialisation Maison)
const OFFLINE_CAP_HOURS_MAISON = 12;
