/* ============================================================
   Idle Mart — js/i18n.js
   Rôle : traductions français / anglais de toute l'interface.
   Dépend de : rien (chargé après js/config.js). La langue choisie
   vit dans la sauvegarde (S.lang) ; à défaut, celle du navigateur.
   Modifier ici si : tu ajoutes une langue ou corriges un texte.
   ============================================================ */

"use strict";

const STRINGS = {
  fr: {
    title:"Idle Mart — Empire de quartier",
    shelves:"rayons", franchise:"franchise", shop:"boutique", shops:"boutiques",
    clickShop:"Toucher le magasin (+{v})",
    buyQty:"Quantité d'achat",
    relaunchTitle:"✨ Relancer la boutique", relaunchBtn:"Relancer la boutique",
    specTitle:"🎯 Spécialisation & Signature",
    masteriesTitle:"Maîtrises",
    masteriesHint:"Maîtriser un type = débloquer ses 10 produits Signature. Terminer le jeu = les 50 produits premium.",
    skillTitle:"🌳 Arbre de compétences",
    goalsTitle:"Objectifs — bonus permanents",
    goalsHint:"Conditions concrètes, bonus définitifs. Une fois débloqués, ils survivent à toutes les relances et aux resets.",
    settingsTitle:"Réglages boutique", shopNamePlaceholder:"Nom de la boutique",
    renameBtn:"Renommer la boutique",
    softResetBtn:"Reset doux (garde franchise, vibe, signatures et arbre)",
    hardResetBtn:"Reset dur (garde signatures, objectifs et arbre)",
    wipeBtn:"Supprimer la sauvegarde",
    settingsHint:"Le reset doux recommence la franchise sans bonus. Le reset dur recommence le magasin mais garde les signatures, les objectifs et l'arbre de compétences. Supprimer efface tout.",
    language:"Langue",
    footer:"Idle Mart v3.5 — sauvegarde automatique locale, gains hors-ligne à 50 % (plafond 8 h).",
    offline:"🌙 Pendant ton absence ({min} min comptées), la boutique a rapporté {gain} (50 % du rythme normal).",
    difficulty:"Difficulté",
    diff_1:"Facile", diff_2:"Douce", diff_3:"Normale", diff_4:"Exigeante", diff_5:"Expert",
    profile_boulangerie:"Courbe plate : démarrage doux, revenus réguliers, fin tranquille.",
    profile_epicerie:"Courbe douce : début confortable, croissance régulière.",
    profile_maison:"Courbe équilibrée : ni cadeau, ni mur.",
    profile_quincaillerie:"Courbe raide : début lent, gros articles très rentables.",
    profile_hypermarche:"Courbe exponentielle : démarrage rude, fin explosive.",
    chooseFirst:"Ouvrir ta première boutique",
    chooseNew:"Créer une nouvelle franchise",
    chooseTypeDesc:"Choisis le type de magasin. Ensuite, tu pourras te <b>spécialiser</b> dans un produit pour gagner sa version <b>Signature</b> permanente — ou refuser, et ne rien gagner de plus cette franchise.",
    signatureProducts:"produits Signature", mastered:"maîtrisée",
    specChoiceTitle:"Spécialisation — {type}",
    specChoiceDesc:"Spécialise-toi dans un produit : il vaudra <b>+{bonus} %</b>, mais les autres chuteront à <b>x{malus}</b> pendant cette franchise. Atteins l'objectif de revenus du produit pour valider le prestige et débloquer sa version <b>Signature x{mult} permanente</b>. Ou pars sans spécialisation : aucune variante à gagner cette fois.",
    noSpec:"🚫 Aucune spécialisation",
    noSpecDesc:"Franchise classique, pas de variante à la fin",
    objectiveOf:"Objectif : {v} de revenus sur ce produit",
    specializationTag:"spécialisation",
    owned:"Possédé {n}", realPerSec:"/s réels", milestones:"paliers",
    priceTag:"prix x{v}",
    nextMilestone:"Bonus de revenus x{mult} à {n} exemplaires",
    claimBonus:"✨ Bonus x{mult}", claimBonusSub:"réclamer ({n} unités)",
    milestoneClaimed:"✨ {name} : bonus de palier activé, revenus x{mult} !",
    relaunchInfo:"La relance remet les stocks à zéro, ajoute <b>+{gain} de vibe</b> (x{total} au total, soit +0,07{tree} par {top} possédé : {n}) et <b>+1 boutique en franchise</b>.",
    relaunchTree:" majoré par l'arbre",
    relaunchAbandon:" <b>Attention</b> : relancer maintenant abandonne la spécialisation en cours, sans variante.",
    relaunchLow:" <b>Peu rentable pour l'instant</b> : vise 5 articles du haut ou plus.",
    relaunchMore:" Stocke plus du SKU du haut pour un plus gros bonus.",
    relaunchLocked:"Condition concrète : posséder au moins 1 exemplaire du dernier article ({top}). Le bonus vaudra +0,07 de vibe par exemplaire — à 1 seul, ce n'est pas rentable.",
    specNone:"Franchise <b>sans spécialisation</b> : aucune variante à gagner cette fois. Collection {type} : <b>{n}/10</b> produits Signature{mastered}.",
    typeMastered:" · <span class=\"done\">type maîtrisé</span>",
    specActive:"🎯 Spécialisation <b>{name}</b> : +{bonus} % sur ce produit, x{malus} sur les autres. Objectif de revenus : <b>{rev} / {target}</b> ({pct} %). Collection {type} : <b>{n}/10</b> Signature.",
    validateBtn:"⭐ Valider le prestige : {name} Signature définitif",
    validateLocked:"Objectif de revenus non atteint",
    premiumUnlocked:"Produits premium débloqués",
    skillPoints:"<b>{n} point{plural} de compétence</b> en réserve. Chaque point non dépensé majore les bonus d'arbre débloqués : actuellement <b>x{factor}</b>. Les valeurs ci-dessous sont les bonus <b>réels</b>. Ordre de dépense libre, 1 point par nœud.",
    unlocked:"débloqué",
    sacrificeBtn:"Sacrifier ses boutiques (+1 point de compétence, maîtrises réinitialisées)",
    permanent:"permanent",
    goalUnlocked:"🎯 Objectif débloqué : {label} — {bonus}",
    noSpecToast:"Franchise sans spécialisation : aucune variante à gagner cette fois.",
    specToast:"🎯 Spécialisation : {name} (+{bonus} %, autres produits x{malus}). Objectif : {target} de revenus sur ce produit.",
    newFranchiseAfterSignature:"⭐ {name} Signature débloqué ! Nouvelle franchise",
    newFranchiseAfterRelaunch:"Relance réussie ! Nouvelle franchise",
    typeMasteredToast:"🏆 {type} maîtrisée (10/10 Signature) !",
    treeRevealedToast:"🌳 Toutes les maîtrises obtenues : l'arbre de compétences est révélé !",
    nodeUnlockedToast:"🌳 {label} débloqué. Points restants : {n} (bonus d'arbre x{factor}).",
    sacrificeConfirm:"Sacrifier toutes tes boutiques ? Signatures, maîtrises, vibe et franchise repartent de zéro, en échange d'1 point de compétence. L'arbre et ses points sont conservés.",
    newStart:"Nouveau départ — créer une franchise",
    sacrificeToast:"🌳 Boutiques sacrifiées : +1 point de compétence ({n} en réserve).",
    relaunchConfirm:"Relancer abandonne la spécialisation en cours, sans variante. Continuer ?",
    renamedToast:"Boutique renommée : {name}",
    softResetConfirm:"Reset doux : recommencer cette franchise sans bonus ? Franchise, vibe, signatures et arbre sont gardés.",
    hardResetConfirm:"Reset dur : perdre franchise et vibe, garder signatures, objectifs et arbre de compétences ?",
    wipeConfirm1:"Supprimer définitivement la sauvegarde Idle Mart ?",
    wipeConfirm2:"Vraiment tout effacer, signatures et arbre de compétences compris ?",
    node_rev_global:"+{v} % de production globale",
    node_rev_click:"clic x{v}",
    node_rev_paliers:"paliers de revenus x{v} au lieu de x2",
    node_fr_vibe:"gain de vibe à la relance +{v} %",
    node_fr_revenu:"revenu de franchise x{v}",
    node_fr_depart:"départ de franchise à 1 000 €",
    node_sig_prix:"versions Signature x{v} au lieu de x4",
    node_sig_malus:"autres produits x{v} au lieu de x{base} en spécialisation",
    node_sig_objectif:"objectif de revenus de spécialisation -30 %"
  },
  en: {
    title:"Idle Mart — Neighborhood Empire",
    shelves:"shelves", franchise:"franchise", shop:"shop", shops:"shops",
    clickShop:"Tap the shop (+{v})",
    buyQty:"Purchase quantity",
    relaunchTitle:"✨ Relaunch the shop", relaunchBtn:"Relaunch the shop",
    specTitle:"🎯 Specialization & Signature",
    masteriesTitle:"Masteries",
    masteriesHint:"Mastering a type means unlocking its 10 Signature products. Finishing the game means all 50 premium products.",
    skillTitle:"🌳 Skill tree",
    goalsTitle:"Goals — permanent bonuses",
    goalsHint:"Concrete conditions, permanent bonuses. Once unlocked, they survive every relaunch and reset.",
    settingsTitle:"Shop settings", shopNamePlaceholder:"Shop name",
    renameBtn:"Rename the shop",
    softResetBtn:"Soft reset (keeps franchise, vibe, signatures and tree)",
    hardResetBtn:"Hard reset (keeps signatures, goals and tree)",
    wipeBtn:"Delete the save",
    settingsHint:"A soft reset restarts the franchise with no bonus. A hard reset restarts the shop but keeps signatures, goals and the skill tree. Deleting erases everything.",
    language:"Language",
    footer:"Idle Mart v3.5 — automatic local save, offline gains at 50% (8 h cap).",
    offline:"🌙 While you were away ({min} min counted), the shop earned {gain} (50% of the normal rate).",
    difficulty:"Difficulty",
    diff_1:"Easy", diff_2:"Gentle", diff_3:"Normal", diff_4:"Demanding", diff_5:"Expert",
    profile_boulangerie:"Flat curve: soft start, steady income, calm finish.",
    profile_epicerie:"Gentle curve: comfortable start, steady growth.",
    profile_maison:"Balanced curve: no gift, no wall.",
    profile_quincaillerie:"Steep curve: slow start, top items pay off big.",
    profile_hypermarche:"Exponential curve: rough start, explosive finish.",
    chooseFirst:"Open your first shop",
    chooseNew:"Create a new franchise",
    chooseTypeDesc:"Choose the shop type. Then you can <b>specialize</b> in one product to earn its permanent <b>Signature</b> version — or refuse, and earn nothing extra this franchise.",
    signatureProducts:"Signature products", mastered:"mastered",
    specChoiceTitle:"Specialization — {type}",
    specChoiceDesc:"Specialize in one product: it will be worth <b>+{bonus}%</b>, but the others will drop to <b>x{malus}</b> during this franchise. Reach the product's revenue goal to validate the prestige and unlock its <b>permanent Signature x{mult}</b> version. Or go without specialization: no variant to earn this time.",
    noSpec:"🚫 No specialization",
    noSpecDesc:"Classic franchise, no variant at the end",
    objectiveOf:"Goal: {v} of revenue on this product",
    specializationTag:"specialization",
    owned:"Owned {n}", realPerSec:"/s real", milestones:"milestones",
    priceTag:"price x{v}",
    nextMilestone:"Revenue bonus x{mult} at {n} units",
    claimBonus:"✨ Bonus x{mult}", claimBonusSub:"claim ({n} units)",
    milestoneClaimed:"✨ {name}: milestone bonus activated, revenue x{mult}!",
    relaunchInfo:"Relaunching resets stock to zero, adds <b>+{gain} vibe</b> (x{total} total, i.e. +0.07{tree} per {top} owned: {n}) and <b>+1 franchise shop</b>.",
    relaunchTree:" boosted by the tree",
    relaunchAbandon:" <b>Careful</b>: relaunching now abandons the current specialization, with no variant.",
    relaunchLow:" <b>Not very profitable yet</b>: aim for 5 or more top items.",
    relaunchMore:" Stock more of the top SKU for a bigger bonus.",
    relaunchLocked:"Concrete condition: own at least 1 unit of the last item ({top}). The bonus will be +0.07 vibe per unit — with just 1, it is not profitable.",
    specNone:"Franchise <b>without specialization</b>: no variant to earn this time. {type} collection: <b>{n}/10</b> Signature products{mastered}.",
    typeMastered:" · <span class=\"done\">type mastered</span>",
    specActive:"🎯 Specialization <b>{name}</b>: +{bonus}% on this product, x{malus} on the others. Revenue goal: <b>{rev} / {target}</b> ({pct}%). {type} collection: <b>{n}/10</b> Signature.",
    validateBtn:"⭐ Validate prestige: {name} Signature forever",
    validateLocked:"Revenue goal not reached yet",
    premiumUnlocked:"Premium products unlocked",
    skillPoints:"<b>{n} skill point{plural}</b> in reserve. Each unspent point boosts unlocked tree bonuses: currently <b>x{factor}</b>. The values below are the <b>real</b> bonuses. Spend in any order, 1 point per node.",
    unlocked:"unlocked",
    sacrificeBtn:"Sacrifice your shops (+1 skill point, masteries reset)",
    permanent:"permanent",
    goalUnlocked:"🎯 Goal unlocked: {label} — {bonus}",
    noSpecToast:"Franchise without specialization: no variant to earn this time.",
    specToast:"🎯 Specialization: {name} (+{bonus}%, other products x{malus}). Goal: {target} of revenue on this product.",
    newFranchiseAfterSignature:"⭐ {name} Signature unlocked! New franchise",
    newFranchiseAfterRelaunch:"Relaunch successful! New franchise",
    typeMasteredToast:"🏆 {type} mastered (10/10 Signature)!",
    treeRevealedToast:"🌳 All masteries earned: the skill tree is revealed!",
    nodeUnlockedToast:"🌳 {label} unlocked. Points left: {n} (tree bonuses x{factor}).",
    sacrificeConfirm:"Sacrifice all your shops? Signatures, masteries, vibe and franchise start over from zero, in exchange for 1 skill point. The tree and its points are kept.",
    newStart:"New start — create a franchise",
    sacrificeToast:"🌳 Shops sacrificed: +1 skill point ({n} in reserve).",
    relaunchConfirm:"Relaunching abandons the current specialization, with no variant. Continue?",
    renamedToast:"Shop renamed: {name}",
    softResetConfirm:"Soft reset: restart this franchise with no bonus? Franchise, vibe, signatures and tree are kept.",
    hardResetConfirm:"Hard reset: lose franchise and vibe, keep signatures, goals and skill tree?",
    wipeConfirm1:"Permanently delete the Idle Mart save?",
    wipeConfirm2:"Really erase everything, signatures and skill tree included?",
    node_rev_global:"+{v}% global production",
    node_rev_click:"click x{v}",
    node_rev_paliers:"revenue milestones x{v} instead of x2",
    node_fr_vibe:"relaunch vibe gain +{v}%",
    node_fr_revenu:"franchise income x{v}",
    node_fr_depart:"franchise starts with €1,000",
    node_sig_prix:"Signature versions x{v} instead of x4",
    node_sig_malus:"other products x{v} instead of x{base} while specialized",
    node_sig_objectif:"specialization revenue goal -30%"
  }
};

// Noms anglais des types et des 50 articles (le français vit dans data.js).
const TYPE_LABELS_EN = {
  quincaillerie:"Hardware", epicerie:"Grocery", boulangerie:"Bakery",
  maison:"Home", hypermarche:"Hypermarket"
};
const ITEM_NAMES_EN = {
  quincaillerie:["Nails","Hammer","Screwdriver","Bucket","Ruler","Wrench","Safety goggles","Toolbox","Ladder","Power saw"],
  epicerie:["Market apples","Fresh milk","Aged cheese","Coffee beans","Local honey","Homemade jam","Olive oil","Fine chocolate","Rare spices","Black truffle"],
  boulangerie:["Baguette","Croissant","Pain au chocolat","Brioche","Lemon tart","Éclair","Macarons","Homemade cake","Wedding cake","Golden croissant"],
  maison:["Scented candle","Green plant","Soft cushion","Soft lamp","Designer chair","Oak table","Cosy sofa","Bookshelf","Upright piano","Veranda"],
  hypermarche:["Shopping cart","Deal of the day","Fresh aisle","Appliances","Toys","Clothing","Drive-through","Shopping arcade","Giant warehouse","Hyper-drive"]
};
const GOALS_EN = {
  rayon25:["Own 10 units of the first item (first x2 milestone)","+10% global production"],
  complete:["Stock at least 1 unit of every item","+10% global production"],
  relaunch1:["Relaunch a first shop","clicks are worth 15% of production/s instead of 10%"],
  types3:["Relaunch in 3 different shop types","+15% global production"],
  stock100:["Own 100 units of a single item","costs -5%"],
  franchise5:["Open 5 franchise shops","franchise: 1.5% of peak/s per shop instead of 1%"],
  signature1:["Unlock a first Signature product","+10% global production"],
  spec1:["Master a shop type (10/10 Signature products)","+15% global production"],
  allMastered:["Master all 5 shop types (50 Signature products)","reveals the skill tree"]
};
const NODES_EN = {
  rev_global:["Revenue","Bright sign"], rev_click:["Revenue","Attractive window"],
  rev_paliers:["Revenue","Full shelves"], fr_vibe:["Franchise","Reputation"],
  fr_revenu:["Franchise","Dense network"], fr_depart:["Franchise","Initial capital"],
  sig_prix:["Signature","Limited edition"], sig_malus:["Signature","Softened penalty"],
  sig_objectif:["Signature","Loyal customers"]
};

function lang(){
  try{ if(typeof S!=="undefined" && S && S.lang) return S.lang; }catch(e){}
  return (navigator.language||"fr").toLowerCase().startsWith("fr") ? "fr" : "en";
}
function t(key, vars){
  let s = (STRINGS[lang()]||STRINGS.fr)[key] || STRINGS.fr[key] || key;
  if(vars) for(const k of Object.keys(vars)) s = s.split("{"+k+"}").join(vars[k]);
  return s;
}
function typeLabel(type){ return lang()==="en" ? TYPE_LABELS_EN[type] : TYPES[type].label; }
function itemName(type,i){ return lang()==="en" ? ITEM_NAMES_EN[type][i] : TYPES[type].items[i][0]; }
function goalText(g){ return lang()==="en" ? GOALS_EN[g.id] : [g.label,g.bonus]; }
function nodeText(n){ return lang()==="en" ? NODES_EN[n.id] : [n.branch,n.label]; }
