/* ============================================================
   Idle Mart — js/main.js
   Rôle : le point d'entrée : branchements, boucle de jeu, démarrage.
   Dépend de : tous les autres modules (chargé en dernier).
   Modifier ici si : un réglage s'ajoute ou le rythme de la boucle change.
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";


$("clickBtn").addEventListener("click",()=>{
  const v=clickValue(); S.money+=v; S.stats.totalEarned+=v;
  if(S.specialization!==null && pps()>0)
    S.specRevenue+=v*(itemPps(S.specialization)/pps());
  render();
});
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{
  S.buyMode=b.dataset.mode; save(); render();
}));
$("relaunchBtn").addEventListener("click",()=>{
  if(!canRelaunch()) return;
  if(S.specialization!==null && !objectiveReached() &&
     !confirm("Relancer abandonne la spécialisation en cours, sans variante. Continuer ?")) return;
  endFranchise(false);
});
$("validateBtn").addEventListener("click",validatePrestige);
$("sacrificeBtn").addEventListener("click",()=>{ skillSig=""; sacrificeShops(); });
$("renameBtn").addEventListener("click",()=>{
  const name=$("renameInput").value.trim();
  if(name){ S.shopName=name; save(); render(); toast("Boutique renommée : "+name); }
});
$("softResetBtn").addEventListener("click",()=>{
  if(!S.type || S.awaitingSpecialization ||
     !confirm("Reset doux : recommencer cette franchise sans bonus ? Franchise, vibe, signatures et arbre sont gardés.")) return;
  resetRun(false); S.awaitingSpecialization=true; choicesSig=""; save(); render();
});
$("hardResetBtn").addEventListener("click",()=>{
  if(!confirm("Reset dur : perdre franchise et vibe, garder signatures, objectifs et arbre de compétences ?")) return;
  S.vibe=0; S.franchise=0; S.peakPps=0; S.type=null; resetRun(false);
  choicesSig=""; save(); render();
});
$("wipeBtn").addEventListener("click",()=>{
  if(!confirm("Supprimer définitivement la sauvegarde Idle Mart ?")) return;
  if(!confirm("Vraiment tout effacer, signatures et arbre de compétences compris ?")) return;
  localStorage.removeItem(SAVE_KEY); S=freshState();
  choicesSig=""; itemsSig=""; skillSig=""; save(); render();
});

let last=performance.now(), saveTimer=0, lastRender=0;
function tick(now){
  const dt=Math.min(1,(now-last)/1000); last=now;
  if(S.type && !S.awaitingSpecialization){
    const gain=pps()*dt;
    S.money+=gain; S.stats.totalEarned+=gain;
    if(S.specialization!==null) S.specRevenue+=itemPps(S.specialization)*dt;
    S.peakPps=Math.max(S.peakPps,shopPps());
    checkGoals();
  }
  saveTimer+=dt;
  if(saveTimer>5){ saveTimer=0; save(); }
  if(now-lastRender>100){ lastRender=now; render(); }
  requestAnimationFrame(tick);
}
// Gains hors-ligne : une seule fois au démarrage, avant le premier rendu
// (et avant tout save(), qui écraserait S.lastSeen).
applyOfflineGains();
render();
requestAnimationFrame(tick);
