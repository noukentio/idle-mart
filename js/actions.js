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
  // Bazar (v3.15) : les 10 articles sont éligibles, même déjà
  // Signature/Or d'origine — aucune variante n'est créditée, seul
  // l'objectif de revenus compte (point de défi à la validation).
  if(!isBazar()){
    if(i!==null && goldSigned(i)) return; // déjà Signature Or : rien à gagner
    // Verrou v3.10 : pas de re-spécialisation Or avant la maîtrise du type.
    if(i!==null && signed(i) && !goldUnlocked(S.type)) return;
  }
  S.specialization=i; S.specRevenue=0; S.awaitingSpecialization=false;
  S.runStartedAt=Date.now();
  // Le chrono d'un défi express démarre au choix de la spécialisation.
  const ch=activeChallengeDef();
  if(ch && ch.timeLimit) S.challengeStartedAt=Date.now();
  save(); render();
  toast(i===null ? t("noSpecToast")
    : t("specToast",{name:itemName(S.type,i),bonus:Math.round((SPEC_BONUS-1)*100),
        malus:trim(specMalus()),target:eur(objectiveTarget())}));
}

function buy(i){
  // Contraintes de défi : mono-produit et interdiction du dernier article.
  if(challengeFlag("mono") && i!==S.specialization) return;
  if(challengeFlag("noTop") && i===9) return;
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
  if(challengeFlag("noMilestones")) return;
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
  const wasMastered=mastered(oldType);
  // Bazar (v3.15, décision d'Alexandre) : valider le prestige ne
  // crédite AUCUNE Signature/Or, même si l'article spécialisé en a
  // déjà une d'origine — juste le point de défi (plus bas), la vibe
  // et la boutique de franchise comme d'habitude.
  const bazarRun = oldType===BAZAR_TYPE;
  const goldRun = !bazarRun && unlockSignature && spec!==null && signed(spec,oldType) && !goldSigned(spec,oldType);
  S.vibe+=relaunchGain();
  S.franchise+=1;
  S.stats.relances+=1;
  if(!bazarRun) S.stats.typesRelaunched[oldType]=true; // le bazar n'est pas un type
  if(unlockSignature && spec!==null && !bazarRun){
    if(goldRun) S.gold[oldType][spec]=true;
    else S.signatures[oldType][spec]=true;
  }
  // Type 10/10 Or : +1 point d'arbre, une seule fois par type.
  let goldPoint=false;
  if(goldRun && goldCount(oldType)>=10 && !S.goldPointAwarded[oldType]){
    S.goldPointAwarded[oldType]=true; S.skillPoints+=1; goldPoint=true;
  }
  // Défi de franchise : réussi en validant le prestige sous contrainte
  // (express : dans le temps imparti). Relancer sans valider l'abandonne.
  const ch=activeChallengeDef();
  let challengeToast=null;
  if(ch){
    if(unlockSignature && spec!==null){
      const inTime=!ch.timeLimit || (Date.now()-S.challengeStartedAt)<=ch.timeLimit*1000;
      if(inTime && !S.challengesDone[ch.id]){
        S.challengesDone[ch.id]=true; S.skillPoints+=1;
        challengeToast=t("challengeDoneToast",{label:challengeText(ch)[0],n:S.skillPoints});
      }else if(!inTime){
        challengeToast=t("challengeFailedToast",{label:challengeText(ch)[0]});
      }
    }
    S.activeChallenge=null; S.challengeStartedAt=0;
  }
  // Palier de défis franchi par cette maîtrise (v3.11) ?
  const newlyUnlocked=syncChallengeUnlocks();
  S.type=null; resetRun(false);
  $("chooseTitle").textContent = unlockSignature
    ? (bazarRun ? t("newFranchiseAfterBazar")
       : t(goldRun?"newFranchiseAfterGold":"newFranchiseAfterSignature",{name:itemName(oldType,spec)}))
    : t("newFranchiseAfterRelaunch");
  checkGoals(); save(); render();
  window.scrollTo({top:0,behavior:"smooth"});
  // File de toasts (v3.12) : aucun n'écrase l'autre, ils se succèdent
  // toutes les 3,8 s — point Or / défi, défis débloqués, révélation
  // Or à la maîtrise du type, révélation de l'arbre.
  const toasts=[];
  if(goldPoint)
    toasts.push(t("goldTypeToast",{type:typeLabel(oldType),n:S.skillPoints}));
  else if(challengeToast) toasts.push(challengeToast);
  if(newlyUnlocked.length)
    toasts.push(t("challengesUnlockedToast",
      {names:newlyUnlocked.map(c=>challengeText(c)[0]).join(", ")}));
  if(unlockSignature && !goldRun && mastered(oldType))
    toasts.push(t(wasMastered?"typeMasteredToast":"goldRevealToast",
      {type:typeLabel(oldType)}));
  if(allMastered() && !Object.keys(S.skillTree).length && S.skillPoints===0)
    toasts.push(t("treeRevealedToast"));
  toasts.forEach((msg,i)=> i===0 ? toast(msg)
    : setTimeout(()=>toast(msg), i*3800));
}

// --- Défis de franchise (v3.8) ------------------------------------------
// Démarrer un défi abandonne la franchise en cours (confirmation) et en
// ouvre une nouvelle sous contrainte, type imposé ou au choix.
function startChallenge(id){
  const ch=CHALLENGES.find(c=>c.id===id);
  if(!ch || S.challengesDone[id] || S.activeChallenge) return;
  // Garde-fou v3.11 : palier de maîtrises non atteint, pas de démarrage
  // (l'UI masque aussi le bouton, mais l'action refuse d'elle-même).
  if(!challengeUnlocked(ch)) return;
  if(S.type && !confirm(t("challengeStartConfirm",{label:challengeText(ch)[0]}))) return;
  S.activeChallenge=id; S.challengeStartedAt=Date.now();
  S.type=null; resetRun(false);
  choicesSig=""; itemsSig=""; shelvesSig="";
  if(ch.type) openShop(ch.type);
  else { save(); render(); }
  window.scrollTo({top:0,behavior:"smooth"});
  toast(t("challengeStartedToast",{label:challengeText(ch)[0]}));
}
function abandonChallenge(){
  const ch=activeChallengeDef();
  if(!ch) return;
  S.activeChallenge=null; S.challengeStartedAt=0;
  save(); render();
  toast(t("challengeAbandonedToast",{label:challengeText(ch)[0]}));
}

function validatePrestige(){
  if(!objectiveReached()) return;
  endFranchise(true);
}

// --- Contrat quotidien (v3.9) --------------------------------------------
function claimContract(){
  ensureContract();
  if(!contractReached()) return;
  S.contract.claimed=true; S.vibe+=CONTRACT_VIBE;
  save(); render();
  toast(t("contractClaimedToast",{vibe:trim(CONTRACT_VIBE)}));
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
// Sacrifier ses boutiques : maîtrises et Or réinitialisés, +3 points.
// maxMasteries n'est PAS réinitialisé (v3.11) : les défis débloqués et
// réussis, et leurs points, survivent au sacrifice.
function sacrificeShops(){
  if(!allMastered()) return;
  if(!confirm(t("sacrificeConfirm"))) return;
  for(const k of Object.keys(TYPES)){
    S.signatures[k]=Array(10).fill(false);
    S.gold[k]=Array(10).fill(false); // les points Or déjà gagnés le restent
  }
  S.vibe=0; S.franchise=0; S.peakPps=0; S.type=null;
  S.activeChallenge=null; S.challengeStartedAt=0;
  S.skillPoints+=SACRIFICE_POINTS; S.sacrifices+=1;
  resetRun(false);
  $("chooseTitle").textContent=t("newStart");
  save(); render();
  window.scrollTo({top:0,behavior:"smooth"});
  toast(t("sacrificeToast",{n:S.skillPoints}));
}
