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

// --- Emplacements et origine (bazar v3.15) --------------------------
// Un emplacement i de la boutique en cours renvoie à un article
// d'origine {type, rank} : boutique normale = son propre type, rang i ;
// bazar = l'article BAZAR_ITEMS[i] (n°1 puis n°2 des 5 types). Prix,
// production, courbe et Signature/Or déjà débloqués suivent l'origine.
function isBazar(){ return S.type===BAZAR_TYPE; }
function slotOrigin(i,type){
  const ty=type||S.type;
  return ty===BAZAR_TYPE ? BAZAR_ITEMS[i] : {type:ty, rank:i};
}
function slotRank(i){ return slotOrigin(i).rank; }
function slotCost(i){ return COSTS[slotRank(i)]; }

// --- Signatures et maîtrises -------------------------------------
// Au bazar, signed/goldSigned lisent l'article d'origine : les bonus
// déjà débloqués s'appliquent (récompense du passé), mais la
// validation n'en crédite aucun nouveau (voir endFranchise).
function signed(i,type){
  const o=slotOrigin(i,type);
  return !!o.type && !!(S.signatures[o.type]||[])[o.rank];
}
function signatureCount(type){ return (S.signatures[type]||[]).filter(Boolean).length; }
// Maîtriser un type = tous ses produits Signature débloqués (10/10).
function mastered(type){ return !!type && signatureCount(type)>=10; }
// Verrou de type (v3.17, design d'Alexandre) : « je n'avais pas prévu
// qu'il soit possible de changer de type de boutique entre chaque
// relance, mais après une maîtrise ». Tant qu'aucun type n'est
// maîtrisé, les franchises s'enchaînent dans le type choisi au
// départ (S.lockedType, mémorisé même pendant un défi à type imposé,
// exception temporaire) ; dès la première maîtrise, le choix du
// type redevient libre à chaque relance/validation. Le sacrifice
// remet les maîtrises à zéro : le prochain type choisi re-verrouille.
// Le reset dur, lui, réinitialise la boutique : il efface le verrou
// et permet de re-choisir son type (v3.17.1, porte de sortie), mais
// changer alors de type fait perdre les Signatures du type abandonné
// (v3.17.2 : pas d'exploit « Signatures puis changement sans
// maîtrise »). Re-choisir le même type ne fait rien perdre.
// v3.19 : une fois une première maîtrise obtenue (maxMasteries>=1),
// le choix du type reste libre pour toujours — sacrifier son unique
// type maîtrisé ne re-verrouille pas sur la version améliorée, bien
// plus dure, qu'on peut donc reporter après les défis.
function isTypeLocked(){
  return !!S.lockedType && masteredCount()===0 && (S.maxMasteries||0)===0;
}
// Versions améliorées (v3.19) : débloquées définitivement par le
// sacrifice de leur type original maîtrisé (S.unlockedUpgrades).
// Anti-spoil : typeUnlocked pilote tout affichage de type au joueur
// (choix de franchise, maîtrises, contrat).
function isUpgradedType(type){ return !!UPGRADED_TYPES[type]; }
function upgradeFor(type){ return UPGRADE_OF[type] || null; }
function typeUnlocked(type){
  if(BASE_TYPES[type]) return true;
  if(UPGRADED_TYPES[type]) return !!(S.unlockedUpgrades||{})[type];
  return false;
}
function unlockedTypeKeys(){ return Object.keys(TYPES).filter(typeUnlocked); }
function anyUpgradeUnlocked(){ return UPGRADED_TYPE_KEYS.some(typeUnlocked); }
// Compteurs premium : 50 au départ, +10 par version améliorée
// débloquée, jusqu'à 100. Le dénominateur ne spoile rien.
function premiumTotal(){ return 10*unlockedTypeKeys().length; }
// Type dont les Signatures sont en jeu si le joueur change de type :
// avant le reset dur, le type verrouillé (ou, à défaut, le type en
// cours / déjà abandonné par un reset dur précédent) ; après, le
// type abandonné mémorisé. null si aucune maîtrise n'est en jeu
// (choix libre) ou si le type n'a aucune Signature à perdre.
function hardResetLoss(){
  if(masteredCount()>=1 || (S.maxMasteries||0)>=1) return null;
  let type=S.abandonedTypeAfterHardReset;
  if(!TYPES[type]) type=S.lockedType;
  if(!TYPES[type] && TYPES[S.type]) type=S.type;
  if(!TYPES[type]) return null;
  const n=signatureCount(type);
  return n>0 ? {type:type, n:n} : null;
}
// allMastered = les 5 types ORIGINAUX (objectif historique, arbre) ;
// les versions améliorées ont leurs propres objectifs (v3.19).
function allMastered(){ return BASE_TYPE_KEYS.every(mastered); }
function allUpgradedMastered(){ return UPGRADED_TYPE_KEYS.every(mastered); }
function totalSignatures(){ return Object.keys(TYPES).reduce((a,k)=>a+signatureCount(k),0); }
// Signature Or (v3.7) : deuxième niveau de collection, x12 permanent.
function goldSigned(i,type){
  const o=slotOrigin(i,type);
  return !!o.type && !!((S.gold||{})[o.type]||[])[o.rank];
}
function goldCount(type){ return ((S.gold||{})[type]||[]).filter(Boolean).length; }
function totalGold(){ return Object.keys(TYPES).reduce((a,k)=>a+goldCount(k),0); }
// Verrou v3.10 : la re-spécialisation Or n'est ouverte que si le type
// est maîtrisé (10/10 Signature). Une franchise Or déjà en cours avant
// la v3.10 (type non maîtrisé) reste terminable : le verrou ne porte
// que sur le choix d'une nouvelle spécialisation Or.
function goldUnlocked(type){ return mastered(type||S.type); }
// Anti-spoil Or (v3.12, décision d'Alexandre) : l'Or d'un type
// n'apparaît qu'à sa maîtrise (10/10 Signature). goldVisibleFor pilote
// l'affichage par type (compteurs, cartes) ; une franchise Or héritée
// en cours ou des Or déjà obtenus restent visibles (le joueur connaît
// déjà la mécanique). goldRevealed pilote les mentions globales
// (textes d'aide, compteur /50) : révélation permanente dès la
// première maîtrise, y compris après un sacrifice (maxMasteries),
// mais les compteurs par type ne reviennent qu'à la re-maîtrise.
function goldRunInProgress(type){
  // En franchise de défi (règle stricte v3.16, bazar inclus), une
  // spécialisation sur un article déjà Signature n'est jamais une
  // course à l'Or : aucune variante n'y est créditée.
  if(isChallengeRun() || type===BAZAR_TYPE || isBazar()) return false;
  return S.type===type && S.specialization!==null
    && signed(S.specialization,type) && !goldSigned(S.specialization,type);
}
function goldVisibleFor(type){
  return mastered(type) || goldCount(type)>0 || goldRunInProgress(type);
}
function goldRevealed(){
  return (S.maxMasteries||0)>=1 || masteredCount()>=1 || totalGold()>0
    || Object.keys(TYPES).some(goldRunInProgress);
}

// --- Défis de franchise (v3.8, règle stricte v3.16) --------------------
// isChallengeRun : la franchise en cours est née d'un défi. Le
// marquage (S.challengeRun) dure jusqu'à la fin de la franchise,
// même après abandon du défi : sinon abandon puis validation ou
// relance normale contournerait la règle stricte (aucun gain de
// progression pendant le run, juste le point de défi éventuel).
function isChallengeRun(){ return !!S.challengeRun; }
function activeChallengeDef(){
  return CHALLENGES.find(c=>c.id===S.activeChallenge) || null;
}
function challengeFlag(flag){ const c=activeChallengeDef(); return !!(c && c[flag]); }
// Déblocage progressif des défis (v3.11) : paliers de types maîtrisés
// (1/3/5, voir js/data.js). Le niveau retenu est le maximum jamais
// atteint (maxMasteries) : après un sacrifice, les maîtrises repartent
// de zéro mais les défis débloqués le restent. Un défi déjà réussi ou
// en cours (sauvegarde d'avant la v3.11) n'est jamais re-verrouillé.
function challengeMasteryLevel(){
  return Math.max(S.maxMasteries||0, masteredCount());
}
function challengeUnlocked(c){
  if(S.challengesDone[c.id] || S.activeChallenge===c.id) return true;
  // Défi Or sans réserve (v3.20) : débloqué au premier type amélioré
  // débloqué (premier sacrifice), pas à un palier de maîtrises.
  if(c.unlockUpgrade)
    return anyUpgradeUnlocked() && challengeMasteryLevel()>=5;
  return (c.unlockMasteries||0)<=challengeMasteryLevel();
}
// Articles Or disponibles (défi Or sans réserve v3.20) : il faut au
// moins un article déjà en version Or, dans un type débloqué, pour
// pouvoir lancer le défi et choisir un type.
function typeHasGoldArticle(type){
  // Article n°10 Or obligatoire (calibration v3.20 : l'article n°1
  // Or bouclait le défi en quelques secondes).
  return typeUnlocked(type) && goldSigned(9,type);
}
function hasGoldArticle(){ return Object.keys(TYPES).some(typeHasGoldArticle); }
// Récompenses de palier (v3.20) : obtenues quand tous les défis du
// palier sont réussis, permanentes, hors franchise de défi (elles
// tombent à la validation du dernier défi du palier).
function tierChallenges(tierId){
  return CHALLENGES.filter(c=>challengeTierOf(c)===tierId);
}
function tierRewardDone(tierId){
  const list=tierChallenges(tierId);
  return list.length>0 && list.every(c=>S.challengesDone[c.id]);
}
function tierVisible(tier){
  return tierChallenges(tier.id).some(challengeUnlocked);
}
// La section défis n'existe pour le joueur qu'au premier déblocage.
function challengesVisible(){ return CHALLENGES.some(challengeUnlocked); }
// Fige le niveau atteint ; renvoie les défis nouvellement débloqués
// (pour le toast), hors défis déjà réussis ou en cours.
function syncChallengeUnlocks(){
  if(isChallengeRun()) return []; // règle stricte : rien ne se débloque en défi
  const before=S.maxMasteries||0, now=masteredCount();
  if(now<=before) return [];
  S.maxMasteries=now;
  return CHALLENGES.filter(c=>(c.unlockMasteries||0)>before
    && (c.unlockMasteries||0)<=now
    && !S.challengesDone[c.id] && S.activeChallenge!==c.id);
}

// --- Arbre de compétences ------------------------------------------
// Thésaurisation décroissante (v3.20, décisions d'Alexandre : « la
// thésaurisation pourrait devenir plus faible à mesure de
// l'accumulation des points », « après 10 points (=100 % de bonus)
// les suivants doivent être plus faibles »). Les 10 premiers points
// non dépensés donnent +10 % chacun en ADDITIF (facteur x2 à 10 ;
// l'ancien composé 1,1^points donnait x2,59 à 10 et x5,05 à 17).
// Au-delà, le bonus supplémentaire suit une asymptote : chaque point
// apporte moins que le précédent, facteur maximal x5. Dépenser des
// dizaines/centaines de points dans la deuxième rangée n'est donc
// plus puni par la perte d'un énorme facteur ; thésauriser reste un
// choix valable, plus le choix dominant éternel. Défi « Or sans
// réserve » (v3.20) : thésaurisation désactivée, facteur = 1, les
// nœuds achetés restent actifs à leur valeur de base.
function treeFactorFor(points){
  const p=Math.max(0,points||0);
  const first=Math.min(p,HOARD_FIRST_POINTS)*UNSPENT_POINT_BONUS;
  // Récompense du palier extrême : asymptote de thésaurisation +2
  // (facteur maximal x7 au lieu de x5).
  const asymptote=HOARD_EXTRA_ASYMPTOTE+(tierRewardDone("extreme")?2:0);
  const extra=p>HOARD_FIRST_POINTS
    ? asymptote*(1-Math.exp(-(p-HOARD_FIRST_POINTS)/HOARD_DECAY_TAU))
    : 0;
  return 1+first+extra;
}
function treeFactor(){
  if(challengeFlag("noHoard")) return 1;
  return treeFactorFor(S.skillPoints);
}
// Gain du prochain point non dépensé (affichage honnête, onglet
// Compétences) : en points de bonus, décroissant après 10 points.
function nextHoardGain(){
  return treeFactorFor((S.skillPoints||0)+1)-treeFactorFor(S.skillPoints||0);
}
function hasNode(id){ return !!S.skillTree[id]; }
function nodeCost(node){ return (node && node.cost) || 1; }
// Deuxième rangée (v3.20) : révélée au premier sacrifice de type
// (premier type amélioré débloqué), anti-spoil avant.
function row2Visible(){ return anyUpgradeUnlocked(); }
// Multiplicateur effectif d'un nœud « xN » : 1 + (N-1) x facteur de thésaurisation.
function nodeMult(base){ return 1+(base-1)*treeFactor(); }
function treeVisible(){ return allMastered() || S.skillPoints>0 || Object.keys(S.skillTree).length>0; }

// --- Production -----------------------------------------------------
// Bonus de palier (10/100/1000…) : gratuit, mais réclamé par un bouton
// violet quand le palier est atteint (choix d'Alexandre, capture Rezona).
function milestonePer(){ return hasNode("rev_paliers") ? nodeMult(3) : 2; }
function milestoneMult(i){
  if(challengeFlag("noMilestones")) return 1;
  return Math.pow(milestonePer(), S.claimedMilestones[i]||0);
}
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
function goldMult(){ return hasNode("sig_prix") ? nodeMult(GOLD_PRICE_MULT_TREE) : GOLD_PRICE_MULT; }
// Multiplicateur Signature/Or effectif de l'article i (défi « Sans Signature » : 1).
function variantMult(i){
  if(challengeFlag("noSignature")) return 1;
  if(goldSigned(i)) return goldMult();
  if(signed(i)) return signatureMult();
  return 1;
}
function specMalus(){
  const c=activeChallengeDef();
  if(c && c.malus) return c.malus;
  // Édition platine (rangée 2) : malus supprimé. Le défi Malus
  // extrême, lui, impose toujours son x0,05 (contrainte du défi).
  if(hasNode("row2_gold") && !challengeFlag("goldSpec")) return 1;
  // Récompense du palier facile : malus adouci (x0,3 de base,
  // x0,5 avec Malus adouci, au lieu de x0,2/x0,4).
  const soft=tierRewardDone("easy")?0.1:0;
  return hasNode("sig_malus") ? SPEC_MALUS_TREE+soft : SPEC_MALUS+soft;
}
// Facteur de spécialisation de la franchise en cours.
function specFactor(i){
  if(S.specialization===null) return 1;
  return i===S.specialization ? SPEC_BONUS : specMalus();
}
function globalMult(){
  let m = challengeFlag("noVibe") ? 1 : 1+S.vibe;
  if(S.goals.rayon25) m*=1.10;
  if(S.goals.complete) m*=1.10;
  if(S.goals.types3) m*=1.15;
  if(S.goals.signature1) m*=1.10;
  if(S.goals.spec1) m*=1.15;
  if(S.goals.upgraded1) m*=1.15;
  if(S.goals.allUpgradedMastered) m*=1.25;
  if(hasNode("rev_global")) m*=1+0.25*treeFactor();
  return m;
}
// Multiplicateur de courbe pour l'emplacement i : courbe du type
// d'origine, au rang d'origine (au bazar, chaque article garde donc
// le profil de sa boutique d'origine).
function typeCurveMult(i){
  const o=slotOrigin(i), ty=TYPES[o.type]; if(!ty) return 1;
  return ty.level*Math.pow(ty.curve,o.rank-4.5);
}
function itemPps(i){
  return S.owned[i]*PRODS[slotRank(i)]*typeCurveMult(i)*milestoneMult(i)*variantMult(i)*specFactor(i)*globalMult();
}
function shopPps(){ return S.type ? COSTS.reduce((sum,_,i)=>sum+itemPps(i),0) : 0; }
function franchisePps(){
  if(challengeFlag("noFranchise")) return 0;
  const rate = S.goals.franchise5 ? FRANCHISE_RATE_GOAL : FRANCHISE_RATE;
  return S.franchise * rate * S.peakPps * (hasNode("fr_revenu") ? nodeMult(2) : 1)
    * (hasNode("row2_franchise") ? 2 : 1);
}
// Boutique ouverte (v3.16.5, décision d'Alexandre) : pendant le
// choix du type puis de la spécialisation, la boutique n'est pas
// encore ouverte et ne génère aucun revenu — ni rayons, ni
// franchise, ni clic, ni hors-ligne. shopPps/franchisePps restent
// les valeurs théoriques des composantes ; pps() est le rythme
// réellement actif, donc 0 tant que le choix n'est pas terminé.
function shopOpen(){ return !!S.type && !S.awaitingSpecialization; }
function pps(){ return shopOpen() ? shopPps()+franchisePps() : 0; }
function clickValue(){
  if(!shopOpen() || challengeFlag("noClick")) return 0;
  // Caisse enregistreuse (rangée 2) : part de base 50 % de la
  // production/s au lieu de 10/15 % ; Vitrine attractive compose.
  const share = hasNode("row2_click") ? ROW2_CLICK_SHARE
    : (S.goals.relaunch1 ? 0.15 : 0.10);
  return Math.max(1, pps()*share) * (hasNode("rev_click") ? nodeMult(3) : 1);
}
// Objectif partagé (rangée 2) : rythme de progression de l'objectif
// de spécialisation. Hors franchise de défi uniquement (audit règle
// stricte : en défi, l'objectif reste celui du défi, sans aide).
function specRevenueRate(){
  if(S.specialization===null || !S.type) return 0;
  const spec=itemPps(S.specialization);
  if(!hasNode("row2_objective") || isChallengeRun()) return spec;
  return spec+ROW2_SHARED_OBJECTIVE*Math.max(0,shopPps()-spec);
}
// Part d'un gain ponctuel (clic, hors-ligne) comptant pour
// l'objectif, même règle que specRevenueRate.
function specRevenueShare(gain){
  if(S.specialization===null || !pps()) return 0;
  return gain*specRevenueRate()/pps();
}
// Gains hors-ligne (rangée 2 Boutique autonome) : 100 % / 24 h, mais
// jamais en franchise de défi (règle stricte : pas d'aide hors-ligne
// supplémentaire dans un défi, l'objectif y reste calibré).
function offlineRate(){
  return (hasNode("row2_offline") && !isChallengeRun())
    ? ROW2_OFFLINE_RATE : OFFLINE_RATE;
}
function offlineCapHours(){
  return (hasNode("row2_offline") && !isChallengeRun())
    ? ROW2_OFFLINE_CAP_HOURS : OFFLINE_CAP_HOURS;
}
// Contrat cadre (rangée 2) : récompense x10 et progression quel que
// soit le type en cours — hors franchise de défi (contrat gelé, v3.16).
function contractVibe(){
  return CONTRACT_VIBE*(hasNode("row2_contract") ? ROW2_CONTRACT_MULT : 1);
}
function contractCountsCurrentType(){
  return !!S.contract && (S.type===S.contract.type
    || (hasNode("row2_contract") && !!S.type && !isBazar()));
}

// --- Prix ------------------------------------------------------------
function costMult(){ return S.goals.stock100 ? 0.95 : 1; }
function bulkCost(i, count){
  const first = slotCost(i)*Math.pow(GROWTH,S.owned[i])*costMult();
  return first*(Math.pow(GROWTH,count)-1)/(GROWTH-1);
}
function maxAffordable(i){
  const first = slotCost(i)*Math.pow(GROWTH,S.owned[i])*costMult();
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
  // Règle stricte v3.16 : relancer une franchise de défi (bazar
  // inclus) ne rapporte aucune vibe — juste le point, et seulement
  // en validant le prestige sous contrainte.
  if(isChallengeRun()) return 0;
  const tree=hasNode("fr_vibe") ? 1+0.5*treeFactor() : 1;
  // Récompense du palier difficile : gain de vibe à la relance +50 %.
  const tier=tierRewardDone("hard") ? 1.5 : 1;
  return VIBE_PER_TOP_ARTICLE*S.owned[9]*tree*tier;
}
function canRelaunch(){
  if(!S.type || S.awaitingSpecialization) return false;
  // Bazar : au moins un article n°2 possédé (équivalent de
  // l'article du haut pour une boutique normale).
  return isBazar() ? S.owned.slice(5).some(n=>n>=1) : S.owned[9]>=1;
}
// Nombre de types maîtrisés (10/10 Signature) : pilote la croissance
// de l'objectif de spécialisation (x10 par type depuis la v3.18).
function masteredCount(){ return Object.keys(TYPES).filter(mastered).length; }
// Niveau de maîtrises pour les facteurs d'objectif (v3.19) :
// maximum jamais atteint, plafonné — voir objectiveTargetFor.
function objectiveMasteryLevel(){
  return Math.min(Math.max(S.maxMasteries||0, masteredCount()),
    OBJECTIVE_MASTERY_CAP);
}
// Objectif de défi proportionnel au pic (v3.18) : coefficient du
// défi x meilleur pic jamais atteint (plancher pour les sauvegardes
// héritées sans pic), x2 pour Objectif doublé, -30 % avec le nœud
// « Clientèle fidèle ». Même objectif quel que soit l'article
// spécialisé — spécialiser l'article n°1 ne le rend plus trivial.
// Affiché sur la carte du défi avant engagement, figé au lancement
// dans S.challengeObjective (startChallenge).
function challengeObjectiveFor(ch){
  if(!ch) return null;
  // Bazar : formule propre rehaussée (v3.18), pas le pic — son
  // assortiment d'articles 1-2 ne peut pas atteindre un objectif
  // proportionnel à un pic construit sur des articles de tête.
  if(ch.id==="bazar")
    return BAZAR_OBJECTIVE_MULT*COSTS[BAZAR_OBJECTIVE_RANK]
      *Math.pow(2,objectiveMasteryLevel()-3)*(1+S.vibe)/BAZAR_OBJECTIVE_VIBE_REF
      *(hasNode("sig_objectif") ? 0.7 : 1);
  const ref=Math.max(S.peakPps||0, S.bestPeakPps||0, CHALLENGE_PEAK_FLOOR);
  return (ch.objectiveCoeff||900)*ref*(ch.objectiveMult||1)
    *(hasNode("sig_objectif") ? 0.7 : 1);
}
// Objectif Or de l'article i du type en cours (formule v3.10/v3.19),
// partagée entre la course à l'Or normale et le défi Or sans réserve.
function goldObjectiveFor(i){
  const level=objectiveMasteryLevel();
  let factor=GOLD_OBJECTIVE_MULT*Math.pow(GOLD_OBJECTIVE_PER_MASTERY,level);
  const ty=TYPES[S.type];
  if(ty && ty.objectiveMult)
    factor*=ty.objectiveMult*UPGRADED_GOLD_OBJECTIVE_MULT;
  return OBJECTIVE_COST_MULT*COSTS[i]*factor
    *(hasNode("sig_objectif") ? 0.7 : 1)
    // Récompense du palier intermédiaire : objectif -15 % en plus
    // (hors défi Or sans réserve, qui utilise cette formule : la
    // récompense y est exclue pour garder son objectif calibré).
    *(tierRewardDone("mid") && !challengeFlag("goldSpec") ? 0.85 : 1);
}
function objectiveTargetFor(i){
  // Défi Or sans réserve (v3.20) : objectif = objectif Or de
  // l'article Or choisi, sans la réduction Édition platine (sinon ce
  // ne serait plus l'objectif Or) et sans thésaurisation (treeFactor
  // = 1 pendant le défi). Clientèle fidèle (-30 %) reste active,
  // comme dans les autres défis.
  if(challengeFlag("goldSpec")){
    const ref=Math.max(S.peakPps||0, S.bestPeakPps||0, CHALLENGE_PEAK_FLOOR);
    return Math.max(GOLD_CHALLENGE_OBJECTIVE_MULT*goldObjectiveFor(i),
      GOLD_CHALLENGE_PEAK_MULT*ref);
  }
  // Franchise de défi (règle stricte v3.16, bazar inclus) : objectif
  // proportionnel au pic figé au lancement (v3.18), identique pour
  // tous les articles, jamais l'objectif Or. Repli sur l'aperçu si
  // une sauvegarde héritée n'a pas d'objectif figé.
  if(isChallengeRun()){
    if(S.challengeObjective>0) return S.challengeObjective;
    const ch=activeChallengeDef();
    if(ch) return challengeObjectiveFor(ch);
    if(isBazar()) return challengeObjectiveFor(CHALLENGES.find(c=>c.id==="bazar"));
  }
  // Re-spécialiser un produit déjà Signature vise la Signature Or
  // (verrouillée avant la maîtrise du type, v3.10). Objectif Or calibré
  // par simulation : x1200 et x2 par type maîtrisé, au lieu du x50 avec
  // x5 par maîtrise qui rendait la route « 50 Signatures puis 50 Or »
  // interminable (~2,8 jours simulés ; voir SPEC-v3.md). Inchangé en v3.18.
  const goldRun = signed(i) && !goldSigned(i);
  // v3.19 : le facteur suit le maximum de maîtrises jamais atteint
  // (plafonné à 5) — sacrifier un type ne fait pas baisser les
  // objectifs, et maîtriser les versions améliorées ne les fait
  // pas exploser au-delà du plafond. Les types améliorés ont en
  // plus leur propre multiplicateur (objectiveMult, data.js) et
  // un objectif Or encore x10 : beaucoup plus durs, calibrés
  // après-défis par simulation (SPEC-v3.md).
  const level=objectiveMasteryLevel();
  let masteryFactor = goldRun
    ? GOLD_OBJECTIVE_MULT*Math.pow(GOLD_OBJECTIVE_PER_MASTERY,level)
    : Math.pow(OBJECTIVE_PER_MASTERY,level);
  const ty=TYPES[S.type];
  if(ty && ty.objectiveMult){
    masteryFactor*=ty.objectiveMult;
    if(goldRun) masteryFactor*=UPGRADED_GOLD_OBJECTIVE_MULT;
  }
  return OBJECTIVE_COST_MULT*COSTS[i]*masteryFactor
    *(hasNode("sig_objectif") ? 0.7 : 1)
    *(tierRewardDone("mid") ? 0.85 : 1)
    // Édition platine (rangée 2) : objectif Or -75 %, hors défi.
    *(goldRun && hasNode("row2_gold") ? ROW2_GOLD_OBJECTIVE_MULT : 1);
}
function objectiveTarget(){
  if(S.specialization===null) return null;
  return objectiveTargetFor(S.specialization);
}
function objectiveReached(){
  return S.specialization!==null && S.specRevenue>=objectiveTarget();
}
// Condition du prototype (v3.21, décision d'Alexandre : « condition
// seulement à partir de la 2e maîtrise ») : dans le prototype Rezona,
// débloquer la Signature demandait le compteur de revenus ET d'avoir
// possédé au moins une fois le 10e article. Appliquée dès le début,
// elle transformerait la première Signature (~1 min) en mur (le 10e
// article coûte 850 M€). Elle ne s'applique donc qu'à partir de
// TOP_ITEM_CONDITION_MASTERIES types maîtrisés, sur le MAXIMUM jamais
// atteint (maxMasteries) : sacrifier un type ne permet pas de la
// contourner, comme pour les facteurs d'objectif. Portée : franchises
// normales, Signatures ET Or, types originaux et améliorés (l'Or a
// déjà des objectifs énormes, posséder le 10e y est banal : simulation
// SPEC). Jamais en franchise de défi : l'objectif y est proportionnel
// au pic et aucun gain de progression n'y est en jeu (règle stricte),
// et Petits articles (noTop) / Mono-produit rendraient la condition
// impossible. Bazar exclu de même (pas de 10e article).
function topItemConditionApplies(){
  return !isChallengeRun() && !isBazar() && !!S.type
    && Math.max(S.maxMasteries||0, masteredCount())
       >= TOP_ITEM_CONDITION_MASTERIES;
}
function topItemOwned(){ return (S.owned[9]||0)>=1; }
function canValidatePrestige(){
  return objectiveReached()
    && (!topItemConditionApplies() || topItemOwned());
}

// --- Contrat quotidien (v3.9) ------------------------------------------
// Un contrat par jour, graine déterministe par date locale : même jour,
// même contrat, aucun serveur. L'objectif suit la progression (x5 par
// type maîtrisé) au moment où le
// contrat du jour est généré ; il est ensuite figé dans la sauvegarde.
function contractDateKey(d){
  d=d||new Date();
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function dailyContractFor(dateKey, masteries, types){
  let h=2166136261;
  for(let i=0;i<dateKey.length;i++){ h^=dateKey.charCodeAt(i); h=Math.imul(h,16777619); }
  const rand=()=>{ h=Math.imul(h^h>>>15,2246822519); h^=h>>>13; return (h>>>0)/4294967296; };
  // v3.19 : le contrat ne cible que des types débloqués (une version
  // améliorée débloquée peut être ciblée, jamais avant : anti-spoil).
  types=(types && types.length) ? types : BASE_TYPE_KEYS;
  const type=types[Math.floor(rand()*types.length)];
  const item=Math.floor(rand()*10);
  const target=CONTRACT_COST_MULT*COSTS[item]*Math.pow(CONTRACT_PER_MASTERY,masteries||0);
  return {date:dateKey, type:type, item:item, target:target, progress:0, claimed:false};
}
// Génère le contrat du jour s'il n'existe pas encore (ou si le jour a
// tourné : l'ancien contrat non réclamé est perdu).
function ensureContract(){
  const today=contractDateKey();
  if(!S.contract || S.contract.date!==today)
    S.contract=dailyContractFor(today, objectiveMasteryLevel(), unlockedTypeKeys());
  return S.contract;
}
function contractReached(){
  return !!S.contract && !S.contract.claimed && (S.contract.progress||0)>=S.contract.target;
}
