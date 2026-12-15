/* ============================================================
   Idle Mart — js/calculations.js
   Rôle : toutes les formules : production, prix, paliers, spécialisation, arbre. Aucun DOM, aucun effet de bord.
   Dépend de : js/config.js, js/data.js, l'état S.
   Modifier ici si : une règle de calcul change. Les chiffres vivent dans js/config.js.
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";


function fmt(n){
  if(!isFinite(n)) return "∞";
  const units = [[1e15,"P"],[1e12,"T"],[1e9,"B"],[1e6,"M"],[1e3,"K"]];
  for(const [v,u] of units) if(Math.abs(n)>=v) return trim(n/v)+u;
  return trim(n);
}
function trim(n){ const s=n>=100 ? Math.round(n).toString() : (Math.round(n*10)/10).toString();
  return lang()==="fr" ? s.replace(".",",") : s; }
function eur(n){ return fmt(n)+" €"; }

// --- Signatures et maîtrises -------------------------------------
function signed(i,type){ return !!(type||S.type) && !!(S.signatures[type||S.type]||[])[i]; }
function signatureCount(type){ return (S.signatures[type]||[]).filter(Boolean).length; }
// Maîtriser un type = tous ses produits Signature débloqués (10/10).
function mastered(type){ return !!type && signatureCount(type)>=10; }
function allMastered(){ return Object.keys(TYPES).every(mastered); }
function totalSignatures(){ return Object.keys(TYPES).reduce((a,k)=>a+signatureCount(k),0); }

// --- Arbre de compétences ------------------------------------------
// Chaque point non dépensé majore les bonus d'arbre débloqués de +10 %.
function treeFactor(){ return Math.pow(1+UNSPENT_POINT_BONUS, S.skillPoints); }
function hasNode(id){ return !!S.skillTree[id]; }
// Multiplicateur effectif d'un nœud « xN » : 1 + (N-1) x facteur de thésaurisation.
function nodeMult(base){ return 1+(base-1)*treeFactor(); }
function treeVisible(){ return allMastered() || S.skillPoints>0 || Object.keys(S.skillTree).length>0; }

// --- Production -----------------------------------------------------
// Bonus de palier (10/100/1000…) : gratuit, mais réclamé par un bouton
// violet quand le palier est atteint (choix d'Alexandre, capture Rezona).
function milestonePer(){ return hasNode("rev_paliers") ? nodeMult(3) : 2; }
function milestoneMult(i){ return Math.pow(milestonePer(), S.claimedMilestones[i]||0); }
function claimableMilestone(i){
  const claimed=S.claimedMilestones[i]||0;
  return claimed<MILESTONES.length && S.owned[i]>=MILESTONES[claimed]
    ? MILESTONES[claimed] : null;
}
function nextMilestone(i){
  const claimed=S.claimedMilestones[i]||0;
  return claimed<MILESTONES.length ? MILESTONES[claimed] : null;
}
function signatureMult(){ return hasNode("sig_prix") ? nodeMult(6) : SIGNATURE_PRICE_MULT; }
function specMalus(){ return hasNode("sig_malus") ? SPEC_MALUS_TREE : SPEC_MALUS; }
// Facteur de spécialisation de la franchise en cours.
function specFactor(i){
  if(S.specialization===null) return 1;
  return i===S.specialization ? SPEC_BONUS : specMalus();
}
function globalMult(){
  let m = 1+S.vibe;
  if(S.goals.rayon25) m*=1.10;
  if(S.goals.complete) m*=1.10;
  if(S.goals.types3) m*=1.15;
  if(S.goals.signature1) m*=1.10;
  if(S.goals.spec1) m*=1.15;
  if(hasNode("rev_global")) m*=1+0.25*treeFactor();
  return m;
}
// Multiplicateur de courbe du type courant pour l'article i.
function typeCurveMult(i){
  const ty=TYPES[S.type]; if(!ty) return 1;
  return ty.level*Math.pow(ty.curve,i-4.5);
}
function itemPps(i){
  return S.owned[i]*PRODS[i]*typeCurveMult(i)*milestoneMult(i)*(signed(i)?signatureMult():1)*specFactor(i)*globalMult();
}
function shopPps(){ return S.type ? COSTS.reduce((sum,_,i)=>sum+itemPps(i),0) : 0; }
function franchisePps(){
  const rate = S.goals.franchise5 ? FRANCHISE_RATE_GOAL : FRANCHISE_RATE;
  return S.franchise * rate * S.peakPps * (hasNode("fr_revenu") ? nodeMult(2) : 1);
}
function pps(){ return shopPps()+franchisePps(); }
function clickValue(){
  const share = S.goals.relaunch1 ? 0.15 : 0.10;
  return Math.max(1, pps()*share) * (hasNode("rev_click") ? nodeMult(3) : 1);
}

// --- Prix ------------------------------------------------------------
function costMult(){ return S.goals.stock100 ? 0.95 : 1; }
function bulkCost(i, count){
  const first = COSTS[i]*Math.pow(GROWTH,S.owned[i])*costMult();
  return first*(Math.pow(GROWTH,count)-1)/(GROWTH-1);
}
function maxAffordable(i){
  const first = COSTS[i]*Math.pow(GROWTH,S.owned[i])*costMult();
  if(S.money < first) return 0;
  return Math.floor(Math.log(1 + S.money*(GROWTH-1)/first)/Math.log(GROWTH));
}
function buyCount(i){
  if(S.buyMode==="max") return Math.max(0,maxAffordable(i));
  return parseInt(S.buyMode,10);
}
function startMoney(){ return hasNode("fr_depart") ? 1000 : START_MONEY; }

// --- Relance et objectif de spécialisation ---------------------------
function relaunchGain(){
  return VIBE_PER_TOP_ARTICLE*S.owned[9]*(hasNode("fr_vibe") ? 1+0.5*treeFactor() : 1);
}
function canRelaunch(){ return !!S.type && !S.awaitingSpecialization && S.owned[9]>=1; }
// Nombre de types maîtrisés (10/10 Signature) : pilote la croissance
// de l'objectif de spécialisation (x5 par type, plan semaine v3.6).
function masteredCount(){ return Object.keys(TYPES).filter(mastered).length; }
function objectiveTargetFor(i){
  return OBJECTIVE_COST_MULT*COSTS[i]*Math.pow(OBJECTIVE_PER_MASTERY,masteredCount())
    *(hasNode("sig_objectif") ? 0.7 : 1);
}
function objectiveTarget(){
  if(S.specialization===null) return null;
  return objectiveTargetFor(S.specialization);
}
function objectiveReached(){
  return S.specialization!==null && S.specRevenue>=objectiveTarget();
}
