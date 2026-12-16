import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Compass, Lock, Map as MapIcon, Sparkles, X } from 'lucide-react';
import {
  LEVELS_PER_CHAPTER,
  TOTAL_CHAPTERS,
  getChapterInfo,
} from '../data/chapters';
import type { DictionaryLang } from '../data/dictionaries';
import type { SavedGameState } from '../engine/gameLogic';
import { fmt, getStrings } from '../i18n/translations';
import { playTap } from '../utils/sound';
import type { PlayerStats, UserSettings } from '../utils/storage';
import { ChestGameIcon, LockGameIcon, OpenedChestIcon, StarGameIcon } from './GameIcons';

interface JourneyPathProps {
  lang: DictionaryLang;
  settings: UserSettings;
  stats: PlayerStats;
  saves: Record<string, SavedGameState>;
  currentNodeRef?: React.RefObject<HTMLButtonElement | null>;
  jumpToCurrentSignal?: number;
  onPlayLevel: (levelNumber: number) => void;
  onClaimChapterChest: (chapterNumber: number) => void;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

const PATH_WIDTH = 320;
const STEP_Y = 84;
const TOP_PAD = 80;
const BOTTOM_PAD = 42;
const RANGE_SIZE = 50;
const LOAD_STEP = 10;

// 6 stops per chapter: 5 puzzle nodes + 1 reward chest at the end of the winding bend
const X_PATTERN_RIGHT = [160, 232, 246, 162, 82, 160];
const X_PATTERN_LEFT = [160, 88, 74, 158, 238, 160];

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

const CHAPTER_RANGES: { start: number; end: number }[] = (() => {
  const ranges: { start: number; end: number }[] = [];
  for (let s = 1; s <= TOTAL_CHAPTERS; s += RANGE_SIZE) {
    ranges.push({ start: s, end: Math.min(TOTAL_CHAPTERS, s + RANGE_SIZE - 1) });
  }
  return ranges;
})();

function getDefaultWindow(currentChapter: number): { start: number; end: number } {
  const start = currentChapter <= 3 ? 1 : Math.max(1, currentChapter - 1);
  const end = Math.min(TOTAL_CHAPTERS, Math.max(start + 3, currentChapter + 2));
  return { start, end };
}

export const JourneyPath: React.FC<JourneyPathProps> = ({
  lang,
  settings,
  stats,
  saves,
  currentNodeRef,
  jumpToCurrentSignal = 0,
  onPlayLevel,
  onClaimChapterChest,
  onRegisterBackHandler,
}) => {
  const t = getStrings(lang);
  const currentLevel = Math.max(1, stats.campaignLevel);
  const currentChapter = Math.min(
    TOTAL_CHAPTERS,
    Math.floor((currentLevel - 1) / LEVELS_PER_CHAPTER) + 1
  );

  const [windowRange, setWindowRange] = useState<{ start: number; end: number }>(() =>
    getDefaultWindow(currentChapter)
  );
  const [showExplorer, setShowExplorer] = useState(false);
  const [explorerRangeIdx, setExplorerRangeIdx] = useState(() =>
    Math.floor((currentChapter - 1) / RANGE_SIZE)
  );
  const chapterRefs = useRef<Record<number, HTMLElement | null>>({});
  const lastJumpSignalRef = useRef(jumpToCurrentSignal);

  // Sync back handler so hardware Back closes the Chapter Explorer sheet first
  useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (showExplorer) {
        setShowExplorer(false);
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler(null);
  }, [onRegisterBackHandler, showExplorer]);

  // Reset window back to current chapter whenever HomeScreen triggers jumpToCurrent
  useEffect(() => {
    if (jumpToCurrentSignal !== lastJumpSignalRef.current) {
      lastJumpSignalRef.current = jumpToCurrentSignal;
      const def = getDefaultWindow(currentChapter);
      setWindowRange(def);
    }
  }, [currentChapter, jumpToCurrentSignal]);

  const claimedSet = useMemo(
    () => new Set(stats.claimedChapterChests ?? []),
    [stats.claimedChapterChests]
  );

  const chapters = useMemo(() => {
    const list: number[] = [];
    for (let c = windowRange.start; c <= windowRange.end; c++) {
      list.push(c);
    }
    return list;
  }, [windowRange.end, windowRange.start]);

  const isCurrentOutsideWindow =
    currentChapter < windowRange.start || currentChapter > windowRange.end;

  const handleOpenExplorer = () => {
    playTap();
    setExplorerRangeIdx(Math.floor((currentChapter - 1) / RANGE_SIZE));
    setShowExplorer(true);
  };

  const handleJumpToChapter = (chapterNum: number) => {
    playTap();
    const clamped = Math.max(1, Math.min(TOTAL_CHAPTERS, chapterNum));
    const start = Math.max(1, clamped === 1 ? 1 : clamped);
    const end = Math.min(TOTAL_CHAPTERS, start + 3);
    setWindowRange({ start, end });
    setShowExplorer(false);
    window.setTimeout(() => {
      chapterRefs.current[clamped]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleReturnToCurrent = () => {
    playTap();
    setWindowRange(getDefaultWindow(currentChapter));
    window.setTimeout(() => {
      currentNodeRef?.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const activeExplorerRange = CHAPTER_RANGES[explorerRangeIdx] ?? CHAPTER_RANGES[0];
  const explorerChapters = useMemo(() => {
    if (!showExplorer) return [];
    const list = [];
    for (let c = activeExplorerRange.start; c <= activeExplorerRange.end; c++) {
      list.push(getChapterInfo(c, lang));
    }
    return list;
  }, [activeExplorerRange.end, activeExplorerRange.start, lang, showExplorer]);

  const remainingAfter = TOTAL_CHAPTERS - windowRange.end;
  const nextLoadCount = Math.min(LOAD_STEP, remainingAfter);

  return (
    <div className="w-full space-y-3.5">
      {/* Compact Journey Overview & 508-Chapter Explorer Bar (sticks to top while browsing away from current chapter) */}
      <div
        style={
          isCurrentOutsideWindow
            ? {
                backgroundColor: 'color-mix(in srgb, var(--lx-bg) 92%, transparent)',
                borderBottom: '1.5px solid var(--lx-border)',
              }
            : undefined
        }
        className={`flex items-center justify-between gap-2 ${
          isCurrentOutsideWindow
            ? 'sticky top-0 z-30 -mx-4 px-4 py-2 backdrop-blur-md pt-safe'
            : 'px-0.5'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
          >
            <MapIcon className="w-3.5 h-3.5 stroke-[2.4]" />
          </span>
          <span className="text-[12.5px] font-black tracking-tight truncate">
            {fmt(t.journeyChaptersLabel, { n: currentChapter, total: TOTAL_CHAPTERS })}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isCurrentOutsideWindow && (
            <button
              type="button"
              onClick={handleReturnToCurrent}
              style={{
                backgroundColor: 'var(--lx-accent-soft)',
                color: 'var(--lx-accent)',
                border: '1.5px solid var(--lx-accent)',
              }}
              className="h-8 px-2.5 rounded-full text-[11.5px] font-black flex items-center gap-1 cursor-pointer active:scale-95 transition"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{t.backToCurrent}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenExplorer}
            className="h-8 px-3 rounded-full game-btn-cream text-[11.5px] font-black text-[#1C4D3A] flex items-center gap-1.5 cursor-pointer"
          >
            <MapIcon className="w-3.5 h-3.5 stroke-[2.3]" />
            <span>{t.browseChapters}</span>
          </button>
        </div>
      </div>

      {/* Load previous chapters button when browsing further along the trail */}
      {windowRange.start > 1 && (
        <button
          type="button"
          onClick={() => {
            playTap();
            setWindowRange((prev) => ({
              start: Math.max(1, prev.start - LOAD_STEP),
              end: prev.end,
            }));
          }}
          className="w-full py-2.5 rounded-[16px] game-card-3d text-[12.5px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-[1px]"
        >
          <ChevronUp className="w-4 h-4 stroke-[2.5]" />
          <span>{t.showPrevChapters}</span>
        </button>
      )}

      {/* Windowed S-Curve Chapters */}
      <div className="space-y-4">
        {chapters.map((chapterNum) => {
          const info = getChapterInfo(chapterNum, lang);
          const levels = [0, 1, 2, 3, 4].map((o) => info.startLevel + o);
          const completedInChapter = levels.filter((lvl) => {
            if (lvl < currentLevel) return true;
            return Boolean(stats.records[`campaign-${lvl}`]?.completed);
          }).length;
          const pct = Math.round((completedInChapter / LEVELS_PER_CHAPTER) * 100);
          const pattern = chapterNum % 2 === 1 ? X_PATTERN_RIGHT : X_PATTERN_LEFT;

          const points = pattern.map((x, idx) => ({
            x,
            y: TOP_PAD + idx * STEP_Y,
          }));
          const totalHeight = TOP_PAD + (points.length - 1) * STEP_Y + BOTTOM_PAD;
          const fullRoadD = buildSmoothSvgPath(points);

          const progressEndIdx =
            completedInChapter >= LEVELS_PER_CHAPTER || currentLevel > info.endLevel
              ? 5
              : currentLevel >= info.startLevel
                ? currentLevel - info.startLevel
                : -1;
          const progressRoadD =
            progressEndIdx >= 1 ? buildSmoothSvgPath(points.slice(0, progressEndIdx + 1)) : '';

          const chestUnlocked = currentLevel > info.endLevel || completedInChapter >= LEVELS_PER_CHAPTER;
          const chestClaimed = claimedSet.has(chapterNum);
          const chestReady = chestUnlocked && !chestClaimed;

          const deco1 =
            chapterNum % 2 === 1
              ? { src: info.leftArt, x: 58, y: points[1].y + 18 }
              : { src: info.rightArt, x: 262, y: points[1].y + 18 };
          const deco2 =
            chapterNum % 2 === 1
              ? { src: info.rightArt, x: 258, y: points[4].y - 12 }
              : { src: info.leftArt, x: 62, y: points[4].y - 12 };

          return (
            <section
              key={chapterNum}
              ref={(el) => {
                chapterRefs.current[chapterNum] = el;
              }}
              className="space-y-1 scroll-mt-16"
            >
              {/* Chapter Header Banner */}
              <div
                className={`journey-chapter-banner ${info.paletteClass} rounded-[20px] px-4 py-3 flex items-center justify-between gap-3`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-black uppercase tracking-[0.12em] text-[#FFE49A]">
                    {t.chapter} {chapterNum} / {TOTAL_CHAPTERS}
                  </p>
                  <h3 className="text-[17px] font-black tracking-tight truncate leading-tight">
                    {info.title}
                  </h3>
                  <div className="mt-1.5 flex items-center gap-2 max-w-[200px]">
                    <div className="flex-1 h-[8px] rounded-full bg-black/30 overflow-hidden border border-white/20">
                      <div
                        style={{ width: `${pct > 0 ? Math.max(10, pct) : 0}%` }}
                        className="game-bar-fill-gold transition-[width] duration-300"
                      />
                    </div>
                    <span className="text-[11px] font-black tabular-nums text-white/90">
                      {completedInChapter}/{LEVELS_PER_CHAPTER}
                    </span>
                  </div>
                </div>

                <div className="w-11 h-11 rounded-[12px] bg-white/12 border border-white/20 flex items-center justify-center p-1.5 shrink-0">
                  <img
                    src={info.rightArt}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain drop-shadow-sm pointer-events-none"
                  />
                </div>
              </div>

              {/* Winding S-Curve Trail Canvas */}
              <div
                className="relative mx-auto select-none"
                style={{ width: `${PATH_WIDTH}px`, height: `${totalHeight}px` }}
              >
                <svg
                  aria-hidden="true"
                  width={PATH_WIDTH}
                  height={totalHeight}
                  viewBox={`0 0 ${PATH_WIDTH} ${totalHeight}`}
                  className="pointer-events-none absolute inset-0"
                  fill="none"
                >
                  <path
                    d={fullRoadD}
                    stroke="var(--lx-border)"
                    strokeWidth="26"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={fullRoadD}
                    stroke="var(--lx-surface-muted)"
                    strokeWidth="20"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={fullRoadD}
                    stroke="var(--lx-surface)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="6 11"
                    opacity="0.75"
                  />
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

                {/* Ambient side illustrations tucked in negative-space curves */}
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
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-contain ${
                        chapterNum > currentChapter ? 'opacity-50 grayscale-[35%]' : 'opacity-92'
                      }`}
                    />
                  </div>
                ))}

                {/* 5 Level Stepping-Stone Nodes */}
                {levels.map((lvl, idx) => {
                  const pt = points[idx];
                  const rec = stats.records[`campaign-${lvl}`];
                  const isDone = lvl < currentLevel || Boolean(rec?.completed && lvl === currentLevel && lvl === TOTAL_CHAPTERS * LEVELS_PER_CHAPTER);
                  const isCurrent = lvl === currentLevel && !isDone;
                  const isLocked = lvl > currentLevel;

                  const stars = rec?.bestStars ?? (isDone ? 1 : 0);

                  const saveKey = `campaign-${lvl}_${settings.mode}_${settings.difficultyMode}_${settings.language}`;
                  const sv = saves[saveKey];
                  const hasSave = Boolean(sv && !sv.finished && Object.keys(sv.lockedCells).length > 0);

                  const digits = String(lvl).length;
                  const currentTextSize =
                    digits >= 4 ? 'text-[17px]' : digits === 3 ? 'text-[20px]' : 'text-[24px]';
                  const doneTextSize =
                    digits >= 4 ? 'text-[14px]' : digits === 3 ? 'text-[17px]' : 'text-[20px]';

                  return (
                    <div
                      key={lvl}
                      style={{ left: `${pt.x}px`, top: `${pt.y}px` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                    >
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
                        className={`relative rounded-full flex items-center justify-center font-black tabular-nums ${
                          isCurrent
                            ? `w-[68px] h-[62px] ${currentTextSize} journey-node-current animate-node-pulse cursor-pointer z-10`
                            : isDone
                              ? `w-[60px] h-[54px] ${doneTextSize} journey-node-done cursor-pointer`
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
                          className="mt-[6px] text-[10px] font-extrabold tabular-nums whitespace-nowrap"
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
                      backgroundColor: chestReady ? 'var(--lx-gold-soft)' : 'var(--lx-surface)',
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

      {/* Footer Pagination Card to smoothly browse all 508 chapters without DOM lag */}
      <div className="rounded-[20px] p-3.5 text-center space-y-2.5 game-card-3d">
        <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] font-extrabold tabular-nums">
          {fmt(t.chaptersRangeLabel, {
            from: windowRange.start,
            to: windowRange.end,
            total: TOTAL_CHAPTERS,
          })}
        </p>
        <div className="flex items-center justify-center gap-2">
          {remainingAfter > 0 && (
            <button
              type="button"
              onClick={() => {
                playTap();
                setWindowRange((prev) => ({
                  start: prev.start,
                  end: Math.min(TOTAL_CHAPTERS, prev.end + LOAD_STEP),
                }));
              }}
              className="flex-1 py-2.5 px-3 rounded-[12px] game-btn-emerald text-[13px] font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ChevronDown className="w-4 h-4 stroke-[2.6]" />
              <span>{fmt(t.showMoreChapters, { count: nextLoadCount })}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenExplorer}
            className={`${remainingAfter === 0 ? 'flex-1' : ''} py-2.5 px-3.5 rounded-[12px] game-btn-cream text-[13px] font-black text-[#1C4D3A] flex items-center justify-center gap-1.5 cursor-pointer`}
          >
            <MapIcon className="w-4 h-4 stroke-[2.3]" />
            <span>
              {remainingAfter === 0 ? `${t.browseChapters} (${TOTAL_CHAPTERS})` : TOTAL_CHAPTERS}
            </span>
          </button>
        </div>
      </div>

      {/* Full 508-Chapter Explorer Sheet */}
      {showExplorer && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setShowExplorer(false)}
        >
          <div
            style={{
              backgroundColor: 'var(--lx-bg)',
              color: 'var(--lx-text)',
              borderColor: 'var(--lx-border)',
            }}
            className="w-full max-w-md max-h-[82dvh] rounded-t-[28px] sm:rounded-[28px] border-2 shadow-2xl flex flex-col overflow-hidden animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                backgroundColor: 'var(--lx-surface)',
                borderBottom: '2px solid var(--lx-border)',
              }}
              className="px-4 py-3 flex items-center justify-between gap-2 shrink-0"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  style={{ backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }}
                  className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0"
                >
                  <MapIcon className="w-4 h-4 stroke-[2.4]" />
                </span>
                <h2 className="text-[17px] font-black tracking-tight truncate">
                  {fmt(t.allChaptersTitle, { total: TOTAL_CHAPTERS })}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setShowExplorer(false);
                }}
                aria-label={t.close}
                className="w-9 h-9 rounded-full game-btn-circle flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 stroke-[2.8]" />
              </button>
            </div>

            {/* Range Quick-Jump Tabs (1–50, 51–100, ..., 501–508) */}
            <div
              style={{ borderBottom: '1.5px solid var(--lx-border)' }}
              className="px-3 py-2 flex items-center gap-1.5 overflow-x-auto shrink-0 no-scrollbar"
            >
              {CHAPTER_RANGES.map((rng, idx) => {
                const active = idx === explorerRangeIdx;
                return (
                  <button
                    key={rng.start}
                    type="button"
                    onClick={() => {
                      playTap();
                      setExplorerRangeIdx(idx);
                    }}
                    style={
                      active
                        ? { backgroundColor: 'var(--lx-accent)', color: '#FFFFFF' }
                        : {
                            backgroundColor: 'var(--lx-surface)',
                            color: 'var(--lx-text-secondary)',
                            border: '1.5px solid var(--lx-border)',
                          }
                    }
                    className="px-2.5 py-1.5 rounded-full text-[11.5px] font-black tabular-nums whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {rng.start}–{rng.end}
                  </button>
                );
              })}
            </div>

            {/* Chapters List inside Selected Range */}
            <div className="flex-1 overflow-y-auto px-3 py-2.5 space-y-2 pb-safe">
              {explorerChapters.map((info) => {
                const isDone = info.number < currentChapter;
                const isCurrent = info.number === currentChapter;
                return (
                  <button
                    key={info.number}
                    type="button"
                    onClick={() => handleJumpToChapter(info.number)}
                    style={{
                      backgroundColor: 'var(--lx-surface)',
                      border: isCurrent
                        ? '2px solid var(--lx-accent)'
                        : '1.5px solid var(--lx-border)',
                    }}
                    className="w-full rounded-[16px] px-3 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer active:scale-[0.99] transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`journey-chapter-banner ${info.paletteClass} w-10 h-10 rounded-[11px] flex items-center justify-center p-1.5 shrink-0 !shadow-none !border`}
                      >
                        <img
                          src={info.rightArt}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p
                          style={{ color: 'var(--lx-text-muted)' }}
                          className="text-[10.5px] font-black uppercase tracking-wider tabular-nums"
                        >
                          {t.chapter} {info.number} ·{' '}
                          {fmt(t.chapterLevelsRange, {
                            from: info.startLevel,
                            to: info.endLevel,
                          })}
                        </p>
                        <p className="text-[14px] font-extrabold truncate leading-snug">
                          {info.title}
                        </p>
                      </div>
                    </div>

                    <span
                      style={
                        isDone
                          ? { backgroundColor: 'var(--lx-accent-soft)', color: 'var(--lx-accent)' }
                          : isCurrent
                            ? { backgroundColor: 'var(--lx-gold-soft)', color: '#78350F' }
                            : {
                                backgroundColor: 'var(--lx-surface-muted)',
                                color: 'var(--lx-text-muted)',
                              }
                      }
                      className="px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wide flex items-center gap-1 shrink-0"
                    >
                      {isDone ? (
                        <>
                          <Check className="w-3 h-3 stroke-[3]" />
                          {t.chapterStatusDone}
                        </>
                      ) : isCurrent ? (
                        t.chapterStatusCurrent
                      ) : (
                        <>
                          <Lock className="w-2.5 h-2.5 stroke-[2.6]" />
                          {t.chapterStatusLocked}
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
