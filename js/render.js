/* ============================================================
   Idle Mart — js/render.js
   Rôle : tout l'affichage, en bonus RÉELS (effectifs) partout, jamais en valeurs de base.
   Dépend de : js/calculations.js pour les chiffres, l'état S. Les boutons créés ici appellent js/actions.js au clic.
   Modifier ici si : l'interface change. Ne reconstruire une liste de boutons que si son contenu visible change, sinon les clics se perdent.
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";


const $ = id => document.getElementById(id);
let toastTimer=null;
function toast(msg){
  const el=$("toast"); el.textContent=msg; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),3600);
}
// File de toasts : aucun n'écrase l'autre (3,8 s d'intervalle).
function toastQueue(msgs){
  msgs.forEach((msg,i)=> i===0 ? toast(msg)
    : setTimeout(()=>toast(msg), i*3800));
}

// Thème de page (v3.14) : les accents CSS suivent la couleur du type
// de boutique en cours (body[data-theme], palettes dans style.css —
// quincaillerie orange, comme sa façade). Sans type choisi, thème
// générique gris (v3.16.6). Simple attribut : aucune liste n'est
// reconstruite, la transition CSS adoucit le changement (coupée en
// reduced-motion).
function renderTheme(){
  if(document.body) document.body.dataset.theme=S.type||"";
}

// Façade de la boutique : enseigne au nom choisi, logo et couleur selon
// le type, vitrines aux couleurs des articles. Toute la façade est le
// bouton des 10 % de revenus (clic branché dans js/main.js).
// Icône de l'article d'origine de l'emplacement i (bazar v3.15 :
// chaque article garde l'icône de sa boutique d'origine).
function slotIcon(i){
  const o=slotOrigin(i);
  return TYPES[o.type].items[o.rank][1];
}
// Pastille du type d'origine, affichée seulement au bazar (liste des
// articles et choix de spécialisation) : icône + nom du type, couleur
// de sa façade (voir .originTag dans style.css).
function originTag(i){
  if(!isBazar()) return "";
  const o=slotOrigin(i);
  return ' <span class="originTag" data-origin="'+o.type+'">'+
    TYPES[o.type].icon+" "+typeLabel(o.type)+"</span>";
}
function renderFacade(){
  const btn=$("clickBtn");
  btn.dataset.facadeType=S.type||""; // v3.16.2 : pas data-type, réservé aux cartes de choix
  const logo=!S.type?"🏪":isBazar()?"🧺":TYPES[S.type].icon;
  $("facadeLogo").textContent=logo;
  $("facadeLogo2").textContent=logo;
  $("facadeName").textContent=S.shopName;
  $("facadeType").textContent=S.type?typeLabel(S.type):"";
  if(!S.type){
    // Aucun type choisi (v3.16.6) : façade générique grise (CSS par
    // défaut), logo 🏪, aucun nom de type et vitrines vides — pas
    // les objets de la quincaillerie en repli.
    $("facadeWindow1").textContent="";
    $("facadeWindow2").textContent="";
  }else if(isBazar()){
    $("facadeWindow1").textContent=slotIcon(0)+" "+slotIcon(4);
    $("facadeWindow2").textContent=slotIcon(5)+" "+slotIcon(9);
  }else{
    const items=TYPES[S.type].items;
    $("facadeWindow1").textContent=items[0][1]+" "+items[4][1];
    $("facadeWindow2").textContent=items[5][1]+" "+items[9][1];
  }
  // Boutique fermée pendant les choix (v3.16.5) : façade désactivée
  // et légende honnête, aucun gain au tap.
  const caption=!shopOpen() ? t("clickClosed")
    : challengeFlag("noClick") ? t("clickDisabled")
    : t("clickShop",{v:eur(clickValue())});
  btn.disabled=!shopOpen();
  $("facadeCaption").textContent=caption;
  btn.setAttribute("aria-label",caption);
}

// --- Onglets (v3.13, compact v3.13.1, clic montant v3.13.2) --------------------------
// Barre fixe en bas de l'écran (pouce, mobile d'abord). En-tête complet
// en Boutique ; compact ailleurs (argent + rythme sur une ligne, façade
// et rayons masqués) pour que le contenu de l'onglet soit visible sans
// scroller. Changer d'onglet remonte en haut de page. Changer
// d'onglet ne bascule que hidden/class : aucune liste n'est reconstruite,
// les rendus continuent de mettre à jour les sections cachées sur place.
// L'onglet Compétences n'existe pas tant que l'arbre n'est pas révélé
// (anti-spoil v3.11/v3.12). Un choix bloquant en attente (type ou
// spécialisation) ramène automatiquement sur Boutique à son apparition ;
// le joueur peut ensuite aller voir ailleurs, le badge « ! » le rappelle.
const TABS=[
  {id:"shop",    btn:"tabBtnShop",    panel:"tabPanelShop",    label:"tabLabelShop",    badge:"badgeShop",    text:"tabShop"},
  {id:"progress",btn:"tabBtnProgress",panel:"tabPanelProgress",label:"tabLabelProgress",badge:"badgeProgress",text:"tabProgress"},
  {id:"skills",  btn:"tabBtnSkills",  panel:"tabPanelSkills",  label:"tabLabelSkills",  badge:"badgeSkills",  text:"tabSkills"},
  {id:"settings",btn:"tabBtnSettings",panel:"tabPanelSettings",label:"tabLabelSettings",badge:"badgeSettings",text:"tabSettings"}
];
let wasChoosing=null;
/* v3.21.1 : le défilement vit dans <main> (iframe itch sans
   scrollbars), plus dans la fenêtre. Tout retour en haut passe ici. */
function scrollGameTop(){
  const reduced=window.matchMedia
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scroller=document.querySelector("main");
  if(scroller) scroller.scrollTo({top:0,behavior:reduced?"auto":"smooth"});
  window.scrollTo({top:0,behavior:reduced?"auto":"smooth"});
}
function scrollToTabTop(){ scrollGameTop(); }
function setActiveTab(tab){
  if(tab==="skills" && !treeVisible()) tab="shop";
  S.activeTab=tab;
  if(tab==="progress") S.seenChallengeLevel=challengeMasteryLevel();
  save(); render(); scrollToTabTop();
}
function renderTabs(choosing){
  const previousTab=S.activeTab;
  if(!TABS.some(x=>x.id===S.activeTab)) S.activeTab="shop";
  if(S.activeTab==="skills" && !treeVisible()) S.activeTab="shop";
  if(choosing && wasChoosing!==true) S.activeTab="shop";
  wasChoosing=choosing;
  // Bascule forcée (choix bloquant qui apparaît) : remonter aussi, le
  // choix doit être sous les yeux. Au premier rendu, ce scroll est un
  // no-op (page déjà en haut), sauf restauration de position.
  if(S.activeTab!==previousTab && previousTab!==undefined
     && TABS.some(x=>x.id===previousTab)) scrollToTabTop();
  if(S.activeTab==="progress") S.seenChallengeLevel=challengeMasteryLevel();
  ensureContract();
  const unseenChallenges=CHALLENGES.filter(c=>
    (c.unlockMasteries||0)>(S.seenChallengeLevel||0)
    && (c.unlockMasteries||0)<=challengeMasteryLevel()
    && !S.challengesDone[c.id] && S.activeChallenge!==c.id).length;
  const badges={
    shop:(choosing||canValidatePrestige())?"!":"",
    // Contrat non réclamable pendant une franchise de défi (v3.16) :
    // pas de badge pour une réclamation bloquée.
    progress:String(((contractReached() && !isChallengeRun())?1:0)+unseenChallenges),
    skills:String(S.skillPoints>0?S.skillPoints:0),
    settings:""
  };
  for(const tab of TABS){
    const active=S.activeTab===tab.id;
    $(tab.panel).hidden=!active;
    const btn=$(tab.btn);
    btn.hidden = tab.id==="skills" && !treeVisible();
    btn.classList.toggle("on",active);
    btn.setAttribute("aria-selected",active?"true":"false");
    btn.tabIndex=active?0:-1;
    const label=t(tab.text);
    if($(tab.label).textContent!==label) $(tab.label).textContent=label;
    const badge=$(tab.badge), value=active?"":badges[tab.id];
    badge.hidden=!value || value==="0";
    if(badge.textContent!==value) badge.textContent=value;
  }
  // En-tête compact hors Boutique (v3.13.1) : simple classe, la façade
  // et les rayons sont masqués en CSS, rien n'est reconstruit.
  const compact=S.activeTab!=="shop";
  $("headerCard").classList.toggle("compact",compact);
  // Clic sur le montant (v3.13.2) : hors Boutique, la ligne compacte
  // remplace la façade masquée pour le clic des 10 % (même action,
  // branchée dans js/main.js). En Boutique, elle redevient un simple
  // conteneur non focusable : la façade reste le seul bouton.
  const line=$("compactLine");
  if(compact){
    // Fermée pendant les choix (v3.16.5) : même 🚫 que le défi Sans
    // clic, libellé explicite, shopClick refuse de toute façon.
    const closed=!shopOpen(), disabled=closed || challengeFlag("noClick");
    line.setAttribute("role","button");
    line.tabIndex=0;
    line.setAttribute("aria-disabled",disabled?"true":"false");
    line.setAttribute("aria-label",closed?t("clickClosed")
      :disabled?t("clickDisabled")
      :t("clickAmount",{v:eur(clickValue())}));
    const hint=disabled?"🚫":"👆 +"+eur(clickValue());
    if($("compactHint").textContent!==hint) $("compactHint").textContent=hint;
  }else{
    line.setAttribute("role","");
    line.tabIndex=-1;
    line.setAttribute("aria-disabled","false");
    line.setAttribute("aria-label","");
  }
}

function render(){
  // Élément optionnel (v3.16.1) : un index.html en cache d'une autre
  // version ne doit pas faire throw chaque rendu.
  const news=$("news3211"); if(news) news.textContent=t("news3211");
  renderTheme();
  // Textes statiques sensibles au spoil (Or v3.12, défis/arbre
  // v3.16.4) : listes « gardés » dynamiques, mises à jour à chaque
  // rendu donc bascule sans rechargement quand une révélation tombe.
  $("masteriesHint").textContent=masteriesHintText();
  $("softResetBtn").textContent=softResetBtnText();
  $("hardResetBtn").textContent=hardResetBtnText();
  $("settingsHint").textContent=settingsHintText();
  renderFacade();
  $("money").textContent = eur(S.money);
  // Rythme réellement actif : +0/s pendant les choix (v3.16.5),
  // décomposition remplacée par la mention « boutique fermée » pour
  // ne pas laisser croire à un revenu de franchise en cours. Le
  // nombre de boutiques et la vibe restent affichés (état, pas flux).
  $("pps").textContent = "+"+fmt(pps())+"/s";
  $("breakdown").textContent = shopOpen()
    ? t("shelves")+" +"+fmt(shopPps())+"/s · "+t("franchise")+" +"+fmt(franchisePps())+"/s · "+
      S.franchise+" "+(S.franchise>1?t("shops"):t("shop"))+" · x"+trim(1+S.vibe)+" vibe"+
      (S.specialization!==null && S.type ? " · 🎯 "+itemName(S.type,S.specialization) : "")
    : t("shopClosed")+" · "+
      S.franchise+" "+(S.franchise>1?t("shops"):t("shop"))+" · x"+trim(1+S.vibe)+" vibe";

  const choosing = !shopOpen();
  renderTabs(choosing);
  $("chooseCard").hidden = !choosing;
  $("shopSection").hidden = choosing;
  if(choosing) renderChoices();
  renderShelves(); renderItems(); renderRelaunch(); renderSpecialization();
  renderMasteries(); renderChallenges(); renderContract(); renderSkillTree(); renderGoals(); renderModes();
}

// --- Choix de franchise : type, puis spécialisation -------------------
// Titre de fin de franchise (v3.16.1) : « ⭐ X Signature débloqué ! »
// posé par endFranchise/sacrificeType doit survivre au rendu du
// choix — avant, renderChoices l'écrasait aussitôt par le titre
// générique, l'écran semblait ne pas réagir à la validation.
let chooseTitleOverride=null;
let choicesSig="";
// Cartes de défis dans l'écran de choix (v3.17, demande d'Alexandre :
// « le lancement d'un défi se substitue au choix de type de
// boutique, présent dans la même interface »). Choisir un défi
// remplace le choix d'un type pour cette franchise ; on ne lance
// plus un défi depuis Progression en abandonnant la franchise en
// cours. Les cartes apparaissent sur l'écran de choix (type, et
// spécialisation tant que la boutique n'est pas ouverte — utile
// après un sacrifice, où le type est re-verrouillé mais les défis
// restent débloqués). Avant la première maîtrise, aucun défi
// visible nulle part (anti-spoil v3.11 inchangé).
function challengeChoiceCards(){
  if(!challengesVisible() || S.activeChallenge || isChallengeRun()) return "";
  return '<div class="choiceSectionTitle">'+t("challengeChoiceTitle")+"</div>"+
    // Anti-spoil v3.20 : le défi Or sans réserve n'apparaît qu'à son
    // déblocage (premier sacrifice), pas en carte verrouillée avant.
    CHALLENGES.filter(c=>!c.unlockUpgrade || challengeUnlocked(c)).map(c=>{
      const done=!!S.challengesDone[c.id], locked=!challengeUnlocked(c);
      // Défi Or sans réserve : débloqué mais aucun article Or
      // disponible (ex. seul type Or sacrifié) = pas lançable.
      const noGold=c.goldSpec && !done && !hasGoldArticle();
      const state=done?t("challengeDone")
        :locked?"🔒 "+t("challengeLocked",{n:c.unlockMasteries})
        :noGold?"🔒 "+t("challengeGoldNeedGold")
        :t("challengeStartHere");
      return '<button class="type challengeCard" '+
        (done||locked||noGold?"disabled":'data-challenge="'+c.id+'"')+"><b>"+
        (done?"✅":locked||noGold?"🔒":"🏅")+" "+challengeText(c)[0]+"</b><span>"+
        challengeText(c)[1]+"</span>"+
        // Objectif proportionnel au pic (v3.18) affiché avant
        // engagement : c'est ce montant, figé au lancement, qu'il
        // faudra atteindre en revenus du produit spécialisé. Défi Or
        // sans réserve : l'objectif dépend de l'article Or choisi.
        (done||locked?"":c.goldSpec
          ?"<span>"+t("challengeObjectiveGold")+"</span>"
          :"<span>"+t("challengeObjectiveOf",
            {v:eur(challengeObjectiveFor(c))})+"</span>")+
        "<span>"+t("challengeReward")+
        " · "+state+"</span></button>";
    }).join("");
}
function bindChallengeChoiceCards(){
  document.querySelectorAll("#typeGrid [data-challenge]").forEach(b=>
    b.addEventListener("click",()=>{ choicesSig=""; startChallenge(b.dataset.challenge); }));
}
function renderChoices(){
  // Les défis vus sur l'écran de choix ne doivent plus alimenter le
  // badge Progression « nouveaux défis » (cohérence v3.17).
  if(challengesVisible()) S.seenChallengeLevel=challengeMasteryLevel();
  const challengeSig="|ch"+challengeMasteryLevel()+"|"+(S.activeChallenge||"")+"|"+
    CHALLENGES.map(c=>S.challengesDone[c.id]?1:0).join("")+
    "|pk"+Math.round(Math.max(S.peakPps||0,S.bestPeakPps||0));
  const loss=(!S.type && S.typeChoiceAfterHardReset) ? hardResetLoss() : null;
  const sig = lang()+"|"+(chooseTitleOverride||"")+"|"+(S.lockedType||"")+"|"+
    (loss?loss.type+":"+loss.n:"")+"|"+
    (!S.type ? "type|"+unlockedTypeKeys().map(k=>signatureCount(k)+"/"+(goldVisibleFor(k)?goldCount(k):"-")).join(",")
                      : "spec|"+S.type+"|"+signatureCount(S.type)+"|"+goldCount(S.type)+"|"+(goldVisibleFor(S.type)?1:0)
                        +"|"+(isChallengeRun()?1:0)
                        +"|"+(topItemConditionApplies()?1:0)
                        +(isBazar()?"|"+BAZAR_ITEMS.map((o,i)=>(goldSigned(i)?"G":signed(i)?"S":"-")).join(""):""))
    +challengeSig;
  if(sig===choicesSig) return;
  if(!S.type){
    $("chooseTitle").textContent = chooseTitleOverride
      || (S.stats.relances||S.sacrifices ? t("chooseNew") : t("chooseFirst"));
    // Verrou v3.17 : mention sur l'écran initial (et après
    // sacrifice) — ce choix engage jusqu'à la première maîtrise.
    // Défi à type libre en cours : le type choisi est celui du défi.
    const lockingChoice=masteredCount()===0 && (S.maxMasteries||0)===0 && !isChallengeRun();
    $("chooseDesc").innerHTML = t("chooseTypeDesc")
      +(lockingChoice ? t("chooseTypeDescLocked") : "")
      // Avertissement v3.17.2 sur l'écran de re-choix après reset
      // dur : la perte en cas de changement de type est annoncée
      // avant le choix, pas découverte après.
      +(loss ? t("hardResetChoiceWarning",
          {n:loss.n, type:typeLabel(loss.type)}) : "")
      +(S.activeChallenge ? t("chooseTypeDescChallenge",
          {label:challengeText(activeChallengeDef())[0]}) : "");
    // Anti-spoil v3.19 : seules les versions améliorées débloquées
    // par un sacrifice apparaissent ici, après les originales
    // (difficulté 6-10, étoiles au-delà de l'échelle 1-5).
    $("typeGrid").innerHTML = unlockedTypeKeys()
      // Défi Or sans réserve (v3.20) : seuls les types ayant un
      // article Or sont proposés.
      .filter(k=>!challengeFlag("goldSpec") || typeHasGoldArticle(k))
      .map(k=>[k,TYPES[k]])
      .sort((a,b)=>a[1].difficulty-b[1].difficulty).map(([k,ty])=>
      '<button class="type" data-type="'+k+'"><b>'+ty.icon+" "+typeLabel(k)+"</b>"+
      '<span class="difficulty">'+t("difficulty")+" "
      +(ty.difficulty<=5
        ? "★".repeat(ty.difficulty)+"☆".repeat(5-ty.difficulty)
        : "★★★★★+"+(ty.difficulty-5))
      +" · "+t("diff_"+ty.difficulty)+"</span>"+
      (isUpgradedType(k)
        ? "<span>"+t("upgradedBadge",{mult:ty.objectiveMult})+"</span>" : "")+
      "<span>"+t("profile_"+k)+"</span>"+
      "<span>⭐ "+signatureCount(k)+"/10 "+t("signatureProducts")+
      (goldVisibleFor(k)?" · 🏆 "+goldCount(k)+"/10 "+t("goldProducts"):"")+
      (mastered(k)?' · <span class="done">'+t("mastered")+'</span>':"")+"</span>"+
      (lockingChoice ? "<span>"+t("typeCardLocked")+"</span>" : "")+
      (loss ? "<span>"+t(k===loss.type?"hardResetCardKeep":"hardResetCardLoss",
        {n:loss.n, type:typeLabel(loss.type)})+"</span>" : "")+
      "</button>").join("")
      +challengeChoiceCards();
    // Sélecteur scopé au conteneur (v3.16.2) : "[data-type]" seul
    // attrapait aussi la façade persistante (#clickBtn, qui portait
    // data-type pour son CSS) et lui empilait un listener openShop
    // à chaque reconstruction de l'écran de choix — accumulation
    // exponentielle au tap, gel total du thread principal.
    document.querySelectorAll("#typeGrid [data-type]").forEach(b=>
      b.addEventListener("click",()=>{ choicesSig=""; openShop(b.dataset.type); }));
    bindChallengeChoiceCards();
  }else{
    // Titre de fin de franchise conservé (v3.16.1), sinon titre de
    // spécialisation ; le verrou est expliqué dans la description.
    $("chooseTitle").textContent = chooseTitleOverride
      || t("specChoiceTitle",{type:typeLabel(S.type)});
    // Franchise de défi (règle stricte v3.16, bazar inclus) : texte
    // honnête — aucune variante à gagner, juste le point éventuel,
    // variante anti-spoil Or par principe v3.12.
    $("chooseDesc").innerHTML = challengeFlag("goldSpec")
      ? t("specChoiceDescGoldChallenge",{
          bonus:Math.round((SPEC_BONUS-1)*100), malus:trim(specMalus())})
      : isBazar()
      ? t(goldRevealed()?"specChoiceDescBazar":"specChoiceDescBazarEarly",{
          bonus:Math.round((SPEC_BONUS-1)*100), malus:trim(specMalus())})
      : isChallengeRun()
      ? t(goldRevealed()?"specChoiceDescChallenge":"specChoiceDescChallengeEarly",{
          bonus:Math.round((SPEC_BONUS-1)*100), malus:trim(specMalus())})
      : t(goldVisibleFor(S.type)?"specChoiceDesc":"specChoiceDescEarly",{
          bonus:Math.round((SPEC_BONUS-1)*100), malus:trim(specMalus()), mult:trim(signatureMult())});
    // Verrou de type v3.17 : expliquer pourquoi il n'y a pas de
    // choix de type, sans spoiler Or/défis/arbre.
    // Contrainte « même franchise » (v3.17.5) : annoncée dès l'écran
    // de spécialisation du défi facile, avant de s'engager.
    if(challengeFlag("sameFranchise"))
      $("chooseDesc").innerHTML+=t("specChoiceSameFranchise");
    // Condition 10e article (v3.21) : annoncée avant engagement,
    // seulement quand elle s'applique (anti-spoil avant 2 maîtrises,
    // jamais en défi).
    if(topItemConditionApplies())
      $("chooseDesc").innerHTML+=t("specChoiceTopItem",
        {top:itemName(S.type,9)});
    if(isTypeLocked() && S.type===S.lockedType && !isChallengeRun())
      $("chooseDesc").innerHTML =
        t("typeLockedDesc",{type:typeLabel(S.type),n:signatureCount(S.type)})
        +$("chooseDesc").innerHTML;
    $("typeGrid").innerHTML =
      // Défi Or sans réserve (v3.20) : pas de refus de
      // spécialisation, seuls les articles Or sont proposés.
      (challengeFlag("goldSpec") ? "" :
      '<button class="type" data-spec="none"><b>'+t("noSpec")+'</b><span>'+
        t(isChallengeRun()?"noSpecDescChallenge":"noSpecDesc")+'</span></button>')+
      COSTS.map((_,i)=>{
        if(challengeFlag("goldSpec") && (i!==9 || !goldSigned(i))) return "";
        // Franchise de défi (bazar inclus) : les 10 articles sont
        // proposés, même déjà Signature/Or (bonus conservé, rien de
        // nouveau crédité, objectif Signature normal — jamais Or,
        // sauf le défi Or sans réserve ci-dessus).
        if(!isChallengeRun() && !isBazar()){
          if(goldSigned(i)) return "";
          // Anti-spoil v3.12 : avant la maîtrise du type, un produit déjà
          // Signature n'apparaît simplement pas comme choix (la version
          // Or n'existe pas encore pour le joueur). Garde-fou d'action
          // inchangé dans chooseSpecialization.
          if(signed(i) && !goldUnlocked(S.type)) return "";
        }
        return '<button class="type" data-spec="'+i+'"><b>'+slotIcon(i)+" "+itemName(S.type,i)+
          (goldSigned(i)?" 🏆":signed(i)?" ⭐":"")+'</b>'+originTag(i)+'<span>'+
          ((challengeFlag("goldSpec") || (!isChallengeRun() && !isBazar() && signed(i)))
            ? t("goldObjectiveOf",{v:eur(objectiveTargetFor(i)),g:trim(goldMult())})
            : t("objectiveOf",{v:eur(objectiveTargetFor(i))}))+
          "</span></button>";
      }).join("")
      // Défis en cartes de choix (v3.17) : aussi sur l'écran de
      // spécialisation, boutique pas encore ouverte — indispensable
      // après un sacrifice, où le type est re-verrouillé (donc pas
      // d'écran de choix du type) mais les défis restent débloqués.
      +challengeChoiceCards();
    document.querySelectorAll("#typeGrid [data-spec]").forEach(b=>
      b.addEventListener("click",()=>{ choicesSig="";
        chooseSpecialization(b.dataset.spec==="none"?null:+b.dataset.spec); }));
    bindChallengeChoiceCards();
  }
  // Signature posée après construction réussie (v3.16.1) : si la
  // construction throw, le prochain rendu réessaie au lieu de
  // laisser une grille périmée/morte à l'écran.
  choicesSig=sig;
}

let shelvesSig="";
function renderShelves(){
  // Structure seulement : les compteurs des rayons sont mis à jour sur
  // place, sinon l'achat relançait les animations des étagères.
  const sig=lang()+"|"+(S.type||"")+"|"+S.specialization+"|"+
    (S.type?COSTS.map((_,i)=>(goldSigned(i)?"G":signed(i)?"S":"-")).join(""):"");
  if(sig!==shelvesSig){
    let html="";
    if(!S.type){
      // Aucun type choisi (v3.16.6) : rayons génériques vides, aucun
      // objet — surtout pas ceux de la quincaillerie en repli.
      html='<div class="shelf"></div><div class="shelf"></div>';
    }else{
      for(let row=0;row<2;row++){
        html+='<div class="shelf">';
        for(let col=0;col<5;col++){
          const i=row*5+col;
          html+='<div class="slot" data-slot="'+i+'"'+(isBazar()?' data-origin="'+slotOrigin(i).type+'"':"")+
                ' title="'+itemName(S.type,i)+(isBazar()?" ("+typeLabel(slotOrigin(i).type)+")":"")+(goldSigned(i)?t("goldSuffix"):signed(i)?t("signatureSuffix"):"")+
                (S.specialization===i?" ("+t("specializationTag")+")":"")+
                '"><span class="bob" style="animation-delay:'+(i*0.23)+'s">'+slotIcon(i)+"</span>"+
                '<small data-slot-count="'+i+'"></small></div>';
        }
        html+="</div>";
      }
    }
    $("shelves").innerHTML=html;
    shelvesSig=sig;
  }
  document.querySelectorAll("#shelves [data-slot]").forEach(el=>{
    const i=+el.dataset.slot;
    el.classList.toggle("empty",!S.owned[i]);
  });
  document.querySelectorAll("#shelves [data-slot-count]").forEach(el=>{
    const i=+el.dataset.slotCount;
    const label=(S.specialization===i?"🎯":goldSigned(i)?"🏆":signed(i)?"⭐":"")+(S.owned[i]?fmt(S.owned[i]):"—");
    if(el.textContent!==label) el.textContent=label;
  });
}

let itemsSig="";
function renderItems(){
  if(!S.type || S.awaitingSpecialization){
    if(itemsSig!=="none"){ itemsSig="none"; $("items").innerHTML=""; }
    return;
  }
  // La liste n'est reconstruite que si sa STRUCTURE change (type,
  // spécialisation, signatures, langue). Tout ce qui bouge en jouant —
  // stocks, quantité MAX, prix, paliers réclamés ou à réclamer — est mis
  // à jour sur place : reconstruire relançait l'animation d'entrée des
  // cartes à chaque achat, d'où le clignotement.
  const counts=COSTS.map((_,i)=>buyCount(i));
  const sig=lang()+"|"+S.type+"|"+S.specialization+"|"+
    COSTS.map((_,i)=>(goldSigned(i)?"G":signed(i)?"S":"-")).join("")+"|"+(S.activeChallenge||"")+"|"+(isChallengeRun()?1:0);
  if(sig!==itemsSig){
    $("items").innerHTML = COSTS.map((_,i)=>
      '<div class="item'+(goldSigned(i)?" gold":signed(i)?" signed":"")+(S.specialization===i?" spec":"")+'"'+
      (isBazar()?' data-origin="'+slotOrigin(i).type+'"':"")+'><div class="icon">'+slotIcon(i)+'</div><div class="grow">'+
      '<div class="name">'+itemName(S.type,i)+(goldSigned(i)?t("goldSuffix")+" 🏆":signed(i)?t("signatureSuffix")+" ⭐":"")+(S.specialization===i?" 🎯":"")+originTag(i)+'</div>'+
      '<div class="meta" data-meta="'+i+'"></div>'+
      '<div class="next" data-next="'+i+'"></div>'+
      '</div><button class="claim" data-claim="'+i+'" hidden></button>'+
      '<button class="buy" data-buy="'+i+'"></button></div>').join("");
    document.querySelectorAll("#items [data-buy]").forEach(b=>b.addEventListener("click",()=>buy(+b.dataset.buy)));
    document.querySelectorAll("#items [data-claim]").forEach(b=>b.addEventListener("click",()=>claimMilestone(+b.dataset.claim)));
    itemsSig=sig;
  }
  updateItemsDynamic(counts);
}
// Mise à jour sur place, sans toucher à la structure des cartes.
function updateItemsDynamic(counts){
  document.querySelectorAll("#items [data-buy]").forEach(b=>{
    const i=+b.dataset.buy, count=counts[i];
    const cost=bulkCost(i,Math.max(1,count));
    const label="Buy x"+count+"<br>"+eur(cost);
    if(b.innerHTML!==label) b.innerHTML=label;
    const forbidden=(challengeFlag("mono") && i!==S.specialization) ||
      (challengeFlag("noTop") && i===9);
    b.disabled=forbidden || !(S.money>=cost && count>0);
  });
  document.querySelectorAll("#items [data-meta]").forEach(el=>{
    const i=+el.dataset.meta;
    const tags=(goldSigned(i)?" · 🏆 "+t("priceTag",{v:trim(goldMult())})
      : signed(i)?" · ⭐ "+t("priceTag",{v:trim(signatureMult())}):"")+
      (S.specialization===i?" · 🎯 +"+Math.round((SPEC_BONUS-1)*100)+" %":
       S.specialization!==null?" · x"+trim(specMalus()):"");
    const label=t("owned",{n:fmt(S.owned[i])})+" · +"+fmt(itemPps(i))+t("realPerSec")+
      " · "+t("milestones")+" x"+fmt(milestoneMult(i))+tags;
    if(el.textContent!==label) el.textContent=label;
  });
  document.querySelectorAll("#items [data-next]").forEach(el=>{
    const i=+el.dataset.next, next=nextMilestone(i);
    const show=next && !claimableMilestone(i);
    el.hidden=!show;
    if(show){
      const label=t("nextMilestone",{mult:trim(milestonePer()),n:fmt(next)});
      if(el.textContent!==label) el.textContent=label;
    }
  });
  document.querySelectorAll("#items [data-claim]").forEach(b=>{
    const i=+b.dataset.claim,
      claimable=challengeFlag("noMilestones") ? null : claimableMilestone(i);
    b.hidden=!claimable;
    if(claimable){
      const label=t("claimBonus",{mult:trim(milestonePer())})+"<br><small>"+
        t("claimBonusSub",{n:fmt(claimable)})+"</small>";
      if(b.innerHTML!==label) b.innerHTML=label;
    }
  });
}

function renderRelaunch(){
  if(!S.type || S.awaitingSpecialization) return;
  const info=$("relaunchInfo"), btn=$("relaunchBtn");
  if(isChallengeRun()){
    // Règle stricte v3.16 : gains affichés à zéro, mention explicite
    // (bazar inclus — plus de vibe par article n°2). Défi actif :
    // relance = nouvelle franchise sous le même défi (v3.17.4) ;
    // marque héritée sans défi actif : la relance termine le run.
    if(canRelaunch()){
      // Défi facile « même franchise » (v3.17.5) : relancer fait
      // perdre le défi, l'info l'annonce avant le clic.
      info.innerHTML=challengeFlag("sameFranchise")
        ? t("relaunchInfoChallengeSameFranchise")
        : t(S.activeChallenge?"relaunchInfoChallenge"
          :"relaunchInfoChallengeLegacy")+
        (S.activeChallenge && S.specialization!==null && !canValidatePrestige()
          ? t("relaunchAbandonChallenge") : "");
      btn.disabled=false;
    }else{
      info.textContent=isBazar() ? t("relaunchLockedBazarChallenge")
        : t("relaunchLockedChallenge",{top:itemName(S.type,9)});
      btn.disabled=true;
    }
    return;
  }
  if(canRelaunch()){
    info.innerHTML=t("relaunchInfo",{gain:trim(relaunchGain()),
        total:trim(1+S.vibe+relaunchGain()),
        tree:hasNode("fr_vibe")?t("relaunchTree"):"",
        top:itemName(S.type,9), n:S.owned[9]})+
      (S.specialization!==null && !canValidatePrestige() ? t("relaunchAbandon")
        : S.owned[9]<5 ? t("relaunchLow") : t("relaunchMore"));
    btn.disabled=false;
  }else{
    info.textContent=t("relaunchLocked",{top:itemName(S.type,9)});
    btn.disabled=true;
  }
}

function renderSpecialization(){
  if(!S.type || S.awaitingSpecialization) return;
  const count=signatureCount(S.type);
  const bar=$("specBar"), btn=$("validateBtn");
  if(S.specialization===null){
    $("specInfo").innerHTML=isBazar() ? t("specNoneBazar")
      : isChallengeRun() ? t(challengeFlag("sameFranchise")
          ? "specNoneChallengeSameFranchise" : "specNoneChallenge")
      : t("specNone",{type:typeLabel(S.type),n:count,
          mastered:mastered(S.type)?t("typeMastered"):""});
    bar.hidden=true; btn.hidden=true;
    return;
  }
  const name=itemName(S.type,S.specialization), target=objectiveTarget();
  const pct=Math.min(100,100*S.specRevenue/target);
  const goldRun=!isChallengeRun() && !isBazar() && signed(S.specialization) && !goldSigned(S.specialization);
  $("specInfo").innerHTML=isBazar()
    ? t("specActiveBazar",{name:name,
        bonus:Math.round((SPEC_BONUS-1)*100), malus:trim(specMalus()),
        rev:eur(S.specRevenue), target:eur(target), pct:trim(pct)})
    : isChallengeRun()
    ? t(S.activeChallenge?"specActiveChallenge":"specActiveChallengeAbandoned",{name:name,
        bonus:Math.round((SPEC_BONUS-1)*100), malus:trim(specMalus()),
        rev:eur(S.specRevenue), target:eur(target), pct:trim(pct)})
    : t(goldRun?"specActiveGold":"specActive",{name:name,
        bonus:Math.round((SPEC_BONUS-1)*100), malus:trim(specMalus()),
        rev:eur(S.specRevenue), target:eur(target), pct:trim(pct),
        type:typeLabel(S.type), n:count, g:goldCount(S.type)});
  if(topItemConditionApplies())
    $("specInfo").innerHTML+=t(topItemOwned()
      ?"specTopItemDone":"specTopItemTodo",{top:itemName(S.type,9)});
  bar.hidden=false;
  bar.firstElementChild.style.width=pct+"%";
  btn.hidden=false;
  btn.disabled=!canValidatePrestige();
  btn.textContent=!objectiveReached() ? t("validateLocked")
    : !canValidatePrestige() ? t("validateLockedTop",{top:itemName(S.type,9)})
    : isBazar() ? t(S.activeChallenge==="bazar"?"validateBtnBazar":"validateBtnBazarPlain")
    : isChallengeRun() ? t(S.activeChallenge?"validateBtnChallenge":"validateBtnChallengePlain")
    : t(goldRun?"validateBtnGold":"validateBtn",{name:name});
}

let masteriesSig="";
function renderMasteries(){
  // Cache v3.16.1 : reconstruire ce HTML toutes les 100 ms ne sert
  // à rien (il ne change qu'à une Signature/maîtrise) et coûte cher
  // sur téléphone. Même principe pour les objectifs ci-dessous.
  const sig=lang()+"|"+unlockedTypeKeys().map(k=>signatureCount(k)+"/"+goldCount(k)).join(",")
    +"|"+(goldRevealed()?1:0)+"|"+(isChallengeRun()?1:0);
  if(sig===masteriesSig) return;
  // Anti-spoil v3.19 : une version améliorée n'a pas de ligne tant
  // qu'elle n'est pas débloquée. Le bouton de sacrifice existe sur
  // tout type original maîtrisé (v3.20 : répétable après
  // re-maîtrise, +1 point à chaque fois) et annonce ce qu'il donne :
  // déblocage la première fois, point répétable ensuite.
  $("masteries").innerHTML = unlockedTypeKeys().map(k=>{
    const ty=TYPES[k], upgrade=upgradeFor(k);
    const canSacrifice=upgrade && mastered(k) && !isChallengeRun();
    return '<div class="row"><span>'+ty.icon+" "+typeLabel(k)+'</span><span>⭐ '+signatureCount(k)+"/10"+
    (goldVisibleFor(k)?" · 🏆 "+goldCount(k)+"/10":"")+
    (mastered(k)?' · <span class="done">'+t("mastered")+'</span>':"")+"</span></div>"+
    (canSacrifice
      ? '<div class="row"><span><small>'+t(typeUnlocked(upgrade)
          ?"sacrificeRepeatHint":"sacrificeTypeHint",{
          icon:TYPES[upgrade].icon, upgrade:typeLabel(upgrade),
          type:typeLabel(k)})+
        '</small></span><button class="danger" data-sacrifice-type="'+k+'">'+
        t("sacrificeTypeBtn",{type:typeLabel(k)})+"</button></div>"
      : "");
  }).join("")+
    '<div class="row"><span>'+t("premiumUnlocked")+'</span><b>'+totalSignatures()+"/"+premiumTotal()+"</b></div>"+
    (goldRevealed()
      ? '<div class="row"><span>'+t("goldUnlocked")+'</span><b>'+totalGold()+"/"+premiumTotal()+"</b></div>"
      : "");
  document.querySelectorAll("#masteries [data-sacrifice-type]").forEach(b=>
    b.addEventListener("click",()=>sacrificeType(b.dataset.sacrificeType)));
  masteriesSig=sig;
}

// --- Défis de franchise (v3.8, déblocage progressif v3.11) -------------
// Section entièrement masquée tant qu'aucun défi n'est débloqué (aucun
// teaser) ; elle apparaît à la première maîtrise. Liste reconstruite
// seulement si l'état des défis change (palier inclus) ; la ligne
// « en cours » (chrono express) est mise à jour sur place.
let challengesSig="";
function renderChallenges(){
  const card=$("challengesCard");
  if(!challengesVisible()){
    card.hidden=true;
    $("challengeActiveInfo").hidden=true;
    return;
  }
  card.hidden=false;
  $("challengesHint").innerHTML=t(anyUpgradeUnlocked()
    ?"challengesHintUpgraded":"challengesHint");
  const sig=lang()+"|"+challengeMasteryLevel()+"|"+(S.activeChallenge||"")+"|"+(isChallengeRun()?1:0)+"|"+
    CHALLENGES.map(c=>S.challengesDone[c.id]?1:0).join("");
  if(sig!==challengesSig){
    // Paliers de défis (v3.20) : en-tête par palier débloqué avec
    // compteur x/y et récompense de palier (anti-spoil : un palier
    // non débloqué n'apparaît pas, extrême inclus).
    const challengeRow=c=>{
      const done=!!S.challengesDone[c.id], active=S.activeChallenge===c.id;
      const locked=!challengeUnlocked(c);
      const state=done?t("challengeDone"):active?t("challengeDoing")
        :locked?"🔒 "+t("challengeLocked",{n:c.unlockMasteries})
        :t("challengeTodo");
      return '<div class="row"><span>'+(done?"✅":active?"🏅":locked?"🔒":"⬜")+" <b>"+challengeText(c)[0]+"</b><br><small>"+
        challengeText(c)[1]+" · "+t("challengeReward")+" · "+state+
        (done||locked?"":' · <span data-challenge-objective="'+c.id+'"></span>')+
        "</small></span>"+
        // Progression informative (v3.17) : plus de lancement ici,
        // les défis se choisissent sur l'écran de choix de franchise.
        // Seul l'abandon d'un défi en cours reste possible ici.
        (active
          ? '<button data-abandon-challenge="1">'+t("challengeAbandon")+"</button>"
          : "")+
        "</div>";
    };
    $("challengesList").innerHTML=CHALLENGE_TIERS
      .filter(tierVisible).map(tier=>{
        const list=tierChallenges(tier.id);
        const doneCount=list.filter(c=>S.challengesDone[c.id]).length;
        const rewardDone=tierRewardDone(tier.id);
        return '<div class="choiceSectionTitle">'
          +t("challengeTier_"+tier.id)+" — "+doneCount+"/"+list.length+"</div>"
          +'<div class="row"><span><small>'
          +(rewardDone?"✅ ":"🎁 ")+t("challengeTierReward",{
              reward:t("challengeTierReward_"+tier.id)})
          +(rewardDone?" · "+t("challengeTierRewardDone"):"")
          +"</small></span></div>"
          +list.map(challengeRow).join("");
      }).join("");
    document.querySelectorAll("#challengesList [data-abandon-challenge]").forEach(b=>
      b.addEventListener("click",abandonChallenge));
    challengesSig=sig;
  }
  // Objectifs de défi (v3.18) mis à jour sur place : l'aperçu suit
  // le meilleur pic sans reconstruire la liste (anti-clignotement) ;
  // pour le défi en cours, c'est l'objectif figé au lancement.
  document.querySelectorAll("#challengesList [data-challenge-objective]")
    .forEach(el=>{
      const c=CHALLENGES.find(x=>x.id===el.dataset.challengeObjective);
      const v=(S.activeChallenge===c.id && S.challengeObjective>0)
        ? S.challengeObjective : challengeObjectiveFor(c);
      const label=c.goldSpec ? t("challengeObjectiveGold")
        : t("challengeObjectiveOf",{v:eur(v)});
      if(el.textContent!==label) el.textContent=label;
    });
  const info=$("challengeActiveInfo"), ch=activeChallengeDef();
  if(!ch){
    // Franchise de défi abandonnée (règle stricte v3.16) : le
    // rappeler tant que la franchise n'est pas terminée.
    if(isChallengeRun() && S.type){
      info.hidden=false;
      info.innerHTML=t("challengeRunAbandonedInfo");
    }else info.hidden=true;
    return;
  }
  info.hidden=false;
  let timer="";
  if(ch.timeLimit){
    const left=Math.max(0,Math.ceil(ch.timeLimit-(Date.now()-S.challengeStartedAt)/1000));
    timer=t("challengeTimer",{min:Math.floor(left/60),sec:String(left%60).padStart(2,"0")});
  }
  info.innerHTML=t("challengeActiveInfo",{label:challengeText(ch)[0],desc:challengeText(ch)[1],timer:timer});
}

// --- Contrat quotidien (v3.9) : mise à jour sur place --------------------
function renderContract(){
  const c=ensureContract();
  const pct=Math.min(100,100*(c.progress||0)/c.target);
  $("contractInfo").innerHTML=t("contractInfo",{type:typeLabel(c.type),
    name:itemName(c.type,c.item), rev:eur(c.progress||0),
    target:eur(c.target), pct:trim(pct)})+
    (isChallengeRun() && !c.claimed ? t("contractFrozenChallenge") : "");
  $("contractBar").firstElementChild.style.width=pct+"%";
  const btn=$("contractBtn");
  btn.textContent=c.claimed ? t("contractClaimed")
    : isChallengeRun() ? t("contractClaimBlocked")
    : t("contractClaim",{vibe:trim(contractVibe())});
  $("contractHint").textContent=t(hasNode("row2_contract")
    ?"contractHintRow2":"contractHint",{vibe:trim(contractVibe())});
  btn.disabled=!contractReached() || isChallengeRun();
}

// Valeur RÉELLE d'un nœud, majorée par les points non dépensés.
function nodeRealDesc(id){
  const f=treeFactor();
  switch(id){
    case "rev_global": return t("node_rev_global",{v:trim(25*f)});
    case "rev_click": return t("node_rev_click",{v:trim(nodeMult(3))});
    case "rev_paliers": return t("node_rev_paliers",{v:trim(nodeMult(3))});
    case "fr_vibe": return t("node_fr_vibe",{v:trim(50*f)});
    case "fr_revenu": return t("node_fr_revenu",{v:trim(nodeMult(2))});
    case "fr_depart": return t("node_fr_depart");
    case "sig_prix": return goldRevealed()
      ? t("node_sig_prix",{v:trim(nodeMult(6)),g:trim(nodeMult(GOLD_PRICE_MULT_TREE))})
      : t("node_sig_prixEarly",{v:trim(nodeMult(6))});
    case "sig_malus": return t("node_sig_malus",{v:trim(SPEC_MALUS_TREE),base:trim(SPEC_MALUS)});
    case "sig_objectif": return t("node_sig_objectif");
    case "row2_offline": return t("node_row2_offline");
    case "row2_contract": return t("node_row2_contract");
    case "row2_objective": return t("node_row2_objective");
    case "row2_franchise": return t("node_row2_franchise");
    case "row2_gold": return t("node_row2_gold");
    case "row2_click": return t("node_row2_click");
  }
  return "";
}
let skillSig="";
function renderSkillTree(){
  const card=$("skillCard");
  if(!treeVisible()){ card.hidden=true; return; }
  card.hidden=false;
  const sig=lang()+"|"+S.skillPoints+"|"+Object.keys(S.skillTree).sort().join(",")
    +"|"+(allMastered()?1:0)+"|"+(row2Visible()?1:0)
    +"|"+(challengeFlag("noHoard")?1:0)+"|"+(goldRevealed()?1:0);
  if(sig===skillSig) return;
  // Affichage honnête de la thésaurisation décroissante (v3.20) :
  // facteur réel et gain du prochain point.
  $("skillInfo").innerHTML=t("skillPoints",{n:S.skillPoints,
    plural:S.skillPoints>1?"s":"", factor:trim(treeFactor()),
    next:trim(nextHoardGain()*100)})
    +(challengeFlag("noHoard") ? t("skillHoardDisabled") : "");
  const nodeCard=n=>{
    const owned=hasNode(n.id), cost=nodeCost(n);
    return '<button class="type" data-node="'+n.id+'" '+((owned||S.skillPoints<cost)?"disabled":"")+"><b>"+
      (owned?"✅ ":"🌳 ")+nodeText(n)[1]+'</b><span>'+nodeText(n)[0]+" · "+nodeRealDesc(n.id)+
      (owned?" · "+t("unlocked")
        : " · "+t("nodeCost",{cost:cost,n:S.skillPoints})
          // Impact thésaurisation avant achat (v3.20) : dépenser sa
          // réserve baisse le facteur, c'est dit avant de cliquer.
          +(cost>1 && S.skillPoints>=cost && !challengeFlag("noHoard")
            ? " · "+t("nodeCostImpact",{before:trim(treeFactor()),
                after:trim(treeFactorFor(S.skillPoints-cost))})
            : ""))+"</span></button>";
  };
  // Deuxième rangée (v3.20) : invisible avant le premier sacrifice
  // (anti-spoil), titre + coûts lisibles après.
  $("skillGrid").innerHTML=
    SKILL_TREE.filter(n=>n.row!==2).map(nodeCard).join("")
    +(row2Visible()
      ? '<div class="choiceSectionTitle">'+t("row2Title")+"</div>"
        +SKILL_TREE.filter(n=>n.row===2).map(nodeCard).join("")
      : "");
  document.querySelectorAll("#skillGrid [data-node]").forEach(b=>
    b.addEventListener("click",()=>{ skillSig=""; buySkillNode(b.dataset.node); }));
  skillSig=sig;
}

let goalsSig="";
function renderGoals(){
  const sig=lang()+"|"+(treeVisible()?1:0)+"|"+(anyUpgradeUnlocked()?1:0)+"|"+GOALS.map(g=>S.goals[g.id]?1:0).join(""); // révélations incluses : bonus mystère et objectifs améliorés basculent sans rechargement
  if(sig===goalsSig) return;
  // Anti-spoil v3.19 : les objectifs des boutiques améliorées
  // n'apparaissent qu'après le premier déblocage.
  $("goals").innerHTML = GOALS
    .filter(g=>anyUpgradeUnlocked()
      || (g.id!=="upgraded1" && g.id!=="allUpgradedMastered"))
    .map(g=>
    '<div class="row"><span>'+(S.goals[g.id]?"✅":"⬜")+" "+goalText(g)[0]+"<br><small>"+goalText(g)[1]+"</small></span>"+
    (S.goals[g.id]?'<span class="done">'+t("permanent")+'</span>':"")+"</div>").join("");
  goalsSig=sig;
}
function renderModes(){
  document.querySelectorAll("[data-mode]").forEach(b=>
    b.classList.toggle("on", b.dataset.mode===S.buyMode));
}
