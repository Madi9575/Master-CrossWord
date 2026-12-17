import type { DictionaryLang } from '../data/dictionaries';
import type { DifficultyModeId, GameMode, SavedGameState } from '../engine/gameLogic';

const SAVES_KEY_PREFIX = 'mcw_saves_v8';
const STATS_KEY_PREFIX = 'mcw_stats_v8';
const SETTINGS_KEY_PREFIX = 'mcw_settings_v8';
const ACCOUNT_KEY = 'mcw_active_account_v1';
const ONBOARDED_KEY = 'mcw_onboarded_v1';
const LEGAL_ACCEPTED_KEY = 'mcw_legal_accepted_v1';
const TUTORIAL_DONE_PREFIX = 'mcw_tutorial_done_v1';
const WELCOME_GIFT_PREFIX = 'mcw_welcome_gift_claimed_v1';
const DAILY_INTRO_SEEN_KEY = 'mcw_daily_intro_seen_v1';
const DEVICE_SALT_KEY = 'mcw_device_salt_v1';

export type AuthProviderId = 'guest' | 'local' | 'email' | 'google' | 'play_games' | 'apple' | 'facebook';

export interface UserAccount {
  id: string;
  username: string;
  email?: string;
  photoUrl?: string;
  authProvider?: AuthProviderId;
  country: string;
  countryExplicit?: boolean;
  isGuest: boolean;
  createdAt: number;
}

export interface WordUsageEntry {
  count: number;
  lastAt: number;
}

let cryptoCounter = 0;

function randomHexBytes(byteCount: number): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const buf = new Uint8Array(byteCount);
      crypto.getRandomValues(buf);
      return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // fallback below
  }
  let out = '';
  for (let i = 0; i < byteCount; i++) {
    out += Math.floor(Math.random() * 256).toString(16).padStart(2, '0');
  }
  return out;
}

/** Persistent per-device random salt so 10 phones never share the same puzzle stream. */
export function getOrCreateDeviceSalt(): string {
  try {
    const existing = localStorage.getItem(DEVICE_SALT_KEY);
    if (existing && existing.length >= 16) return existing;
    const fresh = randomHexBytes(16);
    localStorage.setItem(DEVICE_SALT_KEY, fresh);
    return fresh;
  } catch {
    return randomHexBytes(16);
  }
}

/** Fresh cryptographic nonce combining CSPRNG bytes, monotonic counter, and high-res timestamp. */
export function generateCryptoNonce(): string {
  cryptoCounter = (cryptoCounter + 1) >>> 0;
  const hiRes =
    typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? Math.floor(performance.now() * 1000).toString(36)
      : Date.now().toString(36);
  return `${randomHexBytes(8)}-${hiRes}-${cryptoCounter.toString(36)}`;
}

/** True only if the player has actually placed at least 1 letter or advanced past turn 1. */
export function hasPlayerMadeProgress(saved: SavedGameState | null | undefined): boolean {
  if (!saved || saved.finished) return false;
  if (saved.turnNumber > 1) return true;
  if (saved.playerScore > 0 || saved.aiScore > 0) return true;
  return Object.values(saved.lockedCells ?? {}).some((c) => c.owner !== 'starter');
}

export function defaultCountryForLang(lang: DictionaryLang): string {
  switch (lang) {
    case 'fr': return 'FR';
    case 'es': return 'ES';
    case 'it': return 'IT';
    case 'de': return 'DE';
    default: return 'US';
  }
}

const LANG_DISPLAY_NAMES: Record<DictionaryLang, Record<DictionaryLang, string>> = {
  fr: { fr: 'Français', en: 'Anglais', es: 'Espagnol', it: 'Italien', de: 'Allemand' },
  en: { fr: 'French', en: 'English', es: 'Spanish', it: 'Italian', de: 'German' },
  es: { fr: 'Francés', en: 'Inglés', es: 'Español', it: 'Italiano', de: 'Alemán' },
  it: { fr: 'Francese', en: 'Inglese', es: 'Spagnolo', it: 'Italiano', de: 'Tedesco' },
  de: { fr: 'Französisch', en: 'Englisch', es: 'Spanisch', it: 'Italienisch', de: 'Deutsch' },
};

export function getLocalizedLanguageName(target: DictionaryLang, uiLang: DictionaryLang): string {
  return LANG_DISPLAY_NAMES[uiLang]?.[target] ?? LANG_DISPLAY_NAMES.en[target];
}

export function getLangLocale(lang: DictionaryLang): string {
  switch (lang) {
    case 'fr': return 'fr-FR';
    case 'es': return 'es-ES';
    case 'it': return 'it-IT';
    case 'de': return 'de-DE';
    default: return 'en-US';
  }
}

export function hasCompletedOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDED_KEY) === '1';
  } catch {
    return false;
  }
}

export function markOnboardingComplete() {
  try {
    localStorage.setItem(ONBOARDED_KEY, '1');
  } catch {
    // ignore
  }
}

export function hasAcceptedLegal(): boolean {
  try {
    return localStorage.getItem(LEGAL_ACCEPTED_KEY) === '1';
  } catch {
    return false;
  }
}

export function markLegalAccepted() {
  try {
    localStorage.setItem(LEGAL_ACCEPTED_KEY, '1');
  } catch {
    // ignore
  }
}

export function hasCompletedTutorial(accountId?: string): boolean {
  try {
    return localStorage.getItem(acctKey(TUTORIAL_DONE_PREFIX, accountId)) === '1';
  } catch {
    return false;
  }
}

export function markTutorialComplete(accountId?: string) {
  try {
    localStorage.setItem(acctKey(TUTORIAL_DONE_PREFIX, accountId), '1');
  } catch {
    // ignore
  }
}

export function hasClaimedWelcomeGift(accountId?: string): boolean {
  try {
    return localStorage.getItem(acctKey(WELCOME_GIFT_PREFIX, accountId)) === '1';
  } catch {
    return false;
  }
}

export function markWelcomeGiftClaimed(accountId?: string) {
  try {
    localStorage.setItem(acctKey(WELCOME_GIFT_PREFIX, accountId), '1');
  } catch {
    // ignore
  }
}

export function hasSeenDailyIntro(): boolean {
  try {
    return localStorage.getItem(DAILY_INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markDailyIntroSeen() {
  try {
    localStorage.setItem(DAILY_INTRO_SEEN_KEY, '1');
  } catch {
    // ignore
  }
}

export function loadActiveAccount(): UserAccount {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    id: 'guest',
    username: 'Guest',
    country: 'FR',
    isGuest: true,
    createdAt: Date.now(),
  };
}

export function saveActiveAccount(account: UserAccount) {
  try {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  } catch {
    // ignore
  }
}

function acctKey(prefix: string, accountId?: string): string {
  const id = accountId ?? loadActiveAccount().id;
  return `${prefix}_${id}`;
}

export type SubscriptionPlan = 'monthly' | 'annual';
export type AppTheme = 'ivoire' | 'brume' | 'nuit';

export interface PlayerGrade {
  rank: number;
  title: string;
  minXp: number;
  gemColor: string;
  gemDark: string;
  gemLight: string;
}

export const PLAYER_GRADES: PlayerGrade[] = [
  { rank: 1, title: 'Apprenti', minXp: 0, gemColor: '#22C55E', gemDark: '#15803D', gemLight: '#BBF7D0' },
  { rank: 2, title: 'Curieux', minXp: 150, gemColor: '#10B981', gemDark: '#047857', gemLight: '#A7F3D0' },
  { rank: 3, title: 'Érudit', minXp: 400, gemColor: '#3B82F6', gemDark: '#1D4ED8', gemLight: '#BFDBFE' },
  { rank: 4, title: 'Stratège', minXp: 800, gemColor: '#0EA5E9', gemDark: '#0369A1', gemLight: '#BAE6FD' },
  { rank: 5, title: 'Virtuose', minXp: 1400, gemColor: '#8B5CF6', gemDark: '#6D28D9', gemLight: '#DDD6FE' },
  { rank: 6, title: 'Champion', minXp: 2200, gemColor: '#F59E0B', gemDark: '#B45309', gemLight: '#FDE68A' },
  { rank: 7, title: 'Grand Maître', minXp: 3500, gemColor: '#EF4444', gemDark: '#B91C1C', gemLight: '#FECACA' },
  { rank: 8, title: 'Légende', minXp: 5500, gemColor: '#FACC15', gemDark: '#A16207', gemLight: '#FEF9C3' },
];

export function getPlayerGrade(totalXp: number): {
  grade: PlayerGrade;
  nextGrade: PlayerGrade | null;
  progressPct: number;
  xpInGrade: number;
  xpNeeded: number;
} {
  let current = PLAYER_GRADES[0];
  let next: PlayerGrade | null = PLAYER_GRADES[1];
  for (let i = 0; i < PLAYER_GRADES.length; i++) {
    if (totalXp >= PLAYER_GRADES[i].minXp) {
      current = PLAYER_GRADES[i];
      next = PLAYER_GRADES[i + 1] ?? null;
    }
  }
  if (!next) {
    return { grade: current, nextGrade: null, progressPct: 100, xpInGrade: totalXp - current.minXp, xpNeeded: 0 };
  }
  const span = next.minXp - current.minXp;
  const inGrade = totalXp - current.minXp;
  return {
    grade: current,
    nextGrade: next,
    progressPct: Math.min(100, Math.round((inGrade / span) * 100)),
    xpInGrade: inGrade,
    xpNeeded: span,
  };
}

export interface LearnedWord {
  word: string;
  clue: string;
  lang: DictionaryLang;
  learnedAt: number;
}

export interface UserSettings {
  difficultyMode: DifficultyModeId; // Definitive until changed in Paramètres
  language: DictionaryLang;
  theme: AppTheme;
  mode: GameMode;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  animatedReactions: boolean;
  isSubscribed: boolean;
  subscriptionPlan?: SubscriptionPlan;
  coins: number;
  freeHints: number;
  freeShuffles: number;
  freeWordReveals: number;
  doublePointsBoosts: number;
  doublePointsArmed: boolean;
  noPenaltyShields: number;
  noPenaltyArmed: boolean;
  bonusRadarBoosts: number;
  bonusRadarArmed: boolean;
}

export interface PuzzleRecord {
  completed: boolean;
  wins: number;
  bestScore: number;
  bestStars?: number;
  lastPlayedAt: number;
}

export interface PlayerStats {
  campaignLevel: number;
  gamesPlayed: number;
  gamesWon: number;
  consecutiveWins: number;
  bestConsecutiveWins: number;
  totalWordsCompleted: number;
  totalLettersPlaced: number;
  totalBonusCellsHit: number;
  totalFullRacks: number;
  totalXp: number;
  bestSingleScore: number;
  bestPrecisionStreak: number;
  languagesPlayed: DictionaryLang[];
  dailyCompletedDates: string[]; // YYYY-MM-DD
  loginDays: string[]; // YYYY-MM-DD
  learnedWords: LearnedWord[];
  recentUsedWords: string[]; // Legacy rolling list (kept for backwards compatibility)
  wordHistory: Record<string, WordUsageEntry>; // Per-language LRU usage map keyed `${lang}:${WORD}` (capped ~2500)
  claimedChapterChests: number[];
  records: Record<string, PuzzleRecord>;
}

export const DEFAULT_SETTINGS: UserSettings = {
  difficultyMode: 'facile_1',
  language: 'fr',
  theme: 'ivoire',
  mode: 'duel',
  soundEnabled: true,
  hapticsEnabled: true,
  animatedReactions: true,
  isSubscribed: false,
  coins: 180,
  freeHints: 3,
  freeShuffles: 2,
  freeWordReveals: 2,
  doublePointsBoosts: 1,
  doublePointsArmed: false,
  noPenaltyShields: 1,
  noPenaltyArmed: false,
  bonusRadarBoosts: 1,
  bonusRadarArmed: false,
};

const DEFAULT_STATS: PlayerStats = {
  campaignLevel: 1,
  gamesPlayed: 0,
  gamesWon: 0,
  consecutiveWins: 0,
  bestConsecutiveWins: 0,
  totalWordsCompleted: 0,
  totalLettersPlaced: 0,
  totalBonusCellsHit: 0,
  totalFullRacks: 0,
  totalXp: 0,
  bestSingleScore: 0,
  bestPrecisionStreak: 0,
  languagesPlayed: ['fr'],
  dailyCompletedDates: [],
  loginDays: [],
  learnedWords: [],
  recentUsedWords: [],
  wordHistory: {},
  claimedChapterChests: [],
  records: {},
};

export function loadSettings(accountId?: string): UserSettings {
  try {
    const raw = localStorage.getItem(acctKey(SETTINGS_KEY_PREFIX, accountId));
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings, accountId?: string) {
  try {
    localStorage.setItem(acctKey(SETTINGS_KEY_PREFIX, accountId), JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadStats(accountId?: string): PlayerStats {
  try {
    const raw = localStorage.getItem(acctKey(STATS_KEY_PREFIX, accountId));
    const parsed: PlayerStats = raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) } : { ...DEFAULT_STATS };
    const today = getTodayKey();
    if (!parsed.loginDays.includes(today)) {
      parsed.loginDays = [...parsed.loginDays, today];
      saveStats(parsed, accountId);
    }
    return parsed;
  } catch {
    return { ...DEFAULT_STATS, loginDays: [getTodayKey()] };
  }
}

export function saveStats(stats: PlayerStats, accountId?: string) {
  try {
    localStorage.setItem(acctKey(STATS_KEY_PREFIX, accountId), JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function loadAllSaves(accountId?: string): Record<string, SavedGameState> {
  try {
    const raw = localStorage.getItem(acctKey(SAVES_KEY_PREFIX, accountId));
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function loadGameSave(saveKey: string, accountId?: string): SavedGameState | null {
  const all = loadAllSaves(accountId);
  return all[saveKey] ?? null;
}

export function saveGameState(saveKey: string, state: SavedGameState, accountId?: string) {
  try {
    const all = loadAllSaves(accountId);
    all[saveKey] = state;
    localStorage.setItem(acctKey(SAVES_KEY_PREFIX, accountId), JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function deleteGameSave(saveKey: string, accountId?: string) {
  try {
    const all = loadAllSaves(accountId);
    delete all[saveKey];
    localStorage.setItem(acctKey(SAVES_KEY_PREFIX, accountId), JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDateShort(dateKey: string, lang: DictionaryLang = 'fr'): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  try {
    return new Intl.DateTimeFormat(getLangLocale(lang), { day: 'numeric', month: 'short' }).format(dt);
  } catch {
    return dateKey;
  }
}

export function formatDateLong(dateKey: string, lang: DictionaryLang = 'fr'): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  try {
    const out = new Intl.DateTimeFormat(getLangLocale(lang), { day: 'numeric', month: 'long' }).format(dt);
    return out.charAt(0).toUpperCase() + out.slice(1);
  } catch {
    return dateKey;
  }
}

export function formatDateShortFrench(dateKey: string): string {
  return formatDateShort(dateKey, 'fr');
}

export function computeDailyStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const set = new Set(dates);
  let streak = 0;
  const cursor = new Date();
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  if (!set.has(fmt(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (set.has(fmt(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function computePlayerLevel(totalXp: number) {
  const xpPerLevel = 150;
  const level = Math.floor(totalXp / xpPerLevel) + 1;
  const currentXp = totalXp % xpPerLevel;
  return {
    level,
    currentXp,
    nextLevelXp: xpPerLevel,
    progressPct: Math.round((currentXp / xpPerLevel) * 100),
  };
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xp: number;
  target: number;
  illustration: string;
  getValue: (stats: PlayerStats) => number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-steps',
    title: 'Premiers pas',
    description: 'Résoudre 3 casse-tête',
    xp: 500,
    target: 3,
    illustration: '/illustrations/soleil.png',
    getValue: (s) => s.gamesPlayed,
  },
  {
    id: 'first-daily',
    title: 'Premier trophée quotidien',
    description: 'Terminer 1 casse-tête quotidien',
    xp: 500,
    target: 1,
    illustration: '/illustrations/trophy.png',
    getValue: (s) => s.dailyCompletedDates.length,
  },
  {
    id: 'letters-100',
    title: 'On prend ses repères',
    description: 'Placer 100 lettres justes',
    xp: 500,
    target: 100,
    illustration: '/illustrations/cle.png',
    getValue: (s) => s.totalLettersPlaced,
  },
  {
    id: 'wins-5',
    title: 'Esprit de duel',
    description: 'Remporter 5 parties',
    xp: 750,
    target: 5,
    illustration: '/illustrations/cadeau.png',
    getValue: (s) => s.gamesWon,
  },
  {
    id: 'login-7',
    title: 'En veux-tu en voilà',
    description: 'Se connecter 7 jours',
    xp: 1500,
    target: 7,
    illustration: '/illustrations/lampe.png',
    getValue: (s) => s.loginDays.length,
  },
  {
    id: 'letters-500',
    title: 'On accélère le mouvement',
    description: 'Placer 500 lettres justes',
    xp: 1000,
    target: 500,
    illustration: '/illustrations/piano.png',
    getValue: (s) => s.totalLettersPlaced,
  },
  {
    id: 'daily-10',
    title: 'Passion de trophées',
    description: 'Terminer 10 casse-tête quotidiens',
    xp: 1000,
    target: 10,
    illustration: '/illustrations/trophy.png',
    getValue: (s) => s.dailyCompletedDates.length,
  },
  {
    id: 'puzzles-25',
    title: 'Acclimatation',
    description: 'Résoudre 25 casse-tête',
    xp: 1500,
    target: 25,
    illustration: '/illustrations/pomme.png',
    getValue: (s) => s.gamesPlayed,
  },
  {
    id: 'login-30',
    title: 'Fidèle au poste',
    description: 'Se connecter 30 jours',
    xp: 2500,
    target: 30,
    illustration: '/illustrations/lavande.png',
    getValue: (s) => s.loginDays.length,
  },
  {
    id: 'letters-5000',
    title: 'Gourou des mots',
    description: 'Placer 5 000 lettres justes',
    xp: 5000,
    target: 5000,
    illustration: '/illustrations/trophy.png',
    getValue: (s) => s.totalLettersPlaced,
  },
];
