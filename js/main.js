/* ============================================================
   Idle Mart — js/main.js
   Rôle : le point d'entrée : branchements des boutons de réglages, boucle de jeu, démarrage.
   Dépend de : tous les autres modules (chargé en dernier).
   Modifier ici si : un réglage s'ajoute ou le rythme de la boucle change (tick toutes les frames,
   rendu throttlé à 10/s, sauvegarde toutes les 5 s).
   Script classique (pas de module ES) : les déclarations
   top-level sont partagées entre fichiers, chargés dans
   l'ordre indiqué par index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";

$("clickBtn").addEventListener("click",()=>{
  const v=clickValue(); S.money+=v; S.stats.totalEarned+=v; render();
});
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{
  S.buyMode=b.dataset.mode; save(); render();
}));
$("relaunchBtn").addEventListener("click",()=>{
  if(!canRelaunch()) return;
  const oldType=S.type;
  S.vibe+=relaunchGain();
  S.franchise+=1;
  S.masteries[oldType]=(S.masteries[oldType]||0)+1;
  S.stats.relances+=1;
  S.stats.typesRelaunched[oldType]=true;
  S.type=null; resetRun(false);
  $("chooseTitle").textContent="Relance réussie ! Choisir le prochain type de boutique";
  checkGoals(); save();
  renderTypeChoices(); render();
  window.scrollTo({top:0,behavior:"smooth"});
});
$("renameBtn").addEventListener("click",()=>{
  const name=$("renameInput").value.trim();
  if(name){ S.shopName=name; save(); render(); toast("Boutique renommée : "+name); }
});
$("softResetBtn").addEventListener("click",()=>{
  if(!S.type || !confirm("Reset doux : recommencer ce run sans bonus de relance ? Franchise, vibe et maîtrises sont gardées.")) return;
  resetRun(false); save(); render();
});
$("hardResetBtn").addEventListener("click",()=>{
  if(!confirm("Reset dur : perdre franchise et vibe, garder maîtrises, objectifs et articles signature ?")) return;
  S.vibe=0; S.franchise=0; S.peakPps=0; S.type=null; resetRun(false);
  $("chooseTitle").textContent="Nouveau départ — choisir un type de boutique";
  save(); renderTypeChoices(); render();
});
$("wipeBtn").addEventListener("click",()=>{
  if(!confirm("Supprimer définitivement la sauvegarde Idle Mart ?")) return;
  if(!confirm("Vraiment tout effacer, maîtrises et objectifs compris ?")) return;
  localStorage.removeItem(SAVE_KEY); S=freshState();
  $("chooseTitle").textContent="Ouvrir ta première boutique";
  save(); renderTypeChoices(); render();
});


let last=performance.now(), saveTimer=0, lastRender=0;
function tick(now){
  const dt=Math.min(1,(now-last)/1000); last=now;
  if(S.type){
    const gain=pps()*dt;
    S.money+=gain; S.stats.totalEarned+=gain;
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
renderTypeChoices();
render();
requestAnimationFrame(tick);
