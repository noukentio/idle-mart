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
    const state={...base, ...parsed, signatures,
      skillTree:{...(parsed.skillTree||{})},
      stats:{...base.stats, ...(parsed.stats||{})}};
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
      S.money+=gain; S.stats.totalEarned+=gain;
      // La part du produit spécialisé compte pour son objectif de revenus.
      if(S.specialization!==null && pps()>0)
        S.specRevenue+=gain*(itemPps(S.specialization)/pps());
      const el=$("offline"); el.hidden=false;
      el.textContent=t("offline",{min:Math.round(Math.min(elapsed,cap)/60),gain:eur(gain)});
    }
  }
}

// Chargement initial de la partie.
S = load();
