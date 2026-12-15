/* ============================================================
   Idle Mart — js/main.js
   Rôle : le point d'entrée : branchements, boucle de jeu, démarrage.
   Dépend de : tous les autres modules (chargé en dernier).
   Modifier ici si : un réglage s'ajoute ou le rythme de la boucle change.
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";


$("clickBtn").addEventListener("click",e=>{
  const v=clickValue(); S.money+=v; S.stats.totalEarned+=v;
  const card=$("headerCard"), rect=card.getBoundingClientRect();
  const f=document.createElement("span");
  f.className="floater"; f.textContent="+"+eur(v);
  f.style.left=((e.clientX||rect.left+rect.width/2)-rect.left-14)+"px";
  f.style.top=((e.clientY||rect.top+rect.height-40)-rect.top-10)+"px";
  card.appendChild(f); setTimeout(()=>f.remove(),1000);
  const moneyEl=$("money");
  moneyEl.classList.remove("pop"); void moneyEl.offsetWidth; moneyEl.classList.add("pop");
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
  choicesSig=""; itemsSig=""; skillSig=""; shelvesSig=""; save(); render();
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

// --- Petits clients qui achètent dans les rayons (purement visuel) ---
const SHOPPER_FACES=["🧍","🚶","🧑","👩","👨","🧕","👵","👴"];
let activeShoppers=0;
function spawnShopper(){
  if(!S.type || S.awaitingSpecialization || activeShoppers>=3) return;
  if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const stocked=COSTS.map((_,i)=>i).filter(i=>S.owned[i]>0);
  if(!stocked.length) return;
  // Les articles qui rapportent le plus attirent le plus de clients.
  const weights=stocked.map(i=>Math.sqrt(itemPps(i))+0.01);
  let pick=stocked[0], roll=Math.random()*weights.reduce((a,b)=>a+b,0);
  for(let k=0;k<stocked.length;k++){ roll-=weights[k]; if(roll<=0){ pick=stocked[k]; break; } }
  const col=pick%5, row=Math.floor(pick/5);
  const fromLeft=Math.random()<0.5;
  const el=document.createElement("div");
  el.className="shopper";
  el.innerHTML='<span class="bubble">'+TYPES[S.type].items[pick][1]+" 🪙</span>"+
    '<span class="walker">'+SHOPPER_FACES[Math.floor(Math.random()*SHOPPER_FACES.length)]+"</span>";
  el.style.left=(fromLeft?-4:104)+"%";
  el.style.top=(row===0?34:78)+"%";
  $("customerLayer").appendChild(el);
  activeShoppers++;
  requestAnimationFrame(()=>{ el.style.left=(10+col*20)+"%"; });
  setTimeout(()=>{ // arrivé devant l'article : il achète
    el.classList.add("buying");
    setTimeout(()=>{ // puis repart, article en main
      el.classList.remove("buying");
      el.style.left=(fromLeft?104:-4)+"%";
      setTimeout(()=>{ el.remove(); activeShoppers--; },1700);
    },950);
  },1650);
}
setInterval(spawnShopper,2600);
setTimeout(spawnShopper,700);

// Gains hors-ligne : une seule fois au démarrage, avant le premier rendu
// (et avant tout save(), qui écraserait S.lastSeen).
applyOfflineGains();
render();
requestAnimationFrame(tick);
