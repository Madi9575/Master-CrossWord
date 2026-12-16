import { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import type { DictionaryLang } from './data/dictionaries';
import type { PuzzleDefinition, PuzzleWord } from './data/puzzles';
import {
  DIFFICULTY_MODES,
  type DifficultyModeId,
  type GameMode,
  type SavedGameState,
} from './engine/gameLogic';
import { generateCampaignPuzzle, generateDailyPuzzle } from './engine/puzzleGenerator';
import { getStrings } from './i18n/translations';
import { playGrandVictoryFanfare, setHapticsEnabled, setSoundEnabled, stopAllSounds } from './utils/sound';
import {
  ACHIEVEMENTS,
  getPlayerGrade,
  getTodayKey,
  hasCompletedOnboarding,
  loadActiveAccount,
  loadAllSaves,
  loadSettings,
  loadStats,
  markOnboardingComplete,
  saveActiveAccount,
  saveSettings,
  saveStats,
  type AppTheme,
  type PlayerStats,
  type SubscriptionPlan,
  type UserAccount,
  type UserSettings,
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

export function App() {
  const [account, setAccount] = useState<UserAccount>(() => loadActiveAccount());
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings(loadActiveAccount().id));
  const [stats, setStats] = useState<PlayerStats>(() => loadStats(loadActiveAccount().id));
  const [saves, setSaves] = useState<Record<string, SavedGameState>>(() =>
    loadAllSaves(loadActiveAccount().id)
  );

  // First-launch English language picker -> Account Sign-in / Guest mode!
  const [onboardingStep, setOnboardingStep] = useState<'language' | 'account' | null>(() =>
    hasCompletedOnboarding() ? null : 'language'
  );

  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [profileInitialSub, setProfileInitialSub] = useState<ProfileSubView>('menu');
  const [showSettings, setShowSettings] = useState(false);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [splashState, setSplashState] = useState<{ subtitle: string; durationMs: number } | null>(
    () =>
      hasCompletedOnboarding()
        ? {
            subtitle: getStrings(loadSettings(loadActiveAccount().id).language).loadingGrids,
            durationMs: 1450,
          }
        : null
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

  const handleCompleteOnboardingAccount = useCallback(
    (payload: AccountSignInPayload) => {
      const normalizedId = payload.isGuest
        ? 'guest'
        : `acct_${(payload.email || payload.username).toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

      const nextAccount: UserAccount = {
        id: normalizedId,
        username: payload.username,
        email: payload.email,
        country: payload.country,
        isGuest: payload.isGuest,
        createdAt: Date.now(),
      };

      saveActiveAccount(nextAccount);
      markOnboardingComplete();

      // Load account-specific settings/stats while preserving the language just chosen in Step 1!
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
        durationMs: 1100,
      });
    },
    [settings.language]
  );

  const activeTier = DIFFICULTY_MODES[settings.difficultyMode].tier;

  const recordPuzzleWords = useCallback(
    (words: PuzzleWord[]) => {
      const newFullWords = words.filter((w) => w.word.length >= 3).map((w) => w.word);
      if (newFullWords.length === 0) return;
      setStats((prev) => {
        const merged = [...new Set([...newFullWords, ...(prev.recentUsedWords ?? [])])].slice(0, 450);
        const next = { ...prev, recentUsedWords: merged };
        saveStats(next, account.id);
        return next;
      });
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
    (levelNumber: number) => {
      stopAllSounds();
      const puzzle = generateCampaignPuzzle(
        levelNumber,
        activeTier,
        settings.language,
        stats.recentUsedWords ?? []
      );
      recordPuzzleWords(puzzle.words);
      const boosters = consumeArmedBoosters();
      setSplashState({
        subtitle: `${t.puzzle} ${levelNumber} · ${DIFFICULTY_MODES[settings.difficultyMode].shortLabel}`,
        durationMs: 850,
      });
      setActiveSession({
        puzzle,
        isDaily: false,
        campaignLevel: levelNumber,
        ...boosters,
      });
    },
    [activeTier, consumeArmedBoosters, recordPuzzleWords, settings.difficultyMode, settings.language, stats.recentUsedWords, t.puzzle]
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
      const boosters = consumeArmedBoosters();
      setSplashState({
        subtitle: `${t.dailyChallenge} · ${puzzle.title}`,
        durationMs: 850,
      });
      setActiveSession({
        puzzle,
        isDaily: true,
        dailyDateKey: dateKey,
        ...boosters,
      });
    },
    [activeTier, consumeArmedBoosters, recordPuzzleWords, settings.language, stats.recentUsedWords, t.dailyChallenge]
  );

  const handleBackFromGame = useCallback(() => {
    stopAllSounds();
    setSaves(loadAllSaves(account.id));
    setActiveSession(null);
  }, [account.id]);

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
        const prevUnlockedAchIds = new Set(
          ACHIEVEMENTS.filter((a) => a.getValue(prev) >= a.target).map((a) => a.id)
        );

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

        // Detect NEW GRADE UP!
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

        // Detect NEW ACHIEVEMENT UNLOCKED!
        for (const ach of ACHIEVEMENTS) {
          if (!prevUnlockedAchIds.has(ach.id) && ach.getValue(nextStats) >= ach.target) {
            newUnlocks.push({
              kind: 'achievement',
              title: ach.title,
              subtitle: ach.description,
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
    [account.id, settings.language, t.grades, t.newGradeTitle]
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

  // First-Launch Welcome Experience (English language picker -> Account Sign-in / Guest)
  if (onboardingStep) {
    return (
      <OnboardingFlow
        initialStep={onboardingStep}
        currentLang={settings.language}
        onSelectLanguage={(language: DictionaryLang) => updateSettings({ language })}
        onCompleteAccount={handleCompleteOnboardingAccount}
      />
    );
  }

  const activeCelebration = celebrationQueue[0] ?? null;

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
            setSaves(loadAllSaves(account.id));
            setShowSettings(false);
          }}
        />
      );
    }

    if (activeSession) {
      return (
        <GameScreen
          key={`${activeSession.puzzle.id}-${settings.mode}-${settings.difficultyMode}-${settings.language}-${account.id}`}
          puzzle={activeSession.puzzle}
          mode={settings.mode}
          difficultyMode={settings.difficultyMode}
          isDaily={activeSession.isDaily}
          dailyDateKey={activeSession.dailyDateKey}
          campaignLevel={activeSession.campaignLevel}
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
          onBackHome={handleBackFromGame}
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
            account={account}
            settings={settings}
            stats={stats}
            onChangeLanguage={(language: DictionaryLang) => updateSettings({ language })}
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

      {/* Grand Celebration Modal for New Grade / Achievement Unlock */}
      {activeCelebration && (
        <CelebrationUnlockModal
          unlock={activeCelebration}
          congratsLabel={t.congrats}
          viewRewardsLabel={t.viewRewards}
          keepPlayingLabel={t.keepPlaying}
          onViewRewards={() => {
            const sub = activeCelebration.targetSubView;
            setCelebrationQueue((q) => q.slice(1));
            stopAllSounds();
            setActiveSession(null);
            setShowSettings(false);
            setProfileInitialSub(sub);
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
