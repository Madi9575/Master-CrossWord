import React, { useMemo, useRef, useState } from 'react';
import { Compass, Globe, SlidersHorizontal } from 'lucide-react';
import { getChapterInfo } from '../data/chapters';
import { LANGUAGES } from '../data/dictionaries';
import { getTrophyForMonth } from '../data/trophies';
import type { SavedGameState } from '../engine/gameLogic';
import { getStrings } from '../i18n/translations';
import { playTap } from '../utils/sound';
import {
  computeDailyStreak,
  formatDateShort,
  getPlayerGrade,
  getTodayKey,
  type PlayerStats,
  type UserAccount,
  type UserSettings,
} from '../utils/storage';
import {
  BookGameIcon,
  CoinIcon,
  CrownGameIcon,
  FlameGameIcon,
  GemRankIcon,
  PlayGameIcon,
  SettingsGameIcon,
  ShopGameIcon,
} from './GameIcons';
import { JourneyPath } from './JourneyPath';

interface HomeScreenProps {
  account: UserAccount;
  settings: UserSettings;
  stats: PlayerStats;
  saves: Record<string, SavedGameState>;
  onOpenSettings: () => void;
  onOpenShop: () => void;
  onOpenLeaderboard: () => void;
  onOpenWordbook: () => void;
  onPlayCampaignLevel: (levelNumber: number) => void;
  onClaimChapterChest: (chapterNumber: number) => void;
  onPlayTodayDaily: () => void;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  account,
  settings,
  stats,
  saves,
  onOpenSettings,
  onOpenShop,
  onOpenLeaderboard,
  onOpenWordbook,
  onPlayCampaignLevel,
  onClaimChapterChest,
  onPlayTodayDaily,
  onRegisterBackHandler,
}) => {
  const t = getStrings(settings.language);
  const localizedDiff = t.difficultyModes[settings.difficultyMode];
  const langMeta = LANGUAGES.find((l) => l.code === settings.language) ?? LANGUAGES[0];
  const todayKey = getTodayKey();
  const todayShort = useMemo(() => formatDateShort(todayKey, settings.language), [todayKey, settings.language]);
  const todayDone = stats.dailyCompletedDates.includes(todayKey);
  const dailyStreak = computeDailyStreak(stats.dailyCompletedDates);
  const gradeInfo = getPlayerGrade(stats.totalXp);
  const localizedGradeTitle = t.grades[gradeInfo.grade.rank - 1] ?? gradeInfo.grade.title;
  const monthTrophy = getTrophyForMonth(new Date().getMonth(), settings.language);

  const displayUsername = account.isGuest ? t.guestMode : account.username;
  const currentLevel = Math.max(1, stats.campaignLevel);
  const chapterNumber = Math.floor((currentLevel - 1) / 5) + 1;
  const chapterInfo = useMemo(
    () => getChapterInfo(chapterNumber, settings.language),
    [chapterNumber, settings.language]
  );
  const currentNodeRef = useRef<HTMLButtonElement | null>(null);
  const [jumpSignal, setJumpSignal] = useState(0);

  const currentSaveKey = `campaign-${currentLevel}_${settings.mode}_${settings.difficultyMode}_${settings.language}`;
  const currentSave = saves[currentSaveKey];
  const hasSavedCurrent = Boolean(
    currentSave &&
      !currentSave.finished &&
      (currentSave.turnNumber > 1 ||
        currentSave.playerScore > 0 ||
        Object.values(currentSave.lockedCells ?? {}).some((c) => c.owner !== 'starter'))
  );

  const handleJumpToCurrent = () => {
    playTap();
    setJumpSignal((s) => s + 1);
    window.setTimeout(() => {
      currentNodeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 40);
  };

  return (
    <div
      style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }}
      className="min-h-dvh flex flex-col pt-safe pb-24"
    >
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col px-4 pt-3 gap-4">
        {/* Game Header: Logo + Grade + Gold Coin Pill + 3D Settings */}
        <header className="flex items-center justify-between gap-1.5">
          <div className="flex items-stretch gap-2 min-w-0">
            <img
              src="/app-icon-192.png"
              alt="Master CrossWord"
              className="w-[40px] h-[40px] self-center rounded-[11px] border border-black/15 shrink-0"
            />
            <div className="min-w-0 flex flex-col justify-between py-[1px]">
              <h1 className="text-[15.5px] sm:text-[18px] font-extrabold tracking-tight leading-none whitespace-nowrap truncate">
                Master CrossWord
              </h1>
              <div className="flex items-center gap-1">
                <GemRankIcon
                  className="w-3.5 h-3.5 shrink-0"
                  color={gradeInfo.grade.gemColor}
                  dark={gradeInfo.grade.gemDark}
                  light={gradeInfo.grade.gemLight}
                />
                <span
                  style={{ color: 'var(--lx-accent)' }}
                  className="text-[11.5px] sm:text-[12.5px] font-bold leading-tight whitespace-nowrap truncate"
                >
                  {localizedGradeTitle} · {displayUsername}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenShop();
              }}
              className="h-9 px-2.5 rounded-full game-btn-cream flex items-center gap-1 cursor-pointer"
              aria-label={t.shopCoinsAria}
            >
              <CoinIcon className="w-4.5 h-4.5 shrink-0" />
              <span className="text-[13px] font-black tabular-nums text-[#78350F]">
                {settings.coins ?? 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenSettings();
              }}
              className="w-9 h-9 rounded-full game-btn-circle flex items-center justify-center shrink-0 cursor-pointer"
              aria-label={t.settings}
            >
              <SettingsGameIcon className="w-5.5 h-5.5" />
            </button>
          </div>
        </header>

        {/* Compact Pro-Gamer Quick-Play Hero Card */}
        <section className="rounded-[24px] p-[14px] space-y-3 game-card-3d">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0">
              <p
                style={{ color: 'var(--lx-text-muted)' }}
                className="text-[11px] font-extrabold uppercase tracking-wider truncate"
              >
                {t.chapter} {chapterInfo.number} · {chapterInfo.title}
              </p>
              <h2 className="text-[24px] font-black tracking-tight leading-tight mt-0.5 truncate">
                {t.puzzle} {currentLevel}
              </h2>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onOpenSettings();
                }}
                style={{ color: 'var(--lx-text-secondary)' }}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold mt-0.5 active:opacity-70 cursor-pointer max-w-full"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 stroke-[2] shrink-0" />
                <span className="truncate">{localizedDiff.label}</span>
                <span>·</span>
                <Globe className="w-3.5 h-3.5 stroke-[2] shrink-0" />
                <span className="shrink-0">{langMeta.badge}</span>
              </button>
            </div>

            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <div
                style={{
                  backgroundColor: 'var(--lx-gold-soft)',
                  color: 'var(--lx-gold)',
                  border: '1.5px solid var(--lx-border)',
                }}
                className="px-2.5 py-1 rounded-[10px] flex items-center gap-1 text-[13px] font-extrabold"
              >
                <FlameGameIcon className="w-4 h-4" />
                <span>
                  {dailyStreak} {t.dayShort}
                </span>
              </div>
              {currentLevel > 3 && (
                <button
                  type="button"
                  onClick={handleJumpToCurrent}
                  style={{ color: 'var(--lx-accent)' }}
                  className="inline-flex items-center gap-1 text-[11px] font-extrabold cursor-pointer active:opacity-70"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{t.jumpToCurrent}</span>
                </button>
              )}
            </div>
          </div>

          {/* Active Match Boosters Indicators */}
          {(settings.doublePointsArmed || settings.noPenaltyArmed || settings.bonusRadarArmed) && (
            <div className="space-y-1">
              {settings.doublePointsArmed && (
                <div
                  style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                  className="rounded-[10px] px-3 py-1 text-[12px] font-extrabold text-center"
                >
                  {t.doubleArmed}
                </div>
              )}
              {settings.noPenaltyArmed && (
                <div
                  style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                  className="rounded-[10px] px-3 py-1 text-[12px] font-extrabold text-center"
                >
                  {t.shieldArmed}
                </div>
              )}
              {settings.bonusRadarArmed && (
                <div
                  style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                  className="rounded-[10px] px-3 py-1 text-[12px] font-extrabold text-center"
                >
                  {t.radarArmed}
                </div>
              )}
            </div>
          )}

          {/* Sculpted 3D Glossy Primary Play Button */}
          <button
            type="button"
            onClick={() => {
              playTap();
              onPlayCampaignLevel(currentLevel);
            }}
            className="w-full h-12 rounded-[12px] game-btn-emerald font-black text-[17px] tracking-tight flex items-center justify-center gap-2 cursor-pointer"
          >
            <PlayGameIcon className="w-4.5 h-4.5" />
            <span>{hasSavedCurrent ? t.continue : t.play}</span>
          </button>
        </section>

        {/* Daily Cup Card */}
        <section className="rounded-[22px] p-[11px] flex items-stretch justify-between gap-2.5 game-card-3d">
          <div className="flex items-stretch gap-2.5 min-w-0 flex-1">
            <div
              style={{ backgroundColor: 'var(--lx-surface-muted)' }}
              className="w-[54px] self-stretch rounded-[12px] flex items-center justify-center p-1.5 shrink-0"
            >
              <img
                src={monthTrophy.image}
                alt={monthTrophy.title}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0 flex flex-col justify-between py-[1px]">
              <p
                style={{ color: 'var(--lx-accent)' }}
                className="text-[11px] font-extrabold uppercase tracking-wide whitespace-nowrap truncate leading-tight"
              >
                {t.dailyChallenge} · {todayShort}
              </p>
              <p className="text-[15px] font-extrabold truncate leading-tight">{monthTrophy.title}</p>
              <p
                style={{ color: 'var(--lx-text-muted)' }}
                className="text-[12px] font-medium truncate leading-tight"
              >
                {todayDone ? t.dailyDone : t.dailyReward}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap();
              onPlayTodayDaily();
            }}
            className={`self-center px-3.5 py-2.5 rounded-[12px] text-[13.5px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
              todayDone ? 'game-btn-cream' : 'game-btn-gold'
            }`}
          >
            {todayDone ? t.replay : t.play}
          </button>
        </section>

        {/* 3D Action Row: Shop + Leaderboard + Wordbook */}
        <section className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenShop();
            }}
            className="rounded-[18px] px-2 py-2.5 text-center active:translate-y-[2px] transition cursor-pointer flex flex-col items-center justify-between gap-1 game-card-3d"
          >
            <ShopGameIcon className="w-7 h-7" />
            <p className="text-[12px] font-extrabold leading-tight truncate w-full">{t.shop}</p>
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenLeaderboard();
            }}
            className="rounded-[18px] px-2 py-2.5 text-center active:translate-y-[2px] transition cursor-pointer flex flex-col items-center justify-between gap-1 game-card-3d"
          >
            <CrownGameIcon className="w-7 h-7" />
            <p className="text-[12px] font-extrabold leading-tight truncate w-full">{t.leaderboard}</p>
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenWordbook();
            }}
            className="rounded-[18px] px-2 py-2.5 text-center active:translate-y-[2px] transition cursor-pointer flex flex-col items-center justify-between gap-1 game-card-3d"
          >
            <div className="relative">
              <BookGameIcon className="w-7 h-7" />
              <span
                style={{ backgroundColor: 'var(--lx-accent)' }}
                className="absolute -top-1 -right-2.5 min-w-[18px] h-[16px] px-1 rounded-full text-white text-[9.5px] font-black flex items-center justify-center tabular-nums"
              >
                {stats.learnedWords.length}
              </span>
            </div>
            <p className="text-[12px] font-extrabold leading-tight truncate w-full">{t.wordbookShort}</p>
          </button>
        </section>

        {/* Winding S-Curve Progression Journey Map */}
        <div className="pt-1 pb-2">
          <JourneyPath
            lang={settings.language}
            settings={settings}
            stats={stats}
            saves={saves}
            currentNodeRef={currentNodeRef}
            jumpToCurrentSignal={jumpSignal}
            onPlayLevel={onPlayCampaignLevel}
            onClaimChapterChest={onClaimChapterChest}
            onRegisterBackHandler={onRegisterBackHandler}
          />
        </div>
      </div>
    </div>
  );
};
