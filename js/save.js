/* ============================================================
   Idle Mart — js/save.js
   Rôle : chargement/migration de la sauvegarde, écriture, gains hors-ligne.
   Dépend de : js/config.js, js/data.js, js/state.js.
   Modifier ici si : le format de sauvegarde évolue ou les règles hors-ligne changent.
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";


function load(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return freshState();
    const parsed = JSON.parse(raw);
    const base = freshState();
    const signatures={...base.signatures};
    for(const k of Object.keys(TYPES)){
      const arr=(parsed.signatures||{})[k];
      if(Array.isArray(arr)) signatures[k]=Array.from({length:10},(_,i)=>!!arr[i]);
    }
    // Migration v3.6 -> v3.9 : Signature Or, défis, contrat quotidien.
    // Les champs absents des anciennes sauvegardes partent à zéro, rien
    // d'existant n'est perdu.
    const gold={...base.gold};
    for(const k of Object.keys(TYPES)){
      const arr=(parsed.gold||{})[k];
      if(Array.isArray(arr)) gold[k]=Array.from({length:10},(_,i)=>!!arr[i] && signatures[k][i]);
    }
    const state={...base, ...parsed, signatures, gold,
      goldPointAwarded:{...(parsed.goldPointAwarded||{})},
      challengesDone:{...(parsed.challengesDone||{})},
      activeChallenge:CHALLENGES.some(c=>c.id===parsed.activeChallenge)?parsed.activeChallenge:null,
      contract:(parsed.contract && typeof parsed.contract==="object")?parsed.contract:null,
      skillTree:{...(parsed.skillTree||{})},
      stats:{...base.stats, ...(parsed.stats||{})}};
    // Migration v3.10 -> v3.11 : déblocage progressif des défis par
    // maîtrises. maxMasteries est reconstruit sans rien re-verrouiller :
    // maîtrises actuelles, palier des défis déjà réussis ou en cours
    // (ouverts à tous avant la v3.11), et 5 si un sacrifice a déjà eu
    // lieu (il suppose les 5 maîtrises). Points déjà gagnés conservés.
    const masteredNow=Object.keys(TYPES)
      .filter(k=>signatures[k].every(Boolean)).length;
    const challengeTier=Math.max(0,...CHALLENGES
      .filter(c=>state.challengesDone[c.id] || state.activeChallenge===c.id)
      .map(c=>c.unlockMasteries||0));
    state.maxMasteries=Math.max(parsed.maxMasteries||0, masteredNow,
      challengeTier, (parsed.sacrifices||0)>0?5:0);
    // Migration v3.12 -> v3.13 : onglets. Onglet inconnu -> Boutique
    // (le repli Compétences non révélé est fait au rendu, treeVisible
    // dépendant de S). Palier de défis déjà vu : une ancienne sauvegarde
    // ne reçoit pas de badge rétroactif pour ses déblocages passés.
    if(!["shop","progress","skills","settings"].includes(state.activeTab))
      state.activeTab="shop";
    if(typeof parsed.seenChallengeLevel!=="number")
      state.seenChallengeLevel=state.maxMasteries;
    // Migration v2 -> v3 : les niveaux de maîtrise disparaissent
    // (maîtrise = 10/10 Signature). Leur valeur est convertie en vibe
    // (+0,03 par niveau, l'ancien bonus global) pour ne rien perdre.
    if(parsed.masteries){
      const levels=Object.values(parsed.masteries).reduce((a,b)=>a+(b||0),0);
      state.vibe=(state.vibe||0)+0.03*levels;
      delete state.masteries;
    }
    // Migration v3.2 -> v3.3 : les bonus de palier se réclament par un
    // bouton. Les paliers déjà atteints dans une ancienne sauvegarde sont
    // considérés réclamés, pour ne pas faire chuter la production.
    if(!Array.isArray(parsed.claimedMilestones))
      state.claimedMilestones=(state.owned||[]).map(n=>
        MILESTONES.filter(th=>n>=th).length);
    // Type inconnu (sauvegarde corrompue ou future) : retour au choix
    // de type plutôt qu'un plantage. Le pseudo-type bazar (v3.15) est
    // un état valide : recharger en pleine franchise bazar fonctionne.
    if(state.type!==null && !TYPES[state.type] && state.type!==BAZAR_TYPE)
      state.type=null;
    // Migration v3.15 -> v3.16 : règle stricte des défis. Une
    // sauvegarde avec un défi en cours, ou une franchise bazar en
    // cours (le bazar ne naît que d'un défi), est une franchise de
    // défi : aucun gain de progression jusqu'à sa fin. Sans boutique
    // ni défi actif, il n'y a pas de franchise en cours à marquer.
    state.challengeRun = !!(parsed.challengeRun || state.activeChallenge
      || state.type===BAZAR_TYPE);
    if(!state.type && !state.activeChallenge) state.challengeRun=false;
    state.version=3;
    return state;
  }catch(e){ return freshState(); }
}
function save(){ S.lastSeen = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }

// Gains hors-ligne, appliqués une fois au démarrage par js/main.js.
function applyOfflineGains(){
  const elapsed=(Date.now()-(S.lastSeen||Date.now()))/1000;
  if(S.type && !S.awaitingSpecialization && elapsed>60){
    const cap=OFFLINE_CAP_HOURS*3600;
    const gain=pps()*Math.min(elapsed,cap)*OFFLINE_RATE;
    if(gain>0){
      S.money+=gain;
      // Règle stricte v3.16 : en franchise de défi, l'argent et
      // l'objectif de spécialisation progressent (c'est le défi),
      // mais stats et contrat quotidien sont gelés.
      if(!isChallengeRun()) S.stats.totalEarned+=gain;
      // La part du produit spécialisé compte pour son objectif de revenus.
      if(S.specialization!==null && pps()>0)
        S.specRevenue+=gain*(itemPps(S.specialization)/pps());
      if(!isChallengeRun() && S.contract && S.type===S.contract.type && pps()>0)
        S.contract.progress=(S.contract.progress||0)+gain*(itemPps(S.contract.item)/pps());
      const el=$("offline"); el.hidden=false;
      $("offlineText").textContent=t("offline",{min:Math.round(Math.min(elapsed,cap)/60),gain:eur(gain)});
    }
  }
}

// Chargement initial de la partie.
S = load();
