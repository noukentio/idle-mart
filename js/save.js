/* ============================================================
   Idle Mart — js/save.js
   Rôle : chargement/migration de la sauvegarde, écriture, gains hors-ligne.
   Dépend de : js/config.js, js/data.js, js/state.js.
   Modifier ici si : le format de sauvegarde évolue ou les règles hors-ligne changent.
   Script classique (pas de module ES) : déclarations partagées
   entre fichiers, chargés dans l'ordre d'index.html. Voir ARCHITECTURE.md.
   ============================================================ */

"use strict";


function load(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return freshState();
    const parsed = JSON.parse(raw);
    const base = freshState();
    const signatures={...base.signatures};
    for(const k of Object.keys(TYPES)){
      const arr=(parsed.signatures||{})[k];
      if(Array.isArray(arr)) signatures[k]=Array.from({length:10},(_,i)=>!!arr[i]);
    }
    // Migration v3.6 -> v3.9 : Signature Or, défis, contrat quotidien.
    // Les champs absents des anciennes sauvegardes partent à zéro, rien
    // d'existant n'est perdu.
    const gold={...base.gold};
    for(const k of Object.keys(TYPES)){
      const arr=(parsed.gold||{})[k];
      if(Array.isArray(arr)) gold[k]=Array.from({length:10},(_,i)=>!!arr[i] && signatures[k][i]);
    }
    const state={...base, ...parsed, signatures, gold,
      goldPointAwarded:{...(parsed.goldPointAwarded||{})},
      challengesDone:{...(parsed.challengesDone||{})},
      activeChallenge:CHALLENGES.some(c=>c.id===parsed.activeChallenge)?parsed.activeChallenge:null,
      contract:(parsed.contract && typeof parsed.contract==="object")?parsed.contract:null,
      skillTree:{...(parsed.skillTree||{})},
      goals:(parsed.goals && typeof parsed.goals==="object")?{...parsed.goals}:{},
      stats:{...base.stats, ...(parsed.stats||{}),
        typesRelaunched:(parsed.stats && parsed.stats.typesRelaunched
          && typeof parsed.stats.typesRelaunched==="object")
          ?{...parsed.stats.typesRelaunched}:{}}};
    // Normalisation v3.16.1 : une sauvegarde héritée ou partiellement
    // corrompue ne doit jamais geler le jeu au premier rendu (un
    // champ null/invalide faisait throw render/tick en boucle).
    // Chaque champ est ramené à une forme sûre, sans rien perdre de
    // valide — la Signature débloquée par Alexandre est préservée.
    const num=(v,d)=>Number.isFinite(v)?v:d;
    state.money=num(state.money,START_MONEY);
    state.vibe=num(state.vibe,0); state.franchise=num(state.franchise,0);
    state.peakPps=num(state.peakPps,0); state.specRevenue=num(state.specRevenue,0);
    // Migration v3.18 : meilleur pic jamais atteint (référence de
    // l'objectif de défi proportionnel) déduit du pic enregistré ;
    // objectif de défi figé normalisé (null si absent/invalide, le
    // repli d'affichage recalcule alors l'aperçu). La vibe déjà
    // accumulée est conservée telle quelle.
    state.bestPeakPps=Math.max(num(state.bestPeakPps,0),state.peakPps);
    state.challengeObjective=(Number.isFinite(state.challengeObjective)
      && state.challengeObjective>0) ? state.challengeObjective : null;
    state.skillPoints=num(state.skillPoints,0); state.sacrifices=num(state.sacrifices,0);
    state.maxMasteries=num(state.maxMasteries,0);
    state.owned=Array.from({length:10},(_,i)=>num((state.owned||[])[i],0));
    state.claimedMilestones=Array.from({length:10},
      (_,i)=>num((state.claimedMilestones||[])[i],0));
    if(!Number.isInteger(state.specialization)
       || state.specialization<0 || state.specialization>9)
      state.specialization=null;
    state.awaitingSpecialization=!!state.awaitingSpecialization;
    if(!["1","10","max"].includes(state.buyMode)) state.buyMode="1";
    if(!["fr","en",null].includes(state.lang)) state.lang=null;
    if(typeof state.shopName!=="string" || !state.shopName)
      state.shopName=base.shopName;
    // Versions améliorées (v3.19) : normalisation + déduction sans
    // perte — une sauvegarde avec des Signatures/Or d'un type
    // amélioré, ou une franchise de ce type en cours, l'a débloqué.
    state.unlockedUpgrades={};
    for(const k of UPGRADED_TYPE_KEYS){
      if((parsed.unlockedUpgrades||{})[k]
         || signatures[k].some(Boolean) || gold[k].some(Boolean)
         || state.type===k)
        state.unlockedUpgrades[k]=true;
    }
    if(state.contract && (!TYPES[state.contract.type]
       || (UPGRADED_TYPES[state.contract.type]
           && !state.unlockedUpgrades[state.contract.type])
       || !Number.isInteger(state.contract.item)
       || state.contract.item<0 || state.contract.item>9
       || !Number.isFinite(state.contract.target)))
      state.contract=null;
    state.stats.relances=num(state.stats.relances,0);
    state.stats.maxOwnedSingle=num(state.stats.maxOwnedSingle,0);
    state.stats.totalEarned=num(state.stats.totalEarned,0);
    state.stats.everComplete=!!state.stats.everComplete;
    // Migration v3.10 -> v3.11 : déblocage progressif des défis par
    // maîtrises. maxMasteries est reconstruit sans rien re-verrouiller :
    // maîtrises actuelles, palier des défis déjà réussis ou en cours
    // (ouverts à tous avant la v3.11), et 5 si un sacrifice a déjà eu
    // lieu (il suppose les 5 maîtrises). Points déjà gagnés conservés.
    const masteredNow=Object.keys(TYPES)
      .filter(k=>signatures[k].every(Boolean)).length;
    const challengeTier=Math.max(0,...CHALLENGES
      .filter(c=>state.challengesDone[c.id] || state.activeChallenge===c.id)
      .map(c=>c.unlockMasteries||0));
    state.maxMasteries=Math.max(parsed.maxMasteries||0, masteredNow,
      challengeTier,
      // Ancien sacrifice global (avant v3.19, pas de champ
      // unlockedUpgrades) : il supposait les 5 maîtrises. Un
      // sacrifice par type v3.19 ne force rien. Les points déjà
      // gagnés (ancien +3) sont conservés tels quels, et aucune
      // version améliorée n'est débloquée d'office : le joueur
      // re-maîtrise puis sacrifie chaque type.
      ((parsed.sacrifices||0)>0 && !parsed.unlockedUpgrades)?5:0);
    // Migration v3.12 -> v3.13 : onglets. Onglet inconnu -> Boutique
    // (le repli Compétences non révélé est fait au rendu, treeVisible
    // dépendant de S). Palier de défis déjà vu : une ancienne sauvegarde
    // ne reçoit pas de badge rétroactif pour ses déblocages passés.
    if(!["shop","progress","skills","settings"].includes(state.activeTab))
      state.activeTab="shop";
    if(typeof parsed.seenChallengeLevel!=="number")
      state.seenChallengeLevel=state.maxMasteries;
    // Migration v2 -> v3 : les niveaux de maîtrise disparaissent
    // (maîtrise = 10/10 Signature). Leur valeur est convertie en vibe
    // (+0,03 par niveau, l'ancien bonus global) pour ne rien perdre.
    if(parsed.masteries){
      const levels=Object.values(parsed.masteries).reduce((a,b)=>a+(b||0),0);
      state.vibe=(state.vibe||0)+0.03*levels;
      delete state.masteries;
    }
    // Migration v3.2 -> v3.3 : les bonus de palier se réclament par un
    // bouton. Les paliers déjà atteints dans une ancienne sauvegarde sont
    // considérés réclamés, pour ne pas faire chuter la production.
    if(!Array.isArray(parsed.claimedMilestones))
      state.claimedMilestones=(state.owned||[]).map(n=>
        MILESTONES.filter(th=>n>=th).length);
    // Type inconnu (sauvegarde corrompue ou future) : retour au choix
    // de type plutôt qu'un plantage. Le pseudo-type bazar (v3.15) est
    // un état valide : recharger en pleine franchise bazar fonctionne.
    if(state.type!==null && !TYPES[state.type] && state.type!==BAZAR_TYPE)
      state.type=null;
    // Migration v3.15 -> v3.16 : règle stricte des défis. Une
    // sauvegarde avec un défi en cours, ou une franchise bazar en
    // cours (le bazar ne naît que d'un défi), est une franchise de
    // défi : aucun gain de progression jusqu'à sa fin. Sans boutique
    // ni défi actif, il n'y a pas de franchise en cours à marquer.
    state.challengeRun = !!(parsed.challengeRun || state.activeChallenge
      || state.type===BAZAR_TYPE);
    if(!state.type && !state.activeChallenge) state.challengeRun=false;
    // Défi hérité en cours sans objectif figé (avant v3.18) : on le
    // fige maintenant, proportionnel au pic, pour qu'il ne bouge
    // plus ensuite (achat de nœud, rechargement).
    if(state.activeChallenge && !state.challengeObjective){
      const ch=CHALLENGES.find(c=>c.id===state.activeChallenge);
      if(ch) state.challengeObjective=(ch.id==="bazar"
        ? BAZAR_OBJECTIVE_MULT*COSTS[BAZAR_OBJECTIVE_RANK]
          *Math.pow(2,masteredNow-3)*(1+state.vibe)/BAZAR_OBJECTIVE_VIBE_REF
        : (ch.objectiveCoeff||900)
          *Math.max(state.peakPps,state.bestPeakPps,CHALLENGE_PEAK_FLOOR)
          *(ch.objectiveMult||1))
        *(state.skillTree.sig_objectif?0.7:1);
    }
    if(!state.activeChallenge && !state.challengeRun)
      state.challengeObjective=null;
    // Chrono express (v3.17.4) : marqueur normalisé. Sauvegarde
    // héritée sans marqueur mais boutique de défi déjà ouverte
    // (spécialisation choisie) : le chrono court déjà depuis ce
    // choix, un reset doux ou une relance ne doit pas le remettre
    // à zéro. Sans défi actif, pas de chrono.
    state.challengeTimerStarted=!!parsed.challengeTimerStarted
      || (!!state.activeChallenge && !!state.type
          && !state.awaitingSpecialization);
    if(!state.activeChallenge) state.challengeTimerStarted=false;
    state.challengeStartedAt=Number.isFinite(state.challengeStartedAt)
      ? state.challengeStartedAt : 0;
    // Migration v3.16.6 -> v3.17 : verrou de type jusqu'à la première
    // maîtrise. Une maîtrise déjà obtenue = choix libre, verrou effacé.
    // Sinon, le type verrouillé est déduit sans rien perdre : champ
    // déjà présent, sinon type de la franchise normale en cours, sinon
    // type comptant le plus de Signatures (partie d'Alexandre :
    // quincaillerie 3/10, aucune maîtrise -> verrouillé quincaillerie,
    // y compris si la sauvegarde est sur l'écran de choix du type ou
    // en pleine franchise de défi à type imposé). Aucune Signature et
    // aucune franchise en cours : choix initial encore libre.
    // Reset dur v3.17.1 : re-choix du type en attente. Le marqueur
    // n'est valide que sans maîtrise, sur l'écran de choix ou
    // pendant le défi lancé depuis cet écran ; dans ce cas on ne
    // re-déduit pas le verrou depuis les Signatures conservées,
    // sinon un rechargement
    // annulerait le re-choix offert par le reset dur.
    // Le marqueur survit aussi à un rechargement pendant une
    // franchise de défi lancée depuis l'écran de re-choix (v3.17.2) :
    // choisir un défi ne consomme pas le re-choix, la perte en
    // attente doit toujours s'appliquer au choix normal suivant.
    state.typeChoiceAfterHardReset=!!parsed.typeChoiceAfterHardReset
      && masteredNow===0 && state.maxMasteries===0
      && (!state.type || state.challengeRun || state.activeChallenge);
    // Type abandonné par le reset dur (v3.17.2) : normalisé, et
    // déduit pour les sauvegardes v3.17.1 posées sur l'écran de
    // re-choix (marqueur sans type abandonné) depuis le type
    // comptant le plus de Signatures — celui que le verrou aurait
    // désigné. Sans re-choix en attente, aucun type abandonné.
    if(!state.typeChoiceAfterHardReset){
      state.abandonedTypeAfterHardReset=null;
    }else if(!TYPES[state.abandonedTypeAfterHardReset]){
      let best=null, bestCount=0;
      for(const k of Object.keys(TYPES)){
        const n=signatures[k].filter(Boolean).length;
        if(n>bestCount){ best=k; bestCount=n; }
      }
      state.abandonedTypeAfterHardReset=best;
    }
    if(masteredNow>=1 || state.maxMasteries>=1){
      // v3.19 : choix du type libre pour toujours après la 1re
      // maîtrise, même si elle a été sacrifiée depuis.
      state.lockedType=null;
      state.typeChoiceAfterHardReset=false;
      state.abandonedTypeAfterHardReset=null;
    }else if(state.typeChoiceAfterHardReset){
      state.lockedType=null;
    }else if(!TYPES[state.lockedType]){
      if(TYPES[state.type] && !state.challengeRun){
        state.lockedType=state.type;
      }else{
        let best=null, bestCount=0;
        for(const k of Object.keys(TYPES)){
          const n=signatures[k].filter(Boolean).length;
          if(n>bestCount){ best=k; bestCount=n; }
        }
        state.lockedType=best;
      }
    }
    // Sauvegarde héritée posée sur l'écran de choix du type alors que
    // le verrou s'applique : enchaîner directement sur le choix de
    // spécialisation du type verrouillé, comme après une relance.
    // Un défi en cours (type libre ou imposé) n'est pas interrompu.
    if(state.lockedType && !state.type && !state.activeChallenge
       && !state.challengeRun){
      state.type=state.lockedType;
      state.specialization=null; state.specRevenue=0;
      state.awaitingSpecialization=true;
      state.owned=Array(10).fill(0);
      state.claimedMilestones=Array(10).fill(0);
      state.money=Math.max(state.money,START_MONEY);
    }
    state.version=3;
    return state;
  }catch(e){ return freshState(); }
}
function save(){
  S.lastSeen = Date.now();
  // v3.16.1 : un échec d'écriture (quota, navigation privée) ne doit
  // jamais interrompre l'action en cours ni geler l'écran — la
  // partie continue en mémoire, la prochaine sauvegarde réessaiera.
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }
  catch(e){ console.error("Idle Mart save:",e); }
}

// Gains hors-ligne, appliqués une fois au démarrage par js/main.js.
function applyOfflineGains(){
  const elapsed=(Date.now()-(S.lastSeen||Date.now()))/1000;
  if(elapsed>60){
    const cap=offlineCapHours()*3600; // rangée 2 : 24 h hors défi
    // v3.16.5 : fermé sur un écran de choix (type ou
    // spécialisation), le jeu ne rapporte rien hors-ligne — la
    // boutique n'est pas ouverte. pps() vaut 0 dans cet état ;
    // objectif et contrat ne progressent que boutique ouverte.
    const activeShop=shopOpen();
    const gain=pps()*Math.min(elapsed,cap)*offlineRate(); // rangée 2 : 100 % hors défi
    if(gain>0){
      S.money+=gain;
      // Règle stricte v3.16 : en franchise de défi, l'argent et
      // l'objectif de spécialisation progressent (c'est le défi),
      // mais stats et contrat quotidien sont gelés.
      if(!isChallengeRun()) S.stats.totalEarned+=gain;
      // La part du produit spécialisé compte pour son objectif de revenus.
      if(activeShop && S.specialization!==null && pps()>0)
        S.specRevenue+=specRevenueShare(gain);
      if(activeShop && !isChallengeRun() && contractCountsCurrentType() && pps()>0)
        S.contract.progress=(S.contract.progress||0)
          +gain*((S.type===S.contract.type?itemPps(S.contract.item):shopPps())/pps());
      const el=$("offline"); el.hidden=false;
      $("offlineText").textContent=t("offline",{min:Math.round(Math.min(elapsed,cap)/60),gain:eur(gain),rate:Math.round(offlineRate()*100)});
    }
  }
}

// Chargement initial de la partie.
S = load();
