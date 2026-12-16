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
  $("contractHint").textContent=t("contractHint",{vibe:trim(CONTRACT_VIBE)});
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
    S.specRevenue+=v*(itemPps(S.specialization)/pps());
  const contract=ensureContract();
  // Règle stricte v3.16 : le contrat ne progresse pas en défi.
  if(!isChallengeRun() && S.type===contract.type && pps()>0)
    contract.progress=(contract.progress||0)+v*(itemPps(contract.item)/pps());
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
  if(S.specialization!==null && !objectiveReached() &&
     !confirm(t(isChallengeRun()?"relaunchConfirmChallenge":"relaunchConfirm"))) return;
  endFranchise(false);
});
$("validateBtn").addEventListener("click",validatePrestige);
$("contractBtn").addEventListener("click",claimContract);
$("sacrificeBtn").addEventListener("click",()=>{ skillSig=""; sacrificeShops(); });
$("renameBtn").addEventListener("click",()=>{
  const name=$("renameInput").value.trim();
  if(name){ S.shopName=name; save(); render(); toast(t("renamedToast",{name:name})); }
});
$("softResetBtn").addEventListener("click",()=>{
  if(!S.type || S.awaitingSpecialization ||
     !confirm(isChallengeRun()?t("softResetConfirmChallenge"):softResetConfirmText())) return;
  // Règle stricte v3.16 : le reset doux lève la contrainte du défi
  // (point perdu) mais la franchise reste une franchise de défi
  // jusqu'à sa fin — pas de contournement par reset.
  S.activeChallenge=null; S.challengeStartedAt=0;
  resetRun(false); S.awaitingSpecialization=true; choicesSig=""; save(); render();
});
$("hardResetBtn").addEventListener("click",()=>{
  if(!confirm(hardResetConfirmText())) return;
  // Type abandonné (v3.17.2) : mémorisé avant d'effacer le verrou,
  // pour que changer de type au re-choix fasse perdre ses
  // Signatures. Un second reset dur sur l'écran de re-choix garde
  // le même type abandonné (hardResetLoss le retrouve).
  const loss=hardResetLoss();
  S.vibe=0; S.franchise=0; S.peakPps=0; S.type=null;
  S.activeChallenge=null; S.challengeStartedAt=0; S.challengeRun=false; resetRun(false);
  // Reset dur v3.17.1 (correction d'Alexandre) : il réinitialise la
  // boutique, donc il efface aussi le verrou de type v3.17 et permet
  // de re-choisir son type — la porte de sortie si on s'est trompé
  // de type initial. Signatures/objectifs/défis/arbre conservés. Le
  // type alors choisi re-verrouille si toujours aucune maîtrise
  // (openShop) ; le marqueur fait survivre le re-choix à un
  // rechargement sur l'écran de choix (save.js). Après une maîtrise,
  // choix libre comme avant, marqueur inutile. Fermeture d'exploit
  // v3.17.2 : le type abandonné est mémorisé, changer de type au
  // re-choix efface ses Signatures (openShop), re-choisir le même
  // type ne fait rien perdre. La confirmation avertit avant.
  S.lockedType=null;
  S.typeChoiceAfterHardReset=masteredCount()===0;
  S.abandonedTypeAfterHardReset=loss ? loss.type : null;
  choicesSig=""; save(); render();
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
      S.specRevenue+=itemPps(S.specialization)*dt;
    // Règle stricte v3.16 : en franchise de défi, stats, contrat,
    // pic de production et objectifs permanents sont gelés — seuls
    // l'argent et l'objectif de spécialisation progressent.
    if(!isChallengeRun()){
      S.stats.totalEarned+=gain;
      if(activeShop){
        const contract=ensureContract();
        if(S.type===contract.type)
          contract.progress=(contract.progress||0)+itemPps(contract.item)*dt;
        S.peakPps=Math.max(S.peakPps,shopPps());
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
