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
  // Règle stricte v3.16 : aucun objectif permanent ne se débloque
  // pendant une franchise de défi.
  if(isChallengeRun()) return;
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
  // Garde v3.16.2 : un type invalide (ex. "" venu d'un élément qui
  // n'est pas une carte de choix) ne doit jamais ouvrir une
  // franchise fantôme ni réinitialiser la boutique en cours.
  if(!TYPES[type] && type!==BAZAR_TYPE) return;
  // Anti-spoil v3.19 : une version améliorée non débloquée ne peut
  // pas être ouverte, même si un élément périmé la propose.
  if(TYPES[type] && !typeUnlocked(type)) return;
  // Verrou de type v3.17 : tant qu'aucun type n'est maîtrisé, ouvrir
  // un autre type que le type verrouillé est refusé — sauf franchise
  // de défi (type imposé, bazar, ou type libre du défi : exception
  // temporaire, le retour au type verrouillé se fait en fin de défi).
  if(isTypeLocked() && type!==S.lockedType && !isChallengeRun()) return;
  // Défi Or sans réserve (v3.20) : seuls les types ayant au moins un
  // article en version Or peuvent être ouverts.
  if(challengeFlag("goldSpec") && !typeHasGoldArticle(type)) return;
  // Fermeture d'exploit (v3.17.2, décision d'Alexandre) : après un
  // reset dur sous verrou, choisir un type différent du type
  // abandonné efface les Signatures de ce type (et ses éventuels
  // Or, par robustesse) — pas de « Signatures puis changement de
  // boutique sans la maîtrise ». Re-choisir le même type ne fait
  // rien perdre ; après une maîtrise, choix libre, rien ne se perd.
  // Une franchise de défi lancée depuis l'écran de re-choix ne
  // consomme pas le re-choix : la perte en attente s'appliquera au
  // choix normal suivant, en fin de défi.
  let lost=null;
  if(!isChallengeRun() && TYPES[type]){
    const abandoned=S.abandonedTypeAfterHardReset;
    if(S.typeChoiceAfterHardReset && TYPES[abandoned]
       && masteredCount()===0 && type!==abandoned){
      const n=signatureCount(abandoned);
      S.signatures[abandoned]=Array(10).fill(false);
      if(S.gold) S.gold[abandoned]=Array(10).fill(false);
      if(S.goldPointAwarded) delete S.goldPointAwarded[abandoned];
      if(n>0) lost={type:abandoned, n:n};
    }
    S.typeChoiceAfterHardReset=false; // re-choix consommé (v3.17.1)
    S.abandonedTypeAfterHardReset=null;
  }
  // Premier choix (ou premier choix après sacrifice / reset dur) :
  // ce type devient le type verrouillé jusqu'à la première maîtrise.
  if(!isChallengeRun() && TYPES[type] && masteredCount()===0
     && (S.maxMasteries||0)===0)
    S.lockedType=type;
  if(masteredCount()>=1 || (S.maxMasteries||0)>=1) S.lockedType=null; // choix libre, filet de sécurité
  chooseTitleOverride=null;
  S.type=type; S.owned=Array(10).fill(0);
  S.money=Math.max(S.money,startMoney());
  S.specialization=null; S.specRevenue=0; S.awaitingSpecialization=true;
  S.runStartedAt=Date.now();
  save(); render();
  if(lost) toast(t("hardResetLostToast",
    {n:lost.n, type:typeLabel(lost.type)}));
}
function chooseSpecialization(i){
  if(!S.type || !S.awaitingSpecialization) return;
  // Franchise de défi (règle stricte v3.16, bazar inclus) : les 10
  // articles sont éligibles, même déjà Signature/Or — leur bonus
  // aide pendant le run, mais aucune variante n'est créditée, seul
  // l'objectif de revenus compte (point de défi à la validation).
  if(!isChallengeRun() && !isBazar()){
    if(i!==null && goldSigned(i)) return; // déjà Signature Or : rien à gagner
    // Verrou v3.10 : pas de re-spécialisation Or avant la maîtrise du type.
    if(i!==null && signed(i) && !goldUnlocked(S.type)) return;
  }
  // Défi Or sans réserve (v3.20) : spécialisation Or obligatoire —
  // pas de refus de spécialisation, pas d'article non-Or.
  if(challengeFlag("goldSpec") && (i!==9 || !goldSigned(i))) return;
  chooseTitleOverride=null; // le titre de fin de franchise a été lu
  S.specialization=i; S.specRevenue=0; S.awaitingSpecialization=false;
  S.runStartedAt=Date.now();
  // Le chrono d'un défi express démarre au PREMIER choix de la
  // spécialisation, et n'est jamais remis à zéro ensuite (v3.17.4) :
  // reset doux et relance dans le même défi le conservent, sinon
  // ils contourneraient la contrainte de temps.
  const ch=activeChallengeDef();
  if(ch && ch.timeLimit && !S.challengeTimerStarted){
    S.challengeStartedAt=Date.now(); S.challengeTimerStarted=true;
  }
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
  // Règle stricte v3.16 : les stats qui alimentent les objectifs
  // permanents sont gelées pendant une franchise de défi.
  if(!isChallengeRun()){
    S.stats.maxOwnedSingle=Math.max(S.stats.maxOwnedSingle,S.owned[i]);
    if(S.owned.every(n=>n>=1)) S.stats.everComplete=true;
  }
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

// Reset dur (Réglages, et abandon de défi v3.17.3) : réinitialise la
// boutique — franchise, vibe et pic de production à zéro, défi et
// marque de franchise de défi effacés, retour à l'écran de choix du
// type. Il efface aussi le verrou de type v3.17 et permet de
// re-choisir son type (v3.17.1, porte de sortie si on s'est trompé
// de type initial) ; Signatures/objectifs/défis/arbre conservés. Le
// type alors choisi re-verrouille si toujours aucune maîtrise
// (openShop) ; le marqueur typeChoiceAfterHardReset fait survivre le
// re-choix à un rechargement sur l'écran de choix (save.js). Après
// une maîtrise, choix libre comme avant, marqueur inutile.
// Fermeture d'exploit v3.17.2 : le type abandonné est mémorisé avant
// d'effacer le verrou, changer de type au re-choix efface ses
// Signatures (openShop), re-choisir le même type ne fait rien perdre.
// Un second reset dur sur l'écran de re-choix garde le même type
// abandonné (hardResetLoss le retrouve). La confirmation (Réglages
// ou abandon de défi) avertit avant le point de non-retour.
function hardReset(){
  const loss=hardResetLoss();
  S.vibe=0; S.franchise=0; S.peakPps=0; S.type=null;
  S.activeChallenge=null; S.challengeStartedAt=0; S.challengeRun=false;
  S.challengeTimerStarted=false; S.challengeObjective=null;
  // bestPeakPps n'est PAS remis à zéro (v3.18) : l'objectif du
  // prochain défi reste proportionnel au meilleur pic jamais atteint.
  resetRun(false);
  S.lockedType=null;
  S.typeChoiceAfterHardReset=masteredCount()===0 && (S.maxMasteries||0)===0;
  S.abandonedTypeAfterHardReset=loss ? loss.type : null;
  choicesSig=""; save(); render();
}

// Fin de franchise commune : relance classique ou validation du prestige.
function endFranchise(unlockSignature){
  // Contrainte « même franchise » (v3.17.5) : relancer pendant un
  // défi facile fait perdre le défi et force un reset dur. Garde
  // d'action ici même, pas seulement dans le handler du bouton :
  // tout appel de relance passe par la confirmation de perte.
  if(!unlockSignature && challengeFlag("sameFranchise"))
    return loseSameFranchiseChallenge("relaunch");
  const oldType=S.type, spec=S.specialization;
  const wasMastered=mastered(oldType);
  const wasTypeLocked=isTypeLocked(); // v3.17 : pour le toast de déverrouillage
  // Règle stricte v3.16 (décision d'Alexandre) : une franchise de
  // défi — bazar inclus, abandonné ou non — ne rapporte AUCUN gain
  // de progression : ni Signature/Or, ni vibe, ni boutique de
  // franchise, ni stats de relance. Juste le point de défi si le
  // prestige est validé sous contrainte (plus bas).
  const strictRun = isChallengeRun();
  const bazarRun = oldType===BAZAR_TYPE;
  const goldRun = !strictRun && !bazarRun && unlockSignature && spec!==null && signed(spec,oldType) && !goldSigned(spec,oldType);
  if(!strictRun){
    S.vibe+=relaunchGain();
    S.franchise+=1;
    S.stats.relances+=1;
    if(!bazarRun) S.stats.typesRelaunched[oldType]=true; // le bazar n'est pas un type
    if(unlockSignature && spec!==null && !bazarRun){
      if(goldRun) S.gold[oldType][spec]=true;
      else S.signatures[oldType][spec]=true;
    }
  }
  // Type 10/10 Or : +1 point d'arbre, une seule fois par type.
  let goldPoint=false;
  if(goldRun && goldCount(oldType)>=10 && !S.goldPointAwarded[oldType]){
    S.goldPointAwarded[oldType]=true; S.skillPoints+=1; goldPoint=true;
  }
  // Défi de franchise : réussi en validant le prestige sous contrainte
  // (express : dans le temps imparti).
  // Sorties de défi durcies (v3.17.4, décision d'Alexandre : « Le
  // reset doux et la relance ne quittent pas le défi, sauf si cela
  // viole une contrainte » ; « Relance = nouvelle franchise sous le
  // même défi ») : relancer sans valider ne quitte plus le défi, ça
  // démarre une nouvelle franchise du même type sous le même défi —
  // contrainte et chrono express conservés, aucun gain (règle
  // stricte), défi toujours validable pour le point. Audit par défi
  // (SPEC-v3.md) : aucune contrainte des paliers 3/5 n'est violée
  // par la relance ou le reset doux ainsi conservés. Exception
  // v3.17.5 : les défis faciles du palier 1 portent la contrainte
  // explicite « même franchise » — relance (garde ci-dessus) ou
  // reset doux (softReset) y fait perdre le défi et force un reset
  // dur, comme l'abandon explicite (v3.17.3).
  const ch=activeChallengeDef();
  const relaunchInChallenge = !unlockSignature && !!ch;
  let challengeToast=null, tierRewardToast=null;
  if(ch && !relaunchInChallenge){
    if(unlockSignature && spec!==null){
      const inTime=!ch.timeLimit || (Date.now()-S.challengeStartedAt)<=ch.timeLimit*1000;
      if(inTime && !S.challengesDone[ch.id]){
        S.challengesDone[ch.id]=true; S.skillPoints+=1;
        challengeToast=t("challengeDoneToast",{label:challengeText(ch)[0],n:S.skillPoints});
        // Récompense de palier (v3.20) : dernier défi du palier
        // validé = récompense permanente, toast en file après celui
        // du point (voir file de toasts plus bas).
        if(tierRewardDone(challengeTierOf(ch)))
          tierRewardToast=t("challengeTierRewardToast",{
            tier:t("challengeTier_"+challengeTierOf(ch)),
            reward:t("challengeTierReward_"+challengeTierOf(ch))});
      }else if(!inTime){
        challengeToast=t("challengeFailedToast",{label:challengeText(ch)[0]});
      }
    }
    S.activeChallenge=null; S.challengeStartedAt=0; S.challengeTimerStarted=false;
  }
  // Palier de défis franchi par cette maîtrise (v3.11) ? Jamais en
  // franchise de défi (règle stricte, garde aussi dans la fonction).
  const newlyUnlocked=strictRun ? [] : syncChallengeUnlocks();
  // La franchise de défi se termine ici (validation) : la suivante
  // est normale et regagne tout (Signature, vibe, franchise…).
  // Relance dans le même défi (v3.17.4) : défi, marque et chrono
  // sont conservés, la nouvelle franchise reste une franchise de
  // défi sous la même contrainte.
  if(!relaunchInChallenge){
    S.challengeRun=false; S.activeChallenge=null; S.challengeStartedAt=0;
    S.challengeTimerStarted=false; S.challengeObjective=null;
  }
  // Relance dans le même défi : l'objectif figé au lancement (v3.18)
  // est conservé, comme la contrainte et le chrono.
  // Verrou de type v3.17 : la première maîtrise déverrouille le
  // choix du type (libre à chaque relance ensuite). Tant qu'aucun
  // type n'est maîtrisé, pas d'écran de choix du type : la franchise
  // suivante est directement celle du type verrouillé, on enchaîne
  // sur le choix de spécialisation — y compris après un défi à type
  // imposé, qui ne déverrouille rien.
  if(masteredCount()>=1 || (S.maxMasteries||0)>=1) S.lockedType=null;
  const justUnlockedType=wasTypeLocked && masteredCount()>=1;
  if(relaunchInChallenge){
    // Même type (imposé, libre déjà choisi, ou bazar), pas d'écran
    // de choix du type ni de cartes défis : directement le re-choix
    // de spécialisation, sous la même contrainte.
    S.type=oldType; resetRun(false); S.awaitingSpecialization=true;
    choicesSig="";
  }else if(isTypeLocked()){
    S.type=S.lockedType; resetRun(false); S.awaitingSpecialization=true;
    choicesSig="";
  }else{
    S.type=null; resetRun(false);
  }
  chooseTitleOverride = relaunchInChallenge
    ? t("newFranchiseChallengeRelaunch",{label:challengeText(ch)[0]})
    : strictRun
    ? (bazarRun ? t("newFranchiseAfterBazar")
       : t(unlockSignature?"newFranchiseAfterChallenge":"newFranchiseAfterChallengeRelaunch"))
    : unlockSignature
    ? t(goldRun?"newFranchiseAfterGold":"newFranchiseAfterSignature",{name:itemName(oldType,spec)})
    : t("newFranchiseAfterRelaunch");
  if(!strictRun) checkGoals();
  save(); render();
  window.scrollTo({top:0,behavior:"smooth"});
  // File de toasts (v3.12) : aucun n'écrase l'autre, ils se succèdent
  // toutes les 3,8 s — point Or / défi, défis débloqués, révélation
  // Or à la maîtrise du type, révélation de l'arbre.
  // Règle stricte : en fin de franchise de défi, le seul toast
  // possible est celui du point de défi (ou de l'échec express) —
  // aucun toast de gain qui n'a pas eu lieu.
  const toasts=[];
  if(strictRun){
    if(challengeToast) toasts.push(challengeToast);
    if(tierRewardToast) toasts.push(tierRewardToast);
  }else{
    if(goldPoint)
      toasts.push(t("goldTypeToast",{type:typeLabel(oldType),n:S.skillPoints}));
    else if(challengeToast) toasts.push(challengeToast);
    if(newlyUnlocked.length)
      toasts.push(t("challengesUnlockedToast",
        {names:newlyUnlocked.map(c=>challengeText(c)[0]).join(", ")}));
    if(unlockSignature && !goldRun && mastered(oldType))
      toasts.push(t(wasMastered?"typeMasteredToast":"goldRevealToast",
        {type:typeLabel(oldType)}));
    if(justUnlockedType)
      toasts.push(t("typeUnlockedToast"));
    if(allMastered() && !Object.keys(S.skillTree).length && S.skillPoints===0)
      toasts.push(t("treeRevealedToast"));
  }
  toasts.forEach((msg,i)=> i===0 ? toast(msg)
    : setTimeout(()=>toast(msg), i*3800));
}

// --- Défis de franchise (v3.8) ------------------------------------------
// Lancement depuis l'écran de choix de franchise (v3.17, demande
// d'Alexandre : le défi se substitue au choix de type, même
// interface) : plus d'abandon de franchise en cours pour lancer un
// défi. Type imposé/bazar : enchaînement direct sur la
// spécialisation ; type libre : choix du type puis spécialisation,
// défi actif. Le verrou de type (v3.17) est préservé : retour au
// type verrouillé en fin de défi si aucune maîtrise.
function startChallenge(id){
  const ch=CHALLENGES.find(c=>c.id===id);
  if(!ch || S.challengesDone[id] || S.activeChallenge) return;
  // Garde-fou v3.11 : palier de maîtrises non atteint, pas de démarrage
  // (l'UI masque aussi la carte, mais l'action refuse d'elle-même).
  if(!challengeUnlocked(ch)) return;
  // Défi Or sans réserve (v3.20) : il faut au moins un article Or
  // quelque part, sinon aucune spécialisation n'est possible.
  if(ch.goldSpec && !hasGoldArticle()) return;
  // Garde v3.17 : uniquement depuis un écran de choix (type ou
  // spécialisation, boutique pas encore ouverte), jamais en pleine
  // franchise ni pendant une franchise de défi.
  if(shopOpen() || isChallengeRun()) return;
  S.activeChallenge=id; S.challengeStartedAt=Date.now();
  S.challengeTimerStarted=false; // chrono express au 1er choix de spécialisation
  // Objectif proportionnel au pic (v3.18) figé MAINTENANT, au
  // lancement : c'est le montant affiché sur la carte du défi, il ne
  // bougera plus (reset doux, relance dans le défi, rechargement).
  // Défi Or sans réserve : pas d'objectif figé au lancement, il
  // dépend de l'article Or choisi (objectif Or, objectiveTargetFor).
  S.challengeObjective=ch.goldSpec ? null : challengeObjectiveFor(ch);
  // Règle stricte v3.16 : la franchise qui démarre est marquée
  // franchise de défi jusqu'à sa fin, même après abandon du défi.
  S.challengeRun=true;
  S.type=null; resetRun(false);
  choicesSig=""; itemsSig=""; shelvesSig="";
  if(ch.type) openShop(ch.type);
  else { save(); render(); }
  window.scrollTo({top:0,behavior:"smooth"});
  toast(t("challengeStartedToast",{label:challengeText(ch)[0]}));
}
// Perte d'un défi facile « même franchise » (v3.17.5, décision
// d'Alexandre : « Pour les défis faciles, on peut ajouter une
// contrainte explicite demandant de rester dans la même
// franchise » ; sanction : « Relance ou reset doux = défi perdu,
// reset dur forcé »). Confirmation explicite annonçant la perte du
// défi, du point et les conséquences exactes du reset dur (même
// texte que l'abandon), annulation = défi intact, confirmation =
// même hardReset() factorisé. Retourne true si le reset dur a eu
// lieu.
function loseSameFranchiseChallenge(action){
  const ch=activeChallengeDef();
  if(!ch || !ch.sameFranchise) return false;
  const actionText=t(action==="relaunch"
    ? "challengeSameFranchiseActionRelaunch"
    : "challengeSameFranchiseActionSoftReset");
  if(!confirm(challengeSameFranchiseConfirmText(ch,actionText)))
    return false;
  hardReset();
  S.activeTab="shop"; save(); render();
  window.scrollTo({top:0,behavior:"smooth"});
  toast(t("challengeLostToast",{label:challengeText(ch)[0]}));
  return true;
}
// Reset doux (extrait du handler v3.17.5 pour porter la garde
// d'action) : même type, stocks à zéro, re-choix de
// spécialisation. En défi, il ne quitte pas le défi (v3.17.4 :
// contrainte, marque et chrono conservés) — sauf défi facile
// « même franchise », où il fait perdre le défi (ci-dessus).
function softReset(){
  if(!S.type || S.awaitingSpecialization) return;
  if(challengeFlag("sameFranchise"))
    return loseSameFranchiseChallenge("softReset");
  if(!confirm(isChallengeRun()?t("softResetConfirmChallenge")
      :softResetConfirmText())) return;
  resetRun(false); S.awaitingSpecialization=true;
  choicesSig=""; save(); render();
}
function abandonChallenge(){
  const ch=activeChallengeDef();
  if(!ch) return;
  // Abandon de défi (v3.17.3, décision d'Alexandre : « L'abandon
  // d'un défi force un reset dur ») : confirmation explicite, puis
  // exactement le reset dur des Réglages — franchise/vibe/pic à
  // zéro, défi et marque de franchise de défi effacés, retour au
  // choix du type avec les règles v3.17.1/v3.17.2 (re-choix, perte
  // des Signatures du type abandonné si changement de type avant
  // maîtrise, y compris après rechargement). C'est une pénalité, pas
  // un contournement de la règle stricte : aucun gain de
  // progression, le point est perdu. Annuler la confirmation laisse
  // le défi intact. Le reset doux et la relance, eux, ne quittent
  // pas le défi (v3.17.4) : contrainte et chrono conservés — sauf
  // défi facile « même franchise » (v3.17.5), où ils font perdre le
  // défi avec le même reset dur forcé.
  if(!confirm(challengeAbandonConfirmText(ch))) return;
  hardReset();
  // Le bouton d'abandon vit dans Progression : basculer sur Boutique
  // pour que l'écran de choix du type soit sous les yeux.
  S.activeTab="shop"; save(); render();
  window.scrollTo({top:0,behavior:"smooth"});
  toast(t("challengeAbandonedToast",{label:challengeText(ch)[0]}));
}

function validatePrestige(){
  if(!canValidatePrestige()) return;
  endFranchise(true);
}

// --- Contrat quotidien (v3.9) --------------------------------------------
function claimContract(){
  ensureContract();
  // Règle stricte v3.16 : pas de réclamation pendant une franchise
  // de défi (la vibe attendra la fin de la franchise, si le contrat
  // du jour est toujours valable).
  if(isChallengeRun()){ toast(t("contractBlockedChallenge")); return; }
  if(!contractReached()) return;
  S.contract.claimed=true; S.vibe+=contractVibe();
  save(); render();
  toast(t("contractClaimedToast",{vibe:trim(contractVibe())}));
}

// --- Arbre de compétences ----------------------------------------------
function buySkillNode(id){
  const node=SKILL_TREE.find(n=>n.id===id);
  if(!node || S.skillTree[id]) return;
  // Deuxième rangée (v3.20) : invisible et non achetable avant le
  // premier sacrifice (anti-spoil), coûts en dizaines/centaines de
  // points (node.cost), première rangée toujours 1 point.
  if(node.row===2 && !row2Visible()) return;
  const cost=nodeCost(node);
  if(S.skillPoints<cost) return;
  S.skillPoints-=cost; S.skillTree[id]=true;
  save(); render();
  toast(t("nodeUnlockedToast",{label:nodeText(node)[1],n:S.skillPoints,
        factor:trim(treeFactor())}));
}
// Sacrifice par type (v3.19, décision d'Alexandre : « 1 nouveau
// type par sacrifice, 5 sacrifices au total », « sacrifice par type
// maîtrisé, les autres types sont conservés »). Remplace l'ancien
// sacrifice global (+3 points, tout réinitialisé). Sacrifier un
// type original maîtrisé (10/10 Signature) réinitialise SES
// Signatures et SON Or (il pourra être re-maîtrisé), débloque
// définitivement sa version améliorée, beaucoup plus dure, et
// rapporte +1 point d'arbre. Les autres types, la vibe, la
// franchise, les défis et l'arbre sont conservés.
// Maîtrises répétables (v3.20, décisions d'Alexandre : « les
// maîtrises sont répétables après sacrifice », « re-maîtriser
// redonne le point d'arbre ») : le cycle sacrifice → re-maîtrise →
// re-sacrifice est répétable, +1 point à chaque sacrifice, la
// version améliorée déjà débloquée reste débloquée. Le point Or de
// type (10/10 Or) est lui aussi répétable : le sacrifice réinitialise
// l'Or du type, le refaire entièrement redonne son point (choix de
// cohérence documenté dans la SPEC) — goldPointAwarded du type est
// donc effacé à chaque sacrifice.
function sacrificeType(type){
  const upgrade=upgradeFor(type);
  if(!upgrade || !mastered(type)) return;
  if(isChallengeRun()) return; // pas de sacrifice en franchise de défi
  const firstUnlock=!typeUnlocked(upgrade);
  if(!confirm(t(firstUnlock?"sacrificeTypeConfirm":"sacrificeRepeatConfirm",{
      type:typeLabel(type), icon:TYPES[upgrade].icon,
      upgrade:typeLabel(upgrade), gold:goldCount(type)}))) return;
  S.signatures[type]=Array(10).fill(false);
  S.gold[type]=Array(10).fill(false);
  if(S.goldPointAwarded) delete S.goldPointAwarded[type];
  if(!S.unlockedUpgrades) S.unlockedUpgrades={};
  S.unlockedUpgrades[upgrade]=true;
  S.skillPoints+=SACRIFICE_POINTS; S.sacrifices+=1;
  // Franchise du type sacrifié en cours : elle se termine, retour
  // au choix du type (la version améliorée y apparaît). Franchise
  // d'un autre type : elle continue, rien ne change pour elle.
  if(S.type===type){
    S.type=null; resetRun(false);
    chooseTitleOverride=t("newFranchiseAfterSacrifice",{
      icon:TYPES[upgrade].icon, upgrade:typeLabel(upgrade)});
  }
  choicesSig=""; masteriesSig=""; goalsSig="";
  checkGoals();
  save(); render();
  if(firstUnlock){
    // Premier sacrifice : la deuxième rangée et le défi Or sans
    // réserve se révèlent (anti-spoil levé). Toasts en file, sans
    // écraser celui du déblocage.
    const goldCh=CHALLENGES.find(c=>c.id==="gold_no_hoard");
    const toasts=[t("sacrificeTypeToast",{icon:TYPES[upgrade].icon,
        upgrade:typeLabel(upgrade), n:S.skillPoints}),
      t("row2UnlockedToast")];
    if(goldCh && !S.challengesDone[goldCh.id])
      toasts.push(t("challengeUnlockedToast",
        {label:challengeText(goldCh)[0]}));
    toastQueue(toasts);
  }else{
    toast(t("sacrificeRepeatToast",{type:typeLabel(type),
      n:S.skillPoints}));
  }
}
