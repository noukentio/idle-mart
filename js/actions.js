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
      toast(t("goalUnlocked",{label:goalText(g)[0],bonus:goalText(g)[1]}));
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
  toast(i===null ? t("noSpecToast")
    : t("specToast",{name:itemName(S.type,i),bonus:Math.round((SPEC_BONUS-1)*100),
        malus:trim(specMalus()),target:eur(objectiveTarget())}));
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
function claimMilestone(i){
  if(claimableMilestone(i)===null) return;
  S.claimedMilestones[i]+=1;
  save(); render();
  toast(t("milestoneClaimed",{name:itemName(S.type,i),mult:trim(milestoneMult(i))}));
}
function resetRun(keepMoney){
  S.owned=Array(10).fill(0); S.claimedMilestones=Array(10).fill(0);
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
    ? t("newFranchiseAfterSignature",{name:itemName(oldType,spec)})
    : t("newFranchiseAfterRelaunch");
  checkGoals(); save(); render();
  window.scrollTo({top:0,behavior:"smooth"});
  if(unlockSignature && mastered(oldType))
    toast(t("typeMasteredToast",{type:typeLabel(oldType)}));
  if(allMastered() && !Object.keys(S.skillTree).length && S.skillPoints===0)
    toast(t("treeRevealedToast"));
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
  toast(t("nodeUnlockedToast",{label:nodeText(node)[1],n:S.skillPoints,
        factor:trim(treeFactor())}));
}
// Sacrifier ses boutiques : maîtrises réinitialisées, +1 point de compétence.
function sacrificeShops(){
  if(!allMastered()) return;
  if(!confirm(t("sacrificeConfirm"))) return;
  for(const k of Object.keys(TYPES)) S.signatures[k]=Array(10).fill(false);
  S.vibe=0; S.franchise=0; S.peakPps=0; S.type=null;
  S.skillPoints+=1; S.sacrifices+=1;
  resetRun(false);
  $("chooseTitle").textContent=t("newStart");
  save(); render();
  window.scrollTo({top:0,behavior:"smooth"});
  toast(t("sacrificeToast",{n:S.skillPoints}));
}
