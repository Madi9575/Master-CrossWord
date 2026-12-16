import type { DictionaryLang } from '../data/dictionaries';
import type { DifficultyModeId } from '../engine/gameLogic';
import type { AppTheme } from '../utils/storage';

export interface UiStrings {
  // Brand & Splash
  tagline: string;
  loading: string;
  loadingGrids: string;
  // Tabs
  tabPlay: string;
  tabDaily: string;
  tabProfile: string;
  // Home & Journey Path
  chapter: string;
  chapterThemes: string[];
  puzzle: string;
  play: string;
  continue: string;
  replay: string;
  startBubble: string;
  resumeBubble: string;
  levelShort: string;
  levelsCompleted: string;
  chapterChest: string;
  chestReady: string;
  chestOpened: string;
  chestLocked: string;
  chestRewardTitle: string;
  chestRewardSub: string;
  jumpToCurrent: string;
  dayShort: string;
  dailyChallenge: string;
  dailyDone: string;
  dailyReward: string;
  shop: string;
  shopSub: string;
  wordbook: string;
  wordbookShort: string;
  leaderboard: string;
  worldRank: string;
  boosters: string;
  doubleArmed: string;
  shieldArmed: string;
  radarArmed: string;
  // Game
  you: string;
  vs: string;
  bag: string;
  words: string;
  wordsCap: string;
  submit: string;
  pass: string;
  exchange: string;
  recall: string;
  wordBtn: string;
  hint: string;
  clueAria: string;
  prevClue: string;
  nextClue: string;
  tapClueHint: string;
  tapScoreHint: string;
  lastTurnTitle: string;
  noTurnYet: string;
  thinking: string;
  hintPlaced: string; // e.g. "Indice placé : lettre {letter}"
  rackRenewed: string;
  lettersShuffled: string;
  wordRevealed: string; // "Mot « {word} » révélé (+{pts} pts)"
  aiTurnNote: string; // "Au tour de {name}"
  goodJob: string;
  superb: string;
  brilliant: string;
  masterful: string;
  exceptional: string;
  keepGoing: string;
  letterSingular: string;
  letterPlural: string;
  letterShort: string;
  missedSingular: string;
  missedPlural: string;
  streakLabel: string;
  bonusStarLabel: string;
  fullRack: string;
  fullRackShort: string;
  doubleBoostLabel: string;
  shieldBlocked: string;
  // Modals & Victory
  victory: string;
  victoryExcl: string;
  draw: string;
  boardDone: string;
  aiWins: string;
  victorySub: string;
  drawSub: string;
  lossSub: string;
  winToUnlockNote: string;
  winStreakNote: string; // "{n} victoires de suite — continuez !"
  streakBadge: string; // "{n} de suite"
  dailyValidated: string;
  finalScore: string;
  nextGrid: string;
  home: string;
  close: string;
  bestTurn: string;
  fullRacks: string;
  patienceTitle: string;
  patienceQuotes: [string, string, string];
  letAiPlay: string;
  backToTurn: string;
  // Celebration Unlock
  congrats: string;
  newGradeTitle: string;
  newAchievementTitle: string;
  viewRewards: string;
  keepPlaying: string;
  // Daily Calendar
  prevMonth: string;
  nextMonth: string;
  weekdays: [string, string, string, string, string, string, string];
  // Profile
  profile: string;
  settings: string;
  back: string;
  backToProfile: string;
  syncedAccount: string;
  signInShort: string;
  statGrids: string;
  statWordsLearned: string;
  statVictories: string;
  trophyCabinet: string;
  trophySub: string;
  cupsYear: string; // "12 Coupes {year}"
  distinctions: string;
  earned: string;
  achievements: string;
  unlockedCount: string;
  unlockedSection: string;
  inProgressSection: string;
  wordbookCollected: string;
  wordbookSubtitle: string;
  wordbookEmptyTitle: string;
  wordbookEmptyDesc: string;
  wordSavedSingular: string; // "{n} mot enregistré"
  wordSavedPlural: string; // "{n} mots enregistrés"
  dictionaries: string;
  dictionariesNote: string;
  settingsAndThemes: string;
  rules: string;
  installApp: string;
  installAppLong: string;
  upgradePlus: string;
  plusActive: string;
  // Settings
  difficultySection: string;
  twoModes: string;
  tierLabels: Record<'Facile' | 'Difficile' | 'Expert', string>;
  difficultyModes: Record<DifficultyModeId, { label: string; shortLabel: string; description: string }>;
  difficultyNote: string;
  themeSection: string;
  themes: Record<AppTheme, { label: string; desc: string }>;
  gameModeSection: string;
  duelMode: string;
  duelDesc: string;
  soloMode: string;
  soloDesc: string;
  subscriptionSection: string;
  freePlan: string;
  activeBadge: string;
  goPlusBtn: string;
  revertFree: string;
  freeStockSummary: string; // "{h} indices · {w} mots · {s} échanges"
  audioSection: string;
  sounds: string;
  haptics: string;
  reactions: string;
  reactionsDesc: string;
  helpSection: string;
  accountSection: string;
  guestMode: string;
  signInAccount: string;
  signOut: string;
  // Leaderboard
  lbTitle: string;
  lbWorld: string;
  lbCountry: string;
  lbWeekly: string;
  lbYou: string;
  winsPlural: string;
  // Onboarding (step 2 localized)
  onbHeadline: string;
  onbSub: string;
  onbUsername: string;
  onbUsernamePlaceholder: string;
  onbEmail: string;
  onbEmailPlaceholder: string;
  onbCountry: string;
  onbCreateBtn: string;
  onbGuestBtn: string;
  onbAccountNote: string;
  // Grades
  grades: [string, string, string, string, string, string, string, string];
  gradeOf: string;
  xpBefore: string;
  maxGrade: string;
  // Shop
  shopTabBoosters: string;
  shopTabPacks: string;
  shopTabCoins: string;
  shopCoinsAria: string;
  inStock: string;
  armed: string;
  armedCheck: string;
  arm: string;
  scoreX2Short: string;
  shieldShort: string;
  radarShort: string;
  shopItems: {
    hints_3: { title: string; desc: string };
    shuffles_3: { title: string; desc: string };
    words_2: { title: string; desc: string };
    double_points: { title: string; desc: string };
    no_penalty_shield: { title: string; desc: string };
    bonus_radar: { title: string; desc: string };
    strategist_pack: { title: string; desc: string; badge: string };
    grandmaster_pack: { title: string; desc: string; badge: string };
  };
  unlockForCoins: string; // "Débloquer pour {cost} pièces"
  earnCoinsAd: string;
  upgradePlusUnlimited: string;
  coinsLabel: string;
  // Reward Gate & Ad
  gateHintTitle: string;
  gateHintDesc: string;
  gateWordTitle: string;
  gateWordDesc: string;
  gateSwapTitle: string;
  gateSwapDesc: string;
  watchAdFree: string;
  buyInShop: string;
  goToPlus: string;
  adBadge: string;
  adClaim: string;
  adCancel: string;
  adReady: string;
  adPlaying: string;
  adCoinsUnlocked: string;
  adHintUnlocked: string;
  adWordUnlocked: string;
  adSwapUnlocked: string;
  adWaitSeconds: string; // "Récompense accordée dans {n} s."
  adClaimCoinsBtn: string;
  adUseHintBtn: string;
  adRevealWordBtn: string;
  adSwapLettersBtn: string;
  adPleaseWait: string; // "Patientez {n} s…"
  // Subscription Modal
  plusSubtitle: string;
  plusBenefits: [string, string, string, string];
  planAnnual: string;
  planAnnualSub: string;
  planMonthly: string;
  planMonthlySub: string;
  planSaveBadge: string;
  plusCta: string;
  plusSecure: string;
  plusCancelAnytime: string;
  // Rules Modal
  rulesTitle: string;
  rulesSteps: { title: string; body: string }[];
  rulesGotIt: string;
  // Install Modal
  installTitle: string;
  installIntro: string;
  installNow: string;
  installIosTitle: string;
  installIosStep1Before: string;
  installIosShare: string;
  installIosStep1After: string;
  installIosStep2: string;
  installAndroidTitle: string;
  installAndroidStep1: string;
  installAndroidStep2: string;
  // Distinctions (12)
  distinctionItems: {
    firstWin: { title: string; desc: string };
    solarStreak: { title: string; desc: string };
    undefeated: { title: string; desc: string };
    precisionStreak: { title: string; desc: string };
    surgeon: { title: string; desc: string };
    starHunter: { title: string; desc: string };
    goldenHand: { title: string; desc: string };
    grandLexicon: { title: string; desc: string };
    polyglot: { title: string; desc: string };
    dailyHero: { title: string; desc: string };
    marathoner: { title: string; desc: string };
    legend: { title: string; desc: string };
  };
  // Achievements (10)
  achievementItems: Record<string, { title: string; desc: string }>;
}

const FR: UiStrings = {
  tagline: 'Mots fléchés tactiques',
  loading: 'Chargement…',
  loadingGrids: 'Préparation de vos grilles…',
  tabPlay: 'Jouer',
  tabDaily: 'Quotidien',
  tabProfile: 'Profil',
  chapter: 'Chapitre',
  chapterThemes: [
    'Jardin des Lettres',
    'Sentier Botanique',
    'Clairière d’Émeraude',
    'Vallée des Mots',
    'Crête des Érudits',
    'Sanctuaire Doré',
    'Bastion des Stratèges',
    'Sommet des Maîtres',
  ],
  puzzle: 'Casse-tête',
  play: 'Jouer',
  continue: 'Continuer',
  replay: 'Rejouer',
  startBubble: 'JOUER',
  resumeBubble: 'REPRENDRE',
  levelShort: 'Niv.',
  levelsCompleted: 'étapes',
  chapterChest: 'Coffre du chapitre',
  chestReady: 'Ouvrir !',
  chestOpened: 'Ouvert',
  chestLocked: 'Coffre bonus',
  chestRewardTitle: 'Coffre du Chapitre {n}',
  chestRewardSub: 'Toutes les étapes du chapitre sont réussies ! +1 Indice offert.',
  jumpToCurrent: 'Étape actuelle',
  dayShort: 'j',
  dailyChallenge: 'Défi du jour',
  dailyDone: 'Défi validé (+50 pièces)',
  dailyReward: 'Récompense : +50 pièces',
  shop: 'Boutique',
  shopSub: 'Indices, Bouclier & ×2',
  wordbook: 'Carnet de mots',
  wordbookShort: 'Carnet',
  leaderboard: 'Classement',
  worldRank: 'Rang mondial',
  boosters: 'Boosters',
  doubleArmed: 'Booster Score ×2 armé !',
  shieldArmed: 'Bouclier Zéro Pénalité armé !',
  radarArmed: 'Radar Bonus ★ (+2 cases) armé !',
  you: 'Vous',
  vs: 'vs',
  bag: 'Sac',
  words: 'mots',
  wordsCap: 'Mots',
  submit: 'Valider',
  pass: 'Passer',
  exchange: 'Échanger',
  recall: 'Rappel',
  wordBtn: 'Mot',
  hint: 'Indice',
  clueAria: 'Indice',
  prevClue: 'Indice précédent',
  nextClue: 'Indice suivant',
  tapClueHint: 'Touchez une case d’indice',
  tapScoreHint: 'Touchez le score pour voir le détail du tour',
  lastTurnTitle: 'Détail du dernier tour',
  noTurnYet: 'Aucun tour validé pour le moment.',
  thinking: 'réfléchit…',
  hintPlaced: 'Indice placé : lettre {letter}',
  rackRenewed: 'Chevalet renouvelé',
  lettersShuffled: 'Lettres mélangées',
  wordRevealed: 'Mot « {word} » révélé (+{pts} pts)',
  aiTurnNote: 'Au tour de {name}',
  goodJob: 'Bien joué',
  superb: 'Superbe',
  brilliant: 'Brillant',
  masterful: 'Magistral',
  exceptional: 'Exceptionnel',
  keepGoing: 'Continuez sur cette lancée',
  letterSingular: 'lettre',
  letterPlural: 'lettres',
  letterShort: 'L',
  missedSingular: 'ratée',
  missedPlural: 'ratées',
  streakLabel: 'Série',
  bonusStarLabel: 'Bonus ★',
  fullRack: 'Main pleine +5',
  fullRackShort: 'Main pleine',
  doubleBoostLabel: 'Score ×2',
  shieldBlocked: 'Bouclier actif (0 pénalité)',
  victory: 'Victoire',
  victoryExcl: 'Victoire !',
  draw: 'Égalité',
  boardDone: 'Grille terminée',
  aiWins: '{name} l’emporte',
  victorySub: 'Tous les mots ont été complétés avec brio.',
  drawSub: 'Match nul ! Vous débloquez l’étape suivante.',
  lossSub: 'Belle partie, prenez votre revanche pour avancer.',
  winToUnlockNote: 'Battez {name} (ou faites égalité) pour débloquer l’étape suivante.',
  winStreakNote: '{n} victoires de suite — continuez sur cette lancée !',
  streakBadge: '{n} de suite',
  dailyValidated: 'Défi validé',
  finalScore: 'Score final',
  nextGrid: 'Grille suivante',
  home: 'Accueil',
  close: 'Fermer',
  bestTurn: 'Meilleur tour',
  fullRacks: 'Mains pleines',
  patienceTitle: 'La patience paie toujours',
  patienceQuotes: [
    'Prendre du recul révèle souvent la meilleure ouverture au tour suivant.',
    'Savoir passer son tour est une vraie stratégie. Laissez de nouvelles lettres éclairer la grille.',
    'Chaque lettre posée par l’adversaire vous rapproche de votre prochain combo gagnant.',
  ],
  letAiPlay: 'Laisser jouer {name}',
  backToTurn: 'Revenir à mon tour',
  congrats: 'Félicitations !',
  newGradeTitle: 'Nouveau Grade atteint',
  newAchievementTitle: 'Réussite débloquée',
  viewRewards: 'Voir mes récompenses',
  keepPlaying: 'Continuer à jouer',
  prevMonth: 'Mois précédent',
  nextMonth: 'Mois suivant',
  weekdays: ['L', 'Ma', 'Me', 'J', 'V', 'S', 'D'],
  profile: 'Profil',
  settings: 'Paramètres',
  back: 'Retour',
  backToProfile: 'Retour au profil',
  syncedAccount: 'Compte synchronisé',
  signInShort: 'Connexion',
  statGrids: 'Grilles',
  statWordsLearned: 'Mots appris',
  statVictories: 'Victoires',
  trophyCabinet: 'Vitrine des coupes',
  trophySub: '12 coupes mensuelles et distinctions',
  cupsYear: '12 Coupes {year}',
  distinctions: 'Distinctions',
  earned: 'Obtenue',
  achievements: 'Réussites',
  unlockedCount: 'débloquées',
  unlockedSection: 'Débloquées',
  inProgressSection: 'En progression',
  wordbookCollected: 'Mots collectionnés',
  wordbookSubtitle: 'Votre lexique multilingue',
  wordbookEmptyTitle: 'Aucun mot enregistré',
  wordbookEmptyDesc: 'Complétez des mots sur la grille pour les retrouver ici.',
  wordSavedSingular: '{n} mot enregistré',
  wordSavedPlural: '{n} mots enregistrés',
  dictionaries: 'Dictionnaires',
  dictionariesNote: 'Plus de 11 700 mots réels chargés localement dans les 5 langues pour renouveler vos grilles sans répétition.',
  settingsAndThemes: 'Paramètres & Thèmes',
  rules: 'Règles & Bonus',
  installApp: 'Installer sur téléphone',
  installAppLong: 'Installer sur iPhone / Android',
  upgradePlus: 'Passer à Plus (Sans pub)',
  plusActive: 'Master CrossWord Plus actif',
  difficultySection: 'Niveau de difficulté (6 modes)',
  twoModes: '2 modes',
  tierLabels: { Facile: 'Facile', Difficile: 'Difficile', Expert: 'Expert' },
  difficultyModes: {
    facile_1: {
      label: 'Facile — Détente',
      shortLabel: 'Facile I',
      description: 'Grilles accessibles, 3 lettres offertes au départ et adversaire calme.',
    },
    facile_2: {
      label: 'Facile — Classique',
      shortLabel: 'Facile II',
      description: 'Grilles accessibles, 2 lettres au départ et adversaire équilibré.',
    },
    difficile_1: {
      label: 'Difficile — Tactique',
      shortLabel: 'Difficile I',
      description: 'Grilles plus denses, 2 lettres au départ et adversaire stratège.',
    },
    difficile_2: {
      label: 'Difficile — Avancé',
      shortLabel: 'Difficile II',
      description: 'Grilles soutenues, 1 lettre au départ et adversaire offensif.',
    },
    expert_1: {
      label: 'Expert — Maître',
      shortLabel: 'Expert I',
      description: 'Grandes grilles, 1 lettre au départ et adversaire très opportuniste.',
    },
    expert_2: {
      label: 'Expert — Grand Maître',
      shortLabel: 'Expert II',
      description: 'Grille entièrement vierge (0 lettre offerte) face à un adversaire redoutable.',
    },
  },
  difficultyNote: 'Ce choix reste définitif pour toutes vos parties jusqu’à ce que vous le modifiiez ici.',
  themeSection: 'Ambiance & Confort visuel',
  themes: {
    ivoire: { label: 'Papier Ivoire', desc: 'Doux et chaleureux' },
    brume: { label: 'Brume Nordique', desc: 'Frais et équilibré' },
    nuit: { label: 'Nuit Sereine', desc: 'Sombre anti-reflet' },
  },
  gameModeSection: 'Mode de partie',
  duelMode: 'Duel contre l’IA',
  duelDesc: 'Tour par tour face à l’adversaire',
  soloMode: 'Mode Solo',
  soloDesc: 'Complétez chaque grille à votre rythme',
  subscriptionSection: 'Abonnement Master CrossWord Plus',
  freePlan: 'Formule Gratuite',
  activeBadge: 'Actif',
  goPlusBtn: 'Passer Plus',
  revertFree: 'Revenir à la version gratuite',
  freeStockSummary: '{h} indices · {w} mot(s) · {s} échange(s)',
  audioSection: 'Audio & Sensations',
  sounds: 'Effets sonores',
  haptics: 'Vibrations tactiles',
  reactions: 'Réactions animées',
  reactionsDesc: 'Messages de combos et séries',
  helpSection: 'Aide & Application',
  accountSection: 'Compte & Classement',
  guestMode: 'Mode visiteur',
  signInAccount: 'Se connecter / Créer un compte',
  signOut: 'Changer',
  lbTitle: 'Classement Mondial',
  lbWorld: 'Monde',
  lbCountry: 'Mon pays',
  lbWeekly: 'Semaine',
  lbYou: 'Vous',
  winsPlural: 'victoires',
  onbHeadline: 'Prêt à devenir Maître des Mots ?',
  onbSub: 'Créez votre compte pour sauvegarder vos achats, vos coupes et grimper dans le classement mondial.',
  onbUsername: 'Votre pseudo de joueur',
  onbUsernamePlaceholder: 'Ex : AlexMaster',
  onbEmail: 'Adresse e-mail (optionnel)',
  onbEmailPlaceholder: 'vous@exemple.com',
  onbCountry: 'Pays',
  onbCreateBtn: 'Entrer avec mon compte',
  onbGuestBtn: 'Continuer en mode visiteur',
  onbAccountNote: 'Vos abonnements, pièces d’or et boosters sont liés à votre compte.',
  grades: ['Apprenti', 'Curieux', 'Érudit', 'Stratège', 'Virtuose', 'Champion', 'Grand Maître', 'Légende'],
  gradeOf: 'Grade',
  xpBefore: 'XP avant le grade',
  maxGrade: 'Grade maximal atteint !',
  shopTabBoosters: 'Boosters',
  shopTabPacks: 'Coffres',
  shopTabCoins: 'Pièces & Plus',
  shopCoinsAria: 'Boutique et pièces d’or',
  inStock: 'Stock',
  armed: 'Armé !',
  armedCheck: 'Armé ✓',
  arm: 'Activer',
  scoreX2Short: 'Score ×2',
  shieldShort: 'Bouclier',
  radarShort: 'Radar ★',
  shopItems: {
    hints_3: { title: 'Pack 3 Indices', desc: 'Place une lettre exacte sur la grille' },
    shuffles_3: { title: 'Pack 3 Échanges', desc: 'Renouvelle immédiatement vos 5 tuiles' },
    words_2: { title: 'Pack 2 Mots Complets', desc: 'Dévoile un mot entier sur la grille' },
    double_points: { title: 'Booster Score ×2', desc: 'Double tous vos points positifs sur 1 partie' },
    no_penalty_shield: { title: 'Bouclier Zéro Pénalité', desc: 'Protège contre les −1 pt sur 1 partie' },
    bonus_radar: { title: 'Radar Bonus ★ (+2)', desc: 'Ajoute 2 Cases Bonus ★ (+3) sur la grille' },
    strategist_pack: {
      title: 'Coffre Stratège',
      desc: '3 Indices + 3 Échanges + 2 Mots + 1 Score ×2',
      badge: '−40 %',
    },
    grandmaster_pack: {
      title: 'Coffre Grand Maître',
      desc: '8 Indices + 6 Échanges + 5 Mots + 2 ×2 + 2 Boucliers',
      badge: 'Meilleure offre',
    },
  },
  unlockForCoins: 'Débloquer pour {cost} pièces',
  earnCoinsAd: 'Gagner +30 pièces (Pub 5 s)',
  upgradePlusUnlimited: 'Passer à Master CrossWord Plus (∞)',
  coinsLabel: 'pièces',
  gateHintTitle: 'Besoin d’un indice ?',
  gateHintDesc: 'Regardez une courte pub gratuite, achetez un pack avec vos pièces ou passez à Plus.',
  gateWordTitle: 'Révéler un mot entier ?',
  gateWordDesc: 'Dévoilez un mot complet grâce à une courte pub, vos pièces d’or ou l’abonnement Plus.',
  gateSwapTitle: 'Échanger vos lettres ?',
  gateSwapDesc: 'Renouvelez votre chevalet via une courte pub, vos pièces d’or ou l’abonnement Plus.',
  watchAdFree: 'Regarder une publicité (Gratuit)',
  buyInShop: 'Acheter dans la Boutique',
  goToPlus: 'Passer à Master CrossWord Plus',
  adBadge: 'PUBLICITÉ RÉCOMPENSÉE',
  adClaim: 'Récupérer',
  adCancel: 'Annuler',
  adReady: 'Récompense prête',
  adPlaying: 'Publicité en cours…',
  adCoinsUnlocked: '+30 pièces d’or débloquées.',
  adHintUnlocked: 'Votre indice gratuit est débloqué.',
  adWordUnlocked: 'Votre révélation de mot est débloquée.',
  adSwapUnlocked: 'Votre échange de lettres gratuit est débloqué.',
  adWaitSeconds: 'Récompense accordée dans {n} s.',
  adClaimCoinsBtn: 'Récupérer +30 pièces',
  adUseHintBtn: 'Utiliser mon indice',
  adRevealWordBtn: 'Révéler le mot',
  adSwapLettersBtn: 'Échanger mes lettres',
  adPleaseWait: 'Patientez {n} s…',
  plusSubtitle: 'Sans publicité, avec toutes les aides en illimité.',
  plusBenefits: [
    'Indices, Mots et Échanges illimités (∞)',
    'Aucune publicité à l’écran',
    'Accès complet aux 5 grands dictionnaires & 12 coupes',
    'Bonus de pièces d’or augmenté de +50 %',
  ],
  planAnnual: 'Annuel',
  planAnnualSub: 'soit 2,50 € / mois',
  planMonthly: 'Mensuel',
  planMonthlySub: 'sans engagement',
  planSaveBadge: '−50 %',
  plusCta: 'Essai gratuit 7 jours — Activer Plus',
  plusSecure: 'Paiement sécurisé via le Store',
  plusCancelAnytime: 'Sans engagement • Résiliable à tout moment',
  rulesTitle: 'Règles & Comptage exact',
  rulesSteps: [
    {
      title: 'Calcul simple, entier et transparent',
      body: '+1 pt par lettre juste, +la longueur de chaque mot terminé (ex. 5 lettres = +5 pts), +3 pts sur une Case Bonus ★ et +5 pts en Main pleine (5/5). Chaque lettre mal placée retire −1 pt (0 avec le Bouclier).',
    },
    {
      title: 'Bonus de série (sans cumul trompeur)',
      body: 'Enchaînez les tours sans erreur pour gagner un bonus fixe clair : +2 pts (2 tours), +4 pts (3 tours), +6 pts (4+ tours). Si vous armez le booster Score ×2, le total positif du tour est doublé une seule fois — jamais en ×4.',
    },
    {
      title: 'Détail à chaque tour & Parcours',
      body: 'L’équation exacte s’affiche à chaque validation (touchez aussi votre score pour la revoir). En Duel, battez l’IA ou faites égalité pour débloquer l’étape suivante et ouvrir les coffres de chapitre !',
    },
  ],
  rulesGotIt: 'C’est compris',
  installTitle: 'Installer Master CrossWord',
  installIntro: 'Ajoutez Master CrossWord sur votre écran d’accueil pour jouer en plein écran comme une vraie application iOS ou Android, même hors-ligne.',
  installNow: 'Installer maintenant',
  installIosTitle: 'Sur iPhone / iPad (Safari)',
  installIosStep1Before: 'Touchez',
  installIosShare: 'Partager',
  installIosStep1After: 'en bas de l’écran.',
  installIosStep2: 'Choisissez « Sur l’écran d’accueil » puis Ajouter.',
  installAndroidTitle: 'Sur Android (Chrome)',
  installAndroidStep1: 'Touchez le menu ⋮ en haut à droite.',
  installAndroidStep2: 'Choisissez « Installer l’application ».',
  distinctionItems: {
    firstWin: { title: 'Première Victoire', desc: 'Remporter 1 duel' },
    solarStreak: { title: 'Série Solaire', desc: '3 victoires de suite' },
    undefeated: { title: 'Maître Invaincu', desc: 'Remporter 10 duels' },
    precisionStreak: { title: 'Série Précision', desc: 'Série sans faute (3 tours)' },
    surgeon: { title: 'Chirurgien', desc: 'Série sans faute (4 tours)' },
    starHunter: { title: 'Chasseur ★', desc: '5 Cases Bonus ★' },
    goldenHand: { title: 'Main d’Or', desc: '3 Mains pleines' },
    grandLexicon: { title: 'Grand Lexique', desc: '25 mots appris' },
    polyglot: { title: 'Polyglotte', desc: 'Jouer en 2 langues' },
    dailyHero: { title: 'Quotidien', desc: '7 défis quotidiens' },
    marathoner: { title: 'Marathonien', desc: 'Terminer 20 grilles' },
    legend: { title: 'Légende', desc: 'Atteindre le Niveau 10' },
  },
  achievementItems: {
    'first-steps': { title: 'Premiers pas', desc: 'Résoudre 3 casse-tête' },
    'first-daily': { title: 'Premier trophée quotidien', desc: 'Terminer 1 casse-tête quotidien' },
    'letters-100': { title: 'On prend ses repères', desc: 'Placer 100 lettres justes' },
    'wins-5': { title: 'Esprit de duel', desc: 'Remporter 5 parties' },
    'login-7': { title: 'En veux-tu en voilà', desc: 'Se connecter 7 jours' },
    'letters-500': { title: 'On accélère le mouvement', desc: 'Placer 500 lettres justes' },
    'daily-10': { title: 'Passion de trophées', desc: 'Terminer 10 casse-tête quotidiens' },
    'puzzles-25': { title: 'Acclimatation', desc: 'Résoudre 25 casse-tête' },
    'login-30': { title: 'Fidèle au poste', desc: 'Se connecter 30 jours' },
    'letters-5000': { title: 'Gourou des mots', desc: 'Placer 5 000 lettres justes' },
  },
};

const EN: UiStrings = {
  tagline: 'Tactical Crosswords',
  loading: 'Loading…',
  loadingGrids: 'Preparing your puzzles…',
  tabPlay: 'Play',
  tabDaily: 'Daily',
  tabProfile: 'Profile',
  chapter: 'Chapter',
  chapterThemes: [
    'Letter Garden',
    'Botanical Trail',
    'Emerald Glade',
    'Valley of Words',
    'Scholar Ridge',
    'Golden Sanctuary',
    'Strategist Bastion',
    'Summit of Masters',
  ],
  puzzle: 'Puzzle',
  play: 'Play',
  continue: 'Continue',
  replay: 'Replay',
  startBubble: 'PLAY',
  resumeBubble: 'RESUME',
  levelShort: 'Lv.',
  levelsCompleted: 'stages',
  chapterChest: 'Chapter Chest',
  chestReady: 'Open!',
  chestOpened: 'Opened',
  chestLocked: 'Bonus chest',
  chestRewardTitle: 'Chapter {n} Chest',
  chestRewardSub: 'All stages cleared! +1 free Hint included.',
  jumpToCurrent: 'Current stage',
  dayShort: 'd',
  dailyChallenge: 'Daily Puzzle',
  dailyDone: 'Completed (+50 coins)',
  dailyReward: 'Reward: +50 coins',
  shop: 'Shop',
  shopSub: 'Hints, Shield & ×2',
  wordbook: 'Wordbook',
  wordbookShort: 'Wordbook',
  leaderboard: 'Rankings',
  worldRank: 'World Rank',
  boosters: 'Boosters',
  doubleArmed: '×2 Score Booster armed!',
  shieldArmed: 'Zero-Penalty Shield armed!',
  radarArmed: '★ Bonus Radar (+2 stars) armed!',
  you: 'You',
  vs: 'vs',
  bag: 'Bag',
  words: 'words',
  wordsCap: 'Words',
  submit: 'Submit',
  pass: 'Pass',
  exchange: 'Swap',
  recall: 'Recall',
  wordBtn: 'Word',
  hint: 'Hint',
  clueAria: 'Clue',
  prevClue: 'Previous clue',
  nextClue: 'Next clue',
  tapClueHint: 'Tap any clue cell',
  tapScoreHint: 'Tap your score to inspect the turn breakdown',
  lastTurnTitle: 'Last turn breakdown',
  noTurnYet: 'No turns submitted yet.',
  thinking: 'thinking…',
  hintPlaced: 'Hint placed: letter {letter}',
  rackRenewed: 'Rack refreshed',
  lettersShuffled: 'Letters shuffled',
  wordRevealed: 'Word “{word}” revealed (+{pts} pts)',
  aiTurnNote: '{name}’s turn',
  goodJob: 'Well played',
  superb: 'Superb',
  brilliant: 'Brilliant',
  masterful: 'Masterful',
  exceptional: 'Unstoppable',
  keepGoing: 'Keep up the momentum',
  letterSingular: 'letter',
  letterPlural: 'letters',
  letterShort: 'L',
  missedSingular: 'missed',
  missedPlural: 'missed',
  streakLabel: 'Streak',
  bonusStarLabel: 'Bonus ★',
  fullRack: 'Full Rack +5',
  fullRackShort: 'Full Rack',
  doubleBoostLabel: 'Score ×2',
  shieldBlocked: 'Shield active (0 penalty)',
  victory: 'Victory',
  victoryExcl: 'Victory!',
  draw: 'Draw',
  boardDone: 'Puzzle Complete',
  aiWins: '{name} wins',
  victorySub: 'Every word on the board has been solved.',
  drawSub: 'It’s a draw! The next stage is unlocked.',
  lossSub: 'Close match — replay to claim the next stage.',
  winToUnlockNote: 'Beat {name} (or draw) to unlock the next stage.',
  winStreakNote: '{n} wins in a row — keep going!',
  streakBadge: '{n} streak',
  dailyValidated: 'Daily cleared',
  finalScore: 'Final score',
  nextGrid: 'Next Puzzle',
  home: 'Home',
  close: 'Close',
  bestTurn: 'Best turn',
  fullRacks: 'Full racks',
  patienceTitle: 'Patience always pays off',
  patienceQuotes: [
    'Stepping back often reveals the strongest opening on the very next turn.',
    'Passing is a real tactic. Let new letters illuminate the grid.',
    'Every tile your rival plays brings you closer to your next winning combo.',
  ],
  letAiPlay: 'Let {name} play',
  backToTurn: 'Back to my turn',
  congrats: 'Congratulations!',
  newGradeTitle: 'New Rank Reached',
  newAchievementTitle: 'Achievement Unlocked',
  viewRewards: 'View Rewards',
  keepPlaying: 'Keep Playing',
  prevMonth: 'Previous month',
  nextMonth: 'Next month',
  weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  profile: 'Profile',
  settings: 'Settings',
  back: 'Back',
  backToProfile: 'Back to profile',
  syncedAccount: 'Synced account',
  signInShort: 'Sign In',
  statGrids: 'Puzzles',
  statWordsLearned: 'Words learned',
  statVictories: 'Wins',
  trophyCabinet: 'Trophy Cabinet',
  trophySub: '12 monthly cups & distinctions',
  cupsYear: '12 Cups {year}',
  distinctions: 'Distinctions',
  earned: 'Earned',
  achievements: 'Achievements',
  unlockedCount: 'unlocked',
  unlockedSection: 'Unlocked',
  inProgressSection: 'In progress',
  wordbookCollected: 'Collected words',
  wordbookSubtitle: 'Your multilingual lexicon',
  wordbookEmptyTitle: 'No saved words yet',
  wordbookEmptyDesc: 'Complete words on the board to collect them here.',
  wordSavedSingular: '{n} word saved',
  wordSavedPlural: '{n} words saved',
  dictionaries: 'Dictionaries',
  dictionariesNote: 'Over 11,700 real words stored locally across all 5 languages so grids stay fresh with no repeats.',
  settingsAndThemes: 'Settings & Themes',
  rules: 'Rules & Bonuses',
  installApp: 'Install on Phone',
  installAppLong: 'Install on iPhone / Android',
  upgradePlus: 'Upgrade to Plus (No Ads)',
  plusActive: 'Master CrossWord Plus Active',
  difficultySection: 'Difficulty Level (6 modes)',
  twoModes: '2 modes',
  tierLabels: { Facile: 'Easy', Difficile: 'Hard', Expert: 'Expert' },
  difficultyModes: {
    facile_1: {
      label: 'Easy — Relaxed',
      shortLabel: 'Easy I',
      description: 'Friendly grids, 3 starter letters and a calm opponent.',
    },
    facile_2: {
      label: 'Easy — Classic',
      shortLabel: 'Easy II',
      description: 'Friendly grids, 2 starter letters and a balanced opponent.',
    },
    difficile_1: {
      label: 'Hard — Tactical',
      shortLabel: 'Hard I',
      description: 'Denser grids, 2 starter letters and a strategic opponent.',
    },
    difficile_2: {
      label: 'Hard — Advanced',
      shortLabel: 'Hard II',
      description: 'Challenging grids, 1 starter letter and an offensive opponent.',
    },
    expert_1: {
      label: 'Expert — Master',
      shortLabel: 'Expert I',
      description: 'Large grids, 1 starter letter and a sharp opponent.',
    },
    expert_2: {
      label: 'Expert — Grandmaster',
      shortLabel: 'Expert II',
      description: 'Completely blank grid (0 starter letters) vs a formidable rival.',
    },
  },
  difficultyNote: 'Your choice stays active for all games until you change it here.',
  themeSection: 'Theme & Eye Comfort',
  themes: {
    ivoire: { label: 'Ivory Paper', desc: 'Soft & warm' },
    brume: { label: 'Nordic Mist', desc: 'Crisp & balanced' },
    nuit: { label: 'Serene Night', desc: 'Low-glare dark' },
  },
  gameModeSection: 'Game Mode',
  duelMode: 'AI Duel',
  duelDesc: 'Strategic turn-by-turn match',
  soloMode: 'Solo Mode',
  soloDesc: 'Solve every puzzle at your own pace',
  subscriptionSection: 'Master CrossWord Plus',
  freePlan: 'Free Plan',
  activeBadge: 'Active',
  goPlusBtn: 'Go Plus',
  revertFree: 'Switch back to Free',
  freeStockSummary: '{h} hints · {w} word(s) · {s} swap(s)',
  audioSection: 'Audio & Haptics',
  sounds: 'Sound Effects',
  haptics: 'Haptic Vibration',
  reactions: 'Combo Animations',
  reactionsDesc: 'Score & streak celebrations',
  helpSection: 'Help & App',
  accountSection: 'Account & Rankings',
  guestMode: 'Guest Mode',
  signInAccount: 'Sign In / Create Account',
  signOut: 'Switch',
  lbTitle: 'Global Leaderboard',
  lbWorld: 'World',
  lbCountry: 'Country',
  lbWeekly: 'Weekly',
  lbYou: 'You',
  winsPlural: 'wins',
  onbHeadline: 'Ready to Master Every Grid?',
  onbSub: 'Sign in to link your purchases, collect monthly trophies and climb the global leaderboard.',
  onbUsername: 'Your player nickname',
  onbUsernamePlaceholder: 'e.g. AlexMaster',
  onbEmail: 'Email address (optional)',
  onbEmailPlaceholder: 'you@example.com',
  onbCountry: 'Country',
  onbCreateBtn: 'Play with My Account',
  onbGuestBtn: 'Continue as Guest',
  onbAccountNote: 'Your subscriptions, coins and boosters stay linked to your account.',
  grades: ['Apprentice', 'Seeker', 'Scholar', 'Strategist', 'Virtuoso', 'Champion', 'Grandmaster', 'Legend'],
  gradeOf: 'Rank',
  xpBefore: 'XP to reach',
  maxGrade: 'Maximum rank reached!',
  shopTabBoosters: 'Boosters',
  shopTabPacks: 'Bundles',
  shopTabCoins: 'Coins & Plus',
  shopCoinsAria: 'Shop and gold coins',
  inStock: 'Owned',
  armed: 'Armed!',
  armedCheck: 'Armed ✓',
  arm: 'Equip',
  scoreX2Short: 'Score ×2',
  shieldShort: 'Shield',
  radarShort: 'Radar ★',
  shopItems: {
    hints_3: { title: '3-Hint Pack', desc: 'Places one exact letter on the board' },
    shuffles_3: { title: '3-Swap Pack', desc: 'Instantly refreshes your 5 tiles' },
    words_2: { title: '2-Word Pack', desc: 'Reveals one entire word on the board' },
    double_points: { title: 'Score ×2 Booster', desc: 'Doubles your positive points for 1 match' },
    no_penalty_shield: { title: 'Zero-Penalty Shield', desc: 'Blocks all −1 pt penalties for 1 match' },
    bonus_radar: { title: '★ Bonus Radar (+2)', desc: 'Adds 2 ★ Bonus cells (+3) to the board' },
    strategist_pack: {
      title: 'Strategist Chest',
      desc: '3 Hints + 3 Swaps + 2 Words + 1 Score ×2',
      badge: '40% OFF',
    },
    grandmaster_pack: {
      title: 'Grandmaster Chest',
      desc: '8 Hints + 6 Swaps + 5 Words + 2 ×2 + 2 Shields',
      badge: 'Best Offer',
    },
  },
  unlockForCoins: 'Unlock for {cost} coins',
  earnCoinsAd: 'Earn +30 Coins (5s Ad)',
  upgradePlusUnlimited: 'Upgrade to Master CrossWord Plus (∞)',
  coinsLabel: 'coins',
  gateHintTitle: 'Need a hint?',
  gateHintDesc: 'Watch a short free ad, buy a pack with coins, or upgrade to Plus.',
  gateWordTitle: 'Reveal a full word?',
  gateWordDesc: 'Uncover a whole word via a short ad, gold coins, or Plus.',
  gateSwapTitle: 'Swap your tiles?',
  gateSwapDesc: 'Refresh your rack via a short ad, gold coins, or Plus.',
  watchAdFree: 'Watch an ad (Free)',
  buyInShop: 'Buy in the Shop',
  goToPlus: 'Upgrade to Master CrossWord Plus',
  adBadge: 'REWARDED AD',
  adClaim: 'Claim',
  adCancel: 'Cancel',
  adReady: 'Reward ready',
  adPlaying: 'Ad playing…',
  adCoinsUnlocked: '+30 gold coins unlocked.',
  adHintUnlocked: 'Your free hint is unlocked.',
  adWordUnlocked: 'Your word reveal is unlocked.',
  adSwapUnlocked: 'Your free tile swap is unlocked.',
  adWaitSeconds: 'Reward granted in {n}s.',
  adClaimCoinsBtn: 'Claim +30 coins',
  adUseHintBtn: 'Use my hint',
  adRevealWordBtn: 'Reveal word',
  adSwapLettersBtn: 'Swap my tiles',
  adPleaseWait: 'Please wait {n}s…',
  plusSubtitle: 'Ad-free, with unlimited hints and boosters.',
  plusBenefits: [
    'Unlimited Hints, Words & Swaps (∞)',
    'Zero ads anywhere',
    'Full access to 5 dictionaries & 12 monthly cups',
    '+50% bonus gold coins on every match',
  ],
  planAnnual: 'Annual',
  planAnnualSub: 'only €2.50 / month',
  planMonthly: 'Monthly',
  planMonthlySub: 'no commitment',
  planSaveBadge: '−50%',
  plusCta: '7-Day Free Trial — Activate Plus',
  plusSecure: 'Secure payment via the Store',
  plusCancelAnytime: 'No commitment • Cancel anytime',
  rulesTitle: 'Rules & Exact Scoring',
  rulesSteps: [
    {
      title: 'Simple, exact integer scoring',
      body: '+1 pt per correct letter, +the length of each completed word (e.g. 5 letters = +5 pts), +3 pts per ★ Bonus cell, and +5 pts for a Full Rack (5/5). Each wrong tile subtracts −1 pt (0 with Shield).',
    },
    {
      title: 'Clear streak bonus (no ×4 stacking)',
      body: 'Chain flawless turns for a transparent flat bonus: +2 pts (2 turns), +4 pts (3 turns), +6 pts (4+ turns). When Score ×2 is armed, the turn’s positive total doubles once — never ×4.',
    },
    {
      title: 'Live breakdown & Journey',
      body: 'The exact formula appears after each turn (tap your score anytime to inspect it). In Duel mode, beat the AI or draw to unlock the next stage and claim chapter chests!',
    },
  ],
  rulesGotIt: 'Got it',
  installTitle: 'Install Master CrossWord',
  installIntro: 'Add Master CrossWord to your home screen to play full-screen like a native iOS or Android app, even offline.',
  installNow: 'Install now',
  installIosTitle: 'On iPhone / iPad (Safari)',
  installIosStep1Before: 'Tap',
  installIosShare: 'Share',
  installIosStep1After: 'at the bottom of the screen.',
  installIosStep2: 'Choose “Add to Home Screen”, then tap Add.',
  installAndroidTitle: 'On Android (Chrome)',
  installAndroidStep1: 'Tap the ⋮ menu in the top right.',
  installAndroidStep2: 'Choose “Install app”.',
  distinctionItems: {
    firstWin: { title: 'First Victory', desc: 'Win 1 duel' },
    solarStreak: { title: 'Solar Streak', desc: '3 wins in a row' },
    undefeated: { title: 'Unbeaten Master', desc: 'Win 10 duels' },
    precisionStreak: { title: 'Precision Streak', desc: 'Flawless streak (3 turns)' },
    surgeon: { title: 'Surgeon', desc: 'Flawless streak (4 turns)' },
    starHunter: { title: 'Star Hunter ★', desc: '5 ★ Bonus cells' },
    goldenHand: { title: 'Golden Hand', desc: '3 Full Racks' },
    grandLexicon: { title: 'Grand Lexicon', desc: '25 words learned' },
    polyglot: { title: 'Polyglot', desc: 'Play in 2 languages' },
    dailyHero: { title: 'Daily Hero', desc: '7 daily puzzles' },
    marathoner: { title: 'Marathoner', desc: 'Finish 20 puzzles' },
    legend: { title: 'Legend', desc: 'Reach Level 10' },
  },
  achievementItems: {
    'first-steps': { title: 'First Steps', desc: 'Solve 3 puzzles' },
    'first-daily': { title: 'First Daily Trophy', desc: 'Complete 1 daily puzzle' },
    'letters-100': { title: 'Finding Your Groove', desc: 'Place 100 correct letters' },
    'wins-5': { title: 'Duel Spirit', desc: 'Win 5 matches' },
    'login-7': { title: 'Dedicated Player', desc: 'Log in on 7 days' },
    'letters-500': { title: 'Picking Up Speed', desc: 'Place 500 correct letters' },
    'daily-10': { title: 'Trophy Collector', desc: 'Complete 10 daily puzzles' },
    'puzzles-25': { title: 'Seasoned Solver', desc: 'Solve 25 puzzles' },
    'login-30': { title: 'Faithful Mind', desc: 'Log in on 30 days' },
    'letters-5000': { title: 'Word Guru', desc: 'Place 5,000 correct letters' },
  },
};

const ES: UiStrings = {
  tagline: 'Autodefinidos tácticos',
  loading: 'Cargando…',
  loadingGrids: 'Preparando tus crucigramas…',
  tabPlay: 'Jugar',
  tabDaily: 'Diario',
  tabProfile: 'Perfil',
  chapter: 'Capítulo',
  chapterThemes: [
    'Jardín de Letras',
    'Sendero Botánico',
    'Claro Esmeralda',
    'Valle de Palabras',
    'Cumbre Erudita',
    'Santuario Dorado',
    'Bastión Estratega',
    'Cima de Maestros',
  ],
  puzzle: 'Crucigrama',
  play: 'Jugar',
  continue: 'Continuar',
  replay: 'Repetir',
  startBubble: 'JUGAR',
  resumeBubble: 'SEGUIR',
  levelShort: 'Nv.',
  levelsCompleted: 'etapas',
  chapterChest: 'Cofre del capítulo',
  chestReady: '¡Abrir!',
  chestOpened: 'Abierto',
  chestLocked: 'Cofre extra',
  chestRewardTitle: 'Cofre del Capítulo {n}',
  chestRewardSub: '¡Todas las etapas completadas! +1 Pista gratis incluida.',
  jumpToCurrent: 'Etapa actual',
  dayShort: 'd',
  dailyChallenge: 'Desafío diario',
  dailyDone: 'Completado (+50 monedas)',
  dailyReward: 'Premio: +50 monedas',
  shop: 'Tienda',
  shopSub: 'Pistas, Escudo y ×2',
  wordbook: 'Cuaderno de palabras',
  wordbookShort: 'Cuaderno',
  leaderboard: 'Ranking',
  worldRank: 'Puesto mundial',
  boosters: 'Potenciadores',
  doubleArmed: '¡Potenciador Puntos ×2 activo!',
  shieldArmed: '¡Escudo Cero Penalización activo!',
  radarArmed: '¡Radar Bono ★ (+2 casillas) activo!',
  you: 'Tú',
  vs: 'vs',
  bag: 'Bolsa',
  words: 'palabras',
  wordsCap: 'Palabras',
  submit: 'Validar',
  pass: 'Pasar',
  exchange: 'Cambiar',
  recall: 'Devolver',
  wordBtn: 'Palabra',
  hint: 'Pista',
  clueAria: 'Pista',
  prevClue: 'Pista anterior',
  nextClue: 'Siguiente pista',
  tapClueHint: 'Toca una casilla de pista',
  tapScoreHint: 'Toca tu puntuación para ver el detalle del turno',
  lastTurnTitle: 'Detalle del último turno',
  noTurnYet: 'Aún no hay turnos validados.',
  thinking: 'pensando…',
  hintPlaced: 'Pista colocada: letra {letter}',
  rackRenewed: 'Atril renovado',
  lettersShuffled: 'Letras mezcladas',
  wordRevealed: 'Palabra «{word}» revelada (+{pts} pts)',
  aiTurnNote: 'Turno de {name}',
  goodJob: '¡Bien hecho!',
  superb: '¡Genial!',
  brilliant: '¡Brillante!',
  masterful: '¡Magistral!',
  exceptional: '¡Imparable!',
  keepGoing: 'Sigue con esta racha',
  letterSingular: 'letra',
  letterPlural: 'letras',
  letterShort: 'L',
  missedSingular: 'fallada',
  missedPlural: 'falladas',
  streakLabel: 'Racha',
  bonusStarLabel: 'Bono ★',
  fullRack: 'Pleno +5',
  fullRackShort: 'Pleno',
  doubleBoostLabel: 'Puntos ×2',
  shieldBlocked: 'Escudo activo (0 penalización)',
  victory: 'Victoria',
  victoryExcl: '¡Victoria!',
  draw: 'Empate',
  boardDone: 'Crucigrama completado',
  aiWins: 'Gana {name}',
  victorySub: 'Has completado todas las palabras.',
  drawSub: '¡Empate! Desbloqueas la siguiente etapa.',
  lossSub: 'Buena partida, vuelve a intentarlo para avanzar.',
  winToUnlockNote: 'Vence a {name} (o empata) para desbloquear la siguiente etapa.',
  winStreakNote: '¡{n} victorias seguidas — sigue así!',
  streakBadge: '{n} seguidas',
  dailyValidated: 'Desafío superado',
  finalScore: 'Puntuación final',
  nextGrid: 'Siguiente',
  home: 'Inicio',
  close: 'Cerrar',
  bestTurn: 'Mejor turno',
  fullRacks: 'Plenos',
  patienceTitle: 'La paciencia siempre paga',
  patienceQuotes: [
    'Dar un paso atrás suele revelar la mejor jugada en el siguiente turno.',
    'Pasar turno es una gran estrategia. Deja que nuevas letras iluminen el tablero.',
    'Cada ficha del rival te acerca a tu próximo gran combo.',
  ],
  letAiPlay: 'Dejar jugar a {name}',
  backToTurn: 'Volver a mi turno',
  congrats: '¡Felicidades!',
  newGradeTitle: 'Nuevo rango alcanzado',
  newAchievementTitle: 'Logro desbloqueado',
  viewRewards: 'Ver mis premios',
  keepPlaying: 'Seguir jugando',
  prevMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  weekdays: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
  profile: 'Perfil',
  settings: 'Ajustes',
  back: 'Volver',
  backToProfile: 'Volver al perfil',
  syncedAccount: 'Cuenta sincronizada',
  signInShort: 'Entrar',
  statGrids: 'Tableros',
  statWordsLearned: 'Aprendidas',
  statVictories: 'Victorias',
  trophyCabinet: 'Vitrina de copas',
  trophySub: '12 copas mensuales y distinciones',
  cupsYear: '12 Copas {year}',
  distinctions: 'Distinciones',
  earned: 'Obtenida',
  achievements: 'Logros',
  unlockedCount: 'desbloqueados',
  unlockedSection: 'Desbloqueados',
  inProgressSection: 'En progreso',
  wordbookCollected: 'Palabras reunidas',
  wordbookSubtitle: 'Tu léxico multilingüe',
  wordbookEmptyTitle: 'Ninguna palabra guardada',
  wordbookEmptyDesc: 'Completa palabras en el tablero para verlas aquí.',
  wordSavedSingular: '{n} palabra guardada',
  wordSavedPlural: '{n} palabras guardadas',
  dictionaries: 'Diccionarios',
  dictionariesNote: 'Más de 11.700 palabras reales guardadas localmente en 5 idiomas para variar tus crucigramas sin repeticiones.',
  settingsAndThemes: 'Ajustes y Temas',
  rules: 'Reglas y Bonos',
  installApp: 'Instalar en teléfono',
  installAppLong: 'Instalar en iPhone / Android',
  upgradePlus: 'Pasar a Plus (Sin anuncios)',
  plusActive: 'Master CrossWord Plus activo',
  difficultySection: 'Dificultad (6 modos)',
  twoModes: '2 modos',
  tierLabels: { Facile: 'Fácil', Difficile: 'Difícil', Expert: 'Experto' },
  difficultyModes: {
    facile_1: {
      label: 'Fácil — Relajado',
      shortLabel: 'Fácil I',
      description: 'Tableros accesibles, 3 letras iniciales y rival tranquilo.',
    },
    facile_2: {
      label: 'Fácil — Clásico',
      shortLabel: 'Fácil II',
      description: 'Tableros accesibles, 2 letras iniciales y rival equilibrado.',
    },
    difficile_1: {
      label: 'Difícil — Táctico',
      shortLabel: 'Difícil I',
      description: 'Tableros más densos, 2 letras iniciales y rival estratega.',
    },
    difficile_2: {
      label: 'Difícil — Avanzado',
      shortLabel: 'Difícil II',
      description: 'Tableros exigentes, 1 letra inicial y rival ofensivo.',
    },
    expert_1: {
      label: 'Experto — Maestro',
      shortLabel: 'Experto I',
      description: 'Tableros grandes, 1 letra inicial y rival muy hábil.',
    },
    expert_2: {
      label: 'Experto — Gran Maestro',
      shortLabel: 'Experto II',
      description: 'Tablero completamente vacío (0 letras) contra un rival temible.',
    },
  },
  difficultyNote: 'Esta elección se mantiene para todas tus partidas hasta que la cambies aquí.',
  themeSection: 'Tema y confort visual',
  themes: {
    ivoire: { label: 'Papel Marfil', desc: 'Suave y cálido' },
    brume: { label: 'Bruma Nórdica', desc: 'Fresco y equilibrado' },
    nuit: { label: 'Noche Serena', desc: 'Oscuro antirreflejo' },
  },
  gameModeSection: 'Modo de juego',
  duelMode: 'Duelo contra IA',
  duelDesc: 'Por turnos frente al adversario',
  soloMode: 'Modo Solo',
  soloDesc: 'Completa cada tablero a tu ritmo',
  subscriptionSection: 'Suscripción Master CrossWord Plus',
  freePlan: 'Plan Gratuito',
  activeBadge: 'Activo',
  goPlusBtn: 'Ser Plus',
  revertFree: 'Volver a la versión gratuita',
  freeStockSummary: '{h} pistas · {w} palabra(s) · {s} cambio(s)',
  audioSection: 'Audio y Vibración',
  sounds: 'Efectos de sonido',
  haptics: 'Vibración táctil',
  reactions: 'Animaciones de combo',
  reactionsDesc: 'Mensajes de combos y rachas',
  helpSection: 'Ayuda y Aplicación',
  accountSection: 'Cuenta y Ranking',
  guestMode: 'Modo visitante',
  signInAccount: 'Iniciar sesión / Crear cuenta',
  signOut: 'Cambiar',
  lbTitle: 'Clasificación Mundial',
  lbWorld: 'Mundo',
  lbCountry: 'Mi país',
  lbWeekly: 'Semana',
  lbYou: 'Tú',
  winsPlural: 'victorias',
  onbHeadline: '¿Listo para dominar las palabras?',
  onbSub: 'Inicia sesión para guardar tus compras, copas y competir en el ranking mundial.',
  onbUsername: 'Tu apodo de jugador',
  onbUsernamePlaceholder: 'Ej.: AlexMaster',
  onbEmail: 'Correo electrónico (opcional)',
  onbEmailPlaceholder: 'tu@ejemplo.com',
  onbCountry: 'País',
  onbCreateBtn: 'Entrar con mi cuenta',
  onbGuestBtn: 'Continuar como visitante',
  onbAccountNote: 'Tus suscripciones, monedas y potenciadores quedan vinculados a tu cuenta.',
  grades: ['Aprendiz', 'Curioso', 'Erudito', 'Estratega', 'Virtuoso', 'Campeón', 'Gran Maestro', 'Leyenda'],
  gradeOf: 'Rango',
  xpBefore: 'XP para el rango',
  maxGrade: '¡Rango máximo alcanzado!',
  shopTabBoosters: 'Boosters',
  shopTabPacks: 'Cofres',
  shopTabCoins: 'Monedas y Plus',
  shopCoinsAria: 'Tienda y monedas de oro',
  inStock: 'Stock',
  armed: '¡Activo!',
  armedCheck: 'Activo ✓',
  arm: 'Equipar',
  scoreX2Short: 'Puntos ×2',
  shieldShort: 'Escudo',
  radarShort: 'Radar ★',
  shopItems: {
    hints_3: { title: 'Pack 3 Pistas', desc: 'Coloca una letra exacta en el tablero' },
    shuffles_3: { title: 'Pack 3 Cambios', desc: 'Renueva al instante tus 5 fichas' },
    words_2: { title: 'Pack 2 Palabras', desc: 'Revela una palabra entera en el tablero' },
    double_points: { title: 'Potenciador ×2', desc: 'Duplica tus puntos positivos en 1 partida' },
    no_penalty_shield: { title: 'Escudo Cero Error', desc: 'Evita las penalizaciones −1 pt en 1 partida' },
    bonus_radar: { title: 'Radar Bono ★ (+2)', desc: 'Añade 2 casillas Bono ★ (+3) al tablero' },
    strategist_pack: {
      title: 'Cofre Estratega',
      desc: '3 Pistas + 3 Cambios + 2 Palabras + 1 ×2',
      badge: '−40 %',
    },
    grandmaster_pack: {
      title: 'Cofre Gran Maestro',
      desc: '8 Pistas + 6 Cambios + 5 Palabras + 2 ×2 + 2 Escudos',
      badge: 'Mejor oferta',
    },
  },
  unlockForCoins: 'Desbloquear por {cost} monedas',
  earnCoinsAd: 'Ganar +30 monedas (Anuncio 5 s)',
  upgradePlusUnlimited: 'Pasar a Master CrossWord Plus (∞)',
  coinsLabel: 'monedas',
  gateHintTitle: '¿Necesitas una pista?',
  gateHintDesc: 'Mira un breve anuncio gratis, compra un pack con monedas o pásate a Plus.',
  gateWordTitle: '¿Revelar una palabra entera?',
  gateWordDesc: 'Descubre una palabra completa con un anuncio, monedas o Plus.',
  gateSwapTitle: '¿Cambiar tus letras?',
  gateSwapDesc: 'Renueva tu atril con un anuncio, monedas o Plus.',
  watchAdFree: 'Ver anuncio (Gratis)',
  buyInShop: 'Comprar en la Tienda',
  goToPlus: 'Pasar a Master CrossWord Plus',
  adBadge: 'ANUNCIO CON PREMIO',
  adClaim: 'Reclamar',
  adCancel: 'Cancelar',
  adReady: 'Premio listo',
  adPlaying: 'Anuncio en curso…',
  adCoinsUnlocked: '+30 monedas de oro desbloqueadas.',
  adHintUnlocked: 'Tu pista gratis está lista.',
  adWordUnlocked: 'Tu palabra revelada está lista.',
  adSwapUnlocked: 'Tu cambio de fichas gratis está listo.',
  adWaitSeconds: 'Premio disponible en {n} s.',
  adClaimCoinsBtn: 'Reclamar +30 monedas',
  adUseHintBtn: 'Usar mi pista',
  adRevealWordBtn: 'Revelar palabra',
  adSwapLettersBtn: 'Cambiar mis letras',
  adPleaseWait: 'Espera {n} s…',
  plusSubtitle: 'Sin anuncios y con todas las ayudas ilimitadas.',
  plusBenefits: [
    'Pistas, Palabras y Cambios ilimitados (∞)',
    'Cero anuncios en pantalla',
    'Acceso completo a 5 diccionarios y 12 copas',
    '+50 % de monedas extra en cada partida',
  ],
  planAnnual: 'Anual',
  planAnnualSub: 'solo 2,50 € / mes',
  planMonthly: 'Mensual',
  planMonthlySub: 'sin compromiso',
  planSaveBadge: '−50 %',
  plusCta: 'Prueba gratis 7 días — Activar Plus',
  plusSecure: 'Pago seguro mediante la tienda',
  plusCancelAnytime: 'Sin compromiso • Cancela cuando quieras',
  rulesTitle: 'Reglas y Puntuación exacta',
  rulesSteps: [
    {
      title: 'Cálculo simple y transparente',
      body: '+1 pt por letra correcta, +la longitud de cada palabra completada (ej. 5 letras = +5 pts), +3 pts por casilla Bono ★ y +5 pts por Pleno (5/5). Cada error resta −1 pt (0 con Escudo).',
    },
    {
      title: 'Bono de racha claro (sin ×4)',
      body: 'Encadena turnos sin fallos para sumar un bono fijo: +2 pts (2 turnos), +4 pts (3 turnos), +6 pts (4+ turnos). Con Puntos ×2 activo, el total positivo del turno se duplica una sola vez.',
    },
    {
      title: 'Detalle en cada turno y recorrido',
      body: 'La fórmula exacta aparece al validar (toca tu puntuación para revisarla). En Duelo, vence a la IA o empata para desbloquear la siguiente etapa y abrir cofres.',
    },
  ],
  rulesGotIt: 'Entendido',
  installTitle: 'Instalar Master CrossWord',
  installIntro: 'Añade Master CrossWord a tu pantalla de inicio para jugar a pantalla completa como una app real, incluso sin conexión.',
  installNow: 'Instalar ahora',
  installIosTitle: 'En iPhone / iPad (Safari)',
  installIosStep1Before: 'Toca',
  installIosShare: 'Compartir',
  installIosStep1After: 'en la parte inferior.',
  installIosStep2: 'Elige «Añadir a pantalla de inicio» y pulsa Añadir.',
  installAndroidTitle: 'En Android (Chrome)',
  installAndroidStep1: 'Toca el menú ⋮ arriba a la derecha.',
  installAndroidStep2: 'Elige «Instalar aplicación».',
  distinctionItems: {
    firstWin: { title: 'Primera Victoria', desc: 'Ganar 1 duelo' },
    solarStreak: { title: 'Racha Solar', desc: '3 victorias seguidas' },
    undefeated: { title: 'Maestro Invicto', desc: 'Ganar 10 duelos' },
    precisionStreak: { title: 'Racha Precisa', desc: 'Sin fallos (3 turnos)' },
    surgeon: { title: 'Cirujano', desc: 'Sin fallos (4 turnos)' },
    starHunter: { title: 'Cazador ★', desc: '5 casillas Bono ★' },
    goldenHand: { title: 'Mano de Oro', desc: '3 Plenos (5/5)' },
    grandLexicon: { title: 'Gran Léxico', desc: '25 palabras aprendidas' },
    polyglot: { title: 'Políglota', desc: 'Jugar en 2 idiomas' },
    dailyHero: { title: 'Constante', desc: '7 desafíos diarios' },
    marathoner: { title: 'Maratonista', desc: 'Terminar 20 tableros' },
    legend: { title: 'Leyenda', desc: 'Alcanzar el Nivel 10' },
  },
  achievementItems: {
    'first-steps': { title: 'Primeros pasos', desc: 'Resolver 3 crucigramas' },
    'first-daily': { title: 'Primer trofeo diario', desc: 'Completar 1 desafío diario' },
    'letters-100': { title: 'Tomando ritmo', desc: 'Colocar 100 letras correctas' },
    'wins-5': { title: 'Espíritu de duelo', desc: 'Ganar 5 partidas' },
    'login-7': { title: 'Jugador constante', desc: 'Conectarse 7 días' },
    'letters-500': { title: 'A toda máquina', desc: 'Colocar 500 letras correctas' },
    'daily-10': { title: 'Pasión por trofeos', desc: 'Completar 10 desafíos diarios' },
    'puzzles-25': { title: 'Veterano', desc: 'Resolver 25 crucigramas' },
    'login-30': { title: 'Siempre fiel', desc: 'Conectarse 30 días' },
    'letters-5000': { title: 'Gurú de palabras', desc: 'Colocar 5.000 letras correctas' },
  },
};

const IT: UiStrings = {
  tagline: 'Cruciverba tattici',
  loading: 'Caricamento…',
  loadingGrids: 'Preparazione degli schemi…',
  tabPlay: 'Gioca',
  tabDaily: 'Quotidiano',
  tabProfile: 'Profilo',
  chapter: 'Capitolo',
  chapterThemes: [
    'Giardino delle Lettere',
    'Sentiero Botanico',
    'Radura Smeraldo',
    'Valle delle Parole',
    'Cresta degli Eruditi',
    'Santuario Dorato',
    'Bastione degli Strateghi',
    'Vetta dei Maestri',
  ],
  puzzle: 'Cruciverba',
  play: 'Gioca',
  continue: 'Continua',
  replay: 'Rigioca',
  startBubble: 'GIOCA',
  resumeBubble: 'RIPRENDI',
  levelShort: 'Liv.',
  levelsCompleted: 'tappe',
  chapterChest: 'Forziere del capitolo',
  chestReady: 'Apri!',
  chestOpened: 'Aperto',
  chestLocked: 'Forziere bonus',
  chestRewardTitle: 'Forziere del Capitolo {n}',
  chestRewardSub: 'Tutte le tappe completate! +1 Indizio gratis incluso.',
  jumpToCurrent: 'Tappa attuale',
  dayShort: 'g',
  dailyChallenge: 'Sfida del giorno',
  dailyDone: 'Completata (+50 monete)',
  dailyReward: 'Premio: +50 monete',
  shop: 'Negozio',
  shopSub: 'Indizi, Scudo e ×2',
  wordbook: 'Quaderno parole',
  wordbookShort: 'Quaderno',
  leaderboard: 'Classifica',
  worldRank: 'Classifica mondiale',
  boosters: 'Potenziamenti',
  doubleArmed: 'Bonus Punti ×2 attivo!',
  shieldArmed: 'Scudo Zero Penalità attivo!',
  radarArmed: 'Radar Bonus ★ (+2 caselle) attivo!',
  you: 'Tu',
  vs: 'vs',
  bag: 'Sacco',
  words: 'parole',
  wordsCap: 'Parole',
  submit: 'Conferma',
  pass: 'Passa',
  exchange: 'Scambia',
  recall: 'Richiama',
  wordBtn: 'Parola',
  hint: 'Indizio',
  clueAria: 'Indizio',
  prevClue: 'Indizio precedente',
  nextClue: 'Indizio successivo',
  tapClueHint: 'Tocca una casella indizio',
  tapScoreHint: 'Tocca il punteggio per vedere il dettaglio del turno',
  lastTurnTitle: 'Dettaglio ultimo turno',
  noTurnYet: 'Nessun turno confermato finora.',
  thinking: 'sta pensando…',
  hintPlaced: 'Indizio inserito: lettera {letter}',
  rackRenewed: 'Leggio rinnovato',
  lettersShuffled: 'Lettere mescolate',
  wordRevealed: 'Parola «{word}» svelata (+{pts} pt)',
  aiTurnNote: 'Turno di {name}',
  goodJob: 'Ben fatto!',
  superb: 'Superbo!',
  brilliant: 'Brillante!',
  masterful: 'Magistrale!',
  exceptional: 'Inarrestabile!',
  keepGoing: 'Continua così',
  letterSingular: 'lettera',
  letterPlural: 'lettere',
  letterShort: 'L',
  missedSingular: 'errata',
  missedPlural: 'errate',
  streakLabel: 'Serie',
  bonusStarLabel: 'Bonus ★',
  fullRack: 'Mano piena +5',
  fullRackShort: 'Mano piena',
  doubleBoostLabel: 'Punti ×2',
  shieldBlocked: 'Scudo attivo (0 penalità)',
  victory: 'Vittoria',
  victoryExcl: 'Vittoria!',
  draw: 'Pareggio',
  boardDone: 'Schema completato',
  aiWins: 'Vince {name}',
  victorySub: 'Tutte le parole sono state completate.',
  drawSub: 'Pareggio! Sblocchi la tappa successiva.',
  lossSub: 'Bella partita, riprova per avanzare.',
  winToUnlockNote: 'Batti {name} (o pareggia) per sbloccare la tappa successiva.',
  winStreakNote: '{n} vittorie di fila — continua così!',
  streakBadge: '{n} di fila',
  dailyValidated: 'Sfida completata',
  finalScore: 'Punteggio finale',
  nextGrid: 'Prossimo schema',
  home: 'Home',
  close: 'Chiudi',
  bestTurn: 'Miglior turno',
  fullRacks: 'Mani piene',
  patienceTitle: 'La pazienza ripaga sempre',
  patienceQuotes: [
    'Fermarsi un attimo rivela spesso la mossa migliore al turno successivo.',
    'Passare è una vera strategia. Lascia che nuove lettere illuminino lo schema.',
    'Ogni tessera del rivale ti avvicina alla prossima combo vincente.',
  ],
  letAiPlay: 'Fai giocare {name}',
  backToTurn: 'Torna al mio turno',
  congrats: 'Congratulazioni!',
  newGradeTitle: 'Nuovo grado raggiunto',
  newAchievementTitle: 'Obiettivo sbloccato',
  viewRewards: 'Vedi ricompense',
  keepPlaying: 'Continua a giocare',
  prevMonth: 'Mese precedente',
  nextMonth: 'Mese successivo',
  weekdays: ['L', 'Ma', 'Me', 'G', 'V', 'S', 'D'],
  profile: 'Profilo',
  settings: 'Impostazioni',
  back: 'Indietro',
  backToProfile: 'Torna al profilo',
  syncedAccount: 'Account sincronizzato',
  signInShort: 'Accedi',
  statGrids: 'Schemi',
  statWordsLearned: 'Imparate',
  statVictories: 'Vittorie',
  trophyCabinet: 'Vetrina delle coppe',
  trophySub: '12 coppe mensili e distinzioni',
  cupsYear: '12 Coppe {year}',
  distinctions: 'Distinzioni',
  earned: 'Ottenuta',
  achievements: 'Obiettivi',
  unlockedCount: 'sbloccati',
  unlockedSection: 'Sbloccati',
  inProgressSection: 'In corso',
  wordbookCollected: 'Parole raccolte',
  wordbookSubtitle: 'Il tuo lessico multilingue',
  wordbookEmptyTitle: 'Nessuna parola salvata',
  wordbookEmptyDesc: 'Completa parole sullo schema per ritrovarle qui.',
  wordSavedSingular: '{n} parola salvata',
  wordSavedPlural: '{n} parole salvate',
  dictionaries: 'Dizionari',
  dictionariesNote: 'Oltre 11.700 parole reali salvate localmente in 5 lingue per rinnovare gli schemi senza ripetizioni.',
  settingsAndThemes: 'Impostazioni e Temi',
  rules: 'Regole e Bonus',
  installApp: 'Installa sul telefono',
  installAppLong: 'Installa su iPhone / Android',
  upgradePlus: 'Passa a Plus (Senza pub)',
  plusActive: 'Master CrossWord Plus attivo',
  difficultySection: 'Difficoltà (6 modalità)',
  twoModes: '2 modalità',
  tierLabels: { Facile: 'Facile', Difficile: 'Difficile', Expert: 'Esperto' },
  difficultyModes: {
    facile_1: {
      label: 'Facile — Relax',
      shortLabel: 'Facile I',
      description: 'Schemi accessibili, 3 lettere iniziali e rivale calmo.',
    },
    facile_2: {
      label: 'Facile — Classico',
      shortLabel: 'Facile II',
      description: 'Schemi accessibili, 2 lettere iniziali e rivale equilibrato.',
    },
    difficile_1: {
      label: 'Difficile — Tattico',
      shortLabel: 'Difficile I',
      description: 'Schemi più densi, 2 lettere iniziali e rivale stratega.',
    },
    difficile_2: {
      label: 'Difficile — Avanzato',
      shortLabel: 'Difficile II',
      description: 'Schemi impegnativi, 1 lettera iniziale e rivale offensivo.',
    },
    expert_1: {
      label: 'Esperto — Maestro',
      shortLabel: 'Esperto I',
      description: 'Schemi grandi, 1 lettera iniziale e rivale molto abile.',
    },
    expert_2: {
      label: 'Esperto — Gran Maestro',
      shortLabel: 'Esperto II',
      description: 'Schema vuoto (0 lettere offerte) contro un rivale temibile.',
    },
  },
  difficultyNote: 'Questa scelta resta valida per tutte le partite finché non la modifichi qui.',
  themeSection: 'Tema e comfort visivo',
  themes: {
    ivoire: { label: 'Carta Avorio', desc: 'Morbido e caldo' },
    brume: { label: 'Bruma Nordica', desc: 'Fresco ed equilibrato' },
    nuit: { label: 'Notte Serena', desc: 'Scuro antiriflesso' },
  },
  gameModeSection: 'Modalità di gioco',
  duelMode: 'Duello contro IA',
  duelDesc: 'A turni contro l’avversario',
  soloMode: 'Modalità Solo',
  soloDesc: 'Completa ogni schema al tuo ritmo',
  subscriptionSection: 'Abbonamento Master CrossWord Plus',
  freePlan: 'Piano Gratuito',
  activeBadge: 'Attivo',
  goPlusBtn: 'Passa a Plus',
  revertFree: 'Torna alla versione gratuita',
  freeStockSummary: '{h} indizi · {w} parola/e · {s} scambio/i',
  audioSection: 'Audio e Vibrazione',
  sounds: 'Effetti sonori',
  haptics: 'Vibrazione tattile',
  reactions: 'Animazioni combo',
  reactionsDesc: 'Messaggi di combo e serie',
  helpSection: 'Aiuto e Applicazione',
  accountSection: 'Account e Classifica',
  guestMode: 'Modalità ospite',
  signInAccount: 'Accedi / Crea account',
  signOut: 'Cambia',
  lbTitle: 'Classifica Mondiale',
  lbWorld: 'Mondo',
  lbCountry: 'Paese',
  lbWeekly: 'Settimana',
  lbYou: 'Tu',
  winsPlural: 'vittorie',
  onbHeadline: 'Pronto a dominare le parole?',
  onbSub: 'Accedi per collegare acquisti, coppe e scalare la classifica mondiale.',
  onbUsername: 'Il tuo nome giocatore',
  onbUsernamePlaceholder: 'Es.: AlexMaster',
  onbEmail: 'Email (opzionale)',
  onbEmailPlaceholder: 'tu@esempio.com',
  onbCountry: 'Paese',
  onbCreateBtn: 'Accedi con il mio account',
  onbGuestBtn: 'Continua come ospite',
  onbAccountNote: 'Abbonamenti, monete e bonus restano collegati al tuo account.',
  grades: ['Apprendista', 'Curioso', 'Erudito', 'Stratega', 'Virtuoso', 'Campione', 'Gran Maestro', 'Leggenda'],
  gradeOf: 'Grado',
  xpBefore: 'XP al grado',
  maxGrade: 'Grado massimo raggiunto!',
  shopTabBoosters: 'Bonus',
  shopTabPacks: 'Forzieri',
  shopTabCoins: 'Monete e Plus',
  shopCoinsAria: 'Negozio e monete d’oro',
  inStock: 'Scorta',
  armed: 'Attivo!',
  armedCheck: 'Attivo ✓',
  arm: 'Attiva',
  scoreX2Short: 'Punti ×2',
  shieldShort: 'Scudo',
  radarShort: 'Radar ★',
  shopItems: {
    hints_3: { title: 'Pack 3 Indizi', desc: 'Inserisce una lettera esatta sullo schema' },
    shuffles_3: { title: 'Pack 3 Scambi', desc: 'Rinnova subito le tue 5 tessere' },
    words_2: { title: 'Pack 2 Parole', desc: 'Svela una parola intera sullo schema' },
    double_points: { title: 'Bonus Punti ×2', desc: 'Raddoppia i punti positivi per 1 partita' },
    no_penalty_shield: { title: 'Scudo Zero Errori', desc: 'Protegge dai −1 pt per 1 partita' },
    bonus_radar: { title: 'Radar Bonus ★ (+2)', desc: 'Aggiunge 2 caselle Bonus ★ (+3)' },
    strategist_pack: {
      title: 'Forziere Stratega',
      desc: '3 Indizi + 3 Scambi + 2 Parole + 1 ×2',
      badge: '−40%',
    },
    grandmaster_pack: {
      title: 'Forziere Gran Maestro',
      desc: '8 Indizi + 6 Scambi + 5 Parole + 2 ×2 + 2 Scudi',
      badge: 'Migliore offerta',
    },
  },
  unlockForCoins: 'Sblocca per {cost} monete',
  earnCoinsAd: 'Guadagna +30 monete (Pub 5 s)',
  upgradePlusUnlimited: 'Passa a Master CrossWord Plus (∞)',
  coinsLabel: 'monete',
  gateHintTitle: 'Serve un indizio?',
  gateHintDesc: 'Guarda un breve video gratis, compra un pack con monete o passa a Plus.',
  gateWordTitle: 'Svelare una parola intera?',
  gateWordDesc: 'Scopri una parola completa con un video, monete o Plus.',
  gateSwapTitle: 'Scambiare le lettere?',
  gateSwapDesc: 'Rinnova il leggio con un video, monete o Plus.',
  watchAdFree: 'Guarda un video (Gratis)',
  buyInShop: 'Acquista nel Negozio',
  goToPlus: 'Passa a Master CrossWord Plus',
  adBadge: 'VIDEO CON PREMIO',
  adClaim: 'Riscatta',
  adCancel: 'Annulla',
  adReady: 'Premio pronto',
  adPlaying: 'Video in corso…',
  adCoinsUnlocked: '+30 monete d’oro sbloccate.',
  adHintUnlocked: 'Il tuo indizio gratis è pronto.',
  adWordUnlocked: 'La tua parola svelata è pronta.',
  adSwapUnlocked: 'Il tuo scambio gratis è pronto.',
  adWaitSeconds: 'Premio disponibile tra {n} s.',
  adClaimCoinsBtn: 'Riscatta +30 monete',
  adUseHintBtn: 'Usa l’indizio',
  adRevealWordBtn: 'Svela la parola',
  adSwapLettersBtn: 'Scambia le lettere',
  adPleaseWait: 'Attendi {n} s…',
  plusSubtitle: 'Senza pubblicità, con tutti gli aiuti illimitati.',
  plusBenefits: [
    'Indizi, Parole e Scambi illimitati (∞)',
    'Nessuna pubblicità sullo schermo',
    'Accesso completo a 5 dizionari e 12 coppe',
    '+50% di monete extra a ogni partita',
  ],
  planAnnual: 'Annuale',
  planAnnualSub: 'solo 2,50 € / mese',
  planMonthly: 'Mensile',
  planMonthlySub: 'senza vincoli',
  planSaveBadge: '−50%',
  plusCta: 'Prova gratis 7 giorni — Attiva Plus',
  plusSecure: 'Pagamento sicuro tramite Store',
  plusCancelAnytime: 'Senza vincoli • Disdici quando vuoi',
  rulesTitle: 'Regole e Punteggio esatto',
  rulesSteps: [
    {
      title: 'Calcolo semplice e trasparente',
      body: '+1 pt per lettera esatta, +la lunghezza di ogni parola completata (es. 5 lettere = +5 pt), +3 pt per casella Bonus ★ e +5 pt per Mano piena (5/5). Ogni errore toglie −1 pt (0 con Scudo).',
    },
    {
      title: 'Bonus serie chiaro (nessun ×4)',
      body: 'Infila turni senza errori per un bonus fisso: +2 pt (2 turni), +4 pt (3 turni), +6 pt (4+ turni). Con Punti ×2 attivo, il totale positivo del turno raddoppia una sola volta.',
    },
    {
      title: 'Dettaglio a ogni turno e percorso',
      body: 'La formula esatta appare a ogni conferma (tocca il punteggio per rivederla). In Duello, batti l’IA o pareggia per sbloccare la tappa successiva e aprire i forzieri.',
    },
  ],
  rulesGotIt: 'Ho capito',
  installTitle: 'Installa Master CrossWord',
  installIntro: 'Aggiungi Master CrossWord alla schermata Home per giocare a schermo intero come una vera app, anche offline.',
  installNow: 'Installa ora',
  installIosTitle: 'Su iPhone / iPad (Safari)',
  installIosStep1Before: 'Tocca',
  installIosShare: 'Condividi',
  installIosStep1After: 'in basso.',
  installIosStep2: 'Scegli «Aggiungi alla schermata Home», poi Aggiungi.',
  installAndroidTitle: 'Su Android (Chrome)',
  installAndroidStep1: 'Tocca il menu ⋮ in alto a destra.',
  installAndroidStep2: 'Scegli «Installa app».',
  distinctionItems: {
    firstWin: { title: 'Prima Vittoria', desc: 'Vincere 1 duello' },
    solarStreak: { title: 'Serie Solare', desc: '3 vittorie di fila' },
    undefeated: { title: 'Maestro Imbattuto', desc: 'Vincere 10 duelli' },
    precisionStreak: { title: 'Serie Precisa', desc: 'Senza errori (3 turni)' },
    surgeon: { title: 'Chirurgo', desc: 'Senza errori (4 turni)' },
    starHunter: { title: 'Cacciatore ★', desc: '5 caselle Bonus ★' },
    goldenHand: { title: 'Mano d’Oro', desc: '3 Mani piene' },
    grandLexicon: { title: 'Grande Lessico', desc: '25 parole imparate' },
    polyglot: { title: 'Poliglotta', desc: 'Giocare in 2 lingue' },
    dailyHero: { title: 'Costante', desc: '7 sfide quotidiane' },
    marathoner: { title: 'Maratoneta', desc: 'Completare 20 schemi' },
    legend: { title: 'Leggenda', desc: 'Raggiungere il Livello 10' },
  },
  achievementItems: {
    'first-steps': { title: 'Primi passi', desc: 'Risolvere 3 cruciverba' },
    'first-daily': { title: 'Primo trofeo giornaliero', desc: 'Completare 1 sfida del giorno' },
    'letters-100': { title: 'Prendere il ritmo', desc: 'Piazzare 100 lettere esatte' },
    'wins-5': { title: 'Spirito di duello', desc: 'Vincere 5 partite' },
    'login-7': { title: 'Giocatore assiduo', desc: 'Accedere per 7 giorni' },
    'letters-500': { title: 'A tutto gas', desc: 'Piazzare 500 lettere esatte' },
    'daily-10': { title: 'Passione trofei', desc: 'Completare 10 sfide del giorno' },
    'puzzles-25': { title: 'Esperto di schemi', desc: 'Risolvere 25 cruciverba' },
    'login-30': { title: 'Sempre fedele', desc: 'Accedere per 30 giorni' },
    'letters-5000': { title: 'Guru delle parole', desc: 'Piazzare 5.000 lettere esatte' },
  },
};

const DE: UiStrings = {
  tagline: 'Taktische Schwedenrätsel',
  loading: 'Wird geladen…',
  loadingGrids: 'Rätsel werden vorbereitet…',
  tabPlay: 'Spielen',
  tabDaily: 'Täglich',
  tabProfile: 'Profil',
  chapter: 'Kapitel',
  chapterThemes: [
    'Garten der Buchstaben',
    'Botanischer Pfad',
    'Smaragdlichtung',
    'Tal der Wörter',
    'Kamm der Gelehrten',
    'Goldenes Heiligtum',
    'Bastion der Strategen',
    'Gipfel der Meister',
  ],
  puzzle: 'Rätsel',
  play: 'Spielen',
  continue: 'Weiter',
  replay: 'Nochmal',
  startBubble: 'START',
  resumeBubble: 'WEITER',
  levelShort: 'St.',
  levelsCompleted: 'Stufen',
  chapterChest: 'Kapiteltruhe',
  chestReady: 'Öffnen!',
  chestOpened: 'Geöffnet',
  chestLocked: 'Bonustruhe',
  chestRewardTitle: 'Truhe Kapitel {n}',
  chestRewardSub: 'Alle Stufen geschafft! +1 gratis Hinweis inklusive.',
  jumpToCurrent: 'Aktuelle Stufe',
  dayShort: 'T',
  dailyChallenge: 'Tagesrätsel',
  dailyDone: 'Abgeschlossen (+50 Münzen)',
  dailyReward: 'Belohnung: +50 Münzen',
  shop: 'Shop',
  shopSub: 'Hinweise, Schild & ×2',
  wordbook: 'Wörterbuch',
  wordbookShort: 'Wörter',
  leaderboard: 'Rangliste',
  worldRank: 'Weltrangliste',
  boosters: 'Booster',
  doubleArmed: 'Punkte-Booster ×2 bereit!',
  shieldArmed: 'Kein-Abzug-Schild bereit!',
  radarArmed: 'Bonus-Radar ★ (+2 Felder) bereit!',
  you: 'Du',
  vs: 'vs',
  bag: 'Beutel',
  words: 'Wörter',
  wordsCap: 'Wörter',
  submit: 'Bestätigen',
  pass: 'Passen',
  exchange: 'Tauschen',
  recall: 'Zurück',
  wordBtn: 'Wort',
  hint: 'Hinweis',
  clueAria: 'Hinweis',
  prevClue: 'Vorheriger Hinweis',
  nextClue: 'Nächster Hinweis',
  tapClueHint: 'Tippe auf ein Hinweisfeld',
  tapScoreHint: 'Tippe auf deinen Punktestand für die Rechnung',
  lastTurnTitle: 'Letzter Zug im Detail',
  noTurnYet: 'Noch kein Zug bestätigt.',
  thinking: 'überlegt…',
  hintPlaced: 'Hinweis gesetzt: Buchstabe {letter}',
  rackRenewed: 'Ablage erneuert',
  lettersShuffled: 'Steine gemischt',
  wordRevealed: 'Wort „{word}“ aufgedeckt (+{pts} Pkt.)',
  aiTurnNote: '{name} ist am Zug',
  goodJob: 'Gut gemacht!',
  superb: 'Stark!',
  brilliant: 'Brillant!',
  masterful: 'Meisterhaft!',
  exceptional: 'Unaufhaltsam!',
  keepGoing: 'Weiter so!',
  letterSingular: 'Buchstabe',
  letterPlural: 'Buchstaben',
  letterShort: 'B',
  missedSingular: 'falsch',
  missedPlural: 'falsch',
  streakLabel: 'Serie',
  bonusStarLabel: 'Bonus ★',
  fullRack: 'Alle 5 +5',
  fullRackShort: 'Alle 5',
  doubleBoostLabel: 'Punkte ×2',
  shieldBlocked: 'Schild aktiv (0 Abzug)',
  victory: 'Sieg',
  victoryExcl: 'Sieg!',
  draw: 'Unentschieden',
  boardDone: 'Rätsel gelöst',
  aiWins: '{name} gewinnt',
  victorySub: 'Alle Wörter auf dem Feld wurden gelöst.',
  drawSub: 'Unentschieden! Die nächste Stufe ist frei.',
  lossSub: 'Gutes Spiel — versuche es nochmal, um voranzukommen.',
  winToUnlockNote: 'Besiege {name} (oder unentschieden), um die nächste Stufe freizuschalten.',
  winStreakNote: '{n} Siege in Folge — weiter so!',
  streakBadge: '{n} in Folge',
  dailyValidated: 'Tagesziel erreicht',
  finalScore: 'Endstand',
  nextGrid: 'Nächstes Rätsel',
  home: 'Start',
  close: 'Schließen',
  bestTurn: 'Bester Zug',
  fullRacks: 'Volle Züge',
  patienceTitle: 'Geduld zahlt sich aus',
  patienceQuotes: [
    'Ein Schritt zurück eröffnet im nächsten Zug oft die beste Chance.',
    'Passen ist echte Taktik. Lass neue Buchstaben das Feld erhellen.',
    'Jeder Stein des Gegners bringt dich näher an deinen nächsten Kombo-Zug.',
  ],
  letAiPlay: '{name} ziehen lassen',
  backToTurn: 'Zurück zu meinem Zug',
  congrats: 'Glückwunsch!',
  newGradeTitle: 'Neuer Rang erreicht',
  newAchievementTitle: 'Erfolg freigeschaltet',
  viewRewards: 'Belohnungen ansehen',
  keepPlaying: 'Weiterspielen',
  prevMonth: 'Vorheriger Monat',
  nextMonth: 'Nächster Monat',
  weekdays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  profile: 'Profil',
  settings: 'Einstellungen',
  back: 'Zurück',
  backToProfile: 'Zurück zum Profil',
  syncedAccount: 'Synchronisiertes Konto',
  signInShort: 'Anmelden',
  statGrids: 'Rätsel',
  statWordsLearned: 'Gelernt',
  statVictories: 'Siege',
  trophyCabinet: 'Pokalvitrine',
  trophySub: '12 Monatspokale & Auszeichnungen',
  cupsYear: '12 Pokale {year}',
  distinctions: 'Auszeichnungen',
  earned: 'Erhalten',
  achievements: 'Erfolge',
  unlockedCount: 'freigeschaltet',
  unlockedSection: 'Freigeschaltet',
  inProgressSection: 'In Arbeit',
  wordbookCollected: 'Gesammelte Wörter',
  wordbookSubtitle: 'Dein mehrsprachiges Lexikon',
  wordbookEmptyTitle: 'Noch keine Wörter gespeichert',
  wordbookEmptyDesc: 'Löse Wörter auf dem Feld, um sie hier zu sammeln.',
  wordSavedSingular: '{n} Wort gespeichert',
  wordSavedPlural: '{n} Wörter gespeichert',
  dictionaries: 'Wörterbücher',
  dictionariesNote: 'Über 11.700 echte Wörter lokal in 5 Sprachen gespeichert — immer neue Rätsel ohne Wiederholung.',
  settingsAndThemes: 'Einstellungen & Themen',
  rules: 'Regeln & Boni',
  installApp: 'Auf Handy installieren',
  installAppLong: 'Auf iPhone / Android installieren',
  upgradePlus: 'Plus holen (Werbefrei)',
  plusActive: 'Master CrossWord Plus aktiv',
  difficultySection: 'Schwierigkeit (6 Modi)',
  twoModes: '2 Modi',
  tierLabels: { Facile: 'Leicht', Difficile: 'Schwer', Expert: 'Experte' },
  difficultyModes: {
    facile_1: {
      label: 'Leicht — Entspannt',
      shortLabel: 'Leicht I',
      description: 'Zugängliche Felder, 3 Startbuchstaben und ruhiger Gegner.',
    },
    facile_2: {
      label: 'Leicht — Klassisch',
      shortLabel: 'Leicht II',
      description: 'Zugängliche Felder, 2 Startbuchstaben und fairer Gegner.',
    },
    difficile_1: {
      label: 'Schwer — Taktisch',
      shortLabel: 'Schwer I',
      description: 'Dichtere Felder, 2 Startbuchstaben und strategischer Gegner.',
    },
    difficile_2: {
      label: 'Schwer — Fortgeschritten',
      shortLabel: 'Schwer II',
      description: 'Anspruchsvolle Felder, 1 Startbuchstabe und offensiver Gegner.',
    },
    expert_1: {
      label: 'Experte — Meister',
      shortLabel: 'Experte I',
      description: 'Große Felder, 1 Startbuchstabe und sehr cleverer Gegner.',
    },
    expert_2: {
      label: 'Experte — Großmeister',
      shortLabel: 'Experte II',
      description: 'Komplett leeres Feld (0 Startbuchstaben) gegen starken Rivalen.',
    },
  },
  difficultyNote: 'Diese Auswahl bleibt für alle Partien aktiv, bis du sie hier änderst.',
  themeSection: 'Farbthema & Augenkomfort',
  themes: {
    ivoire: { label: 'Elfenbein', desc: 'Sanft und warm' },
    brume: { label: 'Nordnebel', desc: 'Frisch und klar' },
    nuit: { label: 'Ruhige Nacht', desc: 'Blendfrei dunkel' },
  },
  gameModeSection: 'Spielmodus',
  duelMode: 'Duell gegen KI',
  duelDesc: 'Rundenbasiert gegen den Gegner',
  soloMode: 'Solo-Modus',
  soloDesc: 'Löse jedes Rätsel in deinem Tempo',
  subscriptionSection: 'Master CrossWord Plus',
  freePlan: 'Kostenlos',
  activeBadge: 'Aktiv',
  goPlusBtn: 'Plus holen',
  revertFree: 'Zur kostenlosen Version wechseln',
  freeStockSummary: '{h} Hinweise · {w} Wort/Wörter · {s} Tausch',
  audioSection: 'Ton & Haptik',
  sounds: 'Soundeffekte',
  haptics: 'Vibration',
  reactions: 'Combo-Animationen',
  reactionsDesc: 'Meldungen für Combos und Serien',
  helpSection: 'Hilfe & App',
  accountSection: 'Konto & Rangliste',
  guestMode: 'Gastmodus',
  signInAccount: 'Anmelden / Konto erstellen',
  signOut: 'Wechseln',
  lbTitle: 'Weltrangliste',
  lbWorld: 'Welt',
  lbCountry: 'Mein Land',
  lbWeekly: 'Woche',
  lbYou: 'Du',
  winsPlural: 'Siege',
  onbHeadline: 'Bereit zum Wortmeister?',
  onbSub: 'Melde dich an, um Käufe, Pokale und deinen Weltrang dauerhaft zu sichern.',
  onbUsername: 'Dein Spielername',
  onbUsernamePlaceholder: 'z. B. AlexMaster',
  onbEmail: 'E-Mail (optional)',
  onbEmailPlaceholder: 'du@beispiel.de',
  onbCountry: 'Land',
  onbCreateBtn: 'Mit Konto starten',
  onbGuestBtn: 'Als Gast fortfahren',
  onbAccountNote: 'Abos, Münzen und Booster bleiben mit deinem Konto verknüpft.',
  grades: ['Lehrling', 'Entdecker', 'Gelehrter', 'Stratege', 'Virtuose', 'Champion', 'Großmeister', 'Legende'],
  gradeOf: 'Rang',
  xpBefore: 'XP bis zum Rang',
  maxGrade: 'Höchster Rang erreicht!',
  shopTabBoosters: 'Booster',
  shopTabPacks: 'Truhen',
  shopTabCoins: 'Münzen & Plus',
  shopCoinsAria: 'Shop und Goldmünzen',
  inStock: 'Bestand',
  armed: 'Bereit!',
  armedCheck: 'Bereit ✓',
  arm: 'Aktivieren',
  scoreX2Short: 'Punkte ×2',
  shieldShort: 'Schild',
  radarShort: 'Radar ★',
  shopItems: {
    hints_3: { title: '3er-Hinweis-Pack', desc: 'Setzt einen exakten Buchstaben aufs Feld' },
    shuffles_3: { title: '3er-Tausch-Pack', desc: 'Erneuert sofort deine 5 Buchstaben' },
    words_2: { title: '2er-Wort-Pack', desc: 'Deckt ein ganzes Wort auf dem Feld auf' },
    double_points: { title: 'Punkte-Booster ×2', desc: 'Verdoppelt positive Punkte in 1 Partie' },
    no_penalty_shield: { title: 'Kein-Abzug-Schild', desc: 'Schützt vor −1 Pkt. in 1 Partie' },
    bonus_radar: { title: 'Bonus-Radar ★ (+2)', desc: 'Fügt 2 Bonusfelder ★ (+3) hinzu' },
    strategist_pack: {
      title: 'Strategen-Truhe',
      desc: '3 Hinweise + 3 Tausch + 2 Wörter + 1 ×2',
      badge: '−40 %',
    },
    grandmaster_pack: {
      title: 'Großmeister-Truhe',
      desc: '8 Hinweise + 6 Tausch + 5 Wörter + 2 ×2 + 2 Schilde',
      badge: 'Bestes Angebot',
    },
  },
  unlockForCoins: 'Für {cost} Münzen freischalten',
  earnCoinsAd: '+30 Münzen verdienen (5 s Werbung)',
  upgradePlusUnlimited: 'Master CrossWord Plus holen (∞)',
  coinsLabel: 'Münzen',
  gateHintTitle: 'Hinweis benötigt?',
  gateHintDesc: 'Sieh dir ein kurzes Video an, kaufe ein Pack mit Münzen oder wechsle zu Plus.',
  gateWordTitle: 'Ganzes Wort aufdecken?',
  gateWordDesc: 'Enthülle ein komplettes Wort per Video, Goldmünzen oder Plus.',
  gateSwapTitle: 'Buchstaben tauschen?',
  gateSwapDesc: 'Erneuere deine Ablage per Video, Goldmünzen oder Plus.',
  watchAdFree: 'Werbung ansehen (Gratis)',
  buyInShop: 'Im Shop kaufen',
  goToPlus: 'Master CrossWord Plus holen',
  adBadge: 'BELOHNUNGSWERBUNG',
  adClaim: 'Abholen',
  adCancel: 'Abbrechen',
  adReady: 'Belohnung bereit',
  adPlaying: 'Werbung läuft…',
  adCoinsUnlocked: '+30 Goldmünzen freigeschaltet.',
  adHintUnlocked: 'Dein gratis Hinweis ist bereit.',
  adWordUnlocked: 'Deine Wort-Aufdeckung ist bereit.',
  adSwapUnlocked: 'Dein gratis Tausch ist bereit.',
  adWaitSeconds: 'Belohnung in {n} s verfügbar.',
  adClaimCoinsBtn: '+30 Münzen abholen',
  adUseHintBtn: 'Hinweis nutzen',
  adRevealWordBtn: 'Wort aufdecken',
  adSwapLettersBtn: 'Buchstaben tauschen',
  adPleaseWait: 'Bitte warten {n} s…',
  plusSubtitle: 'Werbefrei, mit unbegrenzten Hilfen.',
  plusBenefits: [
    'Unbegrenzte Hinweise, Wörter & Tausch (∞)',
    'Keine Werbung auf dem Bildschirm',
    'Voller Zugriff auf 5 Wörterbücher & 12 Pokale',
    '+50 % Extra-Goldmünzen in jeder Partie',
  ],
  planAnnual: 'Jährlich',
  planAnnualSub: 'nur 2,50 € / Monat',
  planMonthly: 'Monatlich',
  planMonthlySub: 'jederzeit kündbar',
  planSaveBadge: '−50 %',
  plusCta: '7 Tage gratis testen — Plus aktivieren',
  plusSecure: 'Sichere Zahlung über den Store',
  plusCancelAnytime: 'Ohne Bindung • Jederzeit kündbar',
  rulesTitle: 'Regeln & Genaue Punkte',
  rulesSteps: [
    {
      title: 'Einfache, exakte Berechnung',
      body: '+1 Pkt. pro richtigem Buchstaben, +Wortlänge pro gelöstem Wort (z. B. 5 Buchstaben = +5 Pkt.), +3 Pkt. auf einem Bonusfeld ★ und +5 Pkt. für alle 5 Steine. Jeder Fehler kostet −1 Pkt. (0 mit Schild).',
    },
    {
      title: 'Klarer Serienbonus (kein ×4-Stapeln)',
      body: 'Fehlerfreie Züge in Folge geben einen festen Bonus: +2 Pkt. (2 Züge), +4 Pkt. (3 Züge), +6 Pkt. (4+ Züge). Mit Punkte ×2 wird die positive Zugsumme nur einmal verdoppelt.',
    },
    {
      title: 'Rechnung pro Zug & Pfad',
      body: 'Die genaue Formel erscheint nach jedem Zug (tippe auf deinen Punktestand zum Nachlesen). Im Duell musst du die KI schlagen oder unentschieden spielen, um weiterzukommen!',
    },
  ],
  rulesGotIt: 'Verstanden',
  installTitle: 'Master CrossWord installieren',
  installIntro: 'Füge Master CrossWord zum Startbildschirm hinzu, um wie in einer echten App im Vollbild und offline zu spielen.',
  installNow: 'Jetzt installieren',
  installIosTitle: 'Auf iPhone / iPad (Safari)',
  installIosStep1Before: 'Tippe unten auf',
  installIosShare: 'Teilen',
  installIosStep1After: '.',
  installIosStep2: 'Wähle „Zum Home-Bildschirm“ und tippe auf Hinzufügen.',
  installAndroidTitle: 'Auf Android (Chrome)',
  installAndroidStep1: 'Tippe oben rechts auf das Menü ⋮.',
  installAndroidStep2: 'Wähle „App installieren“.',
  distinctionItems: {
    firstWin: { title: 'Erster Sieg', desc: '1 Duell gewinnen' },
    solarStreak: { title: 'Sonnenserie', desc: '3 Siege in Folge' },
    undefeated: { title: 'Unbesiegter Meister', desc: '10 Duelle gewinnen' },
    precisionStreak: { title: 'Präzisionsserie', desc: 'Fehlerfrei (3 Züge)' },
    surgeon: { title: 'Chirurg', desc: 'Fehlerfrei (4 Züge)' },
    starHunter: { title: 'Sternjäger ★', desc: '5 Bonusfelder ★' },
    goldenHand: { title: 'Goldene Hand', desc: '3 volle Züge (5/5)' },
    grandLexicon: { title: 'Großes Lexikon', desc: '25 Wörter gelernt' },
    polyglot: { title: 'Polyglott', desc: 'In 2 Sprachen spielen' },
    dailyHero: { title: 'Tagesheld', desc: '7 Tagesrätsel lösen' },
    marathoner: { title: 'Marathonläufer', desc: '20 Rätsel abschließen' },
    legend: { title: 'Legende', desc: 'Level 10 erreichen' },
  },
  achievementItems: {
    'first-steps': { title: 'Erste Schritte', desc: '3 Rätsel lösen' },
    'first-daily': { title: 'Erster Tagespokal', desc: '1 Tagesrätsel abschließen' },
    'letters-100': { title: 'Im Fluss', desc: '100 richtige Buchstaben setzen' },
    'wins-5': { title: 'Duellgeist', desc: '5 Partien gewinnen' },
    'login-7': { title: 'Treuer Spieler', desc: 'An 7 Tagen anmelden' },
    'letters-500': { title: 'Volle Fahrt', desc: '500 richtige Buchstaben setzen' },
    'daily-10': { title: 'Pokaljäger', desc: '10 Tagesrätsel abschließen' },
    'puzzles-25': { title: 'Routinier', desc: '25 Rätsel lösen' },
    'login-30': { title: 'Immer dabei', desc: 'An 30 Tagen anmelden' },
    'letters-5000': { title: 'Wort-Guru', desc: '5.000 richtige Buchstaben setzen' },
  },
};

export const UI_STRINGS: Record<DictionaryLang, UiStrings> = { fr: FR, en: EN, es: ES, it: IT, de: DE };

export function getStrings(lang: DictionaryLang): UiStrings {
  return UI_STRINGS[lang] ?? EN;
}

export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}
