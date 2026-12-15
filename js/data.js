/* ============================================================
   Idle Mart — js/data.js
   Rôle : les données du jeu : types de boutique, leurs 10 articles, objectifs permanents.
   Dépend de : js/config.js (constantes).
   Modifier ici si : tu ajoutes un type de boutique, un article ou un objectif.
   Script classique (pas de module ES) : les déclarations
   top-level sont partagées entre fichiers, chargés dans
   l'ordre indiqué par index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";

const TYPES = {
  quincaillerie:{label:"Quincaillerie",icon:"🔧",perk:"Robuste : coûts −5 %",items:[
    ["Clous","🔩"],["Marteau","🔨"],["Tournevis","🪛"],["Seau","🪣"],["Règle","📏"],
    ["Clé à molette","🔧"],["Lunettes de protection","🥽"],["Boîte à outils","🧰"],["Échelle","🪜"],["Scie électrique","⚙️"]]},
  epicerie:{label:"Épicerie",icon:"🥬",perk:"Fraîcheur : clic ×2",items:[
    ["Pommes du marché","🍎"],["Lait frais","🥛"],["Fromage affiné","🧀"],["Café en grains","☕"],["Miel local","🍯"],
    ["Confiture maison","🍓"],["Huile d'olive","🫒"],["Chocolat fin","🍫"],["Épices rares","🌶️"],["Truffe noire","🍄"]]},
  boulangerie:{label:"Boulangerie",icon:"🥐",perk:"Fournée du matin : +25 % les 10 premières minutes du run",items:[
    ["Baguette","🥖"],["Croissant","🥐"],["Pain au chocolat","🍫"],["Brioche","🍞"],["Tarte au citron","🍋"],
    ["Éclair","🧁"],["Macarons","🍬"],["Gâteau maison","🍰"],["Pièce montée","🎂"],["Croissant doré","👑"]]},
  maison:{label:"Maison",icon:"🏠",perk:"Cocon : gains hors-ligne plafonnés à 12 h au lieu de 8 h",items:[
    ["Bougie parfumée","🕯️"],["Plante verte","🪴"],["Coussin moelleux","🛋️"],["Lampe douce","💡"],["Chaise design","🪑"],
    ["Table en chêne","🪵"],["Canapé cosy","🛏️"],["Bibliothèque","📚"],["Piano droit","🎹"],["Véranda","🌿"]]},
  hypermarche:{label:"Hypermarché",icon:"🛒",perk:"Volume : paliers de revenus ×2 à 5/50/500 exemplaires au lieu de 10/100/1000",items:[
    ["Caddie","🛒"],["Promo du jour","🏷️"],["Rayon frais","🥩"],["Électroménager","🔌"],["Jouets","🧸"],
    ["Textile","👕"],["Drive","🚗"],["Galerie marchande","🏬"],["Entrepôt géant","🏭"],["Hyper-drive","🚀"]]}
};

const GOALS = [
  {id:"rayon25", label:"Posséder 10 exemplaires du premier article (premier palier ×2)", bonus:"+10 % de production globale",
   test:s=>s.owned[0]>=10},
  {id:"complete", label:"Stocker au moins 1 exemplaire de chaque article", bonus:"+10 % de production globale",
   test:s=>s.stats.everComplete},
  {id:"relaunch1", label:"Relancer une première boutique", bonus:"le clic vaut 15 % de la production/s au lieu de 10 %",
   test:s=>s.stats.relances>=1},
  {id:"types3", label:"Relancer dans 3 types de boutique différents", bonus:"+15 % de production globale",
   test:s=>Object.keys(s.stats.typesRelaunched).length>=3},
  {id:"stock100", label:"Posséder 100 exemplaires d'un même article", bonus:"coûts −5 %",
   test:s=>s.stats.maxOwnedSingle>=100},
  {id:"franchise5", label:"Ouvrir 5 boutiques en franchise", bonus:"franchise : 1,5 % du pic/s par boutique au lieu de 1 %",
   test:s=>s.franchise>=5},
  {id:"signature1", label:"Débloquer un premier article signature", bonus:"+10 % de production globale",
   test:s=>Object.values(s.signatures||{}).flat().filter(Boolean).length>=1},
  {id:"spec1", label:"Compléter les 10 articles signature d'un type de boutique", bonus:"+15 % de production globale, spécialisation du type active",
   test:s=>Object.values(s.signatures||{}).some(a=>a.length===10 && a.every(Boolean))}
];
