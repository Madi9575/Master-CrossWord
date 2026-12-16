import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Globe,
  HelpCircle,
  Settings,
  ShieldOff,
  Smartphone,
  Trophy,
} from 'lucide-react';
import { LANGUAGES, type DictionaryLang } from '../data/dictionaries';
import { MONTHLY_TROPHIES } from '../data/trophies';
import { DIFFICULTY_MODES } from '../engine/gameLogic';
import { playTap } from '../utils/sound';
import { ACHIEVEMENTS, computePlayerLevel, getPlayerGrade, type PlayerStats, type UserSettings } from '../utils/storage';
import { CoinIcon, GemRankIcon } from './GameIcons';

export type ProfileSubView = 'menu' | 'rewards' | 'wordbook' | 'achievements' | 'dictionaries';

interface ProfileScreenProps {
  initialSubView?: ProfileSubView;
  settings: UserSettings;
  stats: PlayerStats;
  onChangeLanguage: (lang: DictionaryLang) => void;
  onOpenSettings: () => void;
  onOpenRules: () => void;
  onOpenInstall: () => void;
  onOpenSubscription: () => void;
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, pct));
  const offset = circ - (clamped / 100) * circ;
  return (
    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r={r} fill="none" stroke="var(--lx-accent-soft)" strokeWidth="4" />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="var(--lx-accent)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <span style={{ color: 'var(--lx-accent)' }} className="absolute text-[10.5px] font-bold">
        {clamped}%
      </span>
    </div>
  );
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  initialSubView = 'menu',
  settings,
  stats,
  onChangeLanguage,
  onOpenSettings,
  onOpenRules,
  onOpenInstall,
  onOpenSubscription,
}) => {
  const [subView, setSubView] = useState<ProfileSubView>(initialSubView);
  const [rewardTab, setRewardTab] = useState<'coupes' | 'medailles'>('coupes');

  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);

  const activeLangMeta = LANGUAGES.find((l) => l.code === settings.language) ?? LANGUAGES[0];
  const activeDiff = DIFFICULTY_MODES[settings.difficultyMode];

  const unlockedAchievements = useMemo(
    () => ACHIEVEMENTS.filter((a) => a.getValue(stats) >= a.target),
    [stats]
  );
  const lockedAchievements = useMemo(
    () => ACHIEVEMENTS.filter((a) => a.getValue(stats) < a.target),
    [stats]
  );

  // All 12 unique sculpted monthly cups for the current year!
  const currentYear = new Date().getFullYear();
  const monthlyTrophies = useMemo(() => {
    const set = new Set(stats.dailyCompletedDates);
    return [...MONTHLY_TROPHIES].reverse().map((trophy) => {
      const total = new Date(currentYear, trophy.monthIndex + 1, 0).getDate();
      let done = 0;
      for (let d = 1; d <= total; d++) {
        const key = `${currentYear}-${String(trophy.monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        if (set.has(key)) done++;
      }
      return { ...trophy, done, total };
    });
  }, [currentYear, stats.dailyCompletedDates]);

  const SubHeader = ({ title }: { title: string }) => (
    <header
      style={{
        backgroundColor: 'color-mix(in srgb, var(--lx-bg) 92%, transparent)',
        borderBottom: '1px solid var(--lx-border)',
      }}
      className="sticky top-0 z-20 backdrop-blur-md"
    >
      <div className="w-full max-w-md mx-auto h-12 px-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            playTap();
            setSubView('menu');
          }}
          style={{ color: 'var(--lx-accent)' }}
          className="flex items-center gap-0.5 px-2 font-medium text-[16px] cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 -ml-1 stroke-[2.2]" />
          <span>Profil</span>
        </button>
        <h1 className="text-[17px] font-semibold">{title}</h1>
        <div className="w-16" />
      </div>
    </header>
  );

  /* ---------------- Subview: Carnet de Mots (Exclusive Léxia Feature!) ---------------- */
  if (subView === 'wordbook') {
    return (
      <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pt-safe pb-24">
        <SubHeader title="Carnet de Mots" />
        <main className="w-full max-w-md mx-auto px-4 pt-5 space-y-4">
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl p-4 flex items-center justify-between"
          >
            <div>
              <p className="text-[15px] font-bold">Mots collectionnés</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px]">
                Chaque mot complété enrichit votre lexique personnel.
              </p>
            </div>
            <span
              style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
              className="px-3 py-1 rounded-full text-[15px] font-bold tabular-nums"
            >
              {stats.learnedWords.length}
            </span>
          </div>

          {stats.learnedWords.length === 0 ? (
            <div
              style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
              className="rounded-2xl p-8 text-center space-y-2"
            >
              <img src="/illustrations/lampe.png" alt="Carnet vide" className="w-16 h-16 mx-auto object-contain opacity-80" />
              <p className="text-[15px] font-semibold">Votre carnet attend ses premiers mots</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[13px]">
                Terminez des mots sur la grille pour les retrouver ici avec leurs définitions.
              </p>
            </div>
          ) : (
            <div
              style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
              className="rounded-2xl overflow-hidden"
            >
              {stats.learnedWords.map((item, idx) => (
                <div
                  key={`${item.lang}-${item.word}`}
                  style={{ borderTop: idx > 0 ? '1px solid var(--lx-border)' : undefined }}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold tracking-wide">{item.word}</p>
                    <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] truncate">
                      {item.clue}
                    </p>
                  </div>
                  <span
                    style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text-secondary)' }}
                    className="px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase shrink-0"
                  >
                    {item.lang}
                  </span>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    );
  }

  /* ---------------- Subview: Dictionnaires ---------------- */
  if (subView === 'dictionaries') {
    return (
      <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pt-safe pb-24">
        <SubHeader title="Dictionnaires" />
        <main className="w-full max-w-md mx-auto px-4 pt-5 space-y-3">
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl overflow-hidden"
          >
            {LANGUAGES.map((lang, idx) => {
              const selected = settings.language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    playTap();
                    onChangeLanguage(lang.code);
                  }}
                  style={{ borderTop: idx > 0 ? '1px solid var(--lx-border)' : undefined }}
                  className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                      className="w-8 h-6 rounded-md text-[11px] font-bold flex items-center justify-center"
                    >
                      {lang.badge}
                    </span>
                    <div className="text-left">
                      <p className="text-[15px] font-medium">{lang.nativeName}</p>
                      {lang.name !== lang.nativeName && (
                        <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px]">
                          {lang.name}
                        </p>
                      )}
                    </div>
                  </div>
                  {selected && <Check style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[2.5]" />}
                </button>
              );
            })}
          </div>
          <p style={{ color: 'var(--lx-text-muted)' }} className="px-4 text-[12px] leading-relaxed">
            Master CrossWord génère instantanément des grilles inédites dans la langue choisie, avec indices complets et partiels.
          </p>
        </main>
      </div>
    );
  }

  /* ---------------- Subview: Vitrine des 12 Coupes Uniques ---------------- */
  if (subView === 'rewards') {
    return (
      <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pt-safe pb-24">
        <SubHeader title="Vitrine des Coupes" />
        <main className="w-full max-w-md mx-auto px-4 pt-4 space-y-5">
          <div
            style={{ backgroundColor: 'var(--lx-surface-muted)' }}
            className="grid grid-cols-2 p-[4px] rounded-[16px]"
          >
            <button
              type="button"
              onClick={() => {
                playTap();
                setRewardTab('coupes');
              }}
              style={{
                backgroundColor: rewardTab === 'coupes' ? 'var(--lx-accent)' : 'transparent',
                color: rewardTab === 'coupes' ? '#FFFFFF' : 'var(--lx-text-secondary)',
              }}
              className="py-2 rounded-[12px] text-[13.5px] font-semibold transition cursor-pointer"
            >
              12 Coupes {currentYear}
            </button>
            <button
              type="button"
              onClick={() => {
                playTap();
                setRewardTab('medailles');
              }}
              style={{
                backgroundColor: rewardTab === 'medailles' ? 'var(--lx-accent)' : 'transparent',
                color: rewardTab === 'medailles' ? '#FFFFFF' : 'var(--lx-text-secondary)',
              }}
              className="py-2 rounded-[12px] text-[13.5px] font-semibold transition cursor-pointer"
            >
              Distinctions
            </button>
          </div>

          {rewardTab === 'coupes' ? (
            <div className="grid grid-cols-3 gap-3 text-center">
              {monthlyTrophies.map((m) => {
                const completed = m.done >= m.total;
                const pct = Math.round((m.done / m.total) * 100);
                return (
                  <div
                    key={m.monthIndex}
                    style={{
                      backgroundColor: 'var(--lx-surface)',
                      border: '1px solid var(--lx-border)',
                    }}
                    className="rounded-2xl p-2.5 space-y-1.5"
                  >
                    <div className="h-20 flex items-center justify-center">
                      <img
                        src={m.image}
                        alt={m.title}
                        className={`w-18 h-18 object-contain transition ${
                          completed ? 'opacity-100' : 'opacity-45 grayscale-[45%]'
                        }`}
                      />
                    </div>
                    <p className="text-[12px] font-bold leading-tight">{m.monthName}</p>
                    <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10px] leading-tight line-clamp-1">
                      {m.title.replace('Coupe ', '')}
                    </p>
                    {completed ? (
                      <span
                        style={{ backgroundColor: 'var(--lx-accent)' }}
                        className="inline-flex w-5 h-5 rounded-full text-white items-center justify-center"
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    ) : (
                      <div className="space-y-1 px-1">
                        <div
                          style={{ backgroundColor: 'var(--lx-surface-muted)' }}
                          className="h-1 rounded-full overflow-hidden"
                        >
                          <div
                            style={{ width: `${pct}%`, backgroundColor: 'var(--lx-accent)' }}
                            className="h-full rounded-full"
                          />
                        </div>
                        <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10px] tabular-nums">
                          {m.done}/{m.total}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 text-center">
              {[
                {
                  title: 'Première Victoire',
                  desc: 'Remporter 1 duel',
                  img: '/illustrations/trophies/trophy-06.png',
                  val: stats.gamesWon,
                  target: 1,
                },
                {
                  title: 'Série Solaire',
                  desc: '3 victoires de suite',
                  img: '/illustrations/trophies/trophy-04.png',
                  val: stats.bestConsecutiveWins ?? 0,
                  target: 3,
                },
                {
                  title: 'Maître Invaincu',
                  desc: 'Remporter 10 duels',
                  img: '/illustrations/trophies/trophy-12.png',
                  val: stats.gamesWon,
                  target: 10,
                },
                {
                  title: 'Série Précision',
                  desc: 'Combo ×1.5 (3 tours)',
                  img: '/illustrations/trophies/trophy-11.png',
                  val: stats.bestPrecisionStreak ?? 0,
                  target: 3,
                },
                {
                  title: 'Chirurgien des Mots',
                  desc: 'Combo ×2 (4 tours)',
                  img: '/illustrations/trophies/trophy-01.png',
                  val: stats.bestPrecisionStreak ?? 0,
                  target: 4,
                },
                {
                  title: 'Chasseur d’Étoiles',
                  desc: '5 Cases Bonus ★',
                  img: '/illustrations/trophies/trophy-08.png',
                  val: stats.totalBonusCellsHit ?? 0,
                  target: 5,
                },
                {
                  title: 'Main d’Or',
                  desc: '3 Mains pleines (5 lettres)',
                  img: '/illustrations/trophies/trophy-09.png',
                  val: stats.totalFullRacks ?? 0,
                  target: 3,
                },
                {
                  title: 'Grand Lexique',
                  desc: '25 mots dans le Carnet',
                  img: '/illustrations/trophies/trophy-03.png',
                  val: stats.learnedWords.length,
                  target: 25,
                },
                {
                  title: 'Polyglotte',
                  desc: 'Jouer en 2 langues',
                  img: '/illustrations/trophies/trophy-07.png',
                  val: (stats.languagesPlayed ?? ['fr']).length,
                  target: 2,
                },
                {
                  title: 'Champion Quotidien',
                  desc: '7 défis quotidiens',
                  img: '/illustrations/trophies/trophy-05.png',
                  val: stats.dailyCompletedDates.length,
                  target: 7,
                },
                {
                  title: 'Marathonien',
                  desc: 'Terminer 20 grilles',
                  img: '/illustrations/trophies/trophy-10.png',
                  val: stats.gamesPlayed,
                  target: 20,
                },
                {
                  title: 'Légende Master',
                  desc: 'Atteindre le Niveau 10',
                  img: '/illustrations/trophies/trophy-02.png',
                  val: computePlayerLevel(stats.totalXp).level,
                  target: 10,
                },
              ].map((d) => {
                const earned = d.val >= d.target;
                const pct = Math.min(100, Math.round((d.val / d.target) * 100));
                return (
                  <div
                    key={d.title}
                    style={{
                      backgroundColor: 'var(--lx-surface)',
                      border: earned ? '1.5px solid var(--lx-accent)' : '1px solid var(--lx-border)',
                    }}
                    className="rounded-2xl p-3.5 space-y-2 flex flex-col items-center justify-between"
                  >
                    <img
                      src={d.img}
                      alt={d.title}
                      className={`w-16 h-16 object-contain transition ${earned ? 'opacity-100' : 'opacity-40 grayscale-[55%]'}`}
                    />
                    <div className="space-y-0.5">
                      <p className="text-[13.5px] font-bold leading-tight">{d.title}</p>
                      <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] leading-snug">
                        {d.desc}
                      </p>
                    </div>
                    {earned ? (
                      <span
                        style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>Obtenue</span>
                      </span>
                    ) : (
                      <div className="w-full space-y-1 px-1">
                        <div
                          style={{ backgroundColor: 'var(--lx-surface-muted)' }}
                          className="h-1.5 rounded-full overflow-hidden"
                        >
                          <div
                            style={{ width: `${pct}%`, backgroundColor: 'var(--lx-accent)' }}
                            className="h-full rounded-full"
                          />
                        </div>
                        <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] tabular-nums">
                          {Math.min(d.val, d.target)} / {d.target}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    );
  }

  /* ---------------- Subview: Réussites ---------------- */
  if (subView === 'achievements') {
    return (
      <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pt-safe pb-24">
        <SubHeader title="Réussites" />
        <main className="w-full max-w-md mx-auto px-4 pt-5 space-y-5">
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl py-4 flex items-center justify-center gap-3"
          >
            <img src="/illustrations/trophies/trophy-12.png" alt="Réussites" className="w-12 h-12 object-contain" />
            <span className="text-[26px] font-bold tracking-tight">
              {unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </span>
          </div>

          {unlockedAchievements.length > 0 && (
            <section className="space-y-2">
              <p style={{ color: 'var(--lx-text-secondary)' }} className="px-2 text-[11px] font-semibold uppercase tracking-wider">
                Débloquées
              </p>
              <div
                style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
                className="rounded-2xl overflow-hidden"
              >
                {unlockedAchievements.map((a, idx) => (
                  <div
                    key={a.id}
                    style={{ borderTop: idx > 0 ? '1px solid var(--lx-border)' : undefined }}
                    className="px-4 py-3 flex items-center gap-3.5"
                  >
                    <div
                      style={{ backgroundColor: 'var(--lx-accent-soft)' }}
                      className="w-11 h-11 rounded-xl p-1.5 flex items-center justify-center shrink-0"
                    >
                      <img src={a.illustration} alt={a.title} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[14.5px] font-semibold">{a.title}</p>
                      <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12.5px]">
                        {a.description}
                      </p>
                      <p style={{ color: 'var(--lx-accent)' }} className="text-[11px] font-semibold mt-0.5">
                        +{a.xp} XP
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-2">
            <p style={{ color: 'var(--lx-text-secondary)' }} className="px-2 text-[11px] font-semibold uppercase tracking-wider">
              En progression
            </p>
            <div
              style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
              className="rounded-2xl overflow-hidden"
            >
              {lockedAchievements.map((a, idx) => {
                const val = a.getValue(stats);
                const pct = Math.round((val / a.target) * 100);
                return (
                  <div
                    key={a.id}
                    style={{ borderTop: idx > 0 ? '1px solid var(--lx-border)' : undefined }}
                    className="px-4 py-3 flex items-center gap-3.5"
                  >
                    <ProgressRing pct={pct} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[14.5px] font-semibold">{a.title}</p>
                      <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12.5px]">
                        {a.description}
                      </p>
                      <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px] mt-0.5">
                        {val} / {a.target} • {a.xp} XP
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    );
  }

  /* ---------------- Main Profil Tab ---------------- */
  const gradeInfo = getPlayerGrade(stats.totalXp);

  return (
    <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pt-safe pb-24">
      <header className="w-full max-w-md mx-auto h-12 px-4 flex items-center justify-center">
        <h1 className="text-[20px] font-black tracking-tight">Profil</h1>
      </header>

      <main className="w-full max-w-md mx-auto px-4 pt-2 space-y-4">
        {/* Player Grade & Coins Banner */}
        <div
          style={{ backgroundColor: 'var(--lx-surface)', border: '2px solid var(--lx-border)' }}
          className="rounded-[22px] p-[14px] space-y-3"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GemRankIcon
                className="w-11 h-11 shrink-0"
                color={gradeInfo.grade.gemColor}
                dark={gradeInfo.grade.gemDark}
                light={gradeInfo.grade.gemLight}
              />
              <div>
                <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] font-bold uppercase tracking-wide">
                  Grade {gradeInfo.grade.rank} / 8
                </p>
                <p className="text-[20px] font-black leading-tight">{gradeInfo.grade.title}</p>
              </div>
            </div>

            <div className="h-9 px-3 rounded-full game-btn-cream flex items-center gap-1.5 shrink-0">
              <CoinIcon className="w-5 h-5" />
              <span className="text-[14px] font-black tabular-nums text-[#78350F]">
                {settings.coins ?? 0}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div
              style={{ backgroundColor: 'var(--lx-surface-muted)' }}
              className="h-2.5 rounded-full overflow-hidden"
            >
              <div
                style={{ width: `${Math.max(8, gradeInfo.progressPct)}%`, backgroundColor: 'var(--lx-accent)' }}
                className="h-full rounded-full transition-all duration-300"
              />
            </div>
            <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px] font-semibold">
              {gradeInfo.nextGrade
                ? `${gradeInfo.xpInGrade} / ${gradeInfo.xpNeeded} XP avant le grade ${gradeInfo.nextGrade.title}`
                : 'Grade maximal atteint !'}
            </p>
          </div>
        </div>
        {/* Top Career Summary */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl py-3"
          >
            <p className="text-[18px] font-bold tabular-nums">{stats.gamesPlayed}</p>
            <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px]">
              Grilles
            </p>
          </div>
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl py-3"
          >
            <p style={{ color: 'var(--lx-accent)' }} className="text-[18px] font-bold tabular-nums">
              {stats.learnedWords.length}
            </p>
            <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px]">
              Mots appris
            </p>
          </div>
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
            className="rounded-2xl py-3"
          >
            <p className="text-[18px] font-bold tabular-nums flex items-center justify-center gap-1">
              <Trophy style={{ color: 'var(--lx-gold)' }} className="w-4 h-4" />
              {stats.gamesWon}
            </p>
            <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11px]">
              Victoires
            </p>
          </div>
        </div>

        {/* Highlight Collections — clean native iOS rows without pastel icon-box clutter */}
        <div
          style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
          className="rounded-[20px] overflow-hidden"
        >
          <button
            type="button"
            onClick={() => {
              playTap();
              setSubView('rewards');
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between active:opacity-75 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <img src="/illustrations/trophies/trophy-12.png" alt="Coupes" className="w-7 h-7 object-contain shrink-0" />
              <div className="text-left">
                <p className="text-[15px] font-semibold leading-tight">Vitrine des coupes</p>
                <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px]">
                  12 coupes mensuelles et distinctions
                </p>
              </div>
            </div>
            <ChevronRight style={{ color: 'var(--lx-text-muted)' }} className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              setSubView('wordbook');
            }}
            style={{ borderTop: '1px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between active:opacity-75 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <BookOpen style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[1.7] mx-1 shrink-0" />
              <div className="text-left">
                <p className="text-[15px] font-semibold leading-tight">Carnet de mots</p>
                <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px]">
                  {stats.learnedWords.length} mot{stats.learnedWords.length > 1 ? 's' : ''} enregistré
                  {stats.learnedWords.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <ChevronRight style={{ color: 'var(--lx-text-muted)' }} className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              setSubView('achievements');
            }}
            style={{ borderTop: '1px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between active:opacity-75 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Award style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[1.7] mx-1 shrink-0" />
              <div className="text-left">
                <p className="text-[15px] font-semibold leading-tight">Réussites</p>
                <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px]">
                  {unlockedAchievements.length}/{ACHIEVEMENTS.length} débloquées
                </p>
              </div>
            </div>
            <ChevronRight style={{ color: 'var(--lx-text-muted)' }} className="w-4 h-4" />
          </button>
        </div>

        {/* Settings & Dictionaries */}
        <div
          style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
          className="rounded-2xl overflow-hidden"
        >
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenSettings();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Settings style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[1.8]" />
              <span className="text-[15px] font-medium">Paramètres & Thèmes</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span style={{ color: 'var(--lx-text-muted)' }} className="text-[13px]">
                {activeDiff.shortLabel}
              </span>
              <ChevronRight style={{ color: 'var(--lx-text-muted)' }} className="w-4 h-4" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              setSubView('dictionaries');
            }}
            style={{ borderTop: '1px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Globe style={{ color: 'var(--lx-gold)' }} className="w-5 h-5 stroke-[1.8]" />
              <span className="text-[15px] font-medium">Dictionnaires</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span style={{ color: 'var(--lx-text-muted)' }} className="text-[13px]">
                {activeLangMeta.nativeName}
              </span>
              <ChevronRight style={{ color: 'var(--lx-text-muted)' }} className="w-4 h-4" />
            </div>
          </button>
        </div>

        {/* Help, Install & Subscription */}
        <div
          style={{ backgroundColor: 'var(--lx-surface)', border: '1px solid var(--lx-border)' }}
          className="rounded-2xl overflow-hidden"
        >
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenRules();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <HelpCircle style={{ color: 'var(--lx-text-secondary)' }} className="w-5 h-5 stroke-[1.8]" />
              <span className="text-[15px] font-medium">Règles & Bonus</span>
            </div>
            <ChevronRight style={{ color: 'var(--lx-text-muted)' }} className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenInstall();
            }}
            style={{ borderTop: '1px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Smartphone style={{ color: 'var(--lx-text-secondary)' }} className="w-5 h-5 stroke-[1.8]" />
              <span className="text-[15px] font-medium">Installer sur téléphone</span>
            </div>
            <ChevronRight style={{ color: 'var(--lx-text-muted)' }} className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenSubscription();
            }}
            style={{ borderTop: '1px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {settings.isSubscribed ? (
                <Crown style={{ color: 'var(--lx-accent)' }} className="w-5 h-5 stroke-[1.8]" />
              ) : (
                <ShieldOff style={{ color: 'var(--lx-gold)' }} className="w-5 h-5 stroke-[1.8]" />
              )}
              <span className="text-[15px] font-medium">
                {settings.isSubscribed ? 'Master CrossWord Plus actif' : 'Passer à Plus (Sans pub)'}
              </span>
            </div>
            {settings.isSubscribed ? (
              <span
                style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                className="px-2.5 py-0.5 rounded-full text-[12px] font-semibold"
              >
                Plus
              </span>
            ) : (
              <ChevronRight style={{ color: 'var(--lx-text-muted)' }} className="w-4 h-4" />
            )}
          </button>
        </div>
      </main>
    </div>
  );
};
