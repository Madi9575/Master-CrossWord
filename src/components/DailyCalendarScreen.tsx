import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { getTrophyForMonth } from '../data/trophies';
import { playTap } from '../utils/sound';
import { getTodayKey, type PlayerStats } from '../utils/storage';

interface DailyCalendarScreenProps {
  stats: PlayerStats;
  onPlayDailyDate: (dateKey: string) => void;
}

const WEEKDAYS = ['L', 'Ma', 'Me', 'J', 'V', 'S', 'D'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export const DailyCalendarScreen: React.FC<DailyCalendarScreenProps> = ({
  stats,
  onPlayDailyDate,
}) => {
  const today = useMemo(() => new Date(), []);
  const todayKey = getTodayKey();

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const completedSet = useMemo(() => new Set(stats.dailyCompletedDates), [stats.dailyCompletedDates]);
  const monthTrophy = getTrophyForMonth(viewMonth);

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
      {/* Flat Serene Trophy Header — Zero gradients, crisp hierarchy */}
      <section className="pt-safe pb-4 px-4">
        <div className="w-full max-w-md mx-auto text-center space-y-3 pt-2">
          <div>
            <p
              style={{ color: 'var(--lx-text-muted)' }}
              className="text-[11px] font-semibold uppercase tracking-wider"
            >
              {monthTrophy.monthName} {viewYear}
            </p>
            <h1 className="text-[20px] font-bold tracking-tight mt-0.5">{monthTrophy.title}</h1>
          </div>

          <div className="flex items-center justify-between px-2">
            <button
              type="button"
              onClick={() => handleShiftMonth(-1)}
              style={{
                backgroundColor: 'var(--lx-surface)',
                border: '1px solid var(--lx-border)',
                color: 'var(--lx-text-secondary)',
              }}
              className="w-10 h-10 rounded-full flex items-center justify-center active:opacity-70 transition cursor-pointer"
              aria-label="Mois précédent"
            >
              <ChevronLeft className="w-5 h-5 stroke-[1.9]" />
            </button>

            <div
              style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
              className="w-26 h-26 rounded-full flex items-center justify-center p-3"
            >
              <img
                src={monthTrophy.image}
                alt={monthTrophy.title}
                className={`w-full h-full object-contain transition-opacity duration-200 ${
                  monthTrophyUnlocked ? 'opacity-100' : 'opacity-45 grayscale-[50%]'
                }`}
              />
            </div>

            <button
              type="button"
              disabled={!canGoNextMonth}
              onClick={() => handleShiftMonth(1)}
              style={{
                backgroundColor: 'var(--lx-surface)',
                border: '1px solid var(--lx-border)',
                color: 'var(--lx-text-secondary)',
              }}
              className="w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-25 active:opacity-70 transition cursor-pointer"
              aria-label="Mois suivant"
            >
              <ChevronRight className="w-5 h-5 stroke-[1.9]" />
            </button>
          </div>
        </div>
      </section>

      <main className="w-full max-w-md mx-auto px-4 space-y-3.5">
        <div
          style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
          className="rounded-[24px] p-[14px] space-y-3"
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[15.5px] font-semibold">
              {monthTrophy.monthName} {viewYear}
            </h2>
            <div className="flex items-center gap-1.5 text-[14px] font-semibold">
              <Star style={{ color: 'var(--lx-gold)' }} className="w-4 h-4 fill-current" />
              <span className="tabular-nums">
                {completedInMonth}/{daysInMonth}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-y-1.5 text-center">
            {WEEKDAYS.map((w) => (
              <div
                key={w}
                style={{ color: 'var(--lx-text-muted)' }}
                className="text-[11.5px] font-semibold pb-1"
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
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-[14px] font-semibold transition cursor-pointer ${
                      future ? 'opacity-35 cursor-default' : ''
                    }`}
                  >
                    {done ? <Star className="w-4 h-4 fill-current" /> : day}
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
          style={{ backgroundColor: 'var(--lx-accent)' }}
          className="w-full h-12 rounded-[12px] text-white font-semibold text-[15.5px] active:opacity-85 transition cursor-pointer"
        >
          {completedSet.has(selectedDateKey) ? 'Rejouer' : 'Jouer'}
        </button>
      </main>
    </div>
  );
};
