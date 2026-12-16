/* ============================================================
   Idle Mart — js/state.js
   Rôle : la forme de l'état de partie S et ses valeurs de départ.
   Dépend de : js/config.js, js/data.js. État chargé par js/save.js.
   Modifier ici si : tu ajoutes un champ à la sauvegarde (migration dans js/save.js).
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";


function freshState(){
  return {
    version:3, shopName:"Idle Mart", type:null, money:START_MONEY,
    // Verrou de type (v3.17, design d'Alexandre) : tant qu'aucun type
    // n'est maîtrisé (10/10 Signature), le joueur reste sur le type
    // choisi au départ — pas de changement de type entre relances.
    // lockedType mémorise ce type, y compris pendant un défi à type
    // imposé (exception temporaire) ; il est effacé à la première
    // maîtrise (choix libre ensuite) et au sacrifice (le prochain
    // type choisi re-verrouille). Voir isTypeLocked(), calculations.js.
    lockedType:null,
    // Reset dur (v3.17.1, correction d'Alexandre) : il réinitialise la
    // boutique, donc il efface le verrou et permet de re-choisir son
    // type — la porte de sortie si on s'est trompé de type initial.
    // Ce marqueur mémorise ce re-choix en attente : sans lui, un
    // rechargement sur l'écran de choix re-déduirait le verrou depuis
    // les Signatures conservées (migration v3.17, save.js). Effacé dès
    // qu'un type est choisi (openShop), qui re-verrouille si toujours
    // aucune maîtrise.
    typeChoiceAfterHardReset:false,
    // Fermeture d'exploit (v3.17.2, décision d'Alexandre) : le
    // re-choix offert par le reset dur ne doit pas permettre de
    // débloquer des Signatures puis de changer de boutique sans la
    // maîtrise. Ce champ mémorise le type verrouillé abandonné par
    // le reset dur : choisir un type différent efface ses
    // Signatures (et ses éventuels Or), re-choisir le même type ne
    // fait rien perdre. Il survit au rechargement sur l'écran de
    // choix, comme le marqueur ci-dessus.
    abandonedTypeAfterHardReset:null,
    owned:Array(10).fill(0), claimedMilestones:Array(10).fill(0), runStartedAt:Date.now(),
    // Spécialisation de la franchise en cours (choisie à sa création).
    specialization:null, awaitingSpecialization:false, specRevenue:0,
    vibe:0, franchise:0, peakPps:0,
    // Meilleur pic jamais atteint (v3.18) : référence de l'objectif
    // de défi proportionnel. Jamais remis à zéro (reset dur et
    // sacrifice remettent peakPps à zéro, pas celui-ci), sinon
    // l'objectif deviendrait trivial après un reset.
    bestPeakPps:0,
    // Objectif du défi en cours (v3.18), figé au lancement depuis le
    // meilleur pic du moment : il ne bouge ni au reset doux, ni à la
    // relance dans le même défi, ni au rechargement.
    challengeObjective:null,
    signatures:Object.fromEntries(Object.keys(TYPES).map(k=>[k,Array(10).fill(false)])),
    // Signature Or (v3.7) : re-spécialiser un produit Signature, objectif x50.
    gold:Object.fromEntries(Object.keys(TYPES).map(k=>[k,Array(10).fill(false)])),
    goldPointAwarded:{}, // +1 point d'arbre, une seule fois par type 10/10 Or
    // Défis de franchise (v3.8) : contrainte active et défis réussis.
    // maxMasteries (v3.11) : plus grand nombre de types maîtrisés jamais
    // atteint ; pilote le déblocage progressif des défis. Permanent :
    // un sacrifice remet les maîtrises à zéro mais ne re-verrouille
    // aucun défi déjà débloqué.
    challengesDone:{}, activeChallenge:null, challengeStartedAt:0, maxMasteries:0,
    // Chrono express (v3.17.4) : il démarre au premier choix de
    // spécialisation du défi et n'est JAMAIS remis à zéro ensuite —
    // ni par un reset doux, ni par une relance dans le même défi
    // (sorties de défi durcies, décision d'Alexandre). Ce marqueur
    // distingue ce premier choix des re-choix suivants, y compris
    // après rechargement entre le reset et le re-choix.
    challengeTimerStarted:false,
    // Règle stricte v3.16 (décision d'Alexandre) : une franchise née
    // d'un défi reste une franchise de défi jusqu'à sa fin, même si
    // le défi est abandonné en cours de route — aucun gain de
    // progression pendant le run, juste le point de défi éventuel.
    challengeRun:false,
    // Contrat quotidien (v3.9) : généré par date locale, voir calculations.js.
    contract:null,
    // Arbre de compétences (points multi-sources depuis v3.8).
    skillPoints:0, skillTree:{}, sacrifices:0,
    // Versions améliorées débloquées (v3.19) : {fleuriste:true,…},
    // permanent — sacrifice du type original maîtrisé, jamais perdu
    // (ni reset dur, ni re-maîtrise de l'originale).
    unlockedUpgrades:{},
    goals:{}, buyMode:"1", lang:null, lastSeen:Date.now(),
    // Onglets v3.13 : onglet actif conservé, et palier de défis déjà vu
    // (badge « nouveaux défis » sur l'onglet Progression).
    activeTab:"shop", seenChallengeLevel:0,
    stats:{relances:0, typesRelaunched:{}, everComplete:false, maxOwnedSingle:0, totalEarned:0}
  };
}

// L'état de partie courant, initialisé par js/save.js (S = load()).
let S;
