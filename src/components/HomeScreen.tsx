import React, { useMemo } from 'react';
import { BookOpen, Check, Globe, SlidersHorizontal } from 'lucide-react';
import { LANGUAGES } from '../data/dictionaries';
import { getTrophyForMonth } from '../data/trophies';
import { DIFFICULTY_MODES, type SavedGameState } from '../engine/gameLogic';
import { playTap } from '../utils/sound';
import {
  computeDailyStreak,
  formatDateShortFrench,
  getPlayerGrade,
  getTodayKey,
  type PlayerStats,
  type UserSettings,
} from '../utils/storage';
import {
  CoinIcon,
  FlameGameIcon,
  GemRankIcon,
  PlayGameIcon,
  SettingsGameIcon,
  ShopGameIcon,
} from './GameIcons';

interface HomeScreenProps {
  settings: UserSettings;
  stats: PlayerStats;
  saves: Record<string, SavedGameState>;
  onOpenSettings: () => void;
  onOpenShop: () => void;
  onOpenWordbook: () => void;
  onPlayCampaignLevel: (levelNumber: number) => void;
  onPlayTodayDaily: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  settings,
  stats,
  saves,
  onOpenSettings,
  onOpenShop,
  onOpenWordbook,
  onPlayCampaignLevel,
  onPlayTodayDaily,
}) => {
  const diffConfig = DIFFICULTY_MODES[settings.difficultyMode];
  const langMeta = LANGUAGES.find((l) => l.code === settings.language) ?? LANGUAGES[0];
  const todayKey = getTodayKey();
  const todayShort = useMemo(() => formatDateShortFrench(todayKey), [todayKey]);
  const todayDone = stats.dailyCompletedDates.includes(todayKey);
  const dailyStreak = computeDailyStreak(stats.dailyCompletedDates);
  const gradeInfo = getPlayerGrade(stats.totalXp);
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
                  className="text-[12.5px] font-bold leading-tight whitespace-nowrap"
                >
                  {gradeInfo.grade.title}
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
        <section
          style={{
            backgroundColor: 'var(--lx-surface)',
            border: '2px solid var(--lx-border)',
          }}
          className="rounded-[28px] p-[16px] space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                style={{ color: 'var(--lx-text-muted)' }}
                className="text-[12px] font-bold uppercase tracking-wider"
              >
                Chapitre {chapterNumber}
              </p>
              <h2 className="text-[28px] font-black tracking-tight leading-tight mt-0.5">
                Casse-tête {currentLevel}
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

          {/* Active ×2 Booster Indicator */}
          {settings.doublePointsArmed && (
            <div
              style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
              className="rounded-[12px] px-3 py-2 text-[13px] font-bold text-center"
            >
              Booster Score ×2 activé pour cette partie !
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
            <span>{hasSavedCurrent ? 'Continuer' : 'Jouer'}</span>
          </button>
        </section>

        {/* Daily Cup Card — Concentric 24px - 12px = 12px, height-matched trophy box, 1-line date */}
        <section
          style={{
            backgroundColor: 'var(--lx-surface)',
            border: '2px solid var(--lx-border)',
          }}
          className="rounded-[24px] p-[12px] flex items-stretch justify-between gap-2.5"
        >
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
                Défi du jour · {todayShort}
              </p>
              <p className="text-[16px] font-extrabold truncate leading-tight">{monthTrophy.title}</p>
              <p
                style={{ color: 'var(--lx-text-muted)' }}
                className="text-[12.5px] font-medium truncate leading-tight"
              >
                {todayDone ? 'Défi validé (+50 pièces)' : 'Récompense : +50 pièces'}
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
            {todayDone ? 'Rejouer' : 'Jouer'}
          </button>
        </section>

        {/* Bottom Action Row: Booster Shop + Grade & Carnet (Concentric 22px - 12px = 10px) */}
        <section className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenShop();
            }}
            style={{
              backgroundColor: 'var(--lx-surface)',
              border: '2px solid var(--lx-border)',
            }}
            className="rounded-[22px] p-[12px] text-left active:translate-y-[1px] transition cursor-pointer flex flex-col justify-between gap-2"
          >
            <div className="flex items-center justify-between">
              <ShopGameIcon className="w-8 h-8" />
              <span
                style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
                className="px-2 py-0.5 rounded-[8px] text-[12px] font-extrabold"
              >
                Boosters
              </span>
            </div>
            <div>
              <p className="text-[15px] font-extrabold leading-tight">Boutique</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px] leading-snug mt-0.5">
                Indices, Mots & ×2
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenWordbook();
            }}
            style={{
              backgroundColor: 'var(--lx-surface)',
              border: '2px solid var(--lx-border)',
            }}
            className="rounded-[22px] p-[12px] text-left active:translate-y-[1px] transition cursor-pointer flex flex-col justify-between gap-2"
          >
            <div className="flex items-center justify-between">
              <BookOpen style={{ color: 'var(--lx-accent)' }} className="w-7 h-7 stroke-[2]" />
              <span className="text-[20px] font-black tabular-nums">{stats.learnedWords.length}</span>
            </div>
            <div>
              <p className="text-[15px] font-extrabold leading-tight">Carnet de mots</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px] leading-snug mt-0.5">
                Grade {gradeInfo.grade.rank}/8 · {gradeInfo.progressPct}%
              </p>
            </div>
          </button>
        </section>
      </div>
    </div>
  );
};
