import React, { useMemo } from 'react';
import { BookOpen, Check, Crown, Flame, Globe, Play, Settings, SlidersHorizontal } from 'lucide-react';
import { LANGUAGES } from '../data/dictionaries';
import { getTrophyForMonth } from '../data/trophies';
import { DIFFICULTY_MODES, type SavedGameState } from '../engine/gameLogic';
import { playTap } from '../utils/sound';
import {
  computeDailyStreak,
  computePlayerLevel,
  formatDateShortFrench,
  getTodayKey,
  type PlayerStats,
  type UserSettings,
} from '../utils/storage';

interface HomeScreenProps {
  settings: UserSettings;
  stats: PlayerStats;
  saves: Record<string, SavedGameState>;
  onOpenSettings: () => void;
  onOpenSubscription: () => void;
  onOpenWordbook: () => void;
  onPlayCampaignLevel: (levelNumber: number) => void;
  onPlayTodayDaily: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  settings,
  stats,
  saves,
  onOpenSettings,
  onOpenSubscription,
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
  const levelInfo = computePlayerLevel(stats.totalXp);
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
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col px-4 pt-3 gap-3.5">
        {/* Clean Native iOS Header — Logo height matches text stack cleanly */}
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-stretch gap-2.5 min-w-0">
            <img
              src="/app-icon-192.png"
              alt="Master CrossWord"
              className="w-[42px] h-[42px] self-center rounded-[10px] border border-black/10 shrink-0"
            />
            <div className="min-w-0 flex flex-col justify-between py-[1px]">
              <h1 className="text-[16px] sm:text-[18px] font-bold tracking-tight leading-none whitespace-nowrap truncate">
                Master CrossWord
              </h1>
              <div className="flex items-center gap-1.5">
                <span
                  style={{ color: 'var(--lx-accent)' }}
                  className="text-[11.5px] font-semibold leading-tight whitespace-nowrap shrink-0"
                >
                  Niv. {levelInfo.level}
                </span>
                <span style={{ color: 'var(--lx-text-muted)' }} className="text-[11px]">
                  ·
                </span>
                <span
                  style={{ color: 'var(--lx-text-muted)' }}
                  className="text-[11.5px] font-medium leading-tight whitespace-nowrap truncate"
                >
                  Mots fléchés
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!settings.isSubscribed && (
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onOpenSubscription();
                }}
                style={{
                  backgroundColor: 'var(--lx-surface)',
                  border: '1px solid var(--lx-border)',
                  color: 'var(--lx-text)',
                }}
                className="h-9 px-3 rounded-full text-[12px] font-semibold flex items-center gap-1 whitespace-nowrap active:opacity-70 transition cursor-pointer"
              >
                <Crown style={{ color: 'var(--lx-gold)' }} className="w-3.5 h-3.5 shrink-0" />
                <span>Plus</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenSettings();
              }}
              style={{
                backgroundColor: 'var(--lx-surface)',
                border: '1px solid var(--lx-border)',
                color: 'var(--lx-text-secondary)',
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 active:opacity-70 transition cursor-pointer"
              aria-label="Paramètres"
            >
              <Settings className="w-[18px] h-[18px] stroke-[1.75]" />
            </button>
          </div>
        </header>

        {/* Primary Play Card — Concentric 28px outer - 16px pad = 12px inner, zero glow shadows */}
        <section
          style={{
            backgroundColor: 'var(--lx-surface)',
            border: '1px solid var(--lx-border)',
          }}
          className="rounded-[28px] p-[16px] space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                style={{ color: 'var(--lx-text-muted)' }}
                className="text-[11px] font-semibold uppercase tracking-wider"
              >
                Chapitre {chapterNumber}
              </p>
              <h2 className="text-[25px] font-bold tracking-tight leading-tight mt-0.5">
                Casse-tête {currentLevel}
              </h2>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onOpenSettings();
                }}
                style={{ color: 'var(--lx-text-secondary)' }}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium mt-1 active:opacity-70 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>{diffConfig.label}</span>
                <span>·</span>
                <Globe className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>{langMeta.badge}</span>
              </button>
            </div>

            <div
              style={{
                backgroundColor: 'var(--lx-surface-muted)',
                color: 'var(--lx-text-secondary)',
              }}
              className="px-2.5 py-1.5 rounded-[12px] flex items-center gap-1 text-[12px] font-semibold shrink-0"
            >
              <Flame style={{ color: 'var(--lx-gold)' }} className="w-3.5 h-3.5" />
              <span>{dailyStreak} j</span>
            </div>
          </div>

          {/* Minimalist 5-Step Chapter Track */}
          <div className="relative py-1">
            <div
              style={{ backgroundColor: 'var(--lx-border)' }}
              className="absolute left-5 right-5 top-1/2 -translate-y-1/2 h-[2px]"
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
                    style={{
                      backgroundColor: isCurrent
                        ? 'var(--lx-accent)'
                        : isDone
                          ? 'var(--lx-accent-soft)'
                          : 'var(--lx-surface)',
                      border: isCurrent
                        ? '1px solid var(--lx-accent)'
                        : isDone
                          ? '1px solid var(--lx-accent)'
                          : '1px solid var(--lx-border)',
                      color: isCurrent
                        ? '#FFFFFF'
                        : isDone
                          ? 'var(--lx-accent)'
                          : 'var(--lx-text-muted)',
                    }}
                    className={`rounded-[12px] flex items-center justify-center font-semibold transition ${
                      isCurrent
                        ? 'w-11 h-11 text-[16px] cursor-pointer active:opacity-85'
                        : isDone
                          ? 'w-10 h-10 text-[14px] cursor-pointer active:opacity-80'
                          : 'w-10 h-10 text-[13px] cursor-default'
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4 stroke-[2.2]" /> : lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clean Flat Matte Primary CTA (28 - 16 = 12px concentric radius) */}
          <button
            type="button"
            onClick={() => {
              playTap();
              onPlayCampaignLevel(currentLevel);
            }}
            style={{ backgroundColor: 'var(--lx-accent)' }}
            className="w-full h-12 rounded-[12px] text-white font-semibold text-[15.5px] flex items-center justify-center gap-2 active:opacity-85 transition cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{hasSavedCurrent ? 'Continuer' : 'Jouer'}</span>
          </button>
        </section>

        {/* Daily Cup Card — Concentric 24px - 12px = 12px, height-matched trophy box, 1-line date */}
        <section
          style={{
            backgroundColor: 'var(--lx-surface)',
            border: '1px solid var(--lx-border)',
          }}
          className="rounded-[24px] p-[12px] flex items-stretch justify-between gap-2.5"
        >
          <div className="flex items-stretch gap-3 min-w-0 flex-1">
            <div
              style={{ backgroundColor: 'var(--lx-surface-muted)' }}
              className="w-[56px] self-stretch rounded-[12px] flex items-center justify-center p-2 shrink-0"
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
                className="text-[10.5px] font-semibold uppercase tracking-wide whitespace-nowrap truncate leading-tight"
              >
                Défi du jour · {todayShort}
              </p>
              <p className="text-[14.5px] font-semibold truncate leading-tight">{monthTrophy.title}</p>
              <p
                style={{ color: 'var(--lx-text-muted)' }}
                className="text-[11.5px] truncate leading-tight"
              >
                {todayDone ? 'Défi validé' : 'Grille quotidienne'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap();
              onPlayTodayDaily();
            }}
            style={{
              backgroundColor: todayDone ? 'var(--lx-surface-muted)' : 'var(--lx-accent)',
              color: todayDone ? 'var(--lx-text)' : '#FFFFFF',
            }}
            className="self-center px-3.5 py-2.5 rounded-[12px] text-[13px] font-semibold whitespace-nowrap shrink-0 active:opacity-80 transition cursor-pointer"
          >
            {todayDone ? 'Rejouer' : 'Jouer'}
          </button>
        </section>

        {/* Quiet 2-Card Footer — Carnet de Mots & Progression (22px - 12px = 10px concentric) */}
        <section className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenWordbook();
            }}
            style={{
              backgroundColor: 'var(--lx-surface)',
              border: '1px solid var(--lx-border)',
            }}
            className="rounded-[22px] p-[12px] text-left active:opacity-75 transition cursor-pointer flex flex-col justify-between gap-2"
          >
            <div className="flex items-center justify-between">
              <BookOpen style={{ color: 'var(--lx-text-secondary)' }} className="w-[18px] h-[18px] stroke-[1.75]" />
              <span className="text-[18px] font-bold tabular-nums">{stats.learnedWords.length}</span>
            </div>
            <div>
              <p className="text-[13.5px] font-semibold leading-tight">Carnet de mots</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] leading-snug mt-0.5">
                Mots découverts
              </p>
            </div>
          </button>

          <div
            style={{
              backgroundColor: 'var(--lx-surface)',
              border: '1px solid var(--lx-border)',
            }}
            className="rounded-[22px] p-[12px] flex flex-col justify-between gap-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold">Progression</span>
              <span style={{ color: 'var(--lx-accent)' }} className="text-[12px] font-semibold tabular-nums">
                {levelInfo.progressPct}%
              </span>
            </div>
            <div className="space-y-1.5">
              <div
                style={{ backgroundColor: 'var(--lx-surface-muted)' }}
                className="h-1.5 rounded-full overflow-hidden"
              >
                <div
                  style={{
                    width: `${Math.max(6, levelInfo.progressPct)}%`,
                    backgroundColor: 'var(--lx-accent)',
                  }}
                  className="h-full rounded-full transition-all duration-300"
                />
              </div>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] tabular-nums">
                {stats.gamesWon} victoire{stats.gamesWon > 1 ? 's' : ''} · {stats.gamesPlayed} grille
                {stats.gamesPlayed > 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
