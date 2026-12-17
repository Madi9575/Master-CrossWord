import React, { useEffect, useMemo, useState } from 'react';
import type { DictionaryLang } from '../data/dictionaries';
import { getTrophyForMonth } from '../data/trophies';
import { getStrings } from '../i18n/translations';
import { playTap } from '../utils/sound';
import {
  getTodayKey,
  hasSeenDailyIntro,
  markDailyIntroSeen,
  type PlayerStats,
} from '../utils/storage';
import { ArrowGameIcon, CloseGameIcon, StarGameIcon } from './GameIcons';

interface DailyCalendarScreenProps {
  lang: DictionaryLang;
  stats: PlayerStats;
  animatedReactions?: boolean;
  onPlayDailyDate: (dateKey: string) => void;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export const DailyCalendarScreen: React.FC<DailyCalendarScreenProps> = ({
  lang,
  stats,
  animatedReactions = true,
  onPlayDailyDate,
  onRegisterBackHandler,
}) => {
  const t = getStrings(lang);
  const today = useMemo(() => new Date(), []);
  const todayKey = getTodayKey();

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [showIntro, setShowIntro] = useState<boolean>(() => !hasSeenDailyIntro());
  const [introSlide, setIntroSlide] = useState<0 | 1>(0);

  useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (showIntro) {
        playTap();
        markDailyIntroSeen();
        setShowIntro(false);
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler(null);
  }, [onRegisterBackHandler, showIntro]);

  const dismissIntro = () => {
    playTap();
    markDailyIntroSeen();
    setShowIntro(false);
  };

  const completedSet = useMemo(() => new Set(stats.dailyCompletedDates), [stats.dailyCompletedDates]);
  const monthTrophy = getTrophyForMonth(viewMonth, lang);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

  const completedInMonth = useMemo(() => {
    let count = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const k = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}`;
      if (completedSet.has(k)) count++;
    }
    return count;
  }, [completedSet, daysInMonth, viewMonth, viewYear]);

  const monthPct = Math.round((completedInMonth / daysInMonth) * 100);
  const monthTrophyUnlocked = completedInMonth >= daysInMonth;
  const canGoNextMonth =
    viewYear < today.getFullYear() || (viewYear === today.getFullYear() && viewMonth < today.getMonth());

  const handleShiftMonth = (delta: number) => {
    playTap();
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    const lastPlayable =
      d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth()
        ? today.getDate()
        : new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    setSelectedDateKey(`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(lastPlayable)}`);
  };

  const isFutureDay = (day: number) => {
    const dt = new Date(viewYear, viewMonth, day);
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return dt.getTime() > todayMidnight.getTime();
  };

  return (
    <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pb-24">
      <section className="pt-safe pb-4 px-4">
        <div className="w-full max-w-md mx-auto text-center space-y-3 pt-2">
          <div>
            <p
              style={{ color: 'var(--lx-text-muted)' }}
              className="text-[11px] font-extrabold uppercase tracking-wider"
            >
              {monthTrophy.monthName} {viewYear}
            </p>
            <h1 className="text-[21px] font-black tracking-tight mt-0.5">{monthTrophy.title}</h1>
          </div>

          <div className="flex items-center justify-between px-2">
            <button
              type="button"
              onClick={() => handleShiftMonth(-1)}
              className="w-11 h-11 rounded-full game-btn-circle flex items-center justify-center cursor-pointer"
              aria-label={t.prevMonth}
            >
              <ArrowGameIcon dir="left" className="w-6 h-6" />
            </button>

            <div className="w-28 h-28 rounded-full flex items-center justify-center p-3 game-card-3d">
              <img
                src={monthTrophy.image}
                alt={monthTrophy.title}
                className={`w-full h-full object-contain transition-opacity duration-200 ${
                  monthTrophyUnlocked ? 'opacity-100' : 'opacity-50 grayscale-[45%]'
                }`}
              />
            </div>

            <button
              type="button"
              disabled={!canGoNextMonth}
              onClick={() => handleShiftMonth(1)}
              className="w-11 h-11 rounded-full game-btn-circle flex items-center justify-center disabled:opacity-30 cursor-pointer"
              aria-label={t.nextMonth}
            >
              <ArrowGameIcon dir="right" className="w-6 h-6" />
            </button>
          </div>
        </div>
      </section>

      <main className="w-full max-w-md mx-auto px-4 space-y-3.5">
        <div className="rounded-[24px] p-[14px] space-y-3 game-card-3d">
          <div className="space-y-2 px-1">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-extrabold">
                {monthTrophy.monthName} {viewYear}
              </h2>
              <div className="flex items-center gap-1.5 text-[15px] font-extrabold">
                <StarGameIcon className="w-5 h-5" active />
                <span className="tabular-nums">
                  {completedInMonth}/{daysInMonth}
                </span>
              </div>
            </div>
            <div className="game-bar-track h-[9px]">
              <div
                style={{ width: `${monthPct > 0 ? Math.max(6, monthPct) : 0}%` }}
                className={`${monthTrophyUnlocked ? 'game-bar-fill-gold' : 'game-bar-fill-emerald'} transition-[width] duration-300`}
              />
            </div>
          </div>

          <div className="grid grid-cols-7 gap-y-1.5 text-center">
            {t.weekdays.map((w, i) => (
              <div
                key={`${w}-${i}`}
                style={{ color: 'var(--lx-text-muted)' }}
                className="text-[11.5px] font-extrabold pb-1"
              >
                {w}
              </div>
            ))}

            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div key={`pad-${i}`} />
            ))}

            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const key = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`;
              const future = isFutureDay(day);
              const done = completedSet.has(key);
              const selected = selectedDateKey === key;

              return (
                <div key={key} className="flex items-center justify-center py-0.5">
                  <button
                    type="button"
                    disabled={future}
                    onClick={() => {
                      playTap();
                      setSelectedDateKey(key);
                    }}
                    style={{
                      backgroundColor: done
                        ? 'var(--lx-gold)'
                        : selected
                          ? 'var(--lx-accent)'
                          : 'transparent',
                      color:
                        done || selected
                          ? '#FFFFFF'
                          : future
                            ? 'var(--lx-text-muted)'
                            : 'var(--lx-text)',
                      boxShadow:
                        done && selected ? '0 0 0 2px var(--lx-surface), 0 0 0 3.5px var(--lx-accent)' : undefined,
                    }}
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-[14px] font-bold transition cursor-pointer ${
                      future ? 'opacity-35 cursor-default' : ''
                    }`}
                  >
                    {done ? <StarGameIcon className="w-5 h-5" active /> : day}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playTap();
            onPlayDailyDate(selectedDateKey);
          }}
          className="w-full h-13 rounded-[14px] game-btn-emerald font-black text-[17px] cursor-pointer"
        >
          {completedSet.has(selectedDateKey) ? t.replay : t.play}
        </button>
      </main>

      {/* One-time 2-slide onboarding intro for Daily Puzzles */}
      {showIntro && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.dailyIntroTitle}
          className="fixed inset-0 z-[75] bg-black/55 flex items-center justify-center p-4"
        >
          <div
            style={{
              backgroundColor: 'var(--lx-surface)',
              color: 'var(--lx-text)',
              border: '2.5px solid var(--lx-accent)',
            }}
            className="w-full max-w-xs rounded-[26px] p-5 shadow-2xl text-center relative space-y-4 animate-sheet-up"
          >
            <button
              type="button"
              onClick={dismissIntro}
              aria-label={t.close}
              style={{ position: 'absolute', top: 12, right: 12 }}
              className="w-8 h-8 rounded-full game-btn-circle flex items-center justify-center cursor-pointer z-10"
            >
              <CloseGameIcon className="w-4 h-4" />
            </button>

            <h2 className="text-[18px] font-black leading-snug pt-3 px-7">{t.dailyIntroTitle}</h2>

            <div
              style={{
                background: 'radial-gradient(circle, #FEF3C7 0%, var(--lx-surface-muted) 72%)',
                border: '2px solid #F3CF6D',
              }}
              className="w-28 h-28 mx-auto rounded-full flex items-center justify-center shadow-inner p-3"
            >
              {introSlide === 0 ? (
                <img
                  src="/illustrations/etoile.png"
                  alt={t.dailyIntroTitle}
                  className={`w-20 h-20 object-contain drop-shadow-md ${
                    animatedReactions ? 'animate-gift-float' : ''
                  }`}
                />
              ) : (
                <img
                  src={monthTrophy.image}
                  alt={monthTrophy.title}
                  className={`w-20 h-20 object-contain drop-shadow-md ${
                    animatedReactions ? 'animate-gift-float' : ''
                  }`}
                />
              )}
            </div>

            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13.5px] font-semibold leading-relaxed min-h-[42px]">
              {introSlide === 0 ? t.dailyIntroSlide1 : t.dailyIntroSlide2}
            </p>

            <div className="flex items-center justify-center gap-2">
              {([0, 1] as const).map((idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`${idx + 1}/2`}
                  onClick={() => {
                    playTap();
                    setIntroSlide(idx);
                  }}
                  style={{
                    backgroundColor: introSlide === idx ? 'var(--lx-accent)' : 'var(--lx-border)',
                  }}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    introSlide === idx ? 'w-6' : 'w-2'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (introSlide === 0) {
                  playTap();
                  setIntroSlide(1);
                } else {
                  dismissIntro();
                }
              }}
              className="w-full h-11.5 rounded-[13px] game-btn-emerald font-black text-[15px] cursor-pointer"
            >
              {introSlide === 0 ? t.continue : t.dailyIntroOk}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
