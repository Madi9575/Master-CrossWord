import type { DictionaryLang } from '../data/dictionaries';

export interface UiStrings {
  // Tabs
  tabPlay: string;
  tabDaily: string;
  tabProfile: string;
  // Home
  chapter: string;
  puzzle: string;
  play: string;
  continue: string;
  replay: string;
  dailyChallenge: string;
  dailyDone: string;
  dailyReward: string;
  shop: string;
  shopSub: string;
  wordbook: string;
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
  submit: string;
  pass: string;
  exchange: string;
  recall: string;
  wordBtn: string;
  hint: string;
  tapClueHint: string;
  thinking: string;
  goodJob: string;
  superb: string;
  brilliant: string;
  masterful: string;
  exceptional: string;
  keepGoing: string;
  missedLetters: string;
  fullRack: string;
  // Modals & Victory
  victory: string;
  draw: string;
  boardDone: string;
  aiWins: string;
  victorySub: string;
  lossSub: string;
  nextGrid: string;
  home: string;
  bestTurn: string;
  fullRacks: string;
  patienceTitle: string;
  letAiPlay: string;
  backToTurn: string;
  // Celebration Unlock
  congrats: string;
  newGradeTitle: string;
  newAchievementTitle: string;
  viewRewards: string;
  keepPlaying: string;
  // Profile & Settings
  profile: string;
  settings: string;
  back: string;
  trophyCabinet: string;
  trophySub: string;
  achievements: string;
  unlockedCount: string;
  dictionaries: string;
  rules: string;
  installApp: string;
  upgradePlus: string;
  plusActive: string;
  difficultySection: string;
  difficultyNote: string;
  themeSection: string;
  gameModeSection: string;
  duelMode: string;
  duelDesc: string;
  soloMode: string;
  soloDesc: string;
  audioSection: string;
  sounds: string;
  haptics: string;
  reactions: string;
  reactionsDesc: string;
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
  // Onboarding (step 2 localized)
  onbHeadline: string;
  onbSub: string;
  onbUsername: string;
  onbEmail: string;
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
  inStock: string;
  armed: string;
  arm: string;
  earnCoinsAd: string;
  // Splash
  loadingGrids: string;
}

const FR: UiStrings = {
  tabPlay: 'Jouer',
  tabDaily: 'Quotidien',
  tabProfile: 'Profil',
  chapter: 'Chapitre',
  puzzle: 'Casse-tête',
  play: 'Jouer',
  continue: 'Continuer',
  replay: 'Rejouer',
  dailyChallenge: 'Défi du jour',
  dailyDone: 'Défi validé (+50 pièces)',
  dailyReward: 'Récompense : +50 pièces',
  shop: 'Boutique',
  shopSub: 'Indices, Bouclier & ×2',
  wordbook: 'Carnet de mots',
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
  submit: 'Valider',
  pass: 'Passer',
  exchange: 'Échanger',
  recall: 'Rappel',
  wordBtn: 'Mot',
  hint: 'Indice',
  tapClueHint: 'Touchez une case d’indice',
  thinking: 'réfléchit…',
  goodJob: 'Bien joué',
  superb: 'Superbe',
  brilliant: 'Brillant',
  masterful: 'Magistral',
  exceptional: 'Exceptionnel',
  keepGoing: 'Continuez sur cette lancée',
  missedLetters: 'ratée(s)',
  fullRack: 'Main pleine +5',
  victory: 'Victoire',
  draw: 'Égalité',
  boardDone: 'Grille terminée',
  aiWins: 'l’emporte',
  victorySub: 'Tous les mots ont été complétés.',
  lossSub: 'Belle partie, prenez votre revanche sur la prochaine grille.',
  nextGrid: 'Grille suivante',
  home: 'Accueil',
  bestTurn: 'Meilleur tour',
  fullRacks: 'Mains pleines',
  patienceTitle: 'La patience paie toujours',
  letAiPlay: 'Laisser jouer',
  backToTurn: 'Revenir à mon tour',
  congrats: 'Félicitations !',
  newGradeTitle: 'Nouveau Grade atteint',
  newAchievementTitle: 'Réussite débloquée',
  viewRewards: 'Voir mes récompenses',
  keepPlaying: 'Continuer à jouer',
  profile: 'Profil',
  settings: 'Paramètres',
  back: 'Retour',
  trophyCabinet: 'Vitrine des coupes',
  trophySub: '12 coupes mensuelles et distinctions',
  achievements: 'Réussites',
  unlockedCount: 'débloquées',
  dictionaries: 'Langue & Dictionnaire',
  rules: 'Règles & Bonus',
  installApp: 'Installer sur téléphone',
  upgradePlus: 'Passer à Plus (Sans pub)',
  plusActive: 'Master CrossWord Plus actif',
  difficultySection: 'Niveau de difficulté (6 modes)',
  difficultyNote: 'Ce choix reste définitif jusqu’à ce que vous le modifiiez ici.',
  themeSection: 'Ambiance & Confort visuel',
  gameModeSection: 'Mode de partie',
  duelMode: 'Duel contre l’IA',
  duelDesc: 'Tour par tour face à l’adversaire',
  soloMode: 'Mode Solo',
  soloDesc: 'Complétez chaque grille à votre rythme',
  audioSection: 'Audio & Sensations',
  sounds: 'Effets sonores',
  haptics: 'Vibrations tactiles',
  reactions: 'Réactions animées',
  reactionsDesc: 'Messages de combos et séries',
  accountSection: 'Compte & Classement',
  guestMode: 'Mode visiteur',
  signInAccount: 'Se connecter / Créer un compte',
  signOut: 'Changer de compte',
  lbTitle: 'Classement Mondial',
  lbWorld: 'Monde',
  lbCountry: 'Mon pays',
  lbWeekly: 'Semaine',
  lbYou: 'Vous',
  onbHeadline: 'Prêt à devenir Maître des Mots ?',
  onbSub: 'Créez votre compte pour sauvegarder vos achats, vos coupes et grimper dans le classement mondial.',
  onbUsername: 'Votre pseudo de joueur',
  onbEmail: 'Adresse e-mail (optionnel)',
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
  inStock: 'En stock',
  armed: 'Armé !',
  arm: 'Activer',
  earnCoinsAd: 'Gagner +30 pièces (Pub 5 s)',
  loadingGrids: 'Préparation de vos grilles…',
};

const EN: UiStrings = {
  tabPlay: 'Play',
  tabDaily: 'Daily',
  tabProfile: 'Profile',
  chapter: 'Chapter',
  puzzle: 'Puzzle',
  play: 'Play',
  continue: 'Continue',
  replay: 'Replay',
  dailyChallenge: 'Daily Puzzle',
  dailyDone: 'Completed (+50 coins)',
  dailyReward: 'Reward: +50 coins',
  shop: 'Shop',
  shopSub: 'Hints, Shield & ×2',
  wordbook: 'Wordbook',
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
  submit: 'Submit',
  pass: 'Pass',
  exchange: 'Swap',
  recall: 'Recall',
  wordBtn: 'Word',
  hint: 'Hint',
  tapClueHint: 'Tap any clue cell',
  thinking: 'thinking…',
  goodJob: 'Well played',
  superb: 'Superb',
  brilliant: 'Brilliant',
  masterful: 'Masterful',
  exceptional: 'Unstoppable',
  keepGoing: 'Keep up the momentum',
  missedLetters: 'missed',
  fullRack: 'Full Rack +5',
  victory: 'Victory',
  draw: 'Draw',
  boardDone: 'Puzzle Complete',
  aiWins: 'wins',
  victorySub: 'Every word on the board has been solved.',
  lossSub: 'Close match — claim your rematch on the next grid.',
  nextGrid: 'Next Puzzle',
  home: 'Home',
  bestTurn: 'Best turn',
  fullRacks: 'Full racks',
  patienceTitle: 'Patience always pays off',
  letAiPlay: 'Let opponent play',
  backToTurn: 'Back to my turn',
  congrats: 'Congratulations!',
  newGradeTitle: 'New Rank Reached',
  newAchievementTitle: 'Achievement Unlocked',
  viewRewards: 'View Rewards',
  keepPlaying: 'Keep Playing',
  profile: 'Profile',
  settings: 'Settings',
  back: 'Back',
  trophyCabinet: 'Trophy Cabinet',
  trophySub: '12 monthly cups & distinctions',
  achievements: 'Achievements',
  unlockedCount: 'unlocked',
  dictionaries: 'Language & Dictionary',
  rules: 'Rules & Bonuses',
  installApp: 'Install on Phone',
  upgradePlus: 'Upgrade to Plus (No Ads)',
  plusActive: 'Master CrossWord Plus Active',
  difficultySection: 'Difficulty Level (6 modes)',
  difficultyNote: 'Your choice remains active until you change it here.',
  themeSection: 'Theme & Eye Comfort',
  gameModeSection: 'Game Mode',
  duelMode: 'AI Duel',
  duelDesc: 'Strategic turn-by-turn match',
  soloMode: 'Solo Mode',
  soloDesc: 'Solve every puzzle at your own pace',
  audioSection: 'Audio & Haptics',
  sounds: 'Sound Effects',
  haptics: 'Haptic Vibration',
  reactions: 'Combo Animations',
  reactionsDesc: 'Score & streak celebrations',
  accountSection: 'Account & Rankings',
  guestMode: 'Guest Mode',
  signInAccount: 'Sign In / Create Account',
  signOut: 'Switch Account',
  lbTitle: 'Global Leaderboard',
  lbWorld: 'World',
  lbCountry: 'Country',
  lbWeekly: 'Weekly',
  lbYou: 'You',
  onbHeadline: 'Ready to Master Every Grid?',
  onbSub: 'Sign in to link your purchases, collect monthly trophies and climb the global leaderboard.',
  onbUsername: 'Your player nickname',
  onbEmail: 'Email address (optional)',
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
  inStock: 'Owned',
  armed: 'Armed!',
  arm: 'Equip',
  earnCoinsAd: 'Earn +30 Coins (5s Ad)',
  loadingGrids: 'Preparing your puzzles…',
};

const ES: UiStrings = {
  ...EN,
  tabPlay: 'Jugar',
  tabDaily: 'Diario',
  tabProfile: 'Perfil',
  chapter: 'Capítulo',
  puzzle: 'Crucigrama',
  play: 'Jugar',
  continue: 'Continuar',
  replay: 'Repetir',
  dailyChallenge: 'Desafío diario',
  dailyDone: 'Completado (+50 monedas)',
  dailyReward: 'Premio: +50 monedas',
  shop: 'Tienda',
  shopSub: 'Pistas, Escudo y ×2',
  wordbook: 'Cuaderno',
  leaderboard: 'Ranking',
  worldRank: 'Puesto mundial',
  you: 'Tú',
  bag: 'Bolsa',
  words: 'palabras',
  submit: 'Validar',
  pass: 'Pasar',
  exchange: 'Cambiar',
  recall: 'Devolver',
  wordBtn: 'Palabra',
  hint: 'Pista',
  tapClueHint: 'Toca una casilla de pista',
  thinking: 'pensando…',
  goodJob: 'Bien hecho',
  superb: 'Genial',
  brilliant: 'Brillante',
  masterful: 'Magistral',
  exceptional: 'Imparable',
  keepGoing: 'Sigue con esta racha',
  missedLetters: 'falladas',
  fullRack: 'Pleno +5',
  victory: 'Victoria',
  draw: 'Empate',
  boardDone: 'Grilla completada',
  aiWins: 'gana',
  nextGrid: 'Siguiente',
  home: 'Inicio',
  bestTurn: 'Mejor turno',
  fullRacks: 'Plenos',
  patienceTitle: 'La paciencia siempre paga',
  letAiPlay: 'Dejar jugar al rival',
  backToTurn: 'Volver a mi turno',
  congrats: '¡Felicidades!',
  newGradeTitle: 'Nuevo rango alcanzado',
  newAchievementTitle: 'Logro desbloqueado',
  viewRewards: 'Ver mis premios',
  keepPlaying: 'Seguir jugando',
  profile: 'Perfil',
  settings: 'Ajustes',
  back: 'Volver',
  trophyCabinet: 'Vitrina de copas',
  achievements: 'Logros',
  dictionaries: 'Idioma y Diccionario',
  rules: 'Reglas y Bonos',
  installApp: 'Instalar en teléfono',
  upgradePlus: 'Pasar a Plus (Sin anuncios)',
  difficultySection: 'Dificultad (6 modos)',
  themeSection: 'Tema visual',
  gameModeSection: 'Modo de juego',
  duelMode: 'Duelo contra IA',
  soloMode: 'Modo Solo',
  audioSection: 'Audio y Vibración',
  sounds: 'Efectos de sonido',
  haptics: 'Vibración táctil',
  reactions: 'Animaciones de combo',
  lbTitle: 'Clasificación Mundial',
  lbWorld: 'Mundo',
  lbCountry: 'País',
  lbWeekly: 'Semana',
  lbYou: 'Tú',
  onbHeadline: '¿Listo para dominar las palabras?',
  onbSub: 'Inicia sesión para guardar tus compras, copas y competir en el ranking mundial.',
  onbUsername: 'Tu apodo de jugador',
  onbEmail: 'Correo electrónico (opcional)',
  onbCountry: 'País',
  onbCreateBtn: 'Entrar con mi cuenta',
  onbGuestBtn: 'Entrar como visitante',
  grades: ['Aprendiz', 'Curioso', 'Erudito', 'Estratega', 'Virtuoso', 'Campeón', 'Gran Maestro', 'Leyenda'],
  loadingGrids: 'Preparando tus grillas…',
};

const IT: UiStrings = {
  ...EN,
  tabPlay: 'Gioca',
  tabDaily: 'Quotidiano',
  tabProfile: 'Profilo',
  chapter: 'Capitolo',
  puzzle: 'Cruciverba',
  play: 'Gioca',
  continue: 'Continua',
  replay: 'Rigioca',
  dailyChallenge: 'Sfida del giorno',
  dailyDone: 'Completata (+50 monete)',
  dailyReward: 'Premio: +50 monete',
  shop: 'Negozio',
  shopSub: 'Indizi, Scudo e ×2',
  wordbook: 'Quaderno',
  leaderboard: 'Classifica',
  worldRank: 'Classifica mondiale',
  you: 'Tu',
  bag: 'Sacco',
  words: 'parole',
  submit: 'Conferma',
  pass: 'Passa',
  exchange: 'Scambia',
  recall: 'Richiama',
  wordBtn: 'Parola',
  hint: 'Indizio',
  tapClueHint: 'Tocca una casella indizio',
  thinking: 'sta pensando…',
  goodJob: 'Ben fatto',
  superb: 'Superbo',
  brilliant: 'Brillante',
  masterful: 'Magistrale',
  exceptional: 'Inarrestabile',
  keepGoing: 'Continua così',
  missedLetters: 'errate',
  fullRack: 'Mano piena +5',
  victory: 'Vittoria',
  draw: 'Pareggio',
  boardDone: 'Schema completato',
  aiWins: 'vince',
  nextGrid: 'Prossimo schema',
  home: 'Home',
  bestTurn: 'Miglior turno',
  fullRacks: 'Mani piene',
  patienceTitle: 'La pazienza ripaga sempre',
  letAiPlay: 'Fai giocare il rivale',
  backToTurn: 'Torna al mio turno',
  congrats: 'Congratulazioni!',
  newGradeTitle: 'Nuovo grado raggiunto',
  newAchievementTitle: 'Obiettivo sbloccato',
  viewRewards: 'Vedi ricompense',
  keepPlaying: 'Continua a giocare',
  profile: 'Profilo',
  settings: 'Impostazioni',
  back: 'Indietro',
  trophyCabinet: 'Vetrina coppe',
  achievements: 'Obiettivi',
  dictionaries: 'Lingua e Dizionario',
  rules: 'Regole e Bonus',
  installApp: 'Installa sul telefono',
  upgradePlus: 'Passa a Plus (Senza pub)',
  difficultySection: 'Difficoltà (6 modalità)',
  themeSection: 'Tema visivo',
  gameModeSection: 'Modalità di gioco',
  duelMode: 'Duello contro IA',
  soloMode: 'Modalità Solo',
  audioSection: 'Audio e Vibrazione',
  sounds: 'Effetti sonori',
  haptics: 'Vibrazione tattile',
  reactions: 'Animazioni combo',
  lbTitle: 'Classifica Mondiale',
  lbWorld: 'Mondo',
  lbCountry: 'Paese',
  lbWeekly: 'Settimana',
  lbYou: 'Tu',
  onbHeadline: 'Pronto a dominare le parole?',
  onbSub: 'Accedi per collegare acquisti, coppe e scalare la classifica mondiale.',
  onbUsername: 'Il tuo nome giocatore',
  onbEmail: 'Email (opzionale)',
  onbCountry: 'Paese',
  onbCreateBtn: 'Accedi con il mio account',
  onbGuestBtn: 'Entra come ospite',
  grades: ['Apprendista', 'Curioso', 'Erudito', 'Stratega', 'Virtuoso', 'Campione', 'Gran Maestro', 'Leggenda'],
  loadingGrids: 'Preparazione degli schemi…',
};

const DE: UiStrings = {
  ...EN,
  tabPlay: 'Spielen',
  tabDaily: 'Täglich',
  tabProfile: 'Profil',
  chapter: 'Kapitel',
  puzzle: 'Rätsel',
  play: 'Spielen',
  continue: 'Weiter',
  replay: 'Nochmal',
  dailyChallenge: 'Tagesrätsel',
  dailyDone: 'Abgeschlossen (+50 Münzen)',
  dailyReward: 'Belohnung: +50 Münzen',
  shop: 'Shop',
  shopSub: 'Hinweise, Schild & ×2',
  wordbook: 'Wörterbuch',
  leaderboard: 'Rangliste',
  worldRank: 'Weltrangliste',
  you: 'Du',
  bag: 'Beutel',
  words: 'Wörter',
  submit: 'Bestätigen',
  pass: 'Passen',
  exchange: 'Tauschen',
  recall: 'Zurück',
  wordBtn: 'Wort',
  hint: 'Hinweis',
  tapClueHint: 'Tippe auf ein Hinweisfeld',
  thinking: 'überlegt…',
  goodJob: 'Gut gemacht',
  superb: 'Stark',
  brilliant: 'Brillant',
  masterful: 'Meisterhaft',
  exceptional: 'Unaufhaltsam',
  keepGoing: 'Weiter so!',
  missedLetters: 'falsch',
  fullRack: 'Alle 5 +5',
  victory: 'Sieg',
  draw: 'Unentschieden',
  boardDone: 'Rätsel gelöst',
  aiWins: 'gewinnt',
  nextGrid: 'Nächstes Rätsel',
  home: 'Start',
  bestTurn: 'Bester Zug',
  fullRacks: 'Volle Züge',
  patienceTitle: 'Geduld zahlt sich aus',
  letAiPlay: 'Gegner ziehen lassen',
  backToTurn: 'Zurück zu meinem Zug',
  congrats: 'Glückwunsch!',
  newGradeTitle: 'Neuer Rang erreicht',
  newAchievementTitle: 'Erfolg freigeschaltet',
  viewRewards: 'Belohnungen ansehen',
  keepPlaying: 'Weiterspielen',
  profile: 'Profil',
  settings: 'Einstellungen',
  back: 'Zurück',
  trophyCabinet: 'Pokalvitrine',
  achievements: 'Erfolge',
  dictionaries: 'Sprache & Wörterbuch',
  rules: 'Regeln & Boni',
  installApp: 'Auf Handy installieren',
  upgradePlus: 'Plus holen (Werbefrei)',
  difficultySection: 'Schwierigkeit (6 Modi)',
  themeSection: 'Farbthema',
  gameModeSection: 'Spielmodus',
  duelMode: 'Duell gegen KI',
  soloMode: 'Solo-Modus',
  audioSection: 'Ton & Vibration',
  sounds: 'Soundeffekte',
  haptics: 'Vibration',
  reactions: 'Combo-Animationen',
  lbTitle: 'Weltrangliste',
  lbWorld: 'Welt',
  lbCountry: 'Land',
  lbWeekly: 'Woche',
  lbYou: 'Du',
  onbHeadline: 'Bereit zum Wortmeister?',
  onbSub: 'Melde dich an, um Käufe, Pokale und deinen Weltrang zu sichern.',
  onbUsername: 'Dein Spielername',
  onbEmail: 'E-Mail (optional)',
  onbCountry: 'Land',
  onbCreateBtn: 'Mit Konto starten',
  onbGuestBtn: 'Als Gast fortfahren',
  grades: ['Lehrling', 'Entdecker', 'Gelehrter', 'Stratege', 'Virtuose', 'Champion', 'Großmeister', 'Legende'],
  loadingGrids: 'Rätsel werden geladen…',
};

export const UI_STRINGS: Record<DictionaryLang, UiStrings> = { fr: FR, en: EN, es: ES, it: IT, de: DE };

export function getStrings(lang: DictionaryLang): UiStrings {
  return UI_STRINGS[lang] ?? EN;
}
