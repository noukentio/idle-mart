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
    clickAmount:"Toucher le montant (+{v})",
    clickClosed:"🚫 Boutique fermée : aucun revenu pendant le choix de franchise",
    shopClosed:"⏸ Boutique fermée — revenus en pause",
    buyQty:"Quantité d'achat",
    relaunchTitle:"✨ Relancer la boutique", relaunchBtn:"Relancer la boutique",
    specTitle:"🎯 Produit mis en avant & Signature",
    masteriesTitle:"Maîtrises",
    masteriesHint:"Maîtriser un type = débloquer ses 10 produits Signature. Ensuite seulement, remets chaque produit en avant pour sa version Signature Or (prix x12). Terminer le jeu = 50 Signature + 50 Or + défis + arbre complet.",
    masteriesHintMid:"Maîtriser un type = débloquer ses 10 produits Signature. Ensuite seulement, remets chaque produit en avant pour sa version Signature Or (prix x12). Terminer le jeu = 50 Signature + 50 Or + défis.",
    masteriesHintEarly:"Maîtriser un type = débloquer ses 10 produits Signature. Terminer le jeu = maîtriser les 5 types, soit les 50 produits Signature.",
    masteriesHintUpgraded:"Maîtriser un type = débloquer ses 10 produits Signature, puis remettre chaque produit en avant pour sa version Signature Or (prix x12). Les boutiques améliorées débloquées par sacrifice comptent aussi : terminer le jeu = {total} Signature + {total} Or + défis + arbre complet. Le sacrifice est répétable : re-maîtriser un type puis le re-sacrifier redonne +1 point de compétence à chaque fois.",
    skillTitle:"🌳 Arbre de compétences",
    goalsTitle:"Objectifs — bonus permanents",
    goalsHint:"Conditions concrètes, bonus définitifs. Une fois débloqués, ils survivent à toutes les relances et aux resets.",
    settingsTitle:"Réglages boutique", shopNamePlaceholder:"Nom de la boutique",
    renameBtn:"Renommer la boutique",
    softResetBtn:"Reset doux (garde {kept})",
    hardResetBtn:"Reset dur (garde {kept})",
    wipeBtn:"Supprimer la sauvegarde",
    settingsHint:"Le reset doux recommence la franchise sans bonus et permet de re-choisir le produit mis en avant. Le reset dur recommence le magasin et permet de re-choisir le type de boutique — avant la première maîtrise, changer de type fait perdre les Signatures du type abandonné — mais garde {kept}. Supprimer efface tout.",
    keepFranchise:"franchise", keepVibe:"vibe", keepSignatures:"signatures",
    keepGold:"Or", keepChallenges:"défis", keepGoals:"objectifs",
    keepUpgraded:"boutiques améliorées débloquées",
    keepTree:"arbre", keepTreeFull:"arbre de compétences",
    language:"Langue",
    footer:"Idle Mart v3.21.3 — sauvegarde automatique locale, gains hors-ligne à 50 % (plafond 8 h).",
    offline:"🌙 Pendant ton absence ({min} min comptées), la boutique a rapporté {gain} ({rate} % du rythme normal).", close:"Fermer",
    difficulty:"Difficulté",
    diff_1:"Facile", diff_2:"Douce", diff_3:"Normale", diff_4:"Exigeante", diff_5:"Expert",
    diff_6:"Très exigeante", diff_7:"Redoutable", diff_8:"Extrême", diff_9:"Cauchemar", diff_10:"Légendaire",
    upgradedBadge:"✨ Boutique améliorée — objectifs x{mult}, pensée pour l'après-défis",
    profile_boulangerie:"Courbe plate : démarrage doux, revenus réguliers, fin tranquille.",
    profile_epicerie:"Courbe douce : début confortable, croissance régulière.",
    profile_maison:"Courbe équilibrée : ni cadeau, ni mur.",
    profile_quincaillerie:"Courbe raide : début lent, gros articles très rentables.",
    profile_hypermarche:"Courbe exponentielle : démarrage rude, fin explosive.",
    profile_fleuriste:"Boutique améliorée : courbe presque plate mais niveau bas, objectifs triplés.",
    profile_librairie:"Boutique améliorée : croissance lente, objectifs x5.",
    profile_jouets:"Boutique améliorée : démarrage rude, objectifs x7.",
    profile_animalerie:"Boutique améliorée : courbe raide, objectifs x10.",
    profile_electronique:"Boutique améliorée : la plus dure, objectifs x15, fin explosive.",
    news3213:"Nouveautés v3.21.3 — les noms anglais des pâtisseries sont traduits (Chocolate croissant, Brioche loaf, Chocolate eclair, French macarons…). Aucun changement de règles ni de sauvegarde.",
    tabShop:"Boutique", tabProgress:"Progression", tabSkills:"Compétences", tabSettings:"Réglages",
    chooseFirst:"Ouvrir ta première boutique",
    chooseNew:"Créer une nouvelle franchise",
    chooseTypeDesc:"Choisis le type de magasin. Ensuite, tu pourras <b>mettre un produit en avant</b> pour gagner sa version <b>Signature</b> permanente — ou refuser, et ne rien gagner de plus cette franchise.",
    chooseTypeDescLocked:" <b>Ce choix engage</b> : tu resteras dans ce type jusqu'à sa maîtrise (10/10 Signature), le choix du type se débloquera ensuite.",
    typeCardLocked:"🔒 Verrouillé jusqu'à sa maîtrise (10/10 Signature)",
    typeLockedDesc:"🔒 <b>{type}</b> jusqu'à sa maîtrise ({n}/10 Signature) : les relances restent dans ce type, le choix du type se débloquera à la maîtrise. ",
    typeUnlockedToast:"🔓 Choix du type débloqué : tu peux maintenant changer de type à chaque franchise !",
    hardResetLossWarning:" Attention : changer de type fera perdre tes {n} Signatures {type} ; re-choisir {type} les conserve.",
    hardResetChoiceWarning:" <b>⚠️ Changer de type fera perdre tes {n} Signatures {type}</b> ; re-choisir {type} les conserve.",
    hardResetCardLoss:"⚠️ Perdre tes {n} Signatures {type}",
    hardResetCardKeep:"✅ Conserver tes {n} Signatures {type}",
    hardResetLostToast:"⚠️ {n} Signatures {type} perdues : changement de type après reset dur.",
    challengeChoiceTitle:"🏅 Ou relever un défi à la place",
    challengeStartHere:"choisir ce défi",
    chooseTypeDescChallenge:" <b>Défi en cours : {label}</b> — choisis le type de cette franchise de défi.",
    signatureProducts:"produits Signature", mastered:"maîtrisée",
    specChoiceTitle:"Mettre un produit en avant — {type}",
    specChoiceDesc:"Mets un produit en avant : il vaudra <b>+{bonus} %</b>, mais les autres chuteront à <b>x{malus}</b> pendant cette franchise. Atteins l'objectif de revenus du produit pour valider le prestige et débloquer sa version <b>Signature x{mult} permanente</b>. Une fois le type <b>maîtrisé</b> (10/10 Signature), chaque produit peut être remis en avant pour sa version <b>Signature Or</b> (prix x12). Ou pars sans produit mis en avant : aucune variante à gagner cette fois.",
    specChoiceDescEarly:"Mets un produit en avant : il vaudra <b>+{bonus} %</b>, mais les autres chuteront à <b>x{malus}</b> pendant cette franchise. Atteins l'objectif de revenus du produit pour valider le prestige et débloquer sa version <b>Signature x{mult} permanente</b>. Ou pars sans produit mis en avant : aucune variante à gagner cette fois.",
    noSpec:"🚫 Aucun produit mis en avant",
    noSpecDesc:"Franchise classique, pas de variante à la fin",
    objectiveOf:"Objectif : {v} de revenus sur ce produit",
    specializationTag:"produit mis en avant",
    owned:"Possédé {n}", realPerSec:"/s réels", milestones:"paliers",
    priceTag:"prix x{v}",
    nextMilestone:"Bonus de revenus x{mult} à {n} exemplaires",
    claimBonus:"✨ Bonus x{mult}", claimBonusSub:"réclamer ({n} unités)",
    milestoneClaimed:"✨ {name} : bonus de palier activé, revenus x{mult} !",
    relaunchInfo:"La relance remet les stocks à zéro, ajoute <b>+{gain} de vibe</b> (x{total} au total, soit +0,02{tree} par {top} possédé : {n}) et <b>+1 boutique en franchise</b>.",
    relaunchTree:" majoré par l'arbre",
    relaunchAbandon:" <b>Attention</b> : relancer maintenant abandonne le produit mis en avant en cours, sans variante.",
    relaunchLow:" <b>Peu rentable pour l'instant</b> : vise 5 articles du haut ou plus.",
    relaunchMore:" Stocke plus du SKU du haut pour un plus gros bonus.",
    relaunchLocked:"Condition concrète : posséder au moins 1 exemplaire du dernier article ({top}). Le bonus vaudra +0,02 de vibe par exemplaire — à 1 seul, ce n'est pas rentable.",
    specNone:"Franchise <b>sans produit mis en avant</b> : aucune variante à gagner cette fois. Collection {type} : <b>{n}/10</b> produits Signature{mastered}.",
    typeMastered:" · <span class=\"done\">type maîtrisé</span>",
    specActive:"🎯 Produit mis en avant <b>{name}</b> : +{bonus} % sur ce produit, x{malus} sur les autres. Objectif de revenus : <b>{rev} / {target}</b> ({pct} %). Collection {type} : <b>{n}/10</b> Signature.",
    validateBtn:"⭐ Valider le prestige : {name} Signature définitif",
    validateLocked:"Objectif de revenus non atteint",
    validateLockedTop:"Possède aussi le 10e article : {top}",
    specChoiceTopItem:" <b>Condition supplémentaire</b> (2 types maîtrisés) : pour valider, il faudra aussi <b>posséder au moins un {top}</b> (le 10e article) dans cette franchise.",
    specTopItemTodo:"<br>☐ Condition : posséder au moins un <b>{top}</b> (10e article) dans cette franchise.",
    specTopItemDone:"<br>☑ Condition remplie : <b>{top}</b> possédé dans cette franchise.",
    premiumUnlocked:"Produits premium débloqués",
    skillPoints:"<b>{n} point{plural} de compétence</b> en réserve. Thésaurisation décroissante : les 10 premiers points non dépensés donnent +10 % chacun, les suivants de moins en moins — bonus d'arbre actuel <b>x{factor}</b>, prochain point <b>+{next} %</b>. Les valeurs ci-dessous sont les bonus <b>réels</b>. Ordre de dépense libre.",
    skillHoardDisabled:" <b>Défi en cours : thésaurisation désactivée</b> (x1), les nœuds achetés restent actifs à leur valeur de base.",
    row2Title:"🌳 Deuxième rangée — après le premier sacrifice",
    row2UnlockedToast:"🌳 Deuxième rangée d'arbre débloquée dans Compétences : des nœuds chers, alimentés par les maîtrises répétables !",
    nodeCost:"coût {cost} points (tu en as {n})",
    nodeCostImpact:"thésaurisation x{before} → x{after} après achat",
    unlocked:"débloqué",
    sacrificeTypeBtn:"Sacrifier {type}",
    sacrificeTypeHint:"Sacrifice disponible : débloque définitivement {icon} {upgrade}, beaucoup plus dure (+1 point de compétence).",
    sacrificeRepeatHint:"Sacrifice répétable : re-sacrifier {type} rapporte encore +1 point de compétence ({icon} {upgrade} reste débloquée).",
    sacrificeRepeatConfirm:"Re-sacrifier {type} ? Ses 10 Signatures et ses {gold} Signature Or repartent de zéro (tu pourras la re-maîtriser, et le point Or de type complet aussi), en échange de +1 point de compétence. {icon} {upgrade} reste débloquée. Tes autres types, ta vibe, ta franchise, tes défis et ton arbre sont conservés.",
    sacrificeRepeatToast:"🔁 {type} sacrifiée à nouveau : +1 point de compétence ({n} en réserve). Re-maîtrise-la pour recommencer !",
    permanent:"permanent",
    goalUnlocked:"🎯 Objectif débloqué : {label} — {bonus}",
    noSpecToast:"Franchise sans produit mis en avant : aucune variante à gagner cette fois.",
    specToast:"🎯 Produit mis en avant : {name} (+{bonus} %, autres produits x{malus}). Objectif : {target} de revenus sur ce produit.",
    newFranchiseAfterSignature:"⭐ {name} Signature débloqué ! Nouvelle franchise",
    newFranchiseAfterRelaunch:"Relance réussie ! Nouvelle franchise",
    typeMasteredToast:"🏆 {type} maîtrisée (10/10 Signature) !",
    treeRevealedToast:"🌳 Toutes les maîtrises obtenues : l'arbre de compétences est révélé !",
    nodeUnlockedToast:"🌳 {label} débloqué. Points restants : {n} (bonus d'arbre x{factor}).",
    sacrificeTypeConfirm:"Sacrifier {type} ? Ses 10 Signatures et ses {gold} Signature Or repartent de zéro (tu pourras la re-maîtriser), en échange de +1 point de compétence et du déblocage définitif de {icon} {upgrade} — une boutique beaucoup plus dure, pensée pour l'après-défis. Tes autres types, ta vibe, ta franchise, tes défis et ton arbre sont conservés.",
    newFranchiseAfterSacrifice:"{icon} {upgrade} débloquée ! Nouvelle franchise",
    sacrificeTypeToast:"{icon} {upgrade} débloquée définitivement ! +1 point de compétence ({n} en réserve).",
    relaunchConfirm:"Relancer abandonne le produit mis en avant en cours, sans variante. Continuer ?",
    renamedToast:"Boutique renommée : {name}",
    softResetConfirm:"Reset doux : recommencer cette franchise sans bonus ? {kept} sont gardés.",
    hardResetConfirm:"Reset dur : perdre franchise, vibe et pic de production, garder {kept}, et re-choisir ton type de boutique ?",
    wipeConfirm1:"Supprimer définitivement la sauvegarde Idle Mart ?",
    wipeConfirm2:"Vraiment tout effacer, {kept} ?",
    goldProducts:"produits Signature Or", goldSuffix:" Signature Or", signatureSuffix:" Signature",
    goldRevealToast:"🏆 {type} maîtrisée (10/10 Signature) ! Ses versions Signature Or sont débloquées : remets chaque produit en avant pour un prix x12.",
    goldObjectiveOf:"Objectif Or : {v} de revenus sur ce produit (Signature Or x{g})",
    specActiveGold:"🎯 Mise en avant Or <b>{name}</b> : +{bonus} % sur ce produit, x{malus} sur les autres. Objectif de revenus : <b>{rev} / {target}</b> ({pct} %). Collection {type} : <b>{n}/10</b> Signature, <b>{g}/10</b> Or.",
    validateBtnGold:"🏆 Valider le prestige : {name} Signature Or définitif",
    newFranchiseAfterGold:"🏆 {name} Signature Or débloqué ! Nouvelle franchise",
    goldUnlocked:"produits Signature Or débloqués",
    goldTypeToast:"🏆 {type} 10/10 Signature Or : +1 point de compétence ({n} en réserve) !",
    challengesTitle:"🏅 Défis de franchise",
    challengesHint:"Des franchises à contrainte : réussis-en une en validant un prestige sous la contrainte pour gagner +1 point de compétence (une fois par défi). <b>Un défi ne fait pas progresser</b> : pendant sa franchise, aucune Signature, aucune vibe, aucune boutique de franchise, aucun contrat ni objectif permanent — juste le point. Tes Signature déjà débloquées s'y appliquent. Un défi se choisit sur l'écran de choix de franchise, à la place d'un type de boutique. <b>Abandonner un défi force un reset dur ; le reset doux et la relance, eux, restent dans le défi</b> (contrainte et chrono conservés) — <b>sauf les défis faciles, qui exigent de rester dans la même franchise : relancer ou reset doux y fait perdre le défi et force un reset dur</b>. D'autres défis se débloquent à 3 puis 5 types maîtrisés.",
    challengesHintUpgraded:"Des franchises à contrainte : réussis-en une en validant un prestige sous la contrainte pour gagner +1 point de compétence (une fois par défi). <b>Un défi ne fait pas progresser</b> : pendant sa franchise, aucune Signature, aucune vibe, aucune boutique de franchise, aucun contrat ni objectif permanent — juste le point. Le défi <b>Or sans réserve</b>, débloqué par ton premier sacrifice, exige de mettre un produit Signature Or en avant sans bonus de thésaurisation. Abandonner un défi force un reset dur ; reset doux et relance restent dans le défi, sauf les défis faciles (même franchise obligatoire).",
    challengeReward:"+1 point de compétence",
    challengeTier_easy:"🏅 Palier facile", challengeTier_mid:"🏅 Palier intermédiaire",
    challengeTier_hard:"🏅 Palier difficile", challengeTier_extreme:"🏆 Palier extrême",
    challengeTierReward:"Récompense pour avoir terminé tous les défis de ce palier : {reward}",
    challengeTierRewardDone:"obtenue",
    challengeTierReward_easy:"malus du produit mis en avant adouci (autres produits x0,3, x0,5 avec Malus adouci)",
    challengeTierReward_mid:"objectif du produit mis en avant -15 % en plus (hors défis)",
    challengeTierReward_hard:"gain de vibe à la relance +50 %",
    challengeTierReward_extreme:"thésaurisation renforcée : facteur maximal x7 au lieu de x5",
    challengeTierRewardToast:"🎁 {tier} terminé ! Récompense de palier : {reward}.",
    challengeObjectiveOf:"Objectif : {v} de revenus sur le produit mis en avant",
    challengeTodo:"à faire", challengeDoing:"en cours", challengeDone:"réussi",
    challengeLocked:"Débloqué à {n} types maîtrisés",
    challengesUnlockedToast:"🏅 Nouveaux défis débloqués : {names} ! +1 point de compétence chacun.",
    challengeAbandon:"Abandonner le défi",
    challengeAbandonConfirm:"Abandonner le défi {label} ? Le point est perdu et l'abandon force un reset dur. ",
    challengeStartedToast:"🏅 Défi commencé : {label}. Valide un prestige sous contrainte pour gagner +1 point — aucun autre gain de progression pendant cette franchise.",
    challengeAbandonedToast:"Défi abandonné : {label}. Reset dur forcé : franchise, vibe et pic perdus, retour au choix du type.",
    challengeSameFranchiseConfirm:"Ce défi ({label}) exige de rester dans la même franchise : {action} fait perdre le défi. Le point est perdu et cela force un reset dur. ",
    challengeSameFranchiseActionRelaunch:"relancer",
    challengeSameFranchiseActionSoftReset:"le reset doux",
    challengeLostToast:"Défi perdu : {label} — contrainte « même franchise » violée. Reset dur forcé : franchise, vibe et pic perdus, retour au choix du type.",
    relaunchInfoChallengeSameFranchise:"<b>Contrainte « même franchise »</b> : ce défi facile exige de rester dans cette franchise. <b>Relancer fait perdre le défi et force un reset dur</b> (franchise, vibe et pic perdus) : valide le prestige ici pour gagner le point.",
    specNoneChallengeSameFranchise:"Franchise de défi <b>sans produit mis en avant</b> : pas de validation possible, le défi ne sera pas réussi, et cette franchise ne rapportera aucun gain de progression. <b>Contrainte « même franchise »</b> : reset doux ou relance fait perdre le défi et force un reset dur.",
    specChoiceSameFranchise:" <b>Contrainte « même franchise »</b> : ce défi facile exige de rester dans cette franchise — relancer ou reset doux fera perdre le défi et forcera un reset dur.",
    challengeDoneToast:"🏅 Défi réussi : {label} ! +1 point de compétence ({n} en réserve).",
    challengeFailedToast:"⏱️ Défi {label} raté : prestige validé hors délai, pas de point.",
    challengeActiveInfo:"🏅 Défi en cours : <b>{label}</b> — {desc}{timer}",
    challengeTimer:" Temps restant : <b>{min} min {sec} s</b>.",
    contractTitle:"📅 Contrat du jour",
    contractHint:"Un contrat par jour, le même pour tout le monde ce jour-là. Atteins l'objectif de revenus du produit avant demain pour réclamer +{vibe} de vibe. Non réclamé à minuit = perdu.",
    contractHintRow2:"Contrat cadre : un contrat par jour, progression quel que soit le type de boutique en cours (revenus des rayons), récompense +{vibe} de vibe. Non réclamé à minuit = perdu.",
    challengeObjectiveGold:"Objectif : 10 x l'objectif Or de l'article n°10 choisi (minimum 200 x ton meilleur pic), sans bonus de thésaurisation",
    challengeGoldNeedGold:"Il faut l'article n°10 d'un type en version Signature Or",
    challengeUnlockedToast:"🏅 Nouveau défi débloqué : {label} ! +1 point de compétence.",
    specChoiceDescGoldChallenge:"🏆 <b>Défi Or sans réserve</b> : mise en avant obligatoire de l'<b>article n°10 en version Signature Or</b>. Il vaudra <b>+{bonus} %</b>, les autres chuteront à <b>x{malus}</b>. Objectif : <b>10 x son objectif Or</b> (minimum 200 x ton meilleur pic), et le <b>bonus de thésaurisation est désactivé</b> pendant tout le défi (nœuds achetés actifs, sauf Édition platine). Valider le prestige réussit le défi (+1 point), sans aucun autre gain de progression.",
    contractInfo:"<b>{type}</b> — {name} : <b>{rev} / {target}</b> de revenus aujourd'hui ({pct} %).",
    contractClaim:"Réclamer +{vibe} de vibe",
    contractClaimed:"Contrat réclamé, à demain !",
    contractClaimedToast:"📅 Contrat du jour rempli : +{vibe} de vibe !",
    clickDisabled:"🏅 Défi Sans clic : ni la façade ni le montant ne rapportent rien",
    bazarLabel:"Bazar",
    specChoiceDescBazar:"🧺 <b>Bazar des bonnes affaires</b> : les 10 articles les moins chers des 5 types, chacun avec son bonus Signature/Or déjà débloqué. Mets un produit en avant : il vaudra <b>+{bonus} %</b>, les autres chuteront à <b>x{malus}</b>. Atteins l'objectif de revenus adapté et valide le prestige pour réussir le défi (+1 point de compétence) — <b>aucune Signature n'est créditée, ni vibe, ni boutique de franchise : juste le point</b>. Sans produit mis en avant, pas de validation possible.",
    specChoiceDescBazarEarly:"🧺 <b>Bazar des bonnes affaires</b> : les 10 articles les moins chers des 5 types, chacun avec son bonus Signature déjà débloqué. Mets un produit en avant : il vaudra <b>+{bonus} %</b>, les autres chuteront à <b>x{malus}</b>. Atteins l'objectif de revenus adapté et valide le prestige pour réussir le défi (+1 point de compétence) — <b>aucune Signature n'est créditée, ni vibe, ni boutique de franchise : juste le point</b>. Sans produit mis en avant, pas de validation possible.",
    noSpecDescChallenge:"Pas de validation possible, défi non réussi — et aucun gain de progression",
    specActiveBazar:"🎯 Produit mis en avant <b>{name}</b> : +{bonus} % sur ce produit, x{malus} sur les autres. Objectif de revenus : <b>{rev} / {target}</b> ({pct} %). Au bazar, aucune Signature n'est créditée, ni vibe, ni boutique de franchise : valider le prestige réussit le défi (+1 point), rien d'autre.",
    specNoneBazar:"Franchise bazar <b>sans produit mis en avant</b> : pas de validation possible, le défi ne sera pas réussi, et cette franchise ne rapportera aucun gain de progression. Reset doux ou relance pour re-choisir un produit à mettre en avant, toujours dans le défi.",
    validateBtnBazar:"🧺 Valider le prestige : défi Bazar réussi (+1 point, aucun autre gain)",
    validateBtnBazarPlain:"🧺 Valider le prestige (aucun gain : franchise de défi)",
    relaunchLockedBazarChallenge:"Condition concrète : posséder au moins 1 article n°2 du bazar (rangée du bas). Relancer ne rapportera ni vibe ni boutique de franchise : c'est une franchise de défi.",
    newFranchiseAfterBazar:"🧺 Bazar terminé ! Nouvelle franchise",
    specChoiceDescChallenge:"🏅 <b>Franchise de défi</b> : mets un produit en avant, il vaudra <b>+{bonus} %</b>, les autres chuteront à <b>x{malus}</b> pendant cette franchise. Tes Signature/Or déjà débloquées s'appliquent et tous les articles sont proposés, mais <b>aucune variante n'est à gagner</b> : atteins l'objectif de revenus et valide le prestige pour le <b>point de défi</b>, sans Signature, ni vibe, ni boutique de franchise. Sans produit mis en avant, pas de validation possible.",
    specChoiceDescChallengeEarly:"🏅 <b>Franchise de défi</b> : mets un produit en avant, il vaudra <b>+{bonus} %</b>, les autres chuteront à <b>x{malus}</b> pendant cette franchise. Tes Signature déjà débloquées s'appliquent et tous les articles sont proposés, mais <b>aucune variante n'est à gagner</b> : atteins l'objectif de revenus et valide le prestige pour le <b>point de défi</b>, sans Signature, ni vibe, ni boutique de franchise. Sans produit mis en avant, pas de validation possible.",
    specActiveChallenge:"🎯 Produit mis en avant <b>{name}</b> : +{bonus} % sur ce produit, x{malus} sur les autres. Objectif de revenus : <b>{rev} / {target}</b> ({pct} %). Franchise de défi : aucune variante à gagner, valider le prestige rapporte le point de défi, rien d'autre.",
    specActiveChallengeAbandoned:"🎯 Produit mis en avant <b>{name}</b> : +{bonus} % sur ce produit, x{malus} sur les autres. Objectif de revenus : <b>{rev} / {target}</b> ({pct} %). Défi abandonné : cette franchise ne rapportera aucun gain de progression, même en validant.",
    specNoneChallenge:"Franchise de défi <b>sans produit mis en avant</b> : pas de validation possible, le défi ne sera pas réussi, et cette franchise ne rapportera aucun gain de progression. Reset doux ou relance pour re-choisir un produit à mettre en avant, toujours dans le défi.",
    validateBtnChallenge:"🏅 Valider le prestige : défi réussi (+1 point, aucun autre gain)",
    validateBtnChallengePlain:"🏅 Valider le prestige (aucun gain : franchise de défi)",
    relaunchInfoChallenge:"La relance remet les stocks à zéro et démarre une <b>nouvelle franchise sous le même défi</b>, même type, <b>sans aucun gain</b> : +0 vibe, +0 boutique en franchise. Contrainte et chrono sont conservés, le défi reste validable pour le point.",
    relaunchAbandonChallenge:" <b>Attention</b> : relancer maintenant abandonne le produit mis en avant en cours, sans le point — le défi, lui, continue.",
    relaunchLockedChallenge:"Condition concrète : posséder au moins 1 exemplaire du dernier article ({top}). Relancer ne rapportera ni vibe ni boutique de franchise : c'est une franchise de défi.",
    relaunchConfirmChallenge:"Relancer démarre une nouvelle franchise sous le même défi ({label}), même type, sans aucun gain : contrainte et chrono conservés, produit à mettre en avant à re-choisir. Continuer ?",
    relaunchConfirmChallengeLegacy:"Relancer termine cette franchise de défi, sans le point et sans aucun gain de progression. Continuer ?",
    relaunchInfoChallengeLegacy:"La relance remet les stocks à zéro et termine cette franchise de défi <b>sans aucun gain</b> : +0 vibe, +0 boutique en franchise. La franchise suivante sera normale.",
    softResetConfirmChallenge:"Reset doux : recommencer cette franchise sans bonus ? Le défi continue : contrainte et chrono sont conservés, produit à mettre en avant à re-choisir, aucun gain de progression.",
    challengeRunAbandonedInfo:"🏅 Défi abandonné : cette franchise reste une franchise de défi jusqu'à sa fin — aucun gain de progression (ni Signature, ni vibe, ni franchise, ni contrat, ni objectif), même en validant le prestige.",
    contractFrozenChallenge:" <b>Gelé pendant cette franchise de défi</b> : le contrat ne progresse pas et ne peut pas être réclamé avant la fin de la franchise.",
    contractClaimBlocked:"Contrat bloqué pendant la franchise de défi",
    contractBlockedChallenge:"📅 Contrat bloqué pendant une franchise de défi : réclame-le après la franchise, s'il est toujours valable aujourd'hui.",
    newFranchiseAfterChallenge:"🏅 Défi terminé ! Nouvelle franchise",
    newFranchiseAfterChallengeRelaunch:"Franchise de défi terminée, sans gain. Nouvelle franchise",
    newFranchiseChallengeRelaunch:"🏅 Nouvelle franchise, même défi : {label} — re-choisis ton produit à mettre en avant",
    node_rev_global:"+{v} % de production globale",
    node_rev_click:"clic x{v}",
    node_rev_paliers:"paliers de revenus x{v} au lieu de x2",
    node_fr_vibe:"gain de vibe à la relance +{v} %",
    node_fr_revenu:"revenu de franchise x{v}",
    node_fr_depart:"départ de franchise à 1 000 €",
    node_sig_prix:"versions Signature x{v} au lieu de x4, Signature Or x{g} au lieu de x12",
    node_sig_prixEarly:"versions Signature x{v} au lieu de x4",
    node_sig_malus:"autres produits x{v} au lieu de x{base} quand un produit est mis en avant",
    node_sig_objectif:"objectif de revenus du produit mis en avant -30 %",
    node_row2_offline:"gains hors-ligne à 100 %, plafond 24 h (hors franchise de défi)",
    node_row2_contract:"contrat quotidien : vibe x10, progression quel que soit le type en cours (hors franchise de défi)",
    node_row2_objective:"25 % des revenus des autres rayons comptent pour l'objectif du produit mis en avant (hors franchise de défi)",
    node_row2_franchise:"chaque boutique de franchise compte double",
    node_row2_gold:"objectif Or -75 % (hors défi Or sans réserve), malus du produit mis en avant supprimé (autres produits x1)",
    node_row2_click:"le clic rapporte 50 % de la production par seconde"
  },
  en: {
    title:"Idle Mart — Neighborhood Empire",
    shelves:"shelves", franchise:"franchise", shop:"shop", shops:"shops",
    clickShop:"Tap the shop (+{v})",
    clickAmount:"Tap the amount (+{v})",
    clickClosed:"🚫 Shop closed: no income while choosing the franchise",
    shopClosed:"⏸ Shop closed — income paused",
    buyQty:"Purchase quantity",
    relaunchTitle:"✨ Relaunch the shop", relaunchBtn:"Relaunch the shop",
    specTitle:"🎯 Featured Product & Signature",
    masteriesTitle:"Masteries",
    masteriesHint:"Mastering a type means unlocking its 10 Signature products. Only then, feature each product again for its Gold Signature version (price x12). Finishing the game means 50 Signature + 50 Gold + challenges + full tree.",
    masteriesHintMid:"Mastering a type means unlocking its 10 Signature products. Only then, feature each product again for its Gold Signature version (price x12). Finishing the game means 50 Signature + 50 Gold + challenges.",
    masteriesHintEarly:"Mastering a type means unlocking its 10 Signature products. Finishing the game means mastering all 5 types, i.e. all 50 Signature products.",
    masteriesHintUpgraded:"Mastering a type means unlocking its 10 Signature products, then featuring each product again for its Gold Signature version (price x12). Upgraded shops unlocked by sacrifice count too: finishing the game means {total} Signature + {total} Gold + challenges + full tree. Sacrifice is repeatable: re-mastering a type and sacrificing it again gives +1 skill point every time.",
    skillTitle:"🌳 Skill tree",
    goalsTitle:"Goals — permanent bonuses",
    goalsHint:"Concrete conditions, permanent bonuses. Once unlocked, they survive every relaunch and reset.",
    settingsTitle:"Shop settings", shopNamePlaceholder:"Shop name",
    renameBtn:"Rename the shop",
    softResetBtn:"Soft reset (keeps {kept})",
    hardResetBtn:"Hard reset (keeps {kept})",
    wipeBtn:"Delete the save",
    settingsHint:"A soft reset restarts the franchise with no bonus and lets you choose the featured product again. A hard reset restarts the shop and lets you choose the shop type again — before the first mastery, switching type loses the abandoned type's Signatures — but keeps {kept}. Deleting erases everything.",
    keepFranchise:"franchise", keepVibe:"vibe", keepSignatures:"signatures",
    keepGold:"Gold", keepChallenges:"challenges", keepGoals:"goals",
    keepUpgraded:"unlocked upgraded shops",
    keepTree:"tree", keepTreeFull:"skill tree",
    language:"Language",
    footer:"Idle Mart v3.21.3 — automatic local save, offline gains at 50% (8 h cap).",
    offline:"🌙 While you were away ({min} min counted), the shop earned {gain} ({rate}% of the normal pace).", close:"Close",
    difficulty:"Difficulty",
    diff_1:"Easy", diff_2:"Gentle", diff_3:"Normal", diff_4:"Demanding", diff_5:"Expert",
    diff_6:"Very demanding", diff_7:"Formidable", diff_8:"Extreme", diff_9:"Nightmare", diff_10:"Legendary",
    upgradedBadge:"✨ Upgraded shop — goals x{mult}, built for after the challenges",
    profile_boulangerie:"Flat curve: soft start, steady income, calm finish.",
    profile_epicerie:"Gentle curve: comfortable start, steady growth.",
    profile_maison:"Balanced curve: no gift, no wall.",
    profile_quincaillerie:"Steep curve: slow start, top items pay off big.",
    profile_hypermarche:"Exponential curve: rough start, explosive finish.",
    profile_fleuriste:"Upgraded shop: nearly flat curve but low level, goals tripled.",
    profile_librairie:"Upgraded shop: slow growth, goals x5.",
    profile_jouets:"Upgraded shop: rough start, goals x7.",
    profile_animalerie:"Upgraded shop: steep curve, goals x10.",
    profile_electronique:"Upgraded shop: the hardest, goals x15, explosive finish.",
    news3213:"What's new in v3.21.3 — bakery item names are now properly translated into English (Chocolate croissant, Brioche loaf, Chocolate eclair, French macarons…). No rule or save changes.",
    tabShop:"Shop", tabProgress:"Progress", tabSkills:"Skills", tabSettings:"Settings",
    chooseFirst:"Open your first shop",
    chooseNew:"Create a new franchise",
    chooseTypeDesc:"Choose the shop type. Then you can <b>feature one product</b> to earn its permanent <b>Signature</b> version — or refuse, and earn nothing extra this franchise.",
    chooseTypeDescLocked:" <b>This choice commits you</b>: you will stay with this type until you master it (10/10 Signature), then type choice unlocks.",
    typeCardLocked:"🔒 Locked in until mastered (10/10 Signature)",
    typeLockedDesc:"🔒 <b>{type}</b> until mastered ({n}/10 Signature): relaunches stay with this type, type choice unlocks at mastery. ",
    typeUnlockedToast:"🔓 Type choice unlocked: you can now switch shop type at every franchise!",
    hardResetLossWarning:" Careful: switching type will lose your {n} {type} Signatures; choosing {type} again keeps them.",
    hardResetChoiceWarning:" <b>⚠️ Switching type will lose your {n} {type} Signatures</b>; choosing {type} again keeps them.",
    hardResetCardLoss:"⚠️ Lose your {n} {type} Signatures",
    hardResetCardKeep:"✅ Keep your {n} {type} Signatures",
    hardResetLostToast:"⚠️ {n} {type} Signatures lost: type switch after a hard reset.",
    challengeChoiceTitle:"🏅 Or take on a challenge instead",
    challengeStartHere:"choose this challenge",
    chooseTypeDescChallenge:" <b>Active challenge: {label}</b> — choose the type for this challenge franchise.",
    signatureProducts:"Signature products", mastered:"mastered",
    specChoiceTitle:"Feature a Product — {type}",
    specChoiceDesc:"Feature one product: it will be worth <b>+{bonus}%</b>, but the others will drop to <b>x{malus}</b> during this franchise. Reach the product's revenue goal to validate the prestige and unlock its <b>permanent Signature x{mult}</b> version. Once the type is <b>mastered</b> (10/10 Signature), each product can be featured again for its <b>Gold Signature</b> version (price x12). Or go without a featured product: no variant to earn this time.",
    specChoiceDescEarly:"Feature one product: it will be worth <b>+{bonus}%</b>, but the others will drop to <b>x{malus}</b> during this franchise. Reach the product's revenue goal to validate the prestige and unlock its <b>permanent Signature x{mult}</b> version. Or go without a featured product: no variant to earn this time.",
    noSpec:"🚫 No featured product",
    noSpecDesc:"Classic franchise, no variant at the end",
    objectiveOf:"Goal: {v} of revenue on this product",
    specializationTag:"featured product",
    owned:"Owned {n}", realPerSec:"/s real", milestones:"milestones",
    priceTag:"price x{v}",
    nextMilestone:"Revenue bonus x{mult} at {n} units",
    claimBonus:"✨ Bonus x{mult}", claimBonusSub:"claim ({n} units)",
    milestoneClaimed:"✨ {name}: milestone bonus activated, revenue x{mult}!",
    relaunchInfo:"Relaunching resets stock to zero, adds <b>+{gain} vibe</b> (x{total} total, i.e. +0.02{tree} per {top} owned: {n}) and <b>+1 franchise shop</b>.",
    relaunchTree:" boosted by the tree",
    relaunchAbandon:" <b>Careful</b>: relaunching now abandons the current featured product, with no variant.",
    relaunchLow:" <b>Not very profitable yet</b>: aim for 5 or more top items.",
    relaunchMore:" Stock more of the top SKU for a bigger bonus.",
    relaunchLocked:"Concrete condition: own at least 1 unit of the last item ({top}). The bonus will be +0.02 vibe per unit — with just 1, it is not profitable.",
    specNone:"Franchise <b>without a featured product</b>: no variant to earn this time. {type} collection: <b>{n}/10</b> Signature products{mastered}.",
    typeMastered:" · <span class=\"done\">type mastered</span>",
    specActive:"🎯 Featured product <b>{name}</b>: +{bonus}% on this product, x{malus} on the others. Revenue goal: <b>{rev} / {target}</b> ({pct}%). {type} collection: <b>{n}/10</b> Signature.",
    validateBtn:"⭐ Validate prestige: {name} Signature forever",
    validateLocked:"Revenue goal not reached yet",
    validateLockedTop:"Also own the 10th item: {top}",
    specChoiceTopItem:" <b>Extra condition</b> (2 mastered types): to validate, you must also <b>own at least one {top}</b> (the 10th item) in this franchise.",
    specTopItemTodo:"<br>☐ Condition: own at least one <b>{top}</b> (10th item) in this franchise.",
    specTopItemDone:"<br>☑ Condition met: <b>{top}</b> owned in this franchise.",
    premiumUnlocked:"Premium products unlocked",
    skillPoints:"<b>{n} skill point{plural}</b> in reserve. Diminishing hoarding: the first 10 unspent points give +10% each, later points less and less — current tree bonus <b>x{factor}</b>, next point <b>+{next}%</b>. The values below are the <b>real</b> bonuses. Spend in any order.",
    skillHoardDisabled:" <b>Challenge running: hoarding disabled</b> (x1), bought nodes stay active at their base value.",
    row2Title:"🌳 Second row — after the first sacrifice",
    row2UnlockedToast:"🌳 Second tree row unlocked in Skills: expensive nodes, fed by repeatable masteries!",
    nodeCost:"cost {cost} points (you have {n})",
    nodeCostImpact:"hoarding x{before} → x{after} after purchase",
    unlocked:"unlocked",
    sacrificeTypeBtn:"Sacrifice {type}",
    sacrificeTypeHint:"Sacrifice available: permanently unlocks {icon} {upgrade}, much harder (+1 skill point).",
    sacrificeRepeatHint:"Repeatable sacrifice: sacrificing {type} again earns another +1 skill point ({icon} {upgrade} stays unlocked).",
    sacrificeRepeatConfirm:"Sacrifice {type} again? Its 10 Signatures and {gold} Gold Signatures start over from zero (you can master it again, and the full-Gold type point too), in exchange for +1 skill point. {icon} {upgrade} stays unlocked. Your other types, vibe, franchise, challenges and tree are kept.",
    sacrificeRepeatToast:"🔁 {type} sacrificed again: +1 skill point ({n} in reserve). Master it again to repeat!",
    permanent:"permanent",
    goalUnlocked:"🎯 Goal unlocked: {label} — {bonus}",
    noSpecToast:"Franchise without a featured product: no variant to earn this time.",
    specToast:"🎯 Featured product: {name} (+{bonus}%, other products x{malus}). Goal: {target} of revenue on this product.",
    newFranchiseAfterSignature:"⭐ {name} Signature unlocked! New franchise",
    newFranchiseAfterRelaunch:"Relaunch successful! New franchise",
    typeMasteredToast:"🏆 {type} mastered (10/10 Signature)!",
    treeRevealedToast:"🌳 All masteries earned: the skill tree is revealed!",
    nodeUnlockedToast:"🌳 {label} unlocked. Points left: {n} (tree bonuses x{factor}).",
    sacrificeTypeConfirm:"Sacrifice {type}? Its 10 Signatures and {gold} Gold Signatures start over from zero (you can master it again), in exchange for +1 skill point and permanently unlocking {icon} {upgrade} — a much harder shop, built for after the challenges. Your other types, vibe, franchise, challenges and tree are kept.",
    newFranchiseAfterSacrifice:"{icon} {upgrade} unlocked! New franchise",
    sacrificeTypeToast:"{icon} {upgrade} permanently unlocked! +1 skill point ({n} in reserve).",
    relaunchConfirm:"Relaunching abandons the current featured product, with no variant. Continue?",
    renamedToast:"Shop renamed: {name}",
    softResetConfirm:"Soft reset: restart this franchise with no bonus? {kept} are kept.",
    hardResetConfirm:"Hard reset: lose franchise, vibe and production peak, keep {kept}, and choose your shop type again?",
    wipeConfirm1:"Permanently delete the Idle Mart save?",
    wipeConfirm2:"Really erase everything, {kept} included?",
    goldProducts:"Gold Signature products", goldSuffix:" Gold Signature", signatureSuffix:" Signature",
    goldRevealToast:"🏆 {type} mastered (10/10 Signature)! Its Gold Signature versions are unlocked: feature each product again for a x12 price.",
    goldObjectiveOf:"Gold goal: {v} of revenue on this product (Gold Signature x{g})",
    specActiveGold:"🎯 Gold featured product <b>{name}</b>: +{bonus}% on this product, x{malus} on the others. Revenue goal: <b>{rev} / {target}</b> ({pct}%). {type} collection: <b>{n}/10</b> Signature, <b>{g}/10</b> Gold.",
    validateBtnGold:"🏆 Validate prestige: {name} Gold Signature forever",
    newFranchiseAfterGold:"🏆 {name} Gold Signature unlocked! New franchise",
    goldUnlocked:"Gold Signature products unlocked",
    goldTypeToast:"🏆 {type} 10/10 Gold Signature: +1 skill point ({n} in reserve)!",
    challengesTitle:"🏅 Franchise challenges",
    challengesHint:"Constrained franchises: complete one by validating a prestige under the constraint to earn +1 skill point (once per challenge). <b>A challenge does not advance your progression</b>: during its franchise, no Signature, no vibe, no franchise shop, no contract and no permanent goal — just the point. Your already-unlocked Signatures still apply. A challenge is chosen on the franchise choice screen, instead of a shop type. <b>Abandoning a challenge forces a hard reset; soft reset and relaunch stay in the challenge</b> (constraint and timer kept) — <b>except the easy challenges, which require staying in the same franchise: relaunching or soft-resetting there loses the challenge and forces a hard reset</b>. More challenges unlock at 3 and then 5 mastered types.",
    challengesHintUpgraded:"Constrained franchises: complete one by validating prestige under its constraint to earn +1 skill point (once per challenge). <b>A challenge does not advance progression</b>: during its franchise, no Signature, no vibe, no franchise shop, no contract or permanent goal — just the point. The <b>Gold, empty reserve</b> challenge, unlocked by your first sacrifice, requires featuring a Gold Signature product with no hoarding bonus. Abandoning a challenge forces a hard reset; soft reset and relaunch stay in the challenge, except easy challenges (same franchise required).",
    challengeReward:"+1 skill point",
    challengeTier_easy:"🏅 Easy tier", challengeTier_mid:"🏅 Intermediate tier",
    challengeTier_hard:"🏅 Hard tier", challengeTier_extreme:"🏆 Extreme tier",
    challengeTierReward:"Reward for completing all challenges in this tier: {reward}",
    challengeTierRewardDone:"earned",
    challengeTierReward_easy:"softened featured-product penalty (others x0.3, x0.5 with Softened penalty)",
    challengeTierReward_mid:"featured product goal -15% extra (outside challenges)",
    challengeTierReward_hard:"vibe gain on relaunch +50%",
    challengeTierReward_extreme:"stronger hoarding: maximum factor x7 instead of x5",
    challengeTierRewardToast:"🎁 {tier} complete! Tier reward: {reward}.",
    challengeObjectiveOf:"Goal: {v} of revenue on the featured product",
    challengeTodo:"to do", challengeDoing:"in progress", challengeDone:"done",
    challengeLocked:"Unlocks at {n} mastered types",
    challengesUnlockedToast:"🏅 New challenges unlocked: {names}! +1 skill point each.",
    challengeAbandon:"Abandon challenge",
    challengeAbandonConfirm:"Abandon the {label} challenge? The point is lost and abandoning forces a hard reset. ",
    challengeStartedToast:"🏅 Challenge started: {label}. Validate a prestige under the constraint to earn +1 point — no other progression during this franchise.",
    challengeAbandonedToast:"Challenge abandoned: {label}. Forced hard reset: franchise, vibe and production peak lost, back to choosing your shop type.",
    challengeSameFranchiseConfirm:"This challenge ({label}) requires staying in the same franchise: {action} loses the challenge. The point is lost and this forces a hard reset. ",
    challengeSameFranchiseActionRelaunch:"relaunching",
    challengeSameFranchiseActionSoftReset:"soft-resetting",
    challengeLostToast:"Challenge lost: {label} — \"same franchise\" constraint broken. Forced hard reset: franchise, vibe and production peak lost, back to choosing your shop type.",
    relaunchInfoChallengeSameFranchise:"<b>\"Same franchise\" constraint</b>: this easy challenge requires staying in this franchise. <b>Relaunching loses the challenge and forces a hard reset</b> (franchise, vibe and peak lost): validate prestige here to earn the point.",
    specNoneChallengeSameFranchise:"Challenge franchise <b>without a featured product</b>: no validation possible, the challenge will not be completed, and this franchise will earn no progression. <b>\"Same franchise\" constraint</b>: soft-resetting or relaunching loses the challenge and forces a hard reset.",
    specChoiceSameFranchise:" <b>\"Same franchise\" constraint</b>: this easy challenge requires staying in this franchise — relaunching or soft-resetting will lose the challenge and force a hard reset.",
    challengeDoneToast:"🏅 Challenge complete: {label}! +1 skill point ({n} in reserve).",
    challengeFailedToast:"⏱️ Challenge {label} failed: prestige validated after the deadline, no point.",
    challengeActiveInfo:"🏅 Active challenge: <b>{label}</b> — {desc}{timer}",
    challengeTimer:" Time left: <b>{min} min {sec} s</b>.",
    contractTitle:"📅 Daily contract",
    contractHint:"One contract per day, the same for everyone that day. Reach the product revenue goal before tomorrow to claim +{vibe} vibe. Unclaimed at midnight = lost.",
    contractHintRow2:"Framework contract: one contract per day, progress whatever shop type is running (shelf revenue), reward +{vibe} vibe. Unclaimed at midnight = lost.",
    challengeObjectiveGold:"Goal: 10x the Gold goal of the chosen item #10 (minimum 200x your best peak), with no hoarding bonus",
    challengeGoldNeedGold:"Item #10 of a type in its Gold Signature version is required",
    challengeUnlockedToast:"🏅 New challenge unlocked: {label}! +1 skill point.",
    specChoiceDescGoldChallenge:"🏆 <b>Gold, empty reserve</b>: featuring is mandatory for <b>item #10 in its Gold Signature version</b>. It earns <b>+{bonus}%</b>, others drop to <b>x{malus}</b>. Goal: <b>10x its Gold goal</b> (minimum 200x your best peak), and the <b>hoarding bonus is disabled</b> for the whole challenge (bought nodes active, except Platinum edition). Validating prestige completes the challenge (+1 point), with no other progression gain.",
    contractInfo:"<b>{type}</b> — {name}: <b>{rev} / {target}</b> of revenue today ({pct}%).",
    contractClaim:"Claim +{vibe} vibe",
    contractClaimed:"Contract claimed, see you tomorrow!",
    contractClaimedToast:"📅 Daily contract complete: +{vibe} vibe!",
    clickDisabled:"🏅 No-click challenge: neither the facade nor the amount earns anything",
    bazarLabel:"Bazaar",
    specChoiceDescBazar:"🧺 <b>Bargain Bazaar</b>: the 10 cheapest items from all 5 types, each keeping its already-unlocked Signature/Gold bonus. Feature one product: it will be worth <b>+{bonus}%</b>, the others drop to <b>x{malus}</b>. Reach the adapted revenue goal and validate prestige to complete the challenge (+1 skill point) — <b>no Signature is credited, no vibe, no franchise shop: just the point</b>. Without a featured product, validation is impossible.",
    specChoiceDescBazarEarly:"🧺 <b>Bargain Bazaar</b>: the 10 cheapest items from all 5 types, each keeping its already-unlocked Signature bonus. Feature one product: it will be worth <b>+{bonus}%</b>, the others drop to <b>x{malus}</b>. Reach the adapted revenue goal and validate prestige to complete the challenge (+1 skill point) — <b>no Signature is credited, no vibe, no franchise shop: just the point</b>. Without a featured product, validation is impossible.",
    noSpecDescChallenge:"No validation possible, challenge not completed — and no progression gains",
    specActiveBazar:"🎯 Featured product <b>{name}</b>: +{bonus}% on this product, x{malus} on the others. Revenue goal: <b>{rev} / {target}</b> ({pct}%). In the bazaar, no Signature is credited, no vibe, no franchise shop: validating prestige completes the challenge (+1 point), nothing else.",
    specNoneBazar:"Bazaar franchise <b>without a featured product</b>: no validation possible, the challenge will not be completed, and this franchise will earn no progression. Soft-reset or relaunch to choose a featured product again, still in the challenge.",
    validateBtnBazar:"🧺 Validate prestige: Bazaar challenge complete (+1 point, no other gain)",
    validateBtnBazarPlain:"🧺 Validate prestige (no gain: challenge franchise)",
    relaunchLockedBazarChallenge:"Concrete condition: own at least 1 #2 bazaar item (bottom row). Relaunching will earn no vibe and no franchise shop: this is a challenge franchise.",
    newFranchiseAfterBazar:"🧺 Bazaar done! New franchise",
    specChoiceDescChallenge:"🏅 <b>Challenge franchise</b>: feature one product, it will be worth <b>+{bonus}%</b>, the others drop to <b>x{malus}</b> during this franchise. Your already-unlocked Signature/Gold bonuses apply and every item is offered, but <b>no variant is there to earn</b>: reach the revenue goal and validate prestige for the <b>challenge point</b>, with no Signature, no vibe and no franchise shop. Without a featured product, validation is impossible.",
    specChoiceDescChallengeEarly:"🏅 <b>Challenge franchise</b>: feature one product, it will be worth <b>+{bonus}%</b>, the others drop to <b>x{malus}</b> during this franchise. Your already-unlocked Signature bonuses apply and every item is offered, but <b>no variant is there to earn</b>: reach the revenue goal and validate prestige for the <b>challenge point</b>, with no Signature, no vibe and no franchise shop. Without a featured product, validation is impossible.",
    specActiveChallenge:"🎯 Featured product <b>{name}</b>: +{bonus}% on this product, x{malus} on the others. Revenue goal: <b>{rev} / {target}</b> ({pct}%). Challenge franchise: no variant to earn, validating prestige earns the challenge point, nothing else.",
    specActiveChallengeAbandoned:"🎯 Featured product <b>{name}</b>: +{bonus}% on this product, x{malus} on the others. Revenue goal: <b>{rev} / {target}</b> ({pct}%). Challenge abandoned: this franchise will earn no progression, even if you validate.",
    specNoneChallenge:"Challenge franchise <b>without a featured product</b>: no validation possible, the challenge will not be completed, and this franchise will earn no progression. Soft-reset or relaunch to choose a featured product again, still in the challenge.",
    validateBtnChallenge:"🏅 Validate prestige: challenge complete (+1 point, no other gain)",
    validateBtnChallengePlain:"🏅 Validate prestige (no gain: challenge franchise)",
    relaunchInfoChallenge:"Relaunching resets stock to zero and starts a <b>new franchise under the same challenge</b>, same type, <b>with no gain at all</b>: +0 vibe, +0 franchise shop. Constraint and timer are kept, the challenge can still be completed for the point.",
    relaunchAbandonChallenge:" <b>Careful</b>: relaunching now abandons the current featured product, with no point — the challenge itself continues.",
    relaunchLockedChallenge:"Concrete condition: own at least 1 unit of the last item ({top}). Relaunching will earn no vibe and no franchise shop: this is a challenge franchise.",
    relaunchConfirmChallenge:"Relaunching starts a new franchise under the same challenge ({label}), same type, with no gain at all: constraint and timer kept, featured product to choose again. Continue?",
    relaunchConfirmChallengeLegacy:"Relaunching ends this challenge franchise, with no point and no progression gains. Continue?",
    relaunchInfoChallengeLegacy:"Relaunching resets stock to zero and ends this challenge franchise <b>with no gain at all</b>: +0 vibe, +0 franchise shop. The next franchise will be normal.",
    softResetConfirmChallenge:"Soft reset: restart this franchise with no bonus? The challenge continues: constraint and timer are kept, featured product to choose again, no progression gains.",
    challengeRunAbandonedInfo:"🏅 Challenge abandoned: this franchise stays a challenge franchise until it ends — no progression gains (no Signature, vibe, franchise, contract or goal), even if you validate prestige.",
    contractFrozenChallenge:" <b>Frozen during this challenge franchise</b>: the contract does not progress and cannot be claimed before the franchise ends.",
    contractClaimBlocked:"Contract blocked during the challenge franchise",
    contractBlockedChallenge:"📅 Contract blocked during a challenge franchise: claim it after the franchise, if it is still valid today.",
    newFranchiseAfterChallenge:"🏅 Challenge done! New franchise",
    newFranchiseAfterChallengeRelaunch:"Challenge franchise over, no gain. New franchise",
    newFranchiseChallengeRelaunch:"🏅 New franchise, same challenge: {label} — choose your featured product again",
    node_rev_global:"+{v}% global production",
    node_rev_click:"click x{v}",
    node_rev_paliers:"revenue milestones x{v} instead of x2",
    node_fr_vibe:"relaunch vibe gain +{v}%",
    node_fr_revenu:"franchise income x{v}",
    node_fr_depart:"franchise starts with €1,000",
    node_sig_prix:"Signature versions x{v} instead of x4, Gold Signature x{g} instead of x12",
    node_sig_prixEarly:"Signature versions x{v} instead of x4",
    node_sig_malus:"other products x{v} instead of x{base} while a product is featured",
    node_sig_objectif:"featured product revenue goal -30%",
    node_row2_offline:"offline gains at 100%, 24 h cap (outside challenge franchises)",
    node_row2_contract:"daily contract: vibe x10, progress whatever type is running (outside challenge franchises)",
    node_row2_objective:"25% of other shelves' revenue counts toward the featured product goal (outside challenge franchises)",
    node_row2_franchise:"each franchise shop counts double",
    node_row2_gold:"Gold goal -75% (outside the Gold, empty reserve challenge), featured-product penalty removed (others x1)",
    node_row2_click:"clicking earns 50% of production per second"
  }
};

// Noms anglais des types et des 50 articles (le français vit dans data.js).
const TYPE_LABELS_EN = {
  quincaillerie:"Hardware", epicerie:"Grocery", boulangerie:"Bakery",
  maison:"Home", hypermarche:"Hypermarket",
  fleuriste:"Florist", librairie:"Bookshop", jouets:"Toy store",
  animalerie:"Pet shop", electronique:"Electronics"
};
const ITEM_NAMES_EN = {
  quincaillerie:["Nails","Hammer","Screwdriver","Bucket","Ruler","Wrench","Safety goggles","Toolbox","Ladder","Power saw"],
  epicerie:["Market apples","Fresh milk","Aged cheese","Coffee beans","Local honey","Homemade jam","Olive oil","Fine chocolate","Rare spices","Black truffle"],
  boulangerie:["French baguette","Butter croissant","Chocolate croissant","Brioche loaf","Lemon tart","Chocolate eclair","French macarons","Homemade cake","Wedding cake","Golden croissant"],
  maison:["Scented candle","Green plant","Soft cushion","Soft lamp","Designer chair","Oak table","Cosy sofa","Bookshelf","Upright piano","Veranda"],
  hypermarche:["Shopping cart","Deal of the day","Fresh aisle","Appliances","Toys","Clothing","Drive-through","Shopping arcade","Giant warehouse","Hyper-drive"],
  fleuriste:["Seeds","Bouquet of the day","Red roses","Tulips","Sunflowers","Orchid","Flower crown","Vertical garden","Tropical greenhouse","Eternal flower"],
  librairie:["Magazine","Paperback novel","Comic book","Illustrated atlas","Bound collection","Rare manuscript","Limited edition","Private library","Secret archive","Golden book"],
  jouets:["Spinning top","Plush toy","Model train","Board game","Brick castle","Remote-control robot","Mini merry-go-round","Amusement park","Toy factory","Giant plush"],
  animalerie:["Bird seed","Goldfish","Hamster","Budgerigar","Pedigree cat","Pedigree dog","Reef aquarium","Tropical aviary","Animal shelter","Unicorn"],
  electronique:["USB cable","Headphones","Pro controller","Retro console","Gaming PC","VR headset","Arcade cabinet","Esports arena","Game studio","Console of the future"]
};
const GOALS_EN = {
  rayon25:["Own 10 units of the first item (first x2 milestone)","+10% global production"],
  complete:["Stock at least 1 unit of every item","+10% global production"],
  relaunch1:["Relaunch a first shop","clicks are worth 15% of production/s instead of 10%"],
  types3:["Relaunch in 3 different shop types","+15% global production"],
  stock100:["Own 100 units of a single item","costs -5%"],
  franchise5:["Open 5 franchise shops","franchise: 0.3% of peak/s per shop instead of 0.2%"],
  signature1:["Unlock a first Signature product","+10% global production"],
  spec1:["Master a shop type (10/10 Signature products)","+15% global production"],
  allMastered:["Master all 5 shop types (50 Signature products)","reveals the skill tree"],
  upgraded1:["Master an upgraded shop (10/10 Signature products)","+15% global production"],
  allUpgradedMastered:["Master all 5 upgraded shops (50 Signature products)","+25% global production"]
};
const NODES_EN = {
  rev_global:["Revenue","Bright sign"], rev_click:["Revenue","Attractive window"],
  rev_paliers:["Revenue","Full shelves"], fr_vibe:["Franchise","Reputation"],
  fr_revenu:["Franchise","Dense network"], fr_depart:["Franchise","Initial capital"],
  sig_prix:["Signature","Limited edition"], sig_malus:["Signature","Softened penalty"],
  sig_objectif:["Signature","Loyal customers"],
  row2_offline:["Offline","Autonomous shop"], row2_contract:["Contract","Framework contract"],
  row2_objective:["Signature","Shared goal"], row2_franchise:["Franchise","Doubled franchise"],
  row2_gold:["Signature","Platinum edition"], row2_click:["Revenue","Cash register"]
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
// Anti-spoil Réglages (v3.16.4, demande d'Alexandre) : les listes
// « gardés » des resets sont construites dynamiquement selon les
// révélations — Or (goldRevealed, v3.12), défis (challengesVisible,
// v3.11 : section apparue à la 1re maîtrise ou défi hérité) et arbre
// (treeVisible) ne sont nommés qu'une fois connus du joueur. Une
// seule liste par reset, pas de variantes multipliées par axe.
function keptList(items){
  const list=items.filter(Boolean);
  if(list.length<2) return list.join("");
  const and=lang()==="en" ? " and " : " et ";
  return list.slice(0,-1).join(", ")+and+list[list.length-1];
}
function goldKnown(){ return typeof goldRevealed==="function" && goldRevealed(); }
function challengesKnown(){
  return typeof challengesVisible==="function" && challengesVisible();
}
function treeKnown(){ return typeof treeVisible==="function" && treeVisible(); }
function upgradedKnown(){
  return typeof anyUpgradeUnlocked==="function" && anyUpgradeUnlocked();
}
function softKept(){
  return keptList([t("keepFranchise"), t("keepVibe"), t("keepSignatures"),
    upgradedKnown() && t("keepUpgraded"),
    goldKnown() && t("keepGold"),
    challengesKnown() && t("keepChallenges"),
    treeKnown() && t("keepTree")]);
}
function hardKept(){
  return keptList([t("keepSignatures"),
    upgradedKnown() && t("keepUpgraded"),
    goldKnown() && t("keepGold"),
    challengesKnown() && t("keepChallenges"),
    t("keepGoals"),
    treeKnown() && t("keepTree")]);
}
function softResetBtnText(){ return t("softResetBtn",{kept:softKept()}); }
function hardResetBtnText(){ return t("hardResetBtn",{kept:hardKept()}); }
function settingsHintText(){
  return t("settingsHint",{kept:keptList([t("keepSignatures"),
    t("keepGoals"), treeKnown() && t("keepTreeFull")])});
}
function softResetConfirmText(){
  const kept=keptList([t("keepFranchise"), t("keepVibe"),
    t("keepSignatures"), treeKnown() && t("keepTree")]);
  return t("softResetConfirm",{kept:kept.charAt(0).toUpperCase()+kept.slice(1)});
}
function hardResetConfirmText(){
  let text=t("hardResetConfirm",{kept:keptList([t("keepSignatures"),
    t("keepGoals"), treeKnown() && t("keepTreeFull")])});
  // Avertissement v3.17.2 : sous verrou avec des Signatures en jeu,
  // changer de type au re-choix les fera perdre — dit AVANT le
  // point de non-retour, avec le nombre exact. Aucun système caché
  // n'est nommé (anti-spoil v3.16.4) : seules les Signatures, déjà
  // connues du joueur, sont mentionnées.
  const loss=(typeof hardResetLoss==="function") ? hardResetLoss() : null;
  if(loss) text+=t("hardResetLossWarning",
    {n:loss.n, type:typeLabel(loss.type)});
  return text;
}
function challengeAbandonConfirmText(ch){
  // Abandon de défi (v3.17.3) : la confirmation annonce le reset dur
  // forcé et ses conséquences exactes en réutilisant le texte du
  // reset dur des Réglages (perte franchise/vibe/pic, éléments
  // gardés selon les révélations, re-choix du type, avertissement
  // de perte de Signatures sous verrou) — anti-spoil inchangé.
  return t("challengeAbandonConfirm",{label:challengeText(ch)[0]})
    +hardResetConfirmText();
}
function challengeSameFranchiseConfirmText(ch,action){
  // Contrainte « même franchise » (v3.17.5) : relance ou reset doux
  // pendant un défi facile = défi perdu + reset dur forcé. Même
  // confirmation complète que l'abandon : conséquences exactes du
  // reset dur réutilisées (perte franchise/vibe/pic, éléments
  // gardés, re-choix du type, perte de Signatures sous verrou).
  return t("challengeSameFranchiseConfirm",
    {label:challengeText(ch)[0], action:action})
    +hardResetConfirmText();
}
function wipeConfirm2Text(){
  // Accord FR : « signatures comprises » sans l'arbre,
  // « signatures et arbre de compétences compris » avec.
  const kept=treeKnown()
    ? keptList([t("keepSignatures"), t("keepTreeFull")])
      +(lang()==="en" ? "" : " compris")
    : t("keepSignatures")+(lang()==="en" ? "" : " comprises");
  return t("wipeConfirm2",{kept:kept});
}
function masteriesHintText(){
  // v3.19 : dès qu'une boutique améliorée est débloquée, le texte
  // de fin suit les compteurs réels (60 à 100) ; avant, aucun
  // spoil. Sinon trois états : avant l'Or (Early), Or connu mais
  // arbre caché (Mid), arbre révélé (texte complet).
  if(upgradedKnown())
    return t("masteriesHintUpgraded",{total:premiumTotal()});
  if(!goldKnown()) return t("masteriesHintEarly");
  return t(treeKnown() ? "masteriesHint" : "masteriesHintMid");
}
function typeLabel(type){
  if(type==="bazar") return t("bazarLabel");
  return lang()==="en" ? TYPE_LABELS_EN[type] : TYPES[type].label;
}
function itemName(type,i){
  // Bazar (v3.15) : le nom est celui de l'article d'origine.
  if(type==="bazar"){ const o=BAZAR_ITEMS[i]; return itemName(o.type,o.rank); }
  return lang()==="en" ? ITEM_NAMES_EN[type][i] : TYPES[type].items[i][0];
}
function goalText(g){
  const base = lang()==="en" ? GOALS_EN[g.id] : [g.label,g.bonus];
  // Anti-spoil (v3.16.3, décision d'Alexandre) : l'objectif des
  // 5 maîtrises ne nomme pas l'arbre de compétences tant qu'il
  // n'est pas révélé ; bonus mystère avant, texte complet après.
  if(g.id==="allMastered" && !treeVisible())
    return [base[0], "???"];
  return base;
}
function nodeText(n){ return lang()==="en" ? NODES_EN[n.id] : [n.branch,n.label]; }
const CHALLENGES_EN = {
  no_click:["No click","Neither the facade nor the amount earns anything: shelves only. Stay in the same franchise: relaunching or soft-resetting loses the challenge."],
  mono:["Single product","Purchases limited to the featured product. Stay in the same franchise: relaunching or soft-resetting loses the challenge."],
  malus_extreme:["Extreme penalty","Other products drop to x0.05 while a product is featured."],
  hyper_no_franchise:["Hypermarket, no franchise","Imposed type, franchise income at zero."],
  bakery_express:["Express bakery","Imposed type: validate prestige in under 10 minutes."],
  no_signature:["No Signature","Signature and Gold bonuses are disabled."],
  no_milestones:["No milestones","The x2 milestone bonuses are disabled. Stay in the same franchise: relaunching or soft-resetting loses the challenge."],
  no_vibe:["No vibe","Accumulated vibe does not count during this run."],
  no_top:["Small items","Buying the last shelf item is forbidden."],
  double_objective:["Doubled goal","The featured product revenue goal is doubled."],
  bazar:["Bargain Bazaar","Imposed assortment: the 10 cheapest items from all 5 types. Your already-unlocked Signatures apply, but no new one to earn, and no other progression: just the point."],
  gold_no_hoard:["Gold, empty reserve","Gold featuring is mandatory for item #10: it must already be in its Gold Signature version. Goal: 10x its Gold goal, at least 200x your best production peak. The hoarding bonus (unspent points) is disabled for the whole challenge; bought nodes stay active, except Platinum edition. No progression gain: just the point."]
};
function challengeText(c){
  const txt = lang()==="en" ? CHALLENGES_EN[c.id] : [c.label,c.desc];
  // Anti-spoil Or (v3.12) : « Sans Signature » ne mentionne l'Or qu'une
  // fois la mécanique révélée (première maîtrise).
  if(c.id==="no_signature" && typeof goldRevealed==="function" && !goldRevealed())
    return [txt[0], lang()==="en" ? "Signature bonuses are disabled."
                                   : "Les bonus Signature sont désactivés."];
  return txt;
}
