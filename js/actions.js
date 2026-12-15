/* ============================================================
   Idle Mart — js/actions.js
   Rôle : les actions du joueur qui modifient l'état : franchise, spécialisation, prestige, arbre.
   Dépend de : js/calculations.js, js/render.js (toast/render), js/save.js (save).
   Modifier ici si : une mécanique de jeu change (ce qui se passe quand on clique).
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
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

// --- Création de franchise -------------------------------------------
// Étape 1 : choisir le type de magasin. Étape 2 : choisir la
// spécialisation (ou la refuser), avant de vendre quoi que ce soit.
function openShop(type){
  S.type=type; S.owned=Array(10).fill(0);
  S.money=Math.max(S.money,startMoney());
  S.specialization=null; S.specRevenue=0; S.awaitingSpecialization=true;
  S.runStartedAt=Date.now();
  save(); render();
}
function chooseSpecialization(i){
  if(!S.type || !S.awaitingSpecialization) return;
  if(i!==null && signed(i)) return; // déjà Signature : rien à gagner
  S.specialization=i; S.specRevenue=0; S.awaitingSpecialization=false;
  S.runStartedAt=Date.now();
  save(); render();
  toast(i===null
    ? "Franchise sans spécialisation : aucune variante à gagner cette fois."
    : "🎯 Spécialisation : "+TYPES[S.type].items[i][0]+" (+"+Math.round((SPEC_BONUS-1)*100)+
      " %, autres produits x"+trim(specMalus())+"). Objectif : "+eur(objectiveTarget())+" de revenus sur ce produit.");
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
  S.money=keepMoney?Math.max(S.money,startMoney()):startMoney();
  S.specialization=null; S.specRevenue=0; S.awaitingSpecialization=false;
  S.runStartedAt=Date.now();
}

// Fin de franchise commune : relance classique ou validation du prestige.
function endFranchise(unlockSignature){
  const oldType=S.type, spec=S.specialization;
  S.vibe+=relaunchGain();
  S.franchise+=1;
  S.stats.relances+=1;
  S.stats.typesRelaunched[oldType]=true;
  if(unlockSignature && spec!==null) S.signatures[oldType][spec]=true;
  S.type=null; resetRun(false);
  $("chooseTitle").textContent = unlockSignature
    ? "⭐ "+TYPES[oldType].items[spec][0]+" Signature débloqué ! Nouvelle franchise"
    : "Relance réussie ! Nouvelle franchise";
  checkGoals(); save(); render();
  window.scrollTo({top:0,behavior:"smooth"});
  if(unlockSignature && mastered(oldType))
    toast("🏆 "+TYPES[oldType].label+" maîtrisée (10/10 Signature) !");
  if(allMastered() && !Object.keys(S.skillTree).length && S.skillPoints===0)
    toast("🌳 Toutes les maîtrises obtenues : l'arbre de compétences est révélé !");
}
function validatePrestige(){
  if(!objectiveReached()) return;
  endFranchise(true);
}

// --- Arbre de compétences ----------------------------------------------
function buySkillNode(id){
  if(S.skillPoints<1 || S.skillTree[id]) return;
  S.skillPoints-=1; S.skillTree[id]=true;
  save(); render();
  const node=SKILL_TREE.find(n=>n.id===id);
  toast("🌳 "+node.label+" débloqué. Points restants : "+S.skillPoints+
        " (bonus d'arbre x"+trim(treeFactor())+").");
}
// Sacrifier ses boutiques : maîtrises réinitialisées, +1 point de compétence.
function sacrificeShops(){
  if(!allMastered()) return;
  if(!confirm("Sacrifier toutes tes boutiques ? Signatures, maîtrises, vibe et franchise repartent de zéro, en échange d'1 point de compétence. L'arbre et ses points sont conservés.")) return;
  for(const k of Object.keys(TYPES)) S.signatures[k]=Array(10).fill(false);
  S.vibe=0; S.franchise=0; S.peakPps=0; S.type=null;
  S.skillPoints+=1; S.sacrifices+=1;
  resetRun(false);
  $("chooseTitle").textContent="Nouveau départ — créer une franchise";
  save(); render();
  window.scrollTo({top:0,behavior:"smooth"});
  toast("🌳 Boutiques sacrifiées : +1 point de compétence ("+S.skillPoints+" en réserve).");
}
