/* ============================================================
   Idle Mart — js/render.js
   Rôle : tout l'affichage : en-tête, rayons, articles, relance, signatures, maîtrises, objectifs, choix du type.
   Dépend de : js/calculations.js pour les chiffres, l'état S. Les boutons créés ici
   appellent js/actions.js (buy, sacrificeForSignature, openShop) au clic.
   Modifier ici si : l'interface change. Attention : ne reconstruire une liste de boutons que
   si son contenu visible change (signatures itemsSig/signatureSig), sinon
   les boutons sont recréés sous le doigt et le clic se perd.
   Script classique (pas de module ES) : les déclarations
   top-level sont partagées entre fichiers, chargés dans
   l'ordre indiqué par index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";

const $ = id => document.getElementById(id);
let toastTimer=null;
function toast(msg){
  const t=$("toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),3200);
}

function render(){
  $("shopName").textContent = S.shopName + (S.type ? " · "+TYPES[S.type].label : "");
  $("money").textContent = eur(S.money);
  $("pps").textContent = "+"+fmt(pps())+"/s";
  $("breakdown").textContent =
    "rayons +"+fmt(shopPps())+"/s · franchise +"+fmt(franchisePps())+"/s · "+
    S.franchise+" boutique"+(S.franchise>1?"s":"")+" · ×"+trim(1+S.vibe)+" vibe";
  $("clickBtn").textContent = "Toucher le magasin (+"+eur(clickValue())+")";
  $("chooseCard").hidden = !!S.type;
  $("shopSection").hidden = !S.type;
  renderShelves(); renderItems(); renderRelaunch(); renderSignatures(); renderMasteries(); renderGoals(); renderModes();
}
function renderShelves(){
  const items = S.type ? TYPES[S.type].items : TYPES.quincaillerie.items;
  let html="";
  for(let row=0;row<2;row++){
    html+='<div class="shelf">';
    for(let col=0;col<5;col++){
      const i=row*5+col;
      const owned=S.owned[i];
      html+='<div class="slot'+(owned?"":" empty")+'" title="'+items[i][0]+(signed(i)?" Signature":"")+'">'+items[i][1]+
            "<small>"+(signed(i)?"⭐":"")+(owned?fmt(owned):"—")+"</small></div>";
    }
    html+="</div>";
  }
  $("shelves").innerHTML=html;
}
let itemsSig="";
function renderItems(){
  if(!S.type){ if(itemsSig!=="none"){itemsSig="none";$("items").innerHTML="";} return; }
  // Ne reconstruire la liste que si quelque chose de visible change,
  // sinon les boutons seraient recréés sous le doigt/curseur.
  const sig=S.type+"|"+S.buyMode+"|"+S.owned.join(",")+"|"+(S.signatures[S.type]||[]).join("")+"|"+
    COSTS.map((_,i)=>S.money>=bulkCost(i,S.buyMode==="max"?Math.max(1,buyCount(i)):buyCount(i))?1:0).join("");
  if(sig===itemsSig) return;
  itemsSig=sig;
  const items=TYPES[S.type].items;
  $("items").innerHTML = items.map((it,i)=>{
    const count=buyCount(i);
    const shown = S.buyMode==="max" ? Math.max(1,count) : count;
    const cost=bulkCost(i,shown);
    const can=S.money>=cost && count>0;
    const next=nextMilestone(i);
    return '<div class="item"><div class="icon">'+it[1]+'</div><div class="grow">'+
      '<div class="name">'+it[0]+(signed(i)?" ⭐ Signature":"")+'</div>'+
      '<div class="meta">Possédé '+fmt(S.owned[i])+" · +"+fmt(itemPps(i))+"/s · ×"+fmt(milestoneMult(i))+(signed(i)?" · prix de vente ×4":"")+"</div>"+
      (next?'<div class="next">Bonus de revenus ×2 à '+fmt(next)+" exemplaires</div>":"")+
      '</div><button class="buy" data-buy="'+i+'" '+(can?"":"disabled")+">Buy ×"+shown+"<br>"+eur(cost)+"</button></div>";
  }).join("");
  document.querySelectorAll("[data-buy]").forEach(b=>b.addEventListener("click",()=>buy(+b.dataset.buy)));
}

function renderRelaunch(){
  const info=$("relaunchInfo"), btn=$("relaunchBtn");
  if(!S.type) return;
  if(canRelaunch()){
    info.innerHTML="Le rebrand remet les stocks à zéro, ajoute <b>+"+
      trim(relaunchGain())+" de vibe</b> (×"+trim(1+S.vibe+relaunchGain())+" au total, soit +0,07 par "+
      TYPES[S.type].items[9][0]+" possédé : "+S.owned[9]+"), <b>+1 boutique en franchise</b> et <b>+1 maîtrise "+
      TYPES[S.type].label+"</b>."+
      (S.owned[9]<5 ? " <b>Peu rentable pour l'instant</b> : vise 5 articles du haut ou plus avant de relancer." :
                      " Stocke plus du SKU du haut pour un plus gros bonus.");
    btn.disabled=false;
  }else{
    info.textContent="Condition concrète : posséder au moins 1 exemplaire du dernier article ("+
      TYPES[S.type].items[9][0]+"). Le bonus vaudra +0,07 de vibe par exemplaire — à 1 seul, ce n'est pas rentable.";
    btn.disabled=true;
  }
}

let signatureSig="";
function renderSignatures(){
  if(!S.type) return;
  const count=signatureCount(S.type), canSacrifice=(1+S.vibe)>=SACRIFICE_MIN_MULTIPLIER;
  const sig=S.type+"|"+count+"|"+(canSacrifice?1:0)+"|"+trim(1+S.vibe);
  if(sig===signatureSig) return;
  signatureSig=sig;
  const t=TYPES[S.type];
  let info="Collection "+t.label+" : <b>"+count+"/10</b> articles signature. "+
    (specializationActive(S.type)
      ? "Spécialisation <b>active</b> : "+t.perk+"."
      : "Spécialisation verrouillée ("+t.perk+") — active dès les 10 articles signature débloqués.")+" ";
  if(count>=10){
    info+="Collection complète, plus rien à signer dans ce type.";
    $("signatureChoices").innerHTML="";
  }else if(canSacrifice){
    info+="Ton multiplicateur est à <b>×"+trim(1+S.vibe)+"</b> : tu peux le <b>sacrifier</b> (retour à ×1) pour définir un article signature, qui se vendra <b>×4</b> pour toujours. Choisis lequel :";
    $("signatureChoices").innerHTML=t.items.map((it,i)=>signed(i)?"":
      '<button class="type" data-sign="'+i+'"><b>'+it[1]+" "+it[0]+"</b><span>Devenir Signature · prix de vente ×4 permanent</span></button>").join("");
    document.querySelectorAll("[data-sign]").forEach(b=>
      b.addEventListener("click",()=>sacrificeForSignature(+b.dataset.sign)));
  }else{
    info+="À partir d'un multiplicateur <b>×2</b> (actuellement ×"+trim(1+S.vibe)+
      "), tu pourras le sacrifier pour définir un article signature vendu ×4 pour toujours.";
    $("signatureChoices").innerHTML="";
  }
  $("signatureInfo").innerHTML=info;
}

function renderMasteries(){
  $("masteries").innerHTML = Object.entries(TYPES).map(([k,t])=>
    '<div class="row"><span>'+t.icon+" "+t.label+'</span><span>maîtrise <b>'+(S.masteries[k]||0)+
    "</b> · +"+(15*(S.masteries[k]||0))+" % · ⭐ "+signatureCount(k)+"/10"+
    (specializationActive(k)?' · <span class="done">spécialisation active</span>':"")+"</span></div>").join("")+
    '<div class="row"><span>Bonus croisé (tous types)</span><b>+'+(3*totalMastery())+" % global</b></div>";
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
function renderTypeChoices(){
  $("typeGrid").innerHTML = Object.entries(TYPES).map(([k,t])=>
    '<button class="type" data-type="'+k+'"><b>'+t.icon+" "+t.label+"</b><span>"+
    (specializationActive(k)?"Spécialisation active : ":"Spécialisation (⭐ "+signatureCount(k)+"/10) : ")+t.perk+
    "<br>Maîtrise actuelle : "+(S.masteries[k]||0)+"</span></button>").join("");
  document.querySelectorAll("[data-type]").forEach(b=>
    b.addEventListener("click",()=>openShop(b.dataset.type)));
}
