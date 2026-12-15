/* ============================================================
   Idle Mart — js/state.js
   Rôle : la forme de l'état de partie (objet S) et ses valeurs de départ.
   Dépend de : js/config.js, js/data.js (TYPES). L'état est chargé par js/save.js.
   Modifier ici si : tu ajoutes un champ à la sauvegarde — pense alors à la migration dans js/save.js.
   Script classique (pas de module ES) : les déclarations
   top-level sont partagées entre fichiers, chargés dans
   l'ordre indiqué par index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";

function freshState(){
  return {
    version:1, shopName:"Idle Mart", type:null, money:START_MONEY,
    owned:Array(10).fill(0), runStartedAt:Date.now(),
    vibe:0, franchise:0, peakPps:0,
    masteries:Object.fromEntries(Object.keys(TYPES).map(k=>[k,0])),
    signatures:Object.fromEntries(Object.keys(TYPES).map(k=>[k,Array(10).fill(false)])),
    goals:{}, buyMode:"1", lastSeen:Date.now(),
    stats:{relances:0, typesRelaunched:{}, everComplete:false, maxOwnedSingle:0, totalEarned:0}
  };
}

// L'état de partie courant. Initialisé par js/save.js (S = load()).
// Tout le jeu lit et écrit dans cet objet unique ; save() le sérialise tel quel.
let S;
