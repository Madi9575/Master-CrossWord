import React, { useMemo, useState } from 'react';
import { LANGUAGES, type DictionaryLang } from '../data/dictionaries';
import { findCountry } from '../data/countries';
import { getTrophiesForLang } from '../data/trophies';
import { fmt, getStrings } from '../i18n/translations';
import { playTap } from '../utils/sound';
import {
  ACHIEVEMENTS,
  computePlayerLevel,
  getLocalizedLanguageName,
  getPlayerGrade,
  type PlayerStats,
  type UserAccount,
  type UserSettings,
} from '../utils/storage';
import {
  ArrowGameIcon,
  BookGameIcon,
  CheckGameIcon,
  CoinIcon,
  CrownGameIcon,
  GemRankIcon,
  GlobeGameIcon,
  HelpGameIcon,
  MedalGameIcon,
  PhoneGameIcon,
  SettingsGameIcon,
  StarGameIcon,
} from './GameIcons';

export type ProfileSubView = 'menu' | 'rewards' | 'wordbook' | 'achievements' | 'dictionaries';

interface ProfileScreenProps {
  subView: ProfileSubView;
  onChangeSubView: (sub: ProfileSubView) => void;
  account: UserAccount;
  settings: UserSettings;
  stats: PlayerStats;
  onChangeLanguage: (lang: DictionaryLang) => void;
  onOpenLeaderboard: () => void;
  onSwitchAccount: () => void;
  onOpenSettings: () => void;
  onOpenRules: () => void;
  onOpenInstall: () => void;
  onOpenSubscription: () => void;
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 21;
  const circ = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, pct));
  const offset = circ - (clamped / 100) * circ;
  return (
    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r={r} fill="none" stroke="var(--lx-surface-muted)" strokeWidth="5" />
        <circle
          cx="26"
          cy="26"
          r={r}
          fill="none"
          stroke="var(--lx-accent)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <span style={{ color: 'var(--lx-accent)' }} className="absolute text-[12px] font-black">
        {clamped}%
      </span>
    </div>
  );
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  subView,
  onChangeSubView,
  account,
  settings,
  stats,
  onChangeLanguage,
  onOpenLeaderboard,
  onSwitchAccount,
  onOpenSettings,
  onOpenRules,
  onOpenInstall,
  onOpenSubscription,
}) => {
  const t = getStrings(settings.language);
  const setSubView = onChangeSubView;
  const [rewardTab, setRewardTab] = useState<'coupes' | 'medailles'>('coupes');

  const activeLangMeta = LANGUAGES.find((l) => l.code === settings.language) ?? LANGUAGES[0];
  const localizedDiff = t.difficultyModes[settings.difficultyMode];
  const displayUsername = account.isGuest ? t.guestMode : account.username;

  const localizedAchievements = useMemo(
    () =>
      ACHIEVEMENTS.map((a) => {
        const loc = t.achievementItems[a.id];
        return {
          ...a,
          title: loc?.title ?? a.title,
          description: loc?.desc ?? a.description,
        };
      }),
    [t.achievementItems]
  );

  const unlockedAchievements = useMemo(
    () => localizedAchievements.filter((a) => a.getValue(stats) >= a.target),
    [localizedAchievements, stats]
  );
  const lockedAchievements = useMemo(
    () => localizedAchievements.filter((a) => a.getValue(stats) < a.target),
    [localizedAchievements, stats]
  );

  const currentYear = new Date().getFullYear();
  const monthlyTrophies = useMemo(() => {
    const set = new Set(stats.dailyCompletedDates);
    return [...getTrophiesForLang(settings.language)].reverse().map((trophy) => {
      const total = new Date(currentYear, trophy.monthIndex + 1, 0).getDate();
      let done = 0;
      for (let d = 1; d <= total; d++) {
        const key = `${currentYear}-${String(trophy.monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        if (set.has(key)) done++;
      }
      return { ...trophy, done, total };
    });
  }, [currentYear, settings.language, stats.dailyCompletedDates]);

  const SubHeader = ({ title }: { title: string }) => (
    <header
      style={{
        backgroundColor: 'color-mix(in srgb, var(--lx-bg) 94%, transparent)',
        borderBottom: '2px solid var(--lx-border)',
      }}
      className="sticky top-0 z-20 backdrop-blur-md pt-safe"
    >
      <div className="w-full max-w-md mx-auto h-14 px-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            playTap();
            setSubView('menu');
          }}
          className="w-10 h-10 rounded-full game-btn-circle flex items-center justify-center cursor-pointer"
          aria-label={t.backToProfile}
        >
          <ArrowGameIcon dir="left" className="w-6 h-6" />
        </button>
        <h1 className="text-[20px] font-black tracking-tight truncate px-2">{title}</h1>
        <div className="w-10 shrink-0" />
      </div>
    </header>
  );

  /* ---------------- Subview: Wordbook ---------------- */
  if (subView === 'wordbook') {
    return (
      <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pb-24">
        <SubHeader title={t.wordbook} />
        <main className="w-full max-w-md mx-auto px-4 pt-5 space-y-4">
          <div className="rounded-[20px] p-4 flex items-center justify-between game-card-3d">
            <div className="flex items-center gap-3 min-w-0">
              <BookGameIcon className="w-9 h-9 shrink-0" />
              <div className="min-w-0">
                <p className="text-[16px] font-extrabold truncate">{t.wordbookCollected}</p>
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] truncate">
                  {t.wordbookSubtitle}
                </p>
              </div>
            </div>
            <span className="px-3.5 py-1.5 rounded-[12px] game-btn-emerald text-[16px] font-black tabular-nums shrink-0">
              {stats.learnedWords.length}
            </span>
          </div>

          {stats.learnedWords.length === 0 ? (
            <div className="rounded-[20px] p-8 text-center space-y-2 game-card-3d">
              <img src="/illustrations/lampe.png" alt={t.wordbookEmptyTitle} className="w-16 h-16 mx-auto object-contain" />
              <p className="text-[16px] font-extrabold">{t.wordbookEmptyTitle}</p>
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13.5px]">
                {t.wordbookEmptyDesc}
              </p>
            </div>
          ) : (
            <div className="rounded-[20px] overflow-hidden game-card-3d">
              {stats.learnedWords.map((item, idx) => (
                <div
                  key={`${item.lang}-${item.word}`}
                  style={{ borderTop: idx > 0 ? '1.5px solid var(--lx-border)' : undefined }}
                  className="px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[16px] font-black tracking-wide">{item.word}</p>
                    <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px] truncate">
                      {item.clue}
                    </p>
                  </div>
                  <span
                    style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text-secondary)' }}
                    className="px-2.5 py-1 rounded-[8px] text-[11.5px] font-extrabold uppercase shrink-0"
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

  /* ---------------- Subview: Dictionaries ---------------- */
  if (subView === 'dictionaries') {
    return (
      <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pb-24">
        <SubHeader title={t.dictionaries} />
        <main className="w-full max-w-md mx-auto px-4 pt-5 space-y-3">
          <div className="rounded-[20px] overflow-hidden game-card-3d">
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
                  style={{
                    borderTop: idx > 0 ? '1.5px solid var(--lx-border)' : undefined,
                    backgroundColor: selected ? 'var(--lx-accent-soft)' : undefined,
                  }}
                  className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-8 rounded-[10px] game-btn-cream text-[12px] font-black flex items-center justify-center">
                      {lang.badge}
                    </span>
                    <div className="text-left">
                      <p className="text-[16px] font-extrabold">{lang.nativeName}</p>
                      {getLocalizedLanguageName(lang.code, settings.language) !== lang.nativeName && (
                        <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px]">
                          {getLocalizedLanguageName(lang.code, settings.language)}
                        </p>
                      )}
                    </div>
                  </div>
                  {selected && <CheckGameIcon className="w-6 h-6" />}
                </button>
              );
            })}
          </div>
          <p style={{ color: 'var(--lx-text-muted)' }} className="px-2 text-[12.5px] leading-relaxed">
            {t.dictionariesNote}
          </p>
        </main>
      </div>
    );
  }

  /* ---------------- Subview: Trophy Cabinet & Distinctions ---------------- */
  if (subView === 'rewards') {
    const distinctions = [
      { key: 'firstWin', ...t.distinctionItems.firstWin, img: '/illustrations/trophies/trophy-06.png', val: stats.gamesWon, target: 1 },
      { key: 'solarStreak', ...t.distinctionItems.solarStreak, img: '/illustrations/trophies/trophy-04.png', val: stats.bestConsecutiveWins ?? 0, target: 3 },
      { key: 'undefeated', ...t.distinctionItems.undefeated, img: '/illustrations/trophies/trophy-12.png', val: stats.gamesWon, target: 10 },
      { key: 'precisionStreak', ...t.distinctionItems.precisionStreak, img: '/illustrations/trophies/trophy-11.png', val: stats.bestPrecisionStreak ?? 0, target: 3 },
      { key: 'surgeon', ...t.distinctionItems.surgeon, img: '/illustrations/trophies/trophy-01.png', val: stats.bestPrecisionStreak ?? 0, target: 4 },
      { key: 'starHunter', ...t.distinctionItems.starHunter, img: '/illustrations/trophies/trophy-08.png', val: stats.totalBonusCellsHit ?? 0, target: 5 },
      { key: 'goldenHand', ...t.distinctionItems.goldenHand, img: '/illustrations/trophies/trophy-09.png', val: stats.totalFullRacks ?? 0, target: 3 },
      { key: 'grandLexicon', ...t.distinctionItems.grandLexicon, img: '/illustrations/trophies/trophy-03.png', val: stats.learnedWords.length, target: 25 },
      { key: 'polyglot', ...t.distinctionItems.polyglot, img: '/illustrations/trophies/trophy-07.png', val: (stats.languagesPlayed ?? [settings.language]).length, target: 2 },
      { key: 'dailyHero', ...t.distinctionItems.dailyHero, img: '/illustrations/trophies/trophy-05.png', val: stats.dailyCompletedDates.length, target: 7 },
      { key: 'marathoner', ...t.distinctionItems.marathoner, img: '/illustrations/trophies/trophy-10.png', val: stats.gamesPlayed, target: 20 },
      { key: 'legend', ...t.distinctionItems.legend, img: '/illustrations/trophies/trophy-02.png', val: computePlayerLevel(stats.totalXp).level, target: 10 },
    ];

    return (
      <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pb-24">
        <SubHeader title={t.trophyCabinet} />
        <main className="w-full max-w-md mx-auto px-4 pt-4 space-y-5">
          <div
            style={{ backgroundColor: 'var(--lx-surface-muted)', border: '2px solid var(--lx-border)' }}
            className="grid grid-cols-2 p-[5px] gap-1.5 rounded-[18px]"
          >
            <button
              type="button"
              onClick={() => {
                playTap();
                setRewardTab('coupes');
              }}
              className={`py-2.5 px-2 rounded-[13px] text-[13.5px] font-black transition cursor-pointer truncate ${
                rewardTab === 'coupes' ? 'game-btn-emerald' : 'opacity-70'
              }`}
            >
              {fmt(t.cupsYear, { year: currentYear })}
            </button>
            <button
              type="button"
              onClick={() => {
                playTap();
                setRewardTab('medailles');
              }}
              className={`py-2.5 px-2 rounded-[13px] text-[13.5px] font-black transition cursor-pointer truncate ${
                rewardTab === 'medailles' ? 'game-btn-emerald' : 'opacity-70'
              }`}
            >
              {t.distinctions}
            </button>
          </div>

          {rewardTab === 'coupes' ? (
            <div className="grid grid-cols-3 gap-3 text-center">
              {monthlyTrophies.map((m) => {
                const completed = m.done >= m.total;
                const pct = Math.round((m.done / m.total) * 100);
                return (
                  <div key={m.monthIndex} className="rounded-[20px] p-[10px] space-y-1.5 game-card-3d">
                    <div className="h-20 flex items-center justify-center">
                      <img
                        src={m.image}
                        alt={m.title}
                        className={`w-18 h-18 object-contain transition ${
                          completed ? 'opacity-100' : 'opacity-50 grayscale-[40%]'
                        }`}
                      />
                    </div>
                    <p className="text-[13px] font-black leading-tight truncate">{m.monthName}</p>
                    <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] font-semibold leading-tight truncate">
                      {m.shortTitle}
                    </p>
                    {completed ? (
                      <div className="flex justify-center pt-0.5">
                        <CheckGameIcon className="w-6 h-6" />
                      </div>
                    ) : (
                      <div className="space-y-1 px-0.5">
                        <div className="game-bar-track h-[7px]">
                          <div
                            style={{ width: `${pct > 0 ? Math.max(8, pct) : 0}%` }}
                            className="game-bar-fill-emerald"
                          />
                        </div>
                        <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[11px] font-bold tabular-nums">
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
              {distinctions.map((d) => {
                const earned = d.val >= d.target;
                const pct = Math.min(100, Math.round((d.val / d.target) * 100));
                return (
                  <div
                    key={d.key}
                    style={{ borderColor: earned ? 'var(--lx-accent)' : undefined }}
                    className="rounded-[20px] p-3.5 space-y-2 flex flex-col items-center justify-between game-card-3d"
                  >
                    <img
                      src={d.img}
                      alt={d.title}
                      className={`w-18 h-18 object-contain transition ${earned ? 'opacity-100' : 'opacity-45 grayscale-[50%]'}`}
                    />
                    <div className="space-y-0.5">
                      <p className="text-[14px] font-black leading-tight">{d.title}</p>
                      <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[11.5px] font-medium leading-snug">
                        {d.desc}
                      </p>
                    </div>
                    {earned ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-[10px] game-btn-emerald text-[11.5px] font-black">
                        <CheckGameIcon className="w-4 h-4" />
                        <span>{t.earned}</span>
                      </span>
                    ) : (
                      <div className="w-full space-y-1 px-1">
                        <div className="game-bar-track h-[7px]">
                          <div
                            style={{ width: `${pct > 0 ? Math.max(8, pct) : 0}%` }}
                            className="game-bar-fill-emerald"
                          />
                        </div>
                        <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[11px] font-bold tabular-nums">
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

  /* ---------------- Subview: Achievements ---------------- */
  if (subView === 'achievements') {
    return (
      <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pb-24">
        <SubHeader title={t.achievements} />
        <main className="w-full max-w-md mx-auto px-4 pt-5 space-y-5">
          <div className="rounded-[22px] py-4 flex items-center justify-center gap-3 game-card-3d">
            <img src="/illustrations/trophies/trophy-12.png" alt={t.achievements} className="w-14 h-14 object-contain" />
            <span className="text-[30px] font-black tracking-tight">
              {unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </span>
          </div>

          {unlockedAchievements.length > 0 && (
            <section className="space-y-2">
              <p style={{ color: 'var(--lx-text-secondary)' }} className="px-2 text-[12px] font-extrabold uppercase tracking-wider">
                {t.unlockedSection}
              </p>
              <div className="rounded-[20px] overflow-hidden game-card-3d">
                {unlockedAchievements.map((a, idx) => (
                  <div
                    key={a.id}
                    style={{ borderTop: idx > 0 ? '1.5px solid var(--lx-border)' : undefined }}
                    className="px-4 py-3.5 flex items-center gap-3.5"
                  >
                    <div
                      style={{ backgroundColor: 'var(--lx-accent-soft)', border: '1.5px solid var(--lx-border)' }}
                      className="w-13 h-13 rounded-[12px] p-1.5 flex items-center justify-center shrink-0"
                    >
                      <img src={a.illustration} alt={a.title} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[15.5px] font-extrabold">{a.title}</p>
                      <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px]">
                        {a.description}
                      </p>
                      <p style={{ color: 'var(--lx-accent)' }} className="text-[12px] font-black mt-0.5">
                        +{a.xp} XP
                      </p>
                    </div>
                    <CheckGameIcon className="w-6 h-6 shrink-0" />
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-2">
            <p style={{ color: 'var(--lx-text-secondary)' }} className="px-2 text-[12px] font-extrabold uppercase tracking-wider">
              {t.inProgressSection}
            </p>
            <div className="rounded-[20px] overflow-hidden game-card-3d">
              {lockedAchievements.map((a, idx) => {
                const val = a.getValue(stats);
                const pct = Math.round((val / a.target) * 100);
                return (
                  <div
                    key={a.id}
                    style={{ borderTop: idx > 0 ? '1.5px solid var(--lx-border)' : undefined }}
                    className="px-4 py-3.5 flex items-center gap-3.5"
                  >
                    <ProgressRing pct={pct} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[15.5px] font-extrabold">{a.title}</p>
                      <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13px]">
                        {a.description}
                      </p>
                      <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px] font-bold mt-0.5">
                        {val} / {a.target} · {a.xp} XP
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

  /* ---------------- Main Profile Tab ---------------- */
  const gradeInfo = getPlayerGrade(stats.totalXp);
  const localizedGradeTitle = t.grades[gradeInfo.grade.rank - 1] ?? gradeInfo.grade.title;
  const localizedNextGradeTitle = gradeInfo.nextGrade
    ? t.grades[gradeInfo.nextGrade.rank - 1] ?? gradeInfo.nextGrade.title
    : '';
  const wordSavedText = fmt(
    stats.learnedWords.length === 1 ? t.wordSavedSingular : t.wordSavedPlural,
    { n: stats.learnedWords.length }
  );

  return (
    <div style={{ backgroundColor: 'var(--lx-bg)', color: 'var(--lx-text)' }} className="min-h-dvh pt-safe pb-24">
      <header className="w-full max-w-md mx-auto h-12 px-4 flex items-center justify-center">
        <h1 className="text-[22px] font-black tracking-tight">{t.profile}</h1>
      </header>

      <main className="w-full max-w-md mx-auto px-4 pt-2 space-y-4">
        {/* Account Identity + Sign In / Switch */}
        <div className="rounded-[20px] p-3.5 flex items-center justify-between gap-3 game-card-3d">
          <div className="min-w-0">
            <p className="text-[16px] font-black truncate">{displayUsername}</p>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] font-semibold truncate">
              {findCountry(account.country, settings.language).flag}{' '}
              {findCountry(account.country, settings.language).name}
              {!account.isGuest && account.email ? ` · ${account.email}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playTap();
              onSwitchAccount();
            }}
            className="px-3.5 py-2 rounded-[10px] game-btn-cream text-[12.5px] font-black shrink-0 cursor-pointer"
          >
            {account.isGuest ? t.signInShort : t.signOut}
          </button>
        </div>

        {/* Player Grade & Coins 3D Card */}
        <div className="rounded-[24px] p-[14px] space-y-3 game-card-3d">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <GemRankIcon
                className="w-12 h-12 shrink-0"
                color={gradeInfo.grade.gemColor}
                dark={gradeInfo.grade.gemDark}
                light={gradeInfo.grade.gemLight}
              />
              <div className="min-w-0">
                <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px] font-extrabold uppercase tracking-wide">
                  {t.gradeOf} {gradeInfo.grade.rank} / 8
                </p>
                <p className="text-[22px] font-black leading-tight truncate">{localizedGradeTitle}</p>
              </div>
            </div>

            <div className="h-10 px-3.5 rounded-full game-btn-cream flex items-center gap-1.5 shrink-0">
              <CoinIcon className="w-5 h-5" />
              <span className="text-[15px] font-black tabular-nums text-[#78350F]">
                {settings.coins ?? 0}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="game-bar-track h-[12px]">
              <div
                style={{ width: `${Math.max(8, gradeInfo.progressPct)}%` }}
                className="game-bar-fill-emerald transition-[width] duration-300"
              />
            </div>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] font-bold">
              {gradeInfo.nextGrade
                ? `${gradeInfo.xpInGrade} / ${gradeInfo.xpNeeded} ${t.xpBefore} ${localizedNextGradeTitle}`
                : t.maxGrade}
            </p>
          </div>
        </div>

        {/* Career Stats 3D Cards */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-[18px] py-3 px-1 game-card-3d">
            <p className="text-[20px] font-black tabular-nums">{stats.gamesPlayed}</p>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[11.5px] font-bold truncate">
              {t.statGrids}
            </p>
          </div>
          <div className="rounded-[18px] py-3 px-1 game-card-3d">
            <p style={{ color: 'var(--lx-accent)' }} className="text-[20px] font-black tabular-nums">
              {stats.learnedWords.length}
            </p>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[11.5px] font-bold truncate">
              {t.statWordsLearned}
            </p>
          </div>
          <div className="rounded-[18px] py-3 px-1 game-card-3d">
            <p className="text-[20px] font-black tabular-nums flex items-center justify-center gap-1">
              <StarGameIcon className="w-5 h-5" active />
              {stats.gamesWon}
            </p>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[11.5px] font-bold truncate">
              {t.statVictories}
            </p>
          </div>
        </div>

        {/* Collections 3D Grouped Card */}
        <div className="rounded-[20px] overflow-hidden game-card-3d">
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenLeaderboard();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-2 active:opacity-75 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <CrownGameIcon className="w-8 h-8 shrink-0" />
              <div className="text-left min-w-0">
                <p className="text-[15.5px] font-extrabold leading-tight truncate">{t.lbTitle}</p>
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] truncate">
                  {t.worldRank} ({account.country})
                </p>
              </div>
            </div>
            <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              setSubView('rewards');
            }}
            style={{ borderTop: '1.5px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-2 active:opacity-75 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img src="/illustrations/trophies/trophy-12.png" alt={t.trophyCabinet} className="w-8 h-8 object-contain shrink-0" />
              <div className="text-left min-w-0">
                <p className="text-[15.5px] font-extrabold leading-tight truncate">{t.trophyCabinet}</p>
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] truncate">
                  {t.trophySub}
                </p>
              </div>
            </div>
            <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              setSubView('wordbook');
            }}
            style={{ borderTop: '1.5px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-2 active:opacity-75 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <BookGameIcon className="w-8 h-8 shrink-0" />
              <div className="text-left min-w-0">
                <p className="text-[15.5px] font-extrabold leading-tight truncate">{t.wordbook}</p>
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] truncate">
                  {wordSavedText}
                </p>
              </div>
            </div>
            <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              setSubView('achievements');
            }}
            style={{ borderTop: '1.5px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-2 active:opacity-75 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <MedalGameIcon className="w-8 h-8 shrink-0" />
              <div className="text-left min-w-0">
                <p className="text-[15.5px] font-extrabold leading-tight truncate">{t.achievements}</p>
                <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] truncate">
                  {unlockedAchievements.length}/{ACHIEVEMENTS.length} {t.unlockedCount}
                </p>
              </div>
            </div>
            <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
          </button>
        </div>

        {/* Settings & Dictionaries 3D Card */}
        <div className="rounded-[20px] overflow-hidden game-card-3d">
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenSettings();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-2 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <SettingsGameIcon className="w-8 h-8 shrink-0" />
              <span className="text-[15.5px] font-extrabold truncate">{t.settingsAndThemes}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] font-bold">
                {localizedDiff.shortLabel}
              </span>
              <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              setSubView('dictionaries');
            }}
            style={{ borderTop: '1.5px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-2 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <GlobeGameIcon className="w-8 h-8 shrink-0" />
              <span className="text-[15.5px] font-extrabold truncate">{t.dictionaries}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] font-bold">
                {activeLangMeta.nativeName}
              </span>
              <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
            </div>
          </button>
        </div>

        {/* Help, Install & Plus 3D Card */}
        <div className="rounded-[20px] overflow-hidden game-card-3d">
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenRules();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-2 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <HelpGameIcon className="w-8 h-8 shrink-0" />
              <span className="text-[15.5px] font-extrabold truncate">{t.rules}</span>
            </div>
            <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenInstall();
            }}
            style={{ borderTop: '1.5px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-2 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <PhoneGameIcon className="w-8 h-8 shrink-0" />
              <span className="text-[15.5px] font-extrabold truncate">{t.installApp}</span>
            </div>
            <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenSubscription();
            }}
            style={{ borderTop: '1.5px solid var(--lx-border)' }}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-2 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <CrownGameIcon className="w-8 h-8 shrink-0" />
              <span className="text-[15.5px] font-extrabold truncate">
                {settings.isSubscribed ? t.plusActive : t.upgradePlus}
              </span>
            </div>
            {settings.isSubscribed ? (
              <span className="px-3 py-1 rounded-[10px] game-btn-emerald text-[12px] font-black shrink-0">
                Plus
              </span>
            ) : (
              <ArrowGameIcon dir="right" className="w-5 h-5 shrink-0" />
            )}
          </button>
        </div>
      </main>
    </div>
  );
};
