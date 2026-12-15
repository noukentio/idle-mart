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
  const t=$("toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),3600);
}

function render(){
  $("shopName").textContent = S.shopName + (S.type ? " · "+TYPES[S.type].label : "");
  $("money").textContent = eur(S.money);
  $("pps").textContent = "+"+fmt(pps())+"/s";
  $("breakdown").textContent =
    "rayons +"+fmt(shopPps())+"/s · franchise +"+fmt(franchisePps())+"/s · "+
    S.franchise+" boutique"+(S.franchise>1?"s":"")+" · x"+trim(1+S.vibe)+" vibe"+
    (S.specialization!==null && S.type ? " · 🎯 "+TYPES[S.type].items[S.specialization][0] : "");
  $("clickBtn").textContent = "Toucher le magasin (+"+eur(clickValue())+")";
  const choosing = !S.type || S.awaitingSpecialization;
  $("chooseCard").hidden = !choosing;
  $("shopSection").hidden = choosing;
  if(choosing) renderChoices();
  renderShelves(); renderItems(); renderRelaunch(); renderSpecialization();
  renderMasteries(); renderSkillTree(); renderGoals(); renderModes();
}

// --- Choix de franchise : type, puis spécialisation -------------------
let choicesSig="";
function renderChoices(){
  const sig = !S.type ? "type|"+Object.keys(TYPES).map(signatureCount).join(",")
                      : "spec|"+S.type+"|"+signatureCount(S.type);
  if(sig===choicesSig) return;
  choicesSig=sig;
  if(!S.type){
    $("chooseTitle").textContent = S.stats.relances||S.sacrifices
      ? "Créer une nouvelle franchise" : "Ouvrir ta première boutique";
    $("chooseDesc").innerHTML = "Choisis le type de magasin. Ensuite, tu pourras te <b>spécialiser</b> dans un produit pour gagner sa version <b>Signature</b> permanente — ou refuser, et ne rien gagner de plus cette franchise.";
    $("typeGrid").innerHTML = Object.entries(TYPES).map(([k,t])=>
      '<button class="type" data-type="'+k+'"><b>'+t.icon+" "+t.label+"</b><span>⭐ "+
      signatureCount(k)+"/10 produits Signature"+
      (mastered(k)?' · <span class="done">maîtrisée</span>':"")+"</span></button>").join("");
    document.querySelectorAll("[data-type]").forEach(b=>
      b.addEventListener("click",()=>{ choicesSig=""; openShop(b.dataset.type); }));
  }else{
    const t=TYPES[S.type];
    $("chooseTitle").textContent = "Spécialisation — "+t.label;
    $("chooseDesc").innerHTML = "Spécialise-toi dans un produit : il vaudra <b>+"+
      Math.round((SPEC_BONUS-1)*100)+" %</b>, mais les autres chuteront à <b>x"+trim(specMalus())+
      "</b> pendant cette franchise. Atteins l'objectif de revenus du produit pour valider le prestige et débloquer sa version <b>Signature x"+trim(signatureMult())+" permanente</b>. Ou pars sans spécialisation : aucune variante à gagner cette fois.";
    $("typeGrid").innerHTML =
      '<button class="type" data-spec="none"><b>🚫 Aucune spécialisation</b><span>Franchise classique, pas de variante à la fin</span></button>'+
      t.items.map((it,i)=>signed(i)?"":
        '<button class="type" data-spec="'+i+'"><b>'+it[1]+" "+it[0]+'</b><span>Objectif : '+
        eur(OBJECTIVE_COST_MULT*COSTS[i]*(hasNode("sig_objectif")?0.7:1))+" de revenus sur ce produit</span></button>").join("");
    document.querySelectorAll("[data-spec]").forEach(b=>
      b.addEventListener("click",()=>{ choicesSig="";
        chooseSpecialization(b.dataset.spec==="none"?null:+b.dataset.spec); }));
  }
}

let shelvesSig="";
function renderShelves(){
  const sig=(S.type||"")+"|"+S.owned.join(",")+"|"+S.specialization+"|"+
    (S.type?(S.signatures[S.type]||[]).join(""):"");
  if(sig===shelvesSig) return;
  shelvesSig=sig;
  const items = S.type ? TYPES[S.type].items : TYPES.quincaillerie.items;
  let html="";
  for(let row=0;row<2;row++){
    html+='<div class="shelf">';
    for(let col=0;col<5;col++){
      const i=row*5+col, owned=S.owned[i];
      html+='<div class="slot'+(owned?"":" empty")+'" title="'+items[i][0]+(signed(i)?" Signature":"")+
            (S.specialization===i?" (spécialisation)":"")+
            '"><span class="bob" style="animation-delay:'+(i*0.23)+'s">'+items[i][1]+"</span>"+
            "<small>"+(S.specialization===i?"🎯":signed(i)?"⭐":"")+(owned?fmt(owned):"—")+"</small></div>";
    }
    html+="</div>";
  }
  $("shelves").innerHTML=html;
}

let itemsSig="";
function renderItems(){
  if(!S.type || S.awaitingSpecialization){
    if(itemsSig!=="none"){ itemsSig="none"; $("items").innerHTML=""; }
    return;
  }
  // En mode MAX, la quantité achetable change avec l'argent : elle fait
  // partie de la signature, sinon le bouton reste figé sur son premier xN.
  const counts=COSTS.map((_,i)=>buyCount(i));
  const sig=S.type+"|"+S.buyMode+"|"+S.owned.join(",")+"|"+S.specialization+"|"+
    (S.signatures[S.type]||[]).join("")+"|"+
    (S.buyMode==="max" ? counts.join(",")
      : COSTS.map((_,i)=>S.money>=bulkCost(i,counts[i])?1:0).join(""));
  if(sig===itemsSig) return;
  itemsSig=sig;
  const items=TYPES[S.type].items;
  $("items").innerHTML = items.map((it,i)=>{
    const count=counts[i];
    const shown = count;
    const cost=bulkCost(i,Math.max(1,count));
    const can=S.money>=cost && count>0;
    const next=nextMilestone(i);
    const tags=(signed(i)?" · ⭐ prix x"+trim(signatureMult()):"")+
      (S.specialization===i?" · 🎯 +"+Math.round((SPEC_BONUS-1)*100)+" %":
       S.specialization!==null?" · x"+trim(specMalus()):"");
    return '<div class="item'+(signed(i)?" signed":"")+(S.specialization===i?" spec":"")+'"><div class="icon">'+it[1]+'</div><div class="grow">'+
      '<div class="name">'+it[0]+(signed(i)?" Signature ⭐":"")+(S.specialization===i?" 🎯":"")+'</div>'+
      '<div class="meta">Possédé '+fmt(S.owned[i])+" · +"+fmt(itemPps(i))+"/s réels · paliers x"+fmt(milestoneMult(i))+tags+"</div>"+
      (next?'<div class="next">Bonus de revenus x'+trim(hasNode("rev_paliers")?nodeMult(3):2)+" à "+fmt(next)+" exemplaires</div>":"")+
      '</div><button class="buy" data-buy="'+i+'" '+(can?"":"disabled")+">Buy x"+shown+"<br>"+eur(cost)+"</button></div>";
  }).join("");
  document.querySelectorAll("[data-buy]").forEach(b=>b.addEventListener("click",()=>buy(+b.dataset.buy)));
}

function renderRelaunch(){
  if(!S.type || S.awaitingSpecialization) return;
  const info=$("relaunchInfo"), btn=$("relaunchBtn");
  if(canRelaunch()){
    info.innerHTML="La relance remet les stocks à zéro, ajoute <b>+"+trim(relaunchGain())+
      " de vibe</b> (x"+trim(1+S.vibe+relaunchGain())+" au total, soit +0,07"+
      (hasNode("fr_vibe")?" majoré par l'arbre":"")+" par "+TYPES[S.type].items[9][0]+
      " possédé : "+S.owned[9]+") et <b>+1 boutique en franchise</b>."+
      (S.specialization!==null && !objectiveReached()
        ? " <b>Attention</b> : relancer maintenant abandonne la spécialisation en cours, sans variante."
        : S.owned[9]<5 ? " <b>Peu rentable pour l'instant</b> : vise 5 articles du haut ou plus."
        : " Stocke plus du SKU du haut pour un plus gros bonus.");
    btn.disabled=false;
  }else{
    info.textContent="Condition concrète : posséder au moins 1 exemplaire du dernier article ("+
      TYPES[S.type].items[9][0]+"). Le bonus vaudra +0,07 de vibe par exemplaire — à 1 seul, ce n'est pas rentable.";
    btn.disabled=true;
  }
}

function renderSpecialization(){
  if(!S.type || S.awaitingSpecialization) return;
  const t=TYPES[S.type], count=signatureCount(S.type);
  const bar=$("specBar"), btn=$("validateBtn");
  if(S.specialization===null){
    $("specInfo").innerHTML="Franchise <b>sans spécialisation</b> : aucune variante à gagner cette fois. "+
      "Collection "+t.label+" : <b>"+count+"/10</b> produits Signature"+
      (mastered(S.type)?' · <span class="done">type maîtrisé</span>':"")+".";
    bar.hidden=true; btn.hidden=true;
    return;
  }
  const name=t.items[S.specialization][0], target=objectiveTarget();
  const pct=Math.min(100,100*S.specRevenue/target);
  $("specInfo").innerHTML="🎯 Spécialisation <b>"+name+"</b> : +"+Math.round((SPEC_BONUS-1)*100)+
    " % sur ce produit, x"+trim(specMalus())+" sur les autres. Objectif de revenus : <b>"+
    eur(S.specRevenue)+" / "+eur(target)+"</b> ("+trim(pct)+" %). Collection "+t.label+
    " : <b>"+count+"/10</b> Signature.";
  bar.hidden=false;
  bar.firstElementChild.style.width=pct+"%";
  btn.hidden=false;
  btn.disabled=!objectiveReached();
  btn.textContent=objectiveReached()
    ? "⭐ Valider le prestige : "+name+" Signature définitif"
    : "Objectif de revenus non atteint";
}

function renderMasteries(){
  $("masteries").innerHTML = Object.entries(TYPES).map(([k,t])=>
    '<div class="row"><span>'+t.icon+" "+t.label+'</span><span>⭐ '+signatureCount(k)+"/10"+
    (mastered(k)?' · <span class="done">maîtrisée</span>':"")+"</span></div>").join("")+
    '<div class="row"><span>Produits premium débloqués</span><b>'+totalSignatures()+"/50</b></div>";
}

// Valeur RÉELLE d'un nœud, majorée par les points non dépensés.
function nodeRealDesc(id){
  const f=treeFactor();
  switch(id){
    case "rev_global": return "+"+trim(25*f)+" % de production globale";
    case "rev_click": return "clic x"+trim(nodeMult(3));
    case "rev_paliers": return "paliers de revenus x"+trim(nodeMult(3))+" au lieu de x2";
    case "fr_vibe": return "gain de vibe à la relance +"+trim(50*f)+" %";
    case "fr_revenu": return "revenu de franchise x"+trim(nodeMult(2));
    case "fr_depart": return "départ de franchise à 1 000 €";
    case "sig_prix": return "versions Signature x"+trim(nodeMult(6))+" au lieu de x4";
    case "sig_malus": return "autres produits x"+trim(SPEC_MALUS_TREE)+" au lieu de x"+trim(SPEC_MALUS)+" en spécialisation";
    case "sig_objectif": return "objectif de revenus de spécialisation -30 %";
  }
  return "";
}
let skillSig="";
function renderSkillTree(){
  const card=$("skillCard");
  if(!treeVisible()){ card.hidden=true; return; }
  card.hidden=false;
  const sig=S.skillPoints+"|"+Object.keys(S.skillTree).sort().join(",")+"|"+(allMastered()?1:0);
  if(sig===skillSig) return;
  skillSig=sig;
  $("skillInfo").innerHTML="<b>"+S.skillPoints+" point"+(S.skillPoints>1?"s":"")+" de compétence</b> en réserve. "+
    "Chaque point non dépensé majore les bonus d'arbre débloqués : actuellement <b>x"+trim(treeFactor())+
    "</b>. Les valeurs ci-dessous sont les bonus <b>réels</b>. Ordre de dépense libre, 1 point par nœud.";
  $("skillGrid").innerHTML=SKILL_TREE.map(n=>{
    const owned=hasNode(n.id);
    return '<button class="type" data-node="'+n.id+'" '+((owned||S.skillPoints<1)?"disabled":"")+"><b>"+
      (owned?"✅ ":"🌳 ")+n.label+'</b><span>'+n.branch+" · "+nodeRealDesc(n.id)+
      (owned?" · débloqué":"")+"</span></button>";
  }).join("");
  document.querySelectorAll("[data-node]").forEach(b=>
    b.addEventListener("click",()=>{ skillSig=""; buySkillNode(b.dataset.node); }));
  const btn=$("sacrificeBtn");
  btn.hidden=!allMastered();
  btn.textContent="Sacrifier ses boutiques (+1 point de compétence, maîtrises réinitialisées)";
}

function renderGoals(){
  $("goals").innerHTML = GOALS.map(g=>
    '<div class="row"><span>'+(S.goals[g.id]?"✅":"⬜")+" "+g.label+"<br><small>"+g.bonus+"</small></span>"+
    (S.goals[g.id]?'<span class="done">permanent</span>':"")+"</div>").join("");
}
function renderModes(){
  document.querySelectorAll("[data-mode]").forEach(b=>
    b.classList.toggle("on", b.dataset.mode===S.buyMode));
}
