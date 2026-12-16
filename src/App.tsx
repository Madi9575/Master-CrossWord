import { useCallback, useEffect, useState } from 'react';
import type { DictionaryLang } from './data/dictionaries';
import type { PuzzleDefinition, PuzzleWord } from './data/puzzles';
import {
  DIFFICULTY_MODES,
  type DifficultyModeId,
  type GameMode,
  type SavedGameState,
} from './engine/gameLogic';
import { generateCampaignPuzzle, generateDailyPuzzle } from './engine/puzzleGenerator';
import { setHapticsEnabled, setSoundEnabled, stopAllSounds } from './utils/sound';
import {
  getTodayKey,
  loadAllSaves,
  loadSettings,
  loadStats,
  saveSettings,
  saveStats,
  type AppTheme,
  type PlayerStats,
  type SubscriptionPlan,
  type UserSettings,
} from './utils/storage';
import { DailyCalendarScreen } from './components/DailyCalendarScreen';
import { GameScreen } from './components/GameScreen';
import { HomeScreen } from './components/HomeScreen';
import {
  BoosterShopModal,
  InstallPwaModal,
  RewardGateSheet,
  RewardedAdModal,
  RulesModal,
  SubscriptionModal,
  type RewardKind,
  type ShopItemId,
} from './components/Modals';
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
}

export function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [saves, setSaves] = useState<Record<string, SavedGameState>>(() => loadAllSaves());

  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [profileInitialSub, setProfileInitialSub] = useState<ProfileSubView>('menu');
  const [showSettings, setShowSettings] = useState(false);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [splashState, setSplashState] = useState<{ subtitle: string; durationMs: number } | null>({
    subtitle: 'Chargement de vos grilles…',
    durationMs: 1550,
  });

  const [showRules, setShowRules] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const [rewardGate, setRewardGate] = useState<{
    kind: RewardKind;
    onGranted: () => void;
  } | null>(null);
  const [activeAd, setActiveAd] = useState<{
    kind: RewardKind;
    onGranted: () => void;
  } | null>(null);

  useEffect(() => {
    setSoundEnabled(settings.soundEnabled);
    setHapticsEnabled(settings.hapticsEnabled);
    document.documentElement.setAttribute('data-theme', settings.theme);
    saveSettings(settings);
  }, [settings]);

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

  const activeTier = DIFFICULTY_MODES[settings.difficultyMode].tier;

  const recordPuzzleWords = useCallback((words: PuzzleWord[]) => {
    const newFullWords = words.filter((w) => w.word.length >= 3).map((w) => w.word);
    if (newFullWords.length === 0) return;
    setStats((prev) => {
      const merged = [...new Set([...newFullWords, ...(prev.recentUsedWords ?? [])])].slice(0, 450);
      const next = { ...prev, recentUsedWords: merged };
      saveStats(next);
      return next;
    });
  }, []);

  const consumeArmedDoublePoints = useCallback((): boolean => {
    if (settings.doublePointsArmed && (settings.doublePointsBoosts ?? 0) > 0) {
      setSettings((prev) => ({
        ...prev,
        doublePointsArmed: false,
        doublePointsBoosts: Math.max(0, (prev.doublePointsBoosts ?? 0) - 1),
      }));
      return true;
    }
    return false;
  }, [settings.doublePointsArmed, settings.doublePointsBoosts]);

  const startCampaignLevel = useCallback(
    (levelNumber: number) => {
      stopAllSounds();
      const puzzle = generateCampaignPuzzle(
        levelNumber,
        activeTier,
        settings.language,
        stats.recentUsedWords ?? []
      );
      recordPuzzleWords(puzzle.words);
      const doublePointsActive = consumeArmedDoublePoints();
      setSplashState({
        subtitle: `Casse-tête ${levelNumber} · ${DIFFICULTY_MODES[settings.difficultyMode].shortLabel}`,
        durationMs: 900,
      });
      setActiveSession({ puzzle, isDaily: false, campaignLevel: levelNumber, doublePointsActive });
    },
    [activeTier, consumeArmedDoublePoints, recordPuzzleWords, settings.difficultyMode, settings.language, stats.recentUsedWords]
  );

  const startDailyDate = useCallback(
    (dateKey: string) => {
      stopAllSounds();
      const puzzle = generateDailyPuzzle(
        dateKey,
        activeTier,
        settings.language,
        stats.recentUsedWords ?? []
      );
      recordPuzzleWords(puzzle.words);
      const doublePointsActive = consumeArmedDoublePoints();
      setSplashState({
        subtitle: `Défi du jour · ${puzzle.title}`,
        durationMs: 900,
      });
      setActiveSession({ puzzle, isDaily: true, dailyDateKey: dateKey, doublePointsActive });
    },
    [activeTier, consumeArmedDoublePoints, recordPuzzleWords, settings.language, stats.recentUsedWords]
  );

  const handleBackFromGame = useCallback(() => {
    stopAllSounds();
    setSaves(loadAllSaves());
    setActiveSession(null);
  }, []);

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
        saveStats(nextStats);
        return nextStats;
      });
    },
    [settings.language]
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
      } else if (item === 'strategist_pack') {
        next.freeHints += 3;
        next.freeShuffles += 3;
        next.freeWordReveals += 2;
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
      earnedStars: number;
      wordsCompletedByPlayer: number;
      lettersPlacedByPlayer: number;
      bonusCellsHit: number;
      fullRacks: number;
      bestPrecisionStreak: number;
      xpEarned: number;
      coinsEarned: number;
    }) => {
      // Credit earned Gold Coins cleanly!
      setSettings((prev) => ({ ...prev, coins: (prev.coins ?? 0) + result.coinsEarned }));

      setStats((prev) => {
        const prevRec = prev.records[result.puzzleId];
        const dateKey = result.dailyDateKey ?? getTodayKey();
        const nextDailyDates =
          result.isDaily && !prev.dailyCompletedDates.includes(dateKey)
            ? [...prev.dailyCompletedDates, dateKey]
            : prev.dailyCompletedDates;

        const nextCampaignLevel =
          result.campaignLevel !== undefined && result.campaignLevel >= prev.campaignLevel
            ? result.campaignLevel + 1
            : prev.campaignLevel;

        const nextConsecutiveWins = result.won ? (prev.consecutiveWins ?? 0) + 1 : 0;
        const prevLangs = prev.languagesPlayed ?? ['fr'];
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
              completed: true,
              wins: (prevRec?.wins ?? 0) + (result.won ? 1 : 0),
              bestScore: Math.max(prevRec?.bestScore ?? 0, result.playerScore),
              lastPlayedAt: Date.now(),
            },
          },
        };
        saveStats(nextStats);
        return nextStats;
      });
    },
    [settings.language]
  );

  const handleNextPuzzle = useCallback(() => {
    if (!activeSession) return;
    if (activeSession.campaignLevel !== undefined) {
      startCampaignLevel(activeSession.campaignLevel + 1);
    } else {
      startCampaignLevel(stats.campaignLevel);
    }
  }, [activeSession, startCampaignLevel, stats.campaignLevel]);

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

  const renderMainContent = () => {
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
            setSaves(loadAllSaves());
            setShowSettings(false);
          }}
        />
      );
    }

    if (activeSession) {
      return (
        <GameScreen
          key={`${activeSession.puzzle.id}-${settings.mode}-${settings.difficultyMode}-${settings.language}`}
          puzzle={activeSession.puzzle}
          mode={settings.mode}
          difficultyMode={settings.difficultyMode}
          isDaily={activeSession.isDaily}
          dailyDateKey={activeSession.dailyDateKey}
          campaignLevel={activeSession.campaignLevel}
          consecutiveWins={stats.consecutiveWins ?? 0}
          totalXpBefore={stats.totalXp}
          doublePointsActive={activeSession.doublePointsActive}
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
          onBackHome={handleBackFromGame}
        />
      );
    }

    return (
      <>
        {activeTab === 'home' && (
          <HomeScreen
            settings={settings}
            stats={stats}
            saves={saves}
            onOpenSettings={() => setShowSettings(true)}
            onOpenShop={() => setShowShop(true)}
            onOpenWordbook={() => {
              setProfileInitialSub('wordbook');
              setActiveTab('profile');
            }}
            onPlayCampaignLevel={startCampaignLevel}
            onPlayTodayDaily={() => startDailyDate(getTodayKey())}
          />
        )}

        {activeTab === 'daily' && (
          <DailyCalendarScreen stats={stats} onPlayDailyDate={startDailyDate} />
        )}

        {activeTab === 'profile' && (
          <ProfileScreen
            initialSubView={profileInitialSub}
            settings={settings}
            stats={stats}
            onChangeLanguage={(language: DictionaryLang) => updateSettings({ language })}
            onOpenSettings={() => setShowSettings(true)}
            onOpenRules={() => setShowRules(true)}
            onOpenInstall={() => setShowInstall(true)}
            onOpenSubscription={() => setShowSubscription(true)}
          />
        )}

        <TabBar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setSaves(loadAllSaves());
            if (tab === 'profile') setProfileInitialSub('menu');
            setActiveTab(tab);
          }}
        />
      </>
    );
  };

  return (
    <>
      {renderMainContent()}

      {splashState && (
        <SplashScreen
          subtitle={splashState.subtitle}
          durationMs={splashState.durationMs}
          onComplete={() => setSplashState(null)}
        />
      )}

      {rewardGate && (
        <RewardGateSheet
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
          coins={settings.coins ?? 0}
          freeHints={settings.freeHints}
          freeShuffles={settings.freeShuffles}
          freeWordReveals={settings.freeWordReveals}
          doublePointsBoosts={settings.doublePointsBoosts ?? 0}
          doublePointsArmed={Boolean(settings.doublePointsArmed)}
          onBuyItem={handleBuyShopItem}
          onToggleArmDoublePoints={() =>
            setSettings((prev) => ({ ...prev, doublePointsArmed: !prev.doublePointsArmed }))
          }
          onWatchAdForCoins={() => {
            setShowShop(false);
            setActiveAd({
              kind: 'coins',
              onGranted: () => {
                setSettings((prev) => ({ ...prev, coins: (prev.coins ?? 0) + 25 }));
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
          onSubscribe={handleSubscribe}
          onClose={() => setShowSubscription(false)}
        />
      )}

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {showInstall && (
        <InstallPwaModal
          canPromptInstall={Boolean(installPrompt)}
          onTriggerInstall={handleTriggerInstall}
          onClose={() => setShowInstall(false)}
        />
      )}
    </>
  );
}

export default App;
