import React, { useMemo } from 'react';
import { Check, Globe, SlidersHorizontal } from 'lucide-react';
import { LANGUAGES } from '../data/dictionaries';
import { getTrophyForMonth } from '../data/trophies';
import { DIFFICULTY_MODES, type SavedGameState } from '../engine/gameLogic';
import { getStrings } from '../i18n/translations';
import { playTap } from '../utils/sound';
import {
  computeDailyStreak,
  formatDateShortFrench,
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
  onPlayTodayDaily: () => void;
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
  onPlayTodayDaily,
}) => {
  const t = getStrings(settings.language);
  const diffConfig = DIFFICULTY_MODES[settings.difficultyMode];
  const langMeta = LANGUAGES.find((l) => l.code === settings.language) ?? LANGUAGES[0];
  const todayKey = getTodayKey();
  const todayShort = useMemo(() => formatDateShortFrench(todayKey), [todayKey]);
  const todayDone = stats.dailyCompletedDates.includes(todayKey);
  const dailyStreak = computeDailyStreak(stats.dailyCompletedDates);
  const gradeInfo = getPlayerGrade(stats.totalXp);
  const localizedGradeTitle = t.grades[gradeInfo.grade.rank - 1] ?? gradeInfo.grade.title;
  const monthTrophy = getTrophyForMonth(new Date().getMonth());

  const currentLevel = Math.max(1, stats.campaignLevel);
  const chapterNumber = Math.floor((currentLevel - 1) / 5) + 1;
  const chapterStart = (chapterNumber - 1) * 5 + 1;
  const chapterSteps = [0, 1, 2, 3, 4].map((offset) => chapterStart + offset);

  const currentSaveKey = `campaign-${currentLevel}_${settings.mode}_${settings.difficultyMode}_${settings.language}`;
  const currentSave = saves[currentSaveKey];
  const hasSavedCurrent = Boolean(
    currentSave && !currentSave.finished && Object.keys(currentSave.lockedCells).length > 0
  );

  return (
    <div
      style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }}
      className="min-h-dvh flex flex-col pt-safe pb-24"
    >
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col px-4 pt-3 gap-4">
        {/* Game Header: Logo + Grade + Gold Coin Pill + 3D Settings */}
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-stretch gap-2.5 min-w-0">
            <img
              src="/app-icon-192.png"
              alt="Master CrossWord"
              className="w-[46px] h-[46px] self-center rounded-[12px] border border-black/15 shrink-0"
            />
            <div className="min-w-0 flex flex-col justify-between py-[1px]">
              <h1 className="text-[17px] sm:text-[19px] font-extrabold tracking-tight leading-none whitespace-nowrap truncate">
                Master CrossWord
              </h1>
              <div className="flex items-center gap-1.5">
                <GemRankIcon
                  className="w-4 h-4 shrink-0"
                  color={gradeInfo.grade.gemColor}
                  dark={gradeInfo.grade.gemDark}
                  light={gradeInfo.grade.gemLight}
                />
                <span
                  style={{ color: 'var(--lx-accent)' }}
                  className="text-[12.5px] font-bold leading-tight whitespace-nowrap truncate"
                >
                  {localizedGradeTitle} · {account.username}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Gold Coins Pill -> opens Booster Shop */}
            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenShop();
              }}
              className="h-10 px-3 rounded-full game-btn-cream flex items-center gap-1.5 cursor-pointer"
              aria-label="Boutique et pièces d'or"
            >
              <CoinIcon className="w-5 h-5 shrink-0" />
              <span className="text-[14px] font-black tabular-nums text-[#78350F]">
                {settings.coins ?? 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenSettings();
              }}
              className="w-10 h-10 rounded-full game-btn-circle flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Paramètres"
            >
              <SettingsGameIcon className="w-6 h-6" />
            </button>
          </div>
        </header>

        {/* Primary Play Card (Concentric: 28px outer - 16px pad = 12px inner) */}
        <section className="rounded-[28px] p-[16px] space-y-5 game-card-3d">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                style={{ color: 'var(--lx-text-muted)' }}
                className="text-[12px] font-bold uppercase tracking-wider"
              >
                {t.chapter} {chapterNumber}
              </p>
              <h2 className="text-[28px] font-black tracking-tight leading-tight mt-0.5">
                {t.puzzle} {currentLevel}
              </h2>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onOpenSettings();
                }}
                style={{ color: 'var(--lx-text-secondary)' }}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold mt-1 active:opacity-70 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 stroke-[2]" />
                <span>{diffConfig.label}</span>
                <span>·</span>
                <Globe className="w-4 h-4 stroke-[2]" />
                <span>{langMeta.badge}</span>
              </button>
            </div>

            <div
              style={{
                backgroundColor: 'var(--lx-gold-soft)',
                color: 'var(--lx-gold)',
                border: '1.5px solid var(--lx-border)',
              }}
              className="px-3 py-1.5 rounded-[12px] flex items-center gap-1 text-[13.5px] font-extrabold shrink-0"
            >
              <FlameGameIcon className="w-4.5 h-4.5" />
              <span>{dailyStreak} j</span>
            </div>
          </div>

          {/* 5-Step Sculpted Chapter Track */}
          <div className="relative py-1">
            <div
              style={{ backgroundColor: 'var(--lx-border)' }}
              className="absolute left-5 right-5 top-1/2 -translate-y-1/2 h-[3px] rounded-full"
            />
            <div className="relative z-10 flex items-center justify-between">
              {chapterSteps.map((lvl) => {
                const isDone = lvl < currentLevel;
                const isCurrent = lvl === currentLevel;
                return (
                  <button
                    key={lvl}
                    type="button"
                    disabled={lvl > currentLevel}
                    onClick={() => {
                      playTap();
                      onPlayCampaignLevel(lvl);
                    }}
                    style={
                      !isCurrent
                        ? {
                            backgroundColor: isDone ? 'var(--lx-accent-soft)' : 'var(--lx-surface)',
                            border: isDone
                              ? '2px solid var(--lx-accent)'
                              : '2px solid var(--lx-border)',
                            color: isDone ? 'var(--lx-accent)' : 'var(--lx-text-muted)',
                          }
                        : undefined
                    }
                    className={`rounded-[12px] flex items-center justify-center font-extrabold transition ${
                      isCurrent
                        ? 'w-12 h-12 text-[18px] game-btn-emerald cursor-pointer'
                        : isDone
                          ? 'w-11 h-11 text-[15px] cursor-pointer active:opacity-80'
                          : 'w-11 h-11 text-[14px] cursor-default'
                    }`}
                  >
                    {isDone ? <Check className="w-5 h-5 stroke-[2.8]" /> : lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Match Boosters Indicators */}
          {(settings.doublePointsArmed || settings.noPenaltyArmed || settings.bonusRadarArmed) && (
            <div className="space-y-1">
              {settings.doublePointsArmed && (
                <div
                  style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                  className="rounded-[12px] px-3 py-1.5 text-[12.5px] font-extrabold text-center"
                >
                  {t.doubleArmed}
                </div>
              )}
              {settings.noPenaltyArmed && (
                <div
                  style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                  className="rounded-[12px] px-3 py-1.5 text-[12.5px] font-extrabold text-center"
                >
                  {t.shieldArmed}
                </div>
              )}
              {settings.bonusRadarArmed && (
                <div
                  style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                  className="rounded-[12px] px-3 py-1.5 text-[12.5px] font-extrabold text-center"
                >
                  {t.radarArmed}
                </div>
              )}
            </div>
          )}

          {/* Sculpted 3D Glossy Primary Play Button (28 - 16 = 12px concentric radius) */}
          <button
            type="button"
            onClick={() => {
              playTap();
              onPlayCampaignLevel(currentLevel);
            }}
            className="w-full h-14 rounded-[12px] game-btn-emerald font-black text-[18px] tracking-tight flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <PlayGameIcon className="w-5 h-5" />
            <span>{hasSavedCurrent ? t.continue : t.play}</span>
          </button>
        </section>

        {/* Daily Cup Card — Concentric 24px - 12px = 12px, height-matched trophy box, 1-line date */}
        <section className="rounded-[24px] p-[12px] flex items-stretch justify-between gap-2.5 game-card-3d">
          <div className="flex items-stretch gap-3 min-w-0 flex-1">
            <div
              style={{ backgroundColor: 'var(--lx-surface-muted)' }}
              className="w-[60px] self-stretch rounded-[12px] flex items-center justify-center p-2 shrink-0"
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
                className="text-[11.5px] font-extrabold uppercase tracking-wide whitespace-nowrap truncate leading-tight"
              >
                {t.dailyChallenge} · {todayShort}
              </p>
              <p className="text-[16px] font-extrabold truncate leading-tight">{monthTrophy.title}</p>
              <p
                style={{ color: 'var(--lx-text-muted)' }}
                className="text-[12.5px] font-medium truncate leading-tight"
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
            className={`self-center px-4 py-2.5 rounded-[12px] text-[14px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
              todayDone ? 'game-btn-cream' : 'game-btn-gold'
            }`}
          >
            {todayDone ? t.replay : t.play}
          </button>
        </section>

        {/* Bottom 3D Action Row: Shop + Global Leaderboard + Wordbook */}
        <section className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenShop();
            }}
            className="rounded-[20px] p-[11px] text-center active:translate-y-[2px] transition cursor-pointer flex flex-col items-center justify-between gap-1.5 game-card-3d"
          >
            <ShopGameIcon className="w-8 h-8" />
            <p className="text-[13px] font-extrabold leading-tight truncate w-full">{t.shop}</p>
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenLeaderboard();
            }}
            className="rounded-[20px] p-[11px] text-center active:translate-y-[2px] transition cursor-pointer flex flex-col items-center justify-between gap-1.5 game-card-3d"
          >
            <CrownGameIcon className="w-8 h-8" />
            <p className="text-[13px] font-extrabold leading-tight truncate w-full">{t.leaderboard}</p>
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenWordbook();
            }}
            className="rounded-[20px] p-[11px] text-center active:translate-y-[2px] transition cursor-pointer flex flex-col items-center justify-between gap-1.5 game-card-3d"
          >
            <BookGameIcon className="w-8 h-8" />
            <p className="text-[13px] font-extrabold leading-tight truncate w-full">
              {t.wordbook} ({stats.learnedWords.length})
            </p>
          </button>
        </section>
      </div>
    </div>
  );
};
