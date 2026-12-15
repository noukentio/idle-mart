/* ============================================================
   Idle Mart — js/calculations.js
   Rôle : toutes les formules : production, prix, paliers, signatures, relance. Aucun DOM, aucun effet de bord.
   Dépend de : js/config.js, js/data.js, l'état S (js/state.js + js/save.js).
   Modifier ici si : une règle de calcul change. Les chiffres eux-mêmes vivent dans js/config.js.
   Script classique (pas de module ES) : les déclarations
   top-level sont partagées entre fichiers, chargés dans
   l'ordre indiqué par index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";

function fmt(n){
  if(!isFinite(n)) return "∞";
  const units = [[1e15,"P"],[1e12,"T"],[1e9,"B"],[1e6,"M"],[1e3,"K"]];
  for(const [v,u] of units) if(Math.abs(n)>=v) return trim(n/v)+u;
  return trim(n);
}
function trim(n){ return n>=100 ? Math.round(n).toString() : (Math.round(n*10)/10).toString().replace(".",","); }
function eur(n){ return fmt(n)+" €"; }

function milestoneThresholds(){
  const base = (S.type==="hypermarche" && specializationActive(S.type)) ? 5 : 10;
  return MILESTONES.map((_,k)=>base*Math.pow(10,k));
}
function milestoneMult(i){
  let m = 1;
  for(const th of milestoneThresholds()) if(S.owned[i]>=th) m*=2;
  return m;
}
function nextMilestone(i){
  for(const th of milestoneThresholds()) if(S.owned[i]<th) return th;
  return null;
}
function signed(i,type){ return !!(type||S.type) && !!(S.signatures[type||S.type]||[])[i]; }
function signatureCount(type){ return (S.signatures[type]||[]).filter(Boolean).length; }
function specializationActive(type){ return !!type && signatureCount(type)>=10; }
function totalMastery(){ return Object.values(S.masteries).reduce((a,b)=>a+b,0); }
function globalMult(){
  let m = (1+S.vibe) * (1+MASTERY_GLOBAL_BONUS*totalMastery());
  if(S.type) m *= 1+MASTERY_IN_TYPE_BONUS*(S.masteries[S.type]||0);
  if(S.goals.rayon25) m*=1.10;
  if(S.goals.complete) m*=1.10;
  if(S.goals.types3) m*=1.15;
  if(S.goals.signature1) m*=1.10;
  if(S.goals.spec1) m*=1.15;
  if(S.type==="boulangerie" && specializationActive(S.type) && Date.now()-S.runStartedAt < 10*60*1000) m*=1.25;
  return m;
}
function itemPps(i){ return S.owned[i]*PRODS[i]*milestoneMult(i)*(signed(i)?SIGNATURE_PRICE_MULT:1)*globalMult(); }
function shopPps(){ return S.type ? COSTS.reduce((sum,_,i)=>sum+itemPps(i),0) : 0; }
function franchisePps(){
  const rate = S.goals.franchise5 ? FRANCHISE_RATE_GOAL : FRANCHISE_RATE;
  return S.franchise * rate * S.peakPps;
}
function pps(){ return shopPps()+franchisePps(); }
function clickValue(){
  const share = S.goals.relaunch1 ? 0.15 : 0.10;
  let v = Math.max(1, pps()*share);
  if(S.type==="epicerie" && specializationActive(S.type)) v*=2;
  return v;
}
function costMult(){
  let m = 1;
  if(S.type==="quincaillerie" && specializationActive(S.type)) m*=0.95;
  if(S.goals.stock100) m*=0.95;
  return m;
}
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

function relaunchGain(){ return VIBE_PER_TOP_ARTICLE*S.owned[9]; }
function canRelaunch(){ return !!S.type && S.owned[9]>=1; }
