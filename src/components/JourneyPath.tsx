import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import type { DictionaryLang } from '../data/dictionaries';
import type { SavedGameState } from '../engine/gameLogic';
import { getStrings } from '../i18n/translations';
import { playTap } from '../utils/sound';
import type { PlayerStats, UserSettings } from '../utils/storage';
import { ChestGameIcon, LockGameIcon, OpenedChestIcon, StarGameIcon } from './GameIcons';

interface JourneyPathProps {
  lang: DictionaryLang;
  settings: UserSettings;
  stats: PlayerStats;
  saves: Record<string, SavedGameState>;
  currentNodeRef?: React.RefObject<HTMLButtonElement | null>;
  onPlayLevel: (levelNumber: number) => void;
  onClaimChapterChest: (chapterNumber: number) => void;
}

const PATH_WIDTH = 320;
const STEP_Y = 84;
const TOP_PAD = 80;
const BOTTOM_PAD = 42;

// 6 stops per chapter: 5 puzzle nodes + 1 reward chest at the end of the winding bend
const X_PATTERN_RIGHT = [160, 232, 246, 162, 82, 160];
const X_PATTERN_LEFT = [160, 88, 74, 158, 238, 160];

const CHAPTER_PROPS: { left: string; right: string }[] = [
  { left: '/illustrations/fleur.png', right: '/illustrations/soleil.png' },
  { left: '/illustrations/lavande.png', right: '/illustrations/livre.png' },
  { left: '/illustrations/bouquet.png', right: '/illustrations/lampe.png' },
  { left: '/illustrations/montagne.png', right: '/illustrations/bateau.png' },
  { left: '/illustrations/cle.png', right: '/illustrations/guitare.png' },
  { left: '/illustrations/etoile.png', right: '/illustrations/chateau.png' },
  { left: '/illustrations/couronne.png', right: '/illustrations/avion.png' },
  { left: '/illustrations/trophy.png', right: '/illustrations/etoile.png' },
];

function buildSmoothSvgPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midY = (p0.y + p1.y) / 2;
    d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export const JourneyPath: React.FC<JourneyPathProps> = ({
  lang,
  settings,
  stats,
  saves,
  currentNodeRef,
  onPlayLevel,
  onClaimChapterChest,
}) => {
  const t = getStrings(lang);
  const currentLevel = Math.max(1, stats.campaignLevel);
  const currentChapter = Math.floor((currentLevel - 1) / 5) + 1;
  const visibleChapters = Math.max(currentChapter + 1, 2);
  const claimedSet = new Set(stats.claimedChapterChests ?? []);

  const chapters = Array.from({ length: visibleChapters }, (_, i) => i + 1);

  return (
    <div className="w-full space-y-4">
      {chapters.map((chapterNum) => {
        const chapterStart = (chapterNum - 1) * 5 + 1;
        const chapterEnd = chapterStart + 4;
        const levels = [0, 1, 2, 3, 4].map((o) => chapterStart + o);
        const completedInChapter = levels.filter((lvl) => lvl < currentLevel).length;
        const pct = Math.round((completedInChapter / 5) * 100);
        const themeTitle = t.chapterThemes[(chapterNum - 1) % t.chapterThemes.length];
        const pattern = chapterNum % 2 === 1 ? X_PATTERN_RIGHT : X_PATTERN_LEFT;
        const propsArt = CHAPTER_PROPS[(chapterNum - 1) % CHAPTER_PROPS.length];

        const points = pattern.map((x, idx) => ({
          x,
          y: TOP_PAD + idx * STEP_Y,
        }));
        const totalHeight = TOP_PAD + (points.length - 1) * STEP_Y + BOTTOM_PAD;
        const fullRoadD = buildSmoothSvgPath(points);

        // Highlight road progress up to current unlocked node (or chest if chapter is cleared)
        const progressEndIdx =
          currentLevel > chapterEnd
            ? 5
            : currentLevel >= chapterStart
              ? currentLevel - chapterStart
              : -1;
        const progressRoadD =
          progressEndIdx >= 1 ? buildSmoothSvgPath(points.slice(0, progressEndIdx + 1)) : '';

        const chestUnlocked = currentLevel > chapterEnd;
        const chestClaimed = claimedSet.has(chapterNum);
        const chestReady = chestUnlocked && !chestClaimed;

        // Place two subtle thematic illustrations inside the wide open bends opposite the curve
        const deco1 =
          chapterNum % 2 === 1
            ? { src: propsArt.left, x: 58, y: points[1].y + 18 }
            : { src: propsArt.right, x: 262, y: points[1].y + 18 };
        const deco2 =
          chapterNum % 2 === 1
            ? { src: propsArt.right, x: 258, y: points[4].y - 12 }
            : { src: propsArt.left, x: 62, y: points[4].y - 12 };

        return (
          <section key={chapterNum} className="space-y-1">
            {/* Chapter Header Banner */}
            <div className="journey-chapter-banner rounded-[20px] px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-black uppercase tracking-[0.12em] text-[#FFE49A]">
                  {t.chapter} {chapterNum}
                </p>
                <h3 className="text-[17px] font-black tracking-tight truncate leading-tight">
                  {themeTitle}
                </h3>
                <div className="mt-1.5 flex items-center gap-2 max-w-[200px]">
                  <div className="flex-1 h-[8px] rounded-full bg-black/30 overflow-hidden border border-white/20">
                    <div
                      style={{ width: `${pct > 0 ? Math.max(10, pct) : 0}%` }}
                      className="game-bar-fill-gold transition-[width] duration-300"
                    />
                  </div>
                  <span className="text-[11px] font-black tabular-nums text-white/90">
                    {completedInChapter}/5
                  </span>
                </div>
              </div>

              <div className="w-11 h-11 rounded-[12px] bg-white/12 border border-white/20 flex items-center justify-center p-1.5 shrink-0">
                <img
                  src={propsArt.right}
                  alt=""
                  className="w-full h-full object-contain drop-shadow-sm pointer-events-none"
                />
              </div>
            </div>

            {/* Winding S-Curve Trail Canvas (fixed 320px width centered for crisp 1:1 geometry) */}
            <div
              className="relative mx-auto select-none"
              style={{ width: `${PATH_WIDTH}px`, height: `${totalHeight}px` }}
            >
              {/* Layered SVG Trail */}
              <svg
                aria-hidden="true"
                width={PATH_WIDTH}
                height={totalHeight}
                viewBox={`0 0 ${PATH_WIDTH} ${totalHeight}`}
                className="pointer-events-none absolute inset-0"
                fill="none"
              >
                {/* Soft trail outer border / shadow */}
                <path
                  d={fullRoadD}
                  stroke="var(--lx-border)"
                  strokeWidth="26"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Main stone path surface */}
                <path
                  d={fullRoadD}
                  stroke="var(--lx-surface-muted)"
                  strokeWidth="20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Subtle dashed guide */}
                <path
                  d={fullRoadD}
                  stroke="var(--lx-surface)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="6 11"
                  opacity="0.75"
                />
                {/* Active unlocked emerald ribbon */}
                {progressRoadD && (
                  <path
                    d={progressRoadD}
                    stroke="#249E66"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>

              {/* Soft ambient side illustrations tucked in negative-space curves */}
              {[deco1, deco2].map((d, i) => (
                <div
                  key={i}
                  style={{
                    left: `${d.x}px`,
                    top: `${d.y}px`,
                    backgroundColor: 'color-mix(in srgb, var(--lx-surface) 72%, transparent)',
                    border: '1.5px solid var(--lx-border)',
                  }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[56px] h-[56px] rounded-full flex items-center justify-center p-2 shadow-xs"
                >
                  <img
                    src={d.src}
                    alt=""
                    className={`w-full h-full object-contain ${
                      chapterNum > currentChapter ? 'opacity-50 grayscale-[35%]' : 'opacity-92'
                    }`}
                  />
                </div>
              ))}

              {/* 5 Level Stepping-Stone Nodes */}
              {levels.map((lvl, idx) => {
                const pt = points[idx];
                const isDone = lvl < currentLevel;
                const isCurrent = lvl === currentLevel;
                const isLocked = lvl > currentLevel;

                const rec = stats.records[`campaign-${lvl}`];
                const stars = rec?.bestStars ?? (isDone ? 2 : 0);

                const saveKey = `campaign-${lvl}_${settings.mode}_${settings.difficultyMode}_${settings.language}`;
                const sv = saves[saveKey];
                const hasSave = Boolean(sv && !sv.finished && Object.keys(sv.lockedCells).length > 0);

                return (
                  <div
                    key={lvl}
                    style={{ left: `${pt.x}px`, top: `${pt.y}px` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                  >
                    {/* Bouncing floating START / RESUME callout bubble above current node */}
                    {isCurrent && (
                      <div
                        style={{
                          backgroundColor: 'var(--lx-surface)',
                          border: '2px solid var(--lx-accent)',
                          color: 'var(--lx-accent)',
                        }}
                        className="pointer-events-none absolute -top-[42px] left-1/2 animate-float-bubble px-3 py-1 rounded-[10px] shadow-md whitespace-nowrap z-20"
                      >
                        <span className="text-[11px] font-black tracking-[0.08em] uppercase">
                          {hasSave ? t.resumeBubble : t.startBubble}
                        </span>
                        <span
                          style={{
                            backgroundColor: 'var(--lx-surface)',
                            borderRight: '2px solid var(--lx-accent)',
                            borderBottom: '2px solid var(--lx-accent)',
                          }}
                          className="absolute left-1/2 -bottom-[6px] -translate-x-1/2 w-2.5 h-2.5 rotate-45"
                        />
                      </div>
                    )}

                    <button
                      ref={isCurrent ? currentNodeRef : undefined}
                      type="button"
                      disabled={isLocked}
                      aria-label={`${t.puzzle} ${lvl}`}
                      onClick={() => {
                        if (isLocked) return;
                        playTap();
                        onPlayLevel(lvl);
                      }}
                      className={`relative rounded-full flex items-center justify-center font-black ${
                        isCurrent
                          ? 'w-[68px] h-[62px] text-[24px] journey-node-current animate-node-pulse cursor-pointer z-10'
                          : isDone
                            ? 'w-[60px] h-[54px] text-[20px] journey-node-done cursor-pointer'
                            : 'w-[54px] h-[48px] text-[17px] journey-node-locked cursor-default'
                      }`}
                    >
                      {isLocked ? (
                        <LockGameIcon className="w-5 h-5 opacity-80" />
                      ) : (
                        <>
                          <span>{lvl}</span>
                          {isDone && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#1E8A58] border-2 border-white flex items-center justify-center shadow-xs">
                              <Check className="w-3 h-3 text-white stroke-[3.5]" />
                            </span>
                          )}
                        </>
                      )}
                    </button>

                    {/* 3-Star rating under completed levels or tiny level label under locked */}
                    {isDone ? (
                      <div className="mt-[6px] flex items-center gap-[1px]">
                        {[1, 2, 3].map((s) => (
                          <StarGameIcon
                            key={s}
                            className={s === 2 ? 'w-[14px] h-[14px] -mt-0.5' : 'w-[12px] h-[12px]'}
                            active={stars >= s}
                          />
                        ))}
                      </div>
                    ) : isLocked ? (
                      <span
                        style={{ color: 'var(--lx-text-muted)' }}
                        className="mt-[6px] text-[10px] font-extrabold tabular-nums"
                      >
                        {t.levelShort} {lvl}
                      </span>
                    ) : null}
                  </div>
                );
              })}

              {/* Chapter Reward Chest Milestone (Stop 5) */}
              <div
                style={{ left: `${points[5].x}px`, top: `${points[5].y}px` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              >
                <button
                  type="button"
                  disabled={!chestReady}
                  aria-label={`${t.chapterChest} ${chapterNum}`}
                  onClick={() => {
                    if (!chestReady) return;
                    playTap();
                    onClaimChapterChest(chapterNum);
                  }}
                  style={{
                    backgroundColor: chestReady
                      ? 'var(--lx-gold-soft)'
                      : 'var(--lx-surface)',
                    border: chestReady
                      ? '2.5px solid #D97706'
                      : chestClaimed
                        ? '2px solid var(--lx-accent)'
                        : '2px solid var(--lx-border)',
                  }}
                  className={`relative w-[62px] h-[56px] rounded-[18px] flex items-center justify-center shadow-sm ${
                    chestReady
                      ? 'cursor-pointer animate-chest-wiggle shadow-[0_5px_0_#9A5506]'
                      : 'cursor-default opacity-85'
                  }`}
                >
                  {chestClaimed ? (
                    <OpenedChestIcon className="w-9 h-9" />
                  ) : (
                    <ChestGameIcon className={`w-9 h-9 ${chestReady ? '' : 'opacity-45 grayscale-[55%]'}`} />
                  )}
                  {chestReady && (
                    <span className="absolute -top-2 -right-2 px-1.5 py-[1px] rounded-full bg-[#D97706] border border-white text-white text-[9.5px] font-black flex items-center gap-0.5 shadow-xs">
                      <Sparkles className="w-2.5 h-2.5" />
                      +40
                    </span>
                  )}
                </button>
                <span
                  style={{
                    color: chestReady
                      ? '#B45309'
                      : chestClaimed
                        ? 'var(--lx-accent)'
                        : 'var(--lx-text-muted)',
                  }}
                  className="mt-1 text-[10px] font-black uppercase tracking-wide whitespace-nowrap"
                >
                  {chestReady ? t.chestReady : chestClaimed ? t.chestOpened : t.chestLocked}
                </span>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};
