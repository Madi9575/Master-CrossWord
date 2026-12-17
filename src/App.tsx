import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { LEVELS_PER_CHAPTER, TOTAL_CHAPTERS, TOTAL_LEVELS } from './data/chapters';
import type { DictionaryLang } from './data/dictionaries';
import type { PuzzleDefinition, PuzzleWord } from './data/puzzles';
import {
  DIFFICULTY_MODES,
  type DifficultyModeId,
  type GameMode,
  type SavedGameState,
} from './engine/gameLogic';
import { generateCampaignPuzzle, generateDailyPuzzle } from './engine/puzzleGenerator';
import { fmt, getStrings } from './i18n/translations';
import { consumePendingRedirectAuth } from './utils/authService';
import {
  playBonusMagic,
  playGrandVictoryFanfare,
  playTap,
  setHapticsEnabled,
  setSoundEnabled,
  stopAllSounds,
} from './utils/sound';
import {
  ACHIEVEMENTS,
  defaultCountryForLang,
  deleteGameSave,
  getPlayerGrade,
  getTodayKey,
  hasClaimedWelcomeGift,
  hasCompletedOnboarding,
  hasPlayerMadeProgress,
  loadActiveAccount,
  loadAllSaves,
  loadGameSave,
  loadSettings,
  loadStats,
  markOnboardingComplete,
  markWelcomeGiftClaimed,
  saveActiveAccount,
  saveSettings,
  saveStats,
  type AppTheme,
  type PlayerStats,
  type SubscriptionPlan,
  type UserAccount,
  type UserSettings,
  type WordUsageEntry,
} from './utils/storage';
import { DailyCalendarScreen } from './components/DailyCalendarScreen';
import { GameScreen } from './components/GameScreen';
import { HomeScreen } from './components/HomeScreen';
import { LeaderboardModal } from './components/LeaderboardModal';
import {
  BoosterShopModal,
  CelebrationUnlockModal,
  InstallPwaModal,
  RewardGateSheet,
  RewardedAdModal,
  RulesModal,
  SubscriptionModal,
  WelcomeGiftModal,
  type CelebrationUnlock,
  type RewardKind,
  type ShopItemId,
} from './components/Modals';
import { OnboardingFlow, type AccountSignInPayload } from './components/OnboardingFlow';
import { ProfileScreen, type ProfileSubView } from './components/ProfileScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { SplashScreen } from './components/SplashScreen';
import { TabBar, type MainTab } from './components/TabBar';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface ActiveSession {
  puzzle: PuzzleDefinition;
  isDaily: boolean;
  dailyDateKey?: string;
  campaignLevel?: number;
  doublePointsActive: boolean;
  noPenaltyActive: boolean;
  extraBonusCells: number;
}

const THEME_BG_HEX: Record<AppTheme, string> = {
  ivoire: '#F3EFE6',
  brume: '#EEF2F7',
  nuit: '#131918',
};

const SPLASH_EMERALD = '#123D2C';
const DOUBLE_BACK_EXIT_MS = 2000;

declare global {
  interface Window {
    __mcwHandleBack?: () => boolean;
    Capacitor?: { isNativePlatform?: () => boolean };
  }
}

export function App() {
  const [account, setAccount] = useState<UserAccount>(() => loadActiveAccount());
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings(loadActiveAccount().id));
  const [stats, setStats] = useState<PlayerStats>(() => loadStats(loadActiveAccount().id));
  const [saves, setSaves] = useState<Record<string, SavedGameState>>(() =>
    loadAllSaves(loadActiveAccount().id)
  );

  const [onboardingStep, setOnboardingStep] = useState<'language' | 'account' | null>(() =>
    hasCompletedOnboarding() ? null : 'language'
  );

  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [profileSubView, setProfileSubView] = useState<ProfileSubView>('menu');
  const [showSettings, setShowSettings] = useState(false);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [showExitToast, setShowExitToast] = useState(false);
  const [showWelcomeGift, setShowWelcomeGift] = useState(false);

  const pendingWelcomeGiftRef = useRef(false);
  const childBackHandlerRef = useRef<(() => boolean) | null>(null);
  const lastBackPressRef = useRef(0);
  const exitToastTimerRef = useRef<number | null>(null);
  const handleBackRef = useRef<() => boolean>(() => true);

  const registerChildBackHandler = useCallback((handler: (() => boolean) | null) => {
    childBackHandlerRef.current = handler;
  }, []);

  // ALWAYS show the seamless emerald splash on launch — even on first launch before OnboardingFlow!
  const [splashState, setSplashState] = useState<{ subtitle: string; durationMs: number } | null>(
    () => {
      const initialLang = hasCompletedOnboarding()
        ? loadSettings(loadActiveAccount().id).language
        : 'en';
      return {
        subtitle: getStrings(initialLang).loadingGrids,
        durationMs: hasCompletedOnboarding() ? 1350 : 1200,
      };
    }
  );

  const [showRules, setShowRules] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [celebrationQueue, setCelebrationQueue] = useState<CelebrationUnlock[]>([]);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const [rewardGate, setRewardGate] = useState<{
    kind: RewardKind;
    onGranted: () => void;
  } | null>(null);
  const [activeAd, setActiveAd] = useState<{
    kind: RewardKind;
    onGranted: () => void;
  } | null>(null);

  const t = getStrings(settings.language);

  useEffect(() => {
    setSoundEnabled(settings.soundEnabled);
    setHapticsEnabled(settings.hapticsEnabled);
    document.documentElement.setAttribute('data-theme', settings.theme);
    saveSettings(settings, account.id);
  }, [account.id, settings]);

  // Keep native status-bar / viewport background seamlessly synchronized (emerald during splash/onboarding)
  useEffect(() => {
    const useEmerald = Boolean(splashState || onboardingStep);
    const hex = useEmerald ? SPLASH_EMERALD : THEME_BG_HEX[settings.theme];
    document.documentElement.style.backgroundColor = hex;
    document.body.style.backgroundColor = hex;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', hex);
  }, [onboardingStep, settings.theme, splashState]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleChangeLanguage = useCallback(
    (language: DictionaryLang) => {
      updateSettings({ language });
      if (account.isGuest) {
        const nextAccount: UserAccount = {
          ...account,
          username: getStrings(language).guestMode,
          country: account.countryExplicit ? account.country : defaultCountryForLang(language),
        };
        saveActiveAccount(nextAccount);
        setAccount(nextAccount);
      }
    },
    [account, updateSettings]
  );

  const handleCompleteOnboardingAccount = useCallback(
    (payload: AccountSignInPayload) => {
      const normalizedId = payload.isGuest
        ? 'guest'
        : payload.uid
          ? `fb_${payload.uid}`
          : `acct_${(payload.email || payload.username).toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

      const nextAccount: UserAccount = {
        id: normalizedId,
        username: payload.isGuest ? getStrings(settings.language).guestMode : payload.username,
        email: payload.email,
        photoUrl: payload.photoUrl,
        authProvider: payload.authProvider ?? (payload.isGuest ? 'guest' : 'local'),
        country: payload.country || defaultCountryForLang(settings.language),
        countryExplicit: payload.countryExplicit ?? !payload.isGuest,
        isGuest: payload.isGuest,
        createdAt: Date.now(),
      };

      saveActiveAccount(nextAccount);
      markOnboardingComplete();

      const loadedSettings = loadSettings(nextAccount.id);
      const mergedSettings: UserSettings = { ...loadedSettings, language: settings.language };
      saveSettings(mergedSettings, nextAccount.id);

      setAccount(nextAccount);
      setSettings(mergedSettings);
      setStats(loadStats(nextAccount.id));
      setSaves(loadAllSaves(nextAccount.id));
      setOnboardingStep(null);
      setSplashState({
        subtitle: getStrings(mergedSettings.language).loadingGrids,
        durationMs: 950,
      });
    },
    [settings.language]
  );

  // Complete Firebase OAuth redirect sign-in if returning from a mobile browser redirect
  useEffect(() => {
    let active = true;
    consumePendingRedirectAuth().then((res) => {
      if (!active || !res) return;
      handleCompleteOnboardingAccount({
        uid: res.uid,
        username: res.displayName,
        email: res.email,
        photoUrl: res.photoUrl,
        authProvider: res.provider,
        country: account.country || defaultCountryForLang(settings.language),
        countryExplicit: true,
        isGuest: false,
      });
    });
    return () => {
      active = false;
    };
  }, [account.country, handleCompleteOnboardingAccount, settings.language]);

  const activeTier = DIFFICULTY_MODES[settings.difficultyMode].tier;

  const recordPuzzleWords = useCallback(
    (words: PuzzleWord[], lang: DictionaryLang) => {
      const newFullWords = words.filter((w) => w.word.length >= 2 && !w.isPartial).map((w) => w.word.toUpperCase());
      // Also capture 1-letter picture/word clue parent words (e.g. "NOEL", "TOUR", "OCEAN") AND exact PNG paths!
      const singleParentWords = words
        .filter((w) => w.isPartial && w.word.length === 1 && w.clue && !w.clue.includes('_') && !w.clue.includes(' '))
        .map((w) => w.clue.toUpperCase().replace(/[^A-Z]/g, ''))
        .filter((w) => w.length >= 3);
      const shownIllustrations = [...new Set(words.map((w) => w.illustration).filter((u): u is string => Boolean(u)))];
      if (newFullWords.length === 0 && singleParentWords.length === 0 && shownIllustrations.length === 0) return;

      const now = Date.now();
      const latest = loadStats(account.id);
      const mergedRecent = [
        ...new Set([...newFullWords.filter((w) => w.length >= 3), ...singleParentWords, ...(latest.recentUsedWords ?? [])]),
      ].slice(0, 260);
      const nextHistory: Record<string, WordUsageEntry> = { ...(latest.wordHistory ?? {}) };
      for (const w of new Set([...newFullWords, ...singleParentWords])) {
        const key = `${lang}:${w}`;
        const cur = nextHistory[key];
        nextHistory[key] = { count: (cur?.count ?? 0) + 1, lastAt: now };
      }
      for (const imgUrl of shownIllustrations) {
        const key = `img:${imgUrl}`;
        const cur = nextHistory[key];
        nextHistory[key] = { count: (cur?.count ?? 0) + 1, lastAt: now };
      }
      // Cap LRU map at 3,500 most recent entries so localStorage stays tiny & fast while keeping all img: history
      const keys = Object.keys(nextHistory);
      if (keys.length > 3500) {
        keys
          .sort((a, b) => nextHistory[a].lastAt - nextHistory[b].lastAt)
          .slice(0, keys.length - 3500)
          .forEach((k) => delete nextHistory[k]);
      }
      const next: PlayerStats = {
        ...latest,
        recentUsedWords: mergedRecent,
        wordHistory: nextHistory,
      };
      // Persist synchronously first so rapid restarts / "Nouvelle grille" clicks always read the fresh history!
      saveStats(next, account.id);
      setStats((prev) => ({ ...prev, recentUsedWords: mergedRecent, wordHistory: nextHistory }));
    },
    [account.id]
  );

  const consumeArmedBoosters = useCallback(() => {
    const doublePointsActive = Boolean(settings.doublePointsArmed && (settings.doublePointsBoosts ?? 0) > 0);
    const noPenaltyActive = Boolean(settings.noPenaltyArmed && (settings.noPenaltyShields ?? 0) > 0);
    const extraBonusCells = settings.bonusRadarArmed && (settings.bonusRadarBoosts ?? 0) > 0 ? 2 : 0;

    if (doublePointsActive || noPenaltyActive || extraBonusCells > 0) {
      setSettings((prev) => ({
        ...prev,
        doublePointsArmed: false,
        doublePointsBoosts: doublePointsActive
          ? Math.max(0, (prev.doublePointsBoosts ?? 0) - 1)
          : prev.doublePointsBoosts ?? 0,
        noPenaltyArmed: false,
        noPenaltyShields: noPenaltyActive
          ? Math.max(0, (prev.noPenaltyShields ?? 0) - 1)
          : prev.noPenaltyShields ?? 0,
        bonusRadarArmed: false,
        bonusRadarBoosts:
          extraBonusCells > 0
            ? Math.max(0, (prev.bonusRadarBoosts ?? 0) - 1)
            : prev.bonusRadarBoosts ?? 0,
      }));
    }

    return { doublePointsActive, noPenaltyActive, extraBonusCells };
  }, [
    settings.bonusRadarArmed,
    settings.bonusRadarBoosts,
    settings.doublePointsArmed,
    settings.doublePointsBoosts,
    settings.noPenaltyArmed,
    settings.noPenaltyShields,
  ]);

  const startCampaignLevel = useCallback(
    (levelNumber: number, opts?: { forceNew?: boolean }) => {
      const clampedLevel = Math.max(1, Math.min(TOTAL_LEVELS, levelNumber));
      const puzzleId = `campaign-${clampedLevel}`;
      const saveKey = `${puzzleId}_${settings.mode}_${settings.difficultyMode}_${settings.language}`;
      stopAllSounds();

      let puzzle: PuzzleDefinition | null = null;
      if (opts?.forceNew) {
        deleteGameSave(saveKey, account.id);
        setSaves(loadAllSaves(account.id));
      } else {
        const saved = loadGameSave(saveKey, account.id);
        if (saved && hasPlayerMadeProgress(saved) && saved.puzzleSnapshot) {
          puzzle = saved.puzzleSnapshot;
        } else if (saved) {
          deleteGameSave(saveKey, account.id);
          setSaves(loadAllSaves(account.id));
        }
      }

      if (!puzzle) {
        const latestStats = loadStats(account.id);
        puzzle = generateCampaignPuzzle(
          clampedLevel,
          activeTier,
          settings.language,
          latestStats.recentUsedWords ?? [],
          { wordHistory: latestStats.wordHistory }
        );
        recordPuzzleWords(puzzle.words, settings.language);
      }

      const boosters = consumeArmedBoosters();
      const locDiff = t.difficultyModes[settings.difficultyMode].shortLabel;
      setSplashState({
        subtitle: `${t.puzzle} ${clampedLevel} · ${locDiff}`,
        durationMs: 700,
      });
      setActiveSession({
        puzzle,
        isDaily: false,
        campaignLevel: clampedLevel,
        ...boosters,
      });
    },
    [
      account.id,
      activeTier,
      consumeArmedBoosters,
      recordPuzzleWords,
      settings.difficultyMode,
      settings.language,
      settings.mode,
      t.difficultyModes,
      t.puzzle,
    ]
  );

  const startDailyDate = useCallback(
    (dateKey: string, opts?: { forceNew?: boolean }) => {
      const puzzleId = `daily-${dateKey}`;
      const saveKey = `${puzzleId}_${settings.mode}_${settings.difficultyMode}_${settings.language}`;
      stopAllSounds();

      let puzzle: PuzzleDefinition | null = null;
      if (opts?.forceNew) {
        deleteGameSave(saveKey, account.id);
        setSaves(loadAllSaves(account.id));
      } else {
        const saved = loadGameSave(saveKey, account.id);
        if (saved && hasPlayerMadeProgress(saved) && saved.puzzleSnapshot) {
          puzzle = saved.puzzleSnapshot;
        } else if (saved) {
          deleteGameSave(saveKey, account.id);
          setSaves(loadAllSaves(account.id));
        }
      }

      if (!puzzle) {
        const latestStats = loadStats(account.id);
        puzzle = generateDailyPuzzle(
          dateKey,
          activeTier,
          settings.language,
          latestStats.recentUsedWords ?? [],
          { wordHistory: latestStats.wordHistory }
        );
        recordPuzzleWords(puzzle.words, settings.language);
      }

      const boosters = consumeArmedBoosters();
      setSplashState({
        subtitle: `${t.dailyChallenge} · ${puzzle.title}`,
        durationMs: 700,
      });
      setActiveSession({
        puzzle,
        isDaily: true,
        dailyDateKey: dateKey,
        ...boosters,
      });
    },
    [
      account.id,
      activeTier,
      consumeArmedBoosters,
      recordPuzzleWords,
      settings.difficultyMode,
      settings.language,
      settings.mode,
      t.dailyChallenge,
    ]
  );

  const handleClaimChapterChest = useCallback(
    (chapterNumber: number) => {
      if (chapterNumber < 1 || chapterNumber > TOTAL_CHAPTERS) return;
      const chapterEnd = chapterNumber * LEVELS_PER_CHAPTER;
      const chapterCleared =
        stats.campaignLevel > chapterEnd ||
        Boolean(stats.records[`campaign-${chapterEnd}`]?.completed);
      if (!chapterCleared) return;
      if ((stats.claimedChapterChests ?? []).includes(chapterNumber)) return;

      setStats((prev) => {
        const claimed = prev.claimedChapterChests ?? [];
        if (claimed.includes(chapterNumber)) return prev;
        const next: PlayerStats = {
          ...prev,
          claimedChapterChests: [...claimed, chapterNumber],
        };
        saveStats(next, account.id);
        return next;
      });

      setSettings((prev) => ({
        ...prev,
        coins: (prev.coins ?? 0) + 40,
        freeHints: prev.freeHints + 1,
      }));

      setCelebrationQueue((q) => [
        ...q,
        {
          kind: 'chest',
          title: fmt(t.chestRewardTitle, { n: chapterNumber }),
          subtitle: t.chestRewardSub,
          rewardText: '+40',
          targetSubView: 'none',
        },
      ]);
      playGrandVictoryFanfare(true);
      confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.55 },
        colors: ['#F5B025', '#249E66', '#FFE169', '#F97316'],
      });
    },
    [
      account.id,
      stats.campaignLevel,
      stats.claimedChapterChests,
      stats.records,
      t.chestRewardSub,
      t.chestRewardTitle,
    ]
  );

  const handleBackFromGame = useCallback(() => {
    stopAllSounds();
    setSaves(loadAllSaves(account.id));
    setActiveSession(null);
    if (
      !hasClaimedWelcomeGift(account.id) &&
      (pendingWelcomeGiftRef.current || stats.gamesPlayed === 1)
    ) {
      pendingWelcomeGiftRef.current = false;
      setShowWelcomeGift(true);
    }
  }, [account.id, stats.gamesPlayed]);

  const handleWordsLearned = useCallback(
    (words: PuzzleWord[]) => {
      if (words.length === 0) return;
      setStats((prev) => {
        const existingKeys = new Set(prev.learnedWords.map((w) => `${w.lang}:${w.word}`));
        const additions = words
          .filter((w) => !w.isPartial && !existingKeys.has(`${settings.language}:${w.word}`))
          .map((w) => ({
            word: w.word,
            clue: w.clue,
            lang: settings.language,
            learnedAt: Date.now(),
          }));
        if (additions.length === 0) return prev;
        const nextStats: PlayerStats = {
          ...prev,
          learnedWords: [...additions, ...prev.learnedWords].slice(0, 300),
        };
        saveStats(nextStats, account.id);
        return nextStats;
      });
    },
    [account.id, settings.language]
  );

  const handleBuyShopItem = useCallback((item: ShopItemId, cost: number) => {
    setSettings((prev) => {
      const currentCoins = prev.coins ?? 0;
      if (currentCoins < cost) return prev;
      const next = { ...prev, coins: currentCoins - cost };
      if (item === 'hints_3') next.freeHints += 3;
      else if (item === 'shuffles_3') next.freeShuffles += 3;
      else if (item === 'words_2') next.freeWordReveals += 2;
      else if (item === 'double_points') {
        next.doublePointsBoosts = (prev.doublePointsBoosts ?? 0) + 1;
        next.doublePointsArmed = true;
      } else if (item === 'no_penalty_shield') {
        next.noPenaltyShields = (prev.noPenaltyShields ?? 0) + 1;
        next.noPenaltyArmed = true;
      } else if (item === 'bonus_radar') {
        next.bonusRadarBoosts = (prev.bonusRadarBoosts ?? 0) + 1;
        next.bonusRadarArmed = true;
      } else if (item === 'strategist_pack') {
        next.freeHints += 3;
        next.freeShuffles += 3;
        next.freeWordReveals += 2;
        next.doublePointsBoosts = (prev.doublePointsBoosts ?? 0) + 1;
      } else if (item === 'grandmaster_pack') {
        next.freeHints += 8;
        next.freeShuffles += 6;
        next.freeWordReveals += 5;
        next.doublePointsBoosts = (prev.doublePointsBoosts ?? 0) + 2;
        next.noPenaltyShields = (prev.noPenaltyShields ?? 0) + 2;
      }
      return next;
    });
  }, []);

  const handleFinishGame = useCallback(
    (result: {
      puzzleId: string;
      isDaily: boolean;
      dailyDateKey?: string;
      campaignLevel?: number;
      playerScore: number;
      aiScore: number;
      won: boolean;
      isDraw: boolean;
      canUnlockNext: boolean;
      earnedStars: number;
      wordsCompletedByPlayer: number;
      lettersPlacedByPlayer: number;
      bonusCellsHit: number;
      fullRacks: number;
      bestPrecisionStreak: number;
      xpEarned: number;
      coinsEarned: number;
    }) => {
      let gradeBonusCoins = 0;
      const newUnlocks: CelebrationUnlock[] = [];

      setStats((prev) => {
        const prevGrade = getPlayerGrade(prev.totalXp).grade;
        if (prev.gamesPlayed === 0 && !hasClaimedWelcomeGift(account.id)) {
          pendingWelcomeGiftRef.current = true;
        }
        const prevUnlockedAchIds = new Set(
          ACHIEVEMENTS.filter((a) => a.getValue(prev) >= a.target).map((a) => a.id)
        );

        const prevRec = prev.records[result.puzzleId];
        const dateKey = result.dailyDateKey ?? getTodayKey();
        const nextDailyDates =
          result.isDaily && !prev.dailyCompletedDates.includes(dateKey)
            ? [...prev.dailyCompletedDates, dateKey]
            : prev.dailyCompletedDates;

        // Completing a grid (even on a Duel loss) unlocks the next level up to TOTAL_LEVELS.
        // Wins and stars still control win streaks, win count, and bonus rewards.
        const nextCampaignLevel =
          result.campaignLevel !== undefined &&
          result.canUnlockNext &&
          result.campaignLevel >= prev.campaignLevel
            ? Math.min(TOTAL_LEVELS, result.campaignLevel + 1)
            : prev.campaignLevel;

        const nextConsecutiveWins = result.won ? (prev.consecutiveWins ?? 0) + 1 : 0;
        const prevLangs = prev.languagesPlayed ?? [settings.language];
        const nextLangs = prevLangs.includes(settings.language)
          ? prevLangs
          : [...prevLangs, settings.language];

        const nextStats: PlayerStats = {
          ...prev,
          campaignLevel: nextCampaignLevel,
          gamesPlayed: prev.gamesPlayed + 1,
          gamesWon: prev.gamesWon + (result.won ? 1 : 0),
          consecutiveWins: nextConsecutiveWins,
          bestConsecutiveWins: Math.max(prev.bestConsecutiveWins ?? 0, nextConsecutiveWins),
          totalWordsCompleted: prev.totalWordsCompleted + result.wordsCompletedByPlayer,
          totalLettersPlaced: prev.totalLettersPlaced + result.lettersPlacedByPlayer,
          totalBonusCellsHit: (prev.totalBonusCellsHit ?? 0) + result.bonusCellsHit,
          totalFullRacks: (prev.totalFullRacks ?? 0) + result.fullRacks,
          totalXp: prev.totalXp + result.xpEarned,
          bestSingleScore: Math.max(prev.bestSingleScore, result.playerScore),
          bestPrecisionStreak: Math.max(prev.bestPrecisionStreak, result.bestPrecisionStreak),
          languagesPlayed: nextLangs,
          dailyCompletedDates: nextDailyDates,
          records: {
            ...prev.records,
            [result.puzzleId]: {
              completed: Boolean(prevRec?.completed || result.canUnlockNext),
              wins: (prevRec?.wins ?? 0) + (result.won ? 1 : 0),
              bestScore: Math.max(prevRec?.bestScore ?? 0, result.playerScore),
              bestStars: Math.max(prevRec?.bestStars ?? 0, result.earnedStars),
              lastPlayedAt: Date.now(),
            },
          },
        };

        const nextGrade = getPlayerGrade(nextStats.totalXp).grade;
        if (nextGrade.rank > prevGrade.rank) {
          gradeBonusCoins = 100;
          const localizedTitle = t.grades[nextGrade.rank - 1] ?? nextGrade.title;
          newUnlocks.push({
            kind: 'grade',
            title: localizedTitle,
            subtitle: `${t.newGradeTitle} (${nextGrade.rank}/8)`,
            rewardText: '+100',
            gemColor: nextGrade.gemColor,
            gemDark: nextGrade.gemDark,
            gemLight: nextGrade.gemLight,
            targetSubView: 'rewards',
          });
        }

        for (const ach of ACHIEVEMENTS) {
          if (!prevUnlockedAchIds.has(ach.id) && ach.getValue(nextStats) >= ach.target) {
            const loc = t.achievementItems[ach.id];
            newUnlocks.push({
              kind: 'achievement',
              title: loc?.title ?? ach.title,
              subtitle: loc?.desc ?? ach.description,
              rewardText: `+${ach.xp} XP`,
              illustration: ach.illustration,
              targetSubView: 'achievements',
            });
          }
        }

        saveStats(nextStats, account.id);
        return nextStats;
      });

      setSettings((prev) => ({
        ...prev,
        coins: (prev.coins ?? 0) + result.coinsEarned + gradeBonusCoins,
      }));

      if (newUnlocks.length > 0) {
        window.setTimeout(() => {
          setCelebrationQueue((q) => [...q, ...newUnlocks]);
          playGrandVictoryFanfare(true);
          confetti({ particleCount: 70, spread: 75, origin: { y: 0.55 } });
        }, 650);
      }
    },
    [account.id, settings.language, t.achievementItems, t.grades, t.newGradeTitle]
  );

  const handleNextPuzzle = useCallback(() => {
    if (!activeSession) return;
    if (activeSession.campaignLevel !== undefined) {
      if (activeSession.campaignLevel >= TOTAL_LEVELS) {
        handleBackFromGame();
        return;
      }
      startCampaignLevel(activeSession.campaignLevel + 1);
    } else {
      startCampaignLevel(Math.min(TOTAL_LEVELS, stats.campaignLevel));
    }
  }, [activeSession, handleBackFromGame, startCampaignLevel, stats.campaignLevel]);

  const handleSubscribe = useCallback(
    (plan: SubscriptionPlan) => {
      setSettings((prev) => ({
        ...prev,
        isSubscribed: true,
        subscriptionPlan: plan,
      }));
      setShowSubscription(false);
      if (rewardGate) {
        const cb = rewardGate.onGranted;
        setRewardGate(null);
        cb();
      }
    },
    [rewardGate]
  );

  const handleTriggerInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
    setShowInstall(false);
  };

  const activeCelebration = celebrationQueue[0] ?? null;

  // Hierarchical Back / Edge-Swipe handler with Xender-style double-back-to-exit at root
  useEffect(() => {
    handleBackRef.current = () => {
      const consume = () => {
        if (lastBackPressRef.current !== 0) {
          lastBackPressRef.current = 0;
          setShowExitToast(false);
          if (exitToastTimerRef.current !== null) {
            window.clearTimeout(exitToastTimerRef.current);
            exitToastTimerRef.current = null;
          }
        }
        return true;
      };

      // Never exit during splash animation
      if (splashState) return consume();

      // Topmost overlays & modals first
      if (activeAd) {
        setActiveAd(null);
        return consume();
      }
      if (showWelcomeGift) {
        markWelcomeGiftClaimed(account.id);
        setShowWelcomeGift(false);
        return consume();
      }
      if (activeCelebration) {
        setCelebrationQueue((q) => q.slice(1));
        return consume();
      }
      if (showSubscription) {
        setShowSubscription(false);
        return consume();
      }
      if (showRules) {
        setShowRules(false);
        return consume();
      }
      if (showInstall) {
        setShowInstall(false);
        return consume();
      }
      if (rewardGate) {
        setRewardGate(null);
        return consume();
      }
      if (showShop) {
        setShowShop(false);
        return consume();
      }
      if (showLeaderboard) {
        setShowLeaderboard(false);
        return consume();
      }

      // Onboarding / switch-account flow
      if (onboardingStep) {
        if (hasCompletedOnboarding()) {
          playTap();
          setOnboardingStep(null);
          return consume();
        }
        if (onboardingStep === 'account') {
          playTap();
          setOnboardingStep('language');
          return consume();
        }
        // First-launch language screen falls through to double-back exit guard
      } else {
        if (showSettings) {
          playTap();
          setSaves(loadAllSaves(account.id));
          setShowSettings(false);
          return consume();
        }

        // Delegate to active screen's internal overlays (GameScreen popovers/exit, JourneyPath explorer)
        if (childBackHandlerRef.current && childBackHandlerRef.current()) {
          return consume();
        }

        if (activeSession) {
          playTap();
          handleBackFromGame();
          return consume();
        }

        if (activeTab === 'profile' && profileSubView !== 'menu') {
          playTap();
          setProfileSubView('menu');
          return consume();
        }

        if (activeTab !== 'home') {
          playTap();
          setSaves(loadAllSaves(account.id));
          setProfileSubView('menu');
          setActiveTab('home');
          return consume();
        }
      }

      // Root screen: require pressing Back twice within 2 seconds to exit
      const now = Date.now();
      if (now - lastBackPressRef.current <= DOUBLE_BACK_EXIT_MS) {
        if (exitToastTimerRef.current !== null) {
          window.clearTimeout(exitToastTimerRef.current);
          exitToastTimerRef.current = null;
        }
        setShowExitToast(false);
        lastBackPressRef.current = 0;
        return false; // Allow exit
      }

      lastBackPressRef.current = now;
      playTap();
      setShowExitToast(true);
      if (exitToastTimerRef.current !== null) {
        window.clearTimeout(exitToastTimerRef.current);
      }
      exitToastTimerRef.current = window.setTimeout(() => {
        setShowExitToast(false);
        exitToastTimerRef.current = null;
      }, DOUBLE_BACK_EXIT_MS);
      return true;
    };
  }, [
    account.id,
    activeAd,
    activeCelebration,
    activeSession,
    activeTab,
    handleBackFromGame,
    onboardingStep,
    profileSubView,
    rewardGate,
    showInstall,
    showLeaderboard,
    showRules,
    showSettings,
    showShop,
    showSubscription,
    showWelcomeGift,
    splashState,
  ]);

  useEffect(() => {
    window.__mcwHandleBack = () => handleBackRef.current();

    const isNative = Boolean(window.Capacitor?.isNativePlatform?.());
    let onPopState: (() => void) | null = null;

    if (!isNative) {
      // Keep a sentinel history entry on mobile browsers / PWAs so swipe-back & hardware Back stay inside the app
      if (!window.history.state || !window.history.state.mcwGuard) {
        window.history.pushState({ mcwGuard: true }, '');
      }
      onPopState = () => {
        const handled = handleBackRef.current();
        if (handled) {
          window.history.pushState({ mcwGuard: true }, '');
        } else {
          // Second back within 2s — leave the app cleanly
          window.history.back();
        }
      };
      window.addEventListener('popstate', onPopState);
    }

    return () => {
      delete window.__mcwHandleBack;
      if (onPopState) window.removeEventListener('popstate', onPopState);
      if (exitToastTimerRef.current !== null) {
        window.clearTimeout(exitToastTimerRef.current);
        exitToastTimerRef.current = null;
      }
    };
  }, []);

  const renderMainContent = () => {
    if (onboardingStep) {
      return (
        <OnboardingFlow
          step={onboardingStep}
          currentLang={settings.language}
          onStepChange={setOnboardingStep}
          onSelectLanguage={handleChangeLanguage}
          onCompleteAccount={handleCompleteOnboardingAccount}
        />
      );
    }

    if (showSettings) {
      return (
        <SettingsScreen
          settings={settings}
          onChangeDifficultyMode={(difficultyMode: DifficultyModeId) =>
            updateSettings({ difficultyMode })
          }
          onChangeGameMode={(mode: GameMode) => updateSettings({ mode })}
          onChangeTheme={(theme: AppTheme) => updateSettings({ theme })}
          onToggleSound={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          onToggleHaptics={() => updateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
          onToggleReactions={() =>
            updateSettings({ animatedReactions: !settings.animatedReactions })
          }
          onOpenSubscription={() => setShowSubscription(true)}
          onCancelSubscription={() =>
            updateSettings({ isSubscribed: false, subscriptionPlan: undefined })
          }
          onOpenRules={() => setShowRules(true)}
          onOpenInstall={() => setShowInstall(true)}
          onBack={() => {
            setSaves(loadAllSaves(account.id));
            setShowSettings(false);
          }}
        />
      );
    }

    if (activeSession) {
      return (
        <GameScreen
          key={`${activeSession.puzzle.id}-${activeSession.puzzle.generationNonce ?? 'v6'}-${settings.mode}-${settings.difficultyMode}-${settings.language}-${account.id}`}
          accountId={account.id}
          puzzle={activeSession.puzzle}
          mode={settings.mode}
          difficultyMode={settings.difficultyMode}
          isDaily={activeSession.isDaily}
          dailyDateKey={activeSession.dailyDateKey}
          campaignLevel={activeSession.campaignLevel}
          gamesPlayed={stats.gamesPlayed}
          consecutiveWins={stats.consecutiveWins ?? 0}
          totalXpBefore={stats.totalXp}
          doublePointsActive={activeSession.doublePointsActive}
          noPenaltyActive={activeSession.noPenaltyActive}
          extraBonusCells={activeSession.extraBonusCells}
          settings={settings}
          onConsumeHint={() =>
            setSettings((prev) => ({ ...prev, freeHints: Math.max(0, prev.freeHints - 1) }))
          }
          onConsumeShuffle={() =>
            setSettings((prev) => ({ ...prev, freeShuffles: Math.max(0, prev.freeShuffles - 1) }))
          }
          onConsumeWordReveal={() =>
            setSettings((prev) => ({
              ...prev,
              freeWordReveals: Math.max(0, prev.freeWordReveals - 1),
            }))
          }
          onRequestRewardGate={(kind, onGranted) => setRewardGate({ kind, onGranted })}
          onWordsLearned={handleWordsLearned}
          onOpenSettings={() => setShowSettings(true)}
          onFinishGame={handleFinishGame}
          onNextPuzzle={handleNextPuzzle}
          onRequestNewPuzzle={() => {
            if (activeSession.isDaily && activeSession.dailyDateKey) {
              startDailyDate(activeSession.dailyDateKey, { forceNew: true });
            } else if (activeSession.campaignLevel) {
              startCampaignLevel(activeSession.campaignLevel, { forceNew: true });
            }
          }}
          onBackHome={handleBackFromGame}
          onRegisterBackHandler={registerChildBackHandler}
        />
      );
    }

    return (
      <>
        {activeTab === 'home' && (
          <HomeScreen
            account={account}
            settings={settings}
            stats={stats}
            saves={saves}
            onOpenSettings={() => setShowSettings(true)}
            onOpenShop={() => setShowShop(true)}
            onOpenLeaderboard={() => setShowLeaderboard(true)}
            onOpenWordbook={() => {
              setProfileSubView('wordbook');
              setActiveTab('profile');
            }}
            onPlayCampaignLevel={startCampaignLevel}
            onClaimChapterChest={handleClaimChapterChest}
            onPlayTodayDaily={() => startDailyDate(getTodayKey())}
            onRegisterBackHandler={registerChildBackHandler}
          />
        )}

        {activeTab === 'daily' && (
          <DailyCalendarScreen
            lang={settings.language}
            stats={stats}
            animatedReactions={settings.animatedReactions}
            onPlayDailyDate={startDailyDate}
            onRegisterBackHandler={registerChildBackHandler}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileScreen
            subView={profileSubView}
            onChangeSubView={setProfileSubView}
            account={account}
            settings={settings}
            stats={stats}
            onChangeLanguage={handleChangeLanguage}
            onOpenLeaderboard={() => setShowLeaderboard(true)}
            onSwitchAccount={() => setOnboardingStep('account')}
            onOpenSettings={() => setShowSettings(true)}
            onOpenRules={() => setShowRules(true)}
            onOpenInstall={() => setShowInstall(true)}
            onOpenSubscription={() => setShowSubscription(true)}
          />
        )}

        <TabBar
          lang={settings.language}
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setSaves(loadAllSaves(account.id));
            if (tab === 'profile') setProfileSubView('menu');
            setActiveTab(tab);
          }}
        />
      </>
    );
  };

  const splashStrings = onboardingStep === 'language' ? getStrings('en') : t;

  return (
    <>
      {renderMainContent()}

      {splashState && (
        <SplashScreen
          tagline={splashStrings.tagline}
          loadingLabel={splashStrings.loading}
          subtitle={splashState.subtitle}
          durationMs={splashState.durationMs}
          onComplete={() => setSplashState(null)}
        />
      )}

      {activeCelebration && (
        <CelebrationUnlockModal
          unlock={activeCelebration}
          congratsLabel={t.congrats}
          viewRewardsLabel={t.viewRewards}
          keepPlayingLabel={t.keepPlaying}
          onViewRewards={() => {
            const sub = activeCelebration.targetSubView;
            setCelebrationQueue((q) => q.slice(1));
            if (sub === 'none') return;
            stopAllSounds();
            setActiveSession(null);
            setShowSettings(false);
            setProfileSubView(sub);
            setActiveTab('profile');
          }}
          onKeepPlaying={() => setCelebrationQueue((q) => q.slice(1))}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          lang={settings.language}
          account={account}
          stats={stats}
          onPromptSignIn={() => {
            setShowLeaderboard(false);
            setOnboardingStep('account');
          }}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {rewardGate && (
        <RewardGateSheet
          lang={settings.language}
          kind={rewardGate.kind}
          onWatchAd={() => {
            const pending = rewardGate;
            setRewardGate(null);
            setActiveAd(pending);
          }}
          onOpenShop={() => {
            setRewardGate(null);
            setShowShop(true);
          }}
          onOpenSubscribe={() => setShowSubscription(true)}
          onClose={() => setRewardGate(null)}
        />
      )}

      {showShop && (
        <BoosterShopModal
          lang={settings.language}
          coins={settings.coins ?? 0}
          freeHints={settings.freeHints}
          freeShuffles={settings.freeShuffles}
          freeWordReveals={settings.freeWordReveals}
          doublePointsBoosts={settings.doublePointsBoosts ?? 0}
          doublePointsArmed={Boolean(settings.doublePointsArmed)}
          noPenaltyShields={settings.noPenaltyShields ?? 0}
          noPenaltyArmed={Boolean(settings.noPenaltyArmed)}
          bonusRadarBoosts={settings.bonusRadarBoosts ?? 0}
          bonusRadarArmed={Boolean(settings.bonusRadarArmed)}
          onBuyItem={handleBuyShopItem}
          onToggleArmDoublePoints={() =>
            setSettings((prev) => ({ ...prev, doublePointsArmed: !prev.doublePointsArmed }))
          }
          onToggleArmNoPenalty={() =>
            setSettings((prev) => ({ ...prev, noPenaltyArmed: !prev.noPenaltyArmed }))
          }
          onToggleArmBonusRadar={() =>
            setSettings((prev) => ({ ...prev, bonusRadarArmed: !prev.bonusRadarArmed }))
          }
          onWatchAdForCoins={() => {
            setShowShop(false);
            setActiveAd({
              kind: 'coins',
              onGranted: () => {
                setSettings((prev) => ({ ...prev, coins: (prev.coins ?? 0) + 30 }));
                setShowShop(true);
              },
            });
          }}
          onOpenSubscribe={() => {
            setShowShop(false);
            setShowSubscription(true);
          }}
          onClose={() => setShowShop(false)}
        />
      )}

      {activeAd && (
        <RewardedAdModal
          lang={settings.language}
          kind={activeAd.kind}
          onRewardEarned={() => {
            const cb = activeAd.onGranted;
            setActiveAd(null);
            cb();
          }}
          onCancel={() => setActiveAd(null)}
        />
      )}

      {showSubscription && (
        <SubscriptionModal
          lang={settings.language}
          onSubscribe={handleSubscribe}
          onClose={() => setShowSubscription(false)}
        />
      )}

      {showRules && <RulesModal lang={settings.language} onClose={() => setShowRules(false)} />}

      {showInstall && (
        <InstallPwaModal
          lang={settings.language}
          canPromptInstall={Boolean(installPrompt)}
          onTriggerInstall={handleTriggerInstall}
          onClose={() => setShowInstall(false)}
        />
      )}

      {showWelcomeGift && (
        <WelcomeGiftModal
          lang={settings.language}
          animatedReactions={settings.animatedReactions}
          onClaim={() => {
            markWelcomeGiftClaimed(account.id);
            setShowWelcomeGift(false);
            playBonusMagic();
            if (settings.animatedReactions) {
              confetti({
                particleCount: 65,
                spread: 75,
                origin: { y: 0.56 },
                colors: ['#FBBF24', '#1D6F5A', '#45B08E', '#F97316', '#FDE68A'],
              });
            }
          }}
        />
      )}

      {showExitToast && (
        <div
          role="status"
          aria-live="polite"
          className="mcw-exit-toast pointer-events-none fixed left-1/2 bottom-24 z-[120] max-w-[calc(100vw-32px)] px-4 py-2.5 rounded-full bg-[#102F23]/95 border border-[#43C984]/45 text-[#F6F2E8] text-[13px] font-extrabold shadow-xl whitespace-nowrap backdrop-blur-md"
        >
          {onboardingStep === 'language' ? splashStrings.pressBackAgainToExit : t.pressBackAgainToExit}
        </div>
      )}
    </>
  );
}

export default App;
