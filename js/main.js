/* ============================================================
   Idle Mart — js/main.js
   Rôle : le point d'entrée : branchements, boucle de jeu, démarrage.
   Dépend de : tous les autres modules (chargé en dernier).
   Modifier ici si : un réglage s'ajoute ou le rythme de la boucle change.
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";


// Textes statiques d'index.html, dans la langue courante.
function applyStaticTexts(){
  document.documentElement.lang=lang();
  document.title=t("title");
  $("modesGroup").setAttribute("aria-label",t("buyQty"));
  $("relaunchTitle").textContent=t("relaunchTitle");
  $("relaunchBtn").textContent=t("relaunchBtn");
  $("specTitle").textContent=t("specTitle");
  $("masteriesTitle").textContent=t("masteriesTitle");
  $("masteriesHint").textContent=masteriesHintText(); // anti-spoil Or v3.12 + arbre v3.16.4
  $("skillTitle").textContent=t("skillTitle");
  $("contractTitle").textContent=t("contractTitle");
  $("contractHint").textContent=t(hasNode("row2_contract")?"contractHintRow2":"contractHint",{vibe:trim(contractVibe())});
  $("challengesTitle").textContent=t("challengesTitle");
  $("challengesHint").textContent=t("challengesHint");
  $("goalsTitle").textContent=t("goalsTitle");
  $("goalsHint").textContent=t("goalsHint");
  $("settingsTitle").textContent=t("settingsTitle");
  $("renameInput").placeholder=t("shopNamePlaceholder");
  $("renameInput").setAttribute("aria-label",t("shopNamePlaceholder"));
  $("renameBtn").textContent=t("renameBtn");
  $("softResetBtn").textContent=softResetBtnText(); // anti-spoil v3.16.4
  $("hardResetBtn").textContent=hardResetBtnText();
  $("wipeBtn").textContent=t("wipeBtn");
  $("settingsHint").textContent=settingsHintText();
  $("languageLabel").textContent=t("language");
  $("offlineClose").setAttribute("aria-label",t("close"));
  $("footer").textContent=t("footer");
  document.querySelectorAll("[data-lang]").forEach(b=>
    b.classList.toggle("on",b.dataset.lang===lang()));
}
document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>{
  S.lang=b.dataset.lang;
  choicesSig=""; itemsSig=""; skillSig=""; shelvesSig=""; challengesSig="";
  save(); applyStaticTexts(); render();
}));

// Onglets v3.13 : clic + navigation clavier (flèches, Début/Fin),
// onglets masqués (Compétences non révélé) sautés.
for(const tab of TABS)
  $(tab.btn).addEventListener("click",()=>setActiveTab(tab.id));
$("tabBar").addEventListener("keydown",e=>{
  const visible=TABS.filter(x=>x.id!=="skills" || treeVisible());
  const idx=visible.findIndex(x=>x.id===S.activeTab);
  let next=null;
  if(e.key==="ArrowRight") next=visible[(idx+1)%visible.length];
  else if(e.key==="ArrowLeft") next=visible[(idx-1+visible.length)%visible.length];
  else if(e.key==="Home") next=visible[0];
  else if(e.key==="End") next=visible[visible.length-1];
  if(next){ e.preventDefault(); setActiveTab(next.id); $(next.btn).focus({preventScroll:true}); }
});

// Clic des 10 % : façade en Boutique, montant en en-tête compact
// hors Boutique (v3.13.2). Même action, mêmes règles dans les deux cas.
function shopClick(e){
  // Boutique fermée pendant les choix (v3.16.5) : aucun gain, aucun
  // floater, aucune progression d'objectif ou de contrat au clic.
  if(!shopOpen()) return;
  if(challengeFlag("noClick")) return; // défi Sans clic, les deux zones
  const v=clickValue(); S.money+=v;
  if(!isChallengeRun()) S.stats.totalEarned+=v; // stats gelées en défi (v3.16)
  const card=$("headerCard"), rect=card.getBoundingClientRect();
  const f=document.createElement("span");
  f.className="floater"; f.textContent="+"+eur(v);
  f.style.left=((e.clientX||rect.left+rect.width/2)-rect.left-14)+"px";
  f.style.top=((e.clientY||rect.top+rect.height-40)-rect.top-10)+"px";
  card.appendChild(f); setTimeout(()=>f.remove(),1000);
  const moneyEl=$("money");
  moneyEl.classList.remove("pop"); void moneyEl.offsetWidth; moneyEl.classList.add("pop");
  if(S.specialization!==null && pps()>0)
    S.specRevenue+=specRevenueShare(v); // objectif partagé rangée 2 inclus
  const contract=ensureContract();
  // Règle stricte v3.16 : le contrat ne progresse pas en défi.
  // Contrat cadre (rangée 2) : progression quel que soit le type.
  if(!isChallengeRun() && contractCountsCurrentType() && pps()>0)
    contract.progress=(contract.progress||0)
      +v*((S.type===contract.type?itemPps(contract.item):shopPps())/pps());
  render();
}
$("clickBtn").addEventListener("click",shopClick);
$("compactLine").addEventListener("click",e=>{
  if(S.activeTab!=="shop") shopClick(e); // en Boutique, façade seule
});
$("compactLine").addEventListener("keydown",e=>{
  if(S.activeTab==="shop") return;
  if(e.key==="Enter" || e.key===" "){ e.preventDefault(); shopClick(e); }
});
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{
  S.buyMode=b.dataset.mode; save(); render();
}));
$("relaunchBtn").addEventListener("click",()=>{
  if(!canRelaunch()) return;
  // Relance en défi facile « même franchise » (v3.17.5) : elle fait
  // perdre le défi et force un reset dur — endFranchise porte la
  // garde et la confirmation de perte, pas de double confirmation.
  // Autres défis (v3.17.4) : nouvelle franchise sous le même défi,
  // confirmation explicite toujours demandée (même objectif
  // atteint : valider rapporterait le point, relancer le diffère).
  if(challengeFlag("sameFranchise")){
    // rien ici : la garde d'endFranchise confirme et tranche
  }else if(S.activeChallenge){
    if(!confirm(t("relaunchConfirmChallenge",
      {label:challengeText(activeChallengeDef())[0]}))) return;
  }else if(S.specialization!==null && !canValidatePrestige() &&
     !confirm(t(isChallengeRun()?"relaunchConfirmChallengeLegacy":"relaunchConfirm"))) return;
  endFranchise(false);
});
$("validateBtn").addEventListener("click",validatePrestige);
$("contractBtn").addEventListener("click",claimContract);
$("renameBtn").addEventListener("click",()=>{
  const name=$("renameInput").value.trim();
  if(name){ S.shopName=name; save(); render(); toast(t("renamedToast",{name:name})); }
});
// Reset doux : logique et gardes dans softReset() (js/actions.js),
// y compris la perte d'un défi facile « même franchise » (v3.17.5).
$("softResetBtn").addEventListener("click",softReset);
$("hardResetBtn").addEventListener("click",()=>{
  if(!confirm(hardResetConfirmText())) return;
  hardReset(); // factorisé dans js/actions.js (partagé avec l'abandon de défi v3.17.3)
});
$("wipeBtn").addEventListener("click",()=>{
  if(!confirm(t("wipeConfirm1"))) return;
  if(!confirm(wipeConfirm2Text())) return;
  localStorage.removeItem(SAVE_KEY); const keepLang=S.lang; S=freshState(); S.lang=keepLang;
  choicesSig=""; itemsSig=""; skillSig=""; shelvesSig=""; challengesSig=""; save(); applyStaticTexts(); render();
});

let last=performance.now(), saveTimer=0, lastRender=0;
function tick(now){
  // Le prochain frame est programmé EN PREMIER (v3.16.1) : une
  // exception dans le tick ou le rendu ne doit plus tuer la boucle
  // de jeu définitivement (écran figé rapporté après la validation
  // d'une première Signature). Le try/catch contient l'erreur, le
  // jeu continue au frame suivant.
  requestAnimationFrame(tick);
  const dt=Math.min(1,(now-last)/1000); last=now;
  try{
    const activeShop=shopOpen();
    // Pendant le choix du type / de la spécialisation (v3.16.5,
    // décision d'Alexandre), la boutique n'est pas ouverte : aucun
    // revenu ne tombe, ni rayons ni franchise. pps() vaut alors 0
    // et l'affichage annonce honnêtement +0/s, boutique fermée.
    // (La v3.16.1 créditait le revenu de franchise pendant le
    // choix ; retiré, le vrai gel était corrigé en v3.16.2.)
    const gain=pps()*dt;
    S.money+=gain;
    if(activeShop && S.specialization!==null)
      S.specRevenue+=specRevenueRate()*dt; // objectif partagé rangée 2 inclus
    // Règle stricte v3.16 : en franchise de défi, stats, contrat,
    // pic de production et objectifs permanents sont gelés — seuls
    // l'argent et l'objectif de spécialisation progressent.
    if(!isChallengeRun()){
      S.stats.totalEarned+=gain;
      if(activeShop){
        const contract=ensureContract();
        if(contractCountsCurrentType())
          contract.progress=(contract.progress||0)
            +(S.type===contract.type?itemPps(contract.item):shopPps())*dt;
        S.peakPps=Math.max(S.peakPps,shopPps());
        S.bestPeakPps=Math.max(S.bestPeakPps||0,S.peakPps); // v3.18 : référence objectif de défi
        checkGoals();
      }
    }
    saveTimer+=dt;
    if(saveTimer>5){ saveTimer=0; save(); }
    if(now-lastRender>100){ lastRender=now; render(); }
  }catch(e){ console.error("Idle Mart tick:",e); }
}

// --- Petits clients qui achètent dans les rayons (purement visuel) ---
const SHOPPER_FACES=["🧍","🚶","🧑","👩","👨","🧕","👵","👴"];
let activeShoppers=0;
function spawnShopper(){
  // Scène masquée hors Boutique (en-tête compact v3.13.1) : pas de
  // nouveau client, ceux en cours finissent leurs minuteurs et se
  // retirent ; l'intervalle reprend tout seul au retour en Boutique.
  if(S.activeTab!=="shop") return;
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
  el.innerHTML='<span class="bubble">'+slotIcon(pick)+" 🪙</span>"+ // icône d'origine (bazar v3.15)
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
// Bandeau hors-ligne fermable (v3.13.1) + auto-masquage après 12 s :
// il ne doit pas repousser le contenu indéfiniment.
$("offlineClose").addEventListener("click",()=>{ $("offline").hidden=true; });
applyOfflineGains();
if(!$("offline").hidden)
  setTimeout(()=>{ $("offline").hidden=true; },12000);
applyStaticTexts();
render();
requestAnimationFrame(tick);
