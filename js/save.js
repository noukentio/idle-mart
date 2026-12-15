/* ============================================================
   Idle Mart — js/save.js
   Rôle : chargement/migration de la sauvegarde, écriture, gains hors-ligne.
   Dépend de : js/config.js, js/data.js, js/state.js. applyOfflineGains() utilise en plus
   js/calculations.js et js/render.js, mais seulement quand main.js l'appelle.
   Modifier ici si : le format de sauvegarde évolue (migration) ou les règles hors-ligne changent.
   Script classique (pas de module ES) : les déclarations
   top-level sont partagées entre fichiers, chargés dans
   l'ordre indiqué par index.html. Voir ARCHITECTURE.md.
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
    return {...base, ...parsed, signatures,
      masteries:{...base.masteries, ...(parsed.masteries||{})},
      stats:{...base.stats, ...(parsed.stats||{})}};
  }catch(e){ return freshState(); }
}
function save(){ S.lastSeen = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }

// Gains hors-ligne, appliqués une fois au démarrage par js/main.js.
function applyOfflineGains(){
  const elapsed=(Date.now()-(S.lastSeen||Date.now()))/1000;
  if(S.type && elapsed>60){
    const cap=((S.type==="maison" && specializationActive(S.type))?OFFLINE_CAP_HOURS_MAISON:OFFLINE_CAP_HOURS)*3600;
    const gain=pps()*Math.min(elapsed,cap)*OFFLINE_RATE;
    if(gain>0){
      S.money+=gain; S.stats.totalEarned+=gain;
      const el=$("offline"); el.hidden=false;
      el.textContent="🌙 Pendant ton absence ("+Math.round(Math.min(elapsed,cap)/60)+
        " min comptées), la boutique a rapporté "+eur(gain)+" (50 % du rythme normal).";
    }
  }
}

// Chargement initial de la partie (ou nouvelle partie si aucune sauvegarde).
S = load();
