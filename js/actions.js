/* ============================================================
   Idle Mart — js/actions.js
   Rôle : les actions du joueur qui modifient l'état : acheter, ouvrir, relancer, sacrifier, objectifs.
   Dépend de : js/calculations.js, js/render.js (toast/render), js/save.js (save).
   Modifier ici si : une mécanique de jeu change (ce qui se passe quand on clique).
   Script classique (pas de module ES) : les déclarations
   top-level sont partagées entre fichiers, chargés dans
   l'ordre indiqué par index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";

function checkGoals(){
  for(const g of GOALS){
    if(!S.goals[g.id] && g.test(S)){
      S.goals[g.id]=true;
      toast("🎯 Objectif débloqué : "+g.label+" — "+g.bonus);
    }
  }
}

function sacrificeForSignature(i){
  if(!S.type || signed(i) || (1+S.vibe)<SACRIFICE_MIN_MULTIPLIER) return;
  const name=TYPES[S.type].items[i][0];
  if(!confirm("Sacrifier ton multiplicateur ×"+trim(1+S.vibe)+" (retour à ×1) pour que « "+name+" » devienne Signature (prix de vente ×4 permanent) ?")) return;
  S.vibe=0;
  S.signatures[S.type][i]=true;
  signatureSig="";
  checkGoals(); save(); render();
  toast(specializationActive(S.type)
    ? "🏆 Collection complète : spécialisation "+TYPES[S.type].label+" active !"
    : "⭐ "+name+" est maintenant un article Signature ("+signatureCount(S.type)+"/10).");
}

function openShop(type){
  S.type=type; S.owned=Array(10).fill(0); S.money=Math.max(S.money,START_MONEY);
  S.runStartedAt=Date.now();
  save(); render();
  toast(TYPES[type].icon+" "+TYPES[type].label+" ouverte. À toi de remplir les rayons !");
}
function buy(i){
  const count=buyCount(i);
  if(count<=0) return;
  const cost=bulkCost(i,count);
  if(S.money<cost) return;
  S.money-=cost; S.owned[i]+=count;
  S.stats.maxOwnedSingle=Math.max(S.stats.maxOwnedSingle,S.owned[i]);
  if(S.owned.every(n=>n>=1)) S.stats.everComplete=true;
  checkGoals(); save(); render();
}
function resetRun(keepMoney){
  S.owned=Array(10).fill(0);
  S.money=keepMoney?Math.max(S.money,START_MONEY):START_MONEY;
  S.runStartedAt=Date.now();
}
