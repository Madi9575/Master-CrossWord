import React from 'react';
import type { ArrowDirection, PuzzleWord } from '../data/puzzles';
import type { DictionaryLang } from '../data/dictionaries';
import type { BoardModel, LockedCell, Tile } from '../engine/gameLogic';
import { PointerHandIcon, StarGameIcon } from './GameIcons';

interface CrosswordBoardProps {
  board: BoardModel;
  cellSize?: number;
  lang?: DictionaryLang;
  clueAriaPrefix?: string;
  bonusCellKeys: string[];
  doubleWordCellKeys?: string[];
  pencilNotes?: Record<string, string>;
  pencilMode?: boolean;
  lockedCells: Record<string, LockedCell>;
  pendingMap: Record<string, Tile>;
  completedWordIds: string[];
  activeWordId: string | null;
  focusedCellKey: string | null;
  hoverCellKey: string | null;
  hintCellKey: string | null;
  wrongCellKeys: string[];
  celebratingCellKeys: string[];
  recentScoredKeys: string[];
  recentAiTurnKeys: string[];
  scoringWordKeys?: string[];
  scoringWordBadge?: { id: number; cellKey: string; label: string; isDouble?: boolean } | null;
  tutorialHighlightKeys?: string[];
  tutorialTargetKey?: string | null;
  tutorialShowHand?: boolean;
  aiTargetCellKey?: string | null;
  draggingFromCellKey?: string | null;
  onSelectClue: (word: PuzzleWord) => void;
  onClickLetterCell: (cellKey: string) => void;
  onStartDragFromBoard: (cellKey: string, tile: Tile, e: React.PointerEvent) => void;
}

function DirectionTriangle({ arrow }: { arrow: ArrowDirection }) {
  const colorStyle = { color: 'var(--lx-clue-arrow)' };
  switch (arrow) {
    case 'right':
      return (
        <svg
          viewBox="0 0 6 10"
          style={colorStyle}
          className="pointer-events-none absolute right-[1px] top-1/2 -translate-y-1/2 w-[5px] h-[9px] z-10"
          fill="currentColor"
        >
          <path d="M0 0L6 5L0 10Z" />
        </svg>
      );
    case 'down':
      return (
        <svg
          viewBox="0 0 10 6"
          style={colorStyle}
          className="pointer-events-none absolute bottom-[1px] left-1/2 -translate-x-1/2 w-[9px] h-[5px] z-10"
          fill="currentColor"
        >
          <path d="M0 0H10L5 6Z" />
        </svg>
      );
    case 'down-right':
      return (
        <svg
          viewBox="0 0 12 12"
          style={colorStyle}
          className="pointer-events-none absolute bottom-[1px] right-[1px] w-[9px] h-[9px] z-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 2v5h6M7 4.8L9.2 7 7 9.2" />
        </svg>
      );
    case 'right-down':
      return (
        <svg
          viewBox="0 0 12 12"
          style={colorStyle}
          className="pointer-events-none absolute bottom-[1px] right-[1px] w-[9px] h-[9px] z-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 3h5v6M4.8 7L7 9.2 9.2 7" />
        </svg>
      );
    case 'up-right':
      return (
        <svg
          viewBox="0 0 12 12"
          style={colorStyle}
          className="pointer-events-none absolute top-[1px] right-[1px] w-[9px] h-[9px] z-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 10V5h6M7 2.8L9.2 5 7 7.2" />
        </svg>
      );
    case 'left-down':
      return (
        <svg
          viewBox="0 0 12 12"
          style={colorStyle}
          className="pointer-events-none absolute bottom-[1px] left-[1px] w-[9px] h-[9px] z-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 3H5v6M2.8 7L5 9.2 7.2 7" />
        </svg>
      );
  }
}

function getArrowSafePadding(arrow: ArrowDirection): string {
  switch (arrow) {
    case 'right':
      return 'pl-[2px] pr-[7px] py-[1.5px]';
    case 'down':
      return 'px-[2px] pt-[1.5px] pb-[6.5px]';
    case 'down-right':
    case 'right-down':
      return 'pl-[2px] pr-[5px] pt-[1.5px] pb-[4.5px]';
    case 'up-right':
      return 'pl-[2px] pr-[5px] pt-[4.5px] pb-[1.5px]';
    case 'left-down':
      return 'pl-[5px] pr-[2px] pt-[1.5px] pb-[4.5px]';
  }
}

function computeClueFontPx(text: string, cellSize: number, isSplit: boolean): number {
  const maxTokenLen = text
    .split(/[\s/'’-]+/)
    .reduce((m, tok) => Math.max(m, tok.length), 0);
  const totalLen = text.length;

  let base = isSplit ? cellSize * 0.13 : cellSize * 0.188;
  if (maxTokenLen >= 13) base *= 0.72;
  else if (maxTokenLen >= 10) base *= 0.82;
  else if (maxTokenLen >= 8) base *= 0.9;

  if (totalLen >= 22) base *= 0.86;
  else if (totalLen >= 15) base *= 0.92;

  const minPx = isSplit ? 4.8 : 6.0;
  const maxPx = isSplit ? 7.6 : 10.2;
  return Math.max(minPx, Math.min(maxPx, Number(base.toFixed(1))));
}

export const CrosswordBoard: React.FC<CrosswordBoardProps> = ({
  board,
  cellSize = 44,
  lang = 'fr',
  clueAriaPrefix = 'Indice',
  bonusCellKeys,
  doubleWordCellKeys = [],
  pencilNotes = {},
  pencilMode = false,
  lockedCells,
  pendingMap,
  completedWordIds,
  activeWordId,
  focusedCellKey,
  hoverCellKey,
  hintCellKey,
  wrongCellKeys,
  celebratingCellKeys,
  recentScoredKeys,
  recentAiTurnKeys,
  scoringWordKeys = [],
  scoringWordBadge = null,
  tutorialHighlightKeys = [],
  tutorialTargetKey = null,
  tutorialShowHand = true,
  aiTargetCellKey,
  draggingFromCellKey,
  onSelectClue,
  onClickLetterCell,
  onStartDragFromBoard,
}) => {
  const { puzzle, grid, wordCells } = board;
  const cols = puzzle.cols;
  const rows = puzzle.rows;
  const activeWordKeys = new Set(activeWordId ? wordCells[activeWordId] ?? [] : []);
  const completedSet = new Set(completedWordIds);
  const wrongSet = new Set(wrongCellKeys);
  const celebSet = new Set(celebratingCellKeys);
  const recentSet = new Set(recentScoredKeys);
  const recentAiSet = new Set(recentAiTurnKeys);
  const scoringSet = new Set(scoringWordKeys);
  const tutWordSet = new Set(tutorialHighlightKeys);
  const bonusSet = new Set(bonusCellKeys);
  const doubleWordSet = new Set(doubleWordCellKeys);

  const gap = 2;
  const innerPad = 2;
  const innerWidth = cols * cellSize + (cols - 1) * gap + innerPad * 2;
  const innerHeight = rows * cellSize + (rows - 1) * gap + innerPad * 2;

  const letterFontPx = Math.max(15, Math.min(28, Math.round(cellSize * 0.54)));
  const cellRadius = cellSize <= 34 ? 6 : 7;
  const showBonusTinyLabel = cellSize >= 36;
  const starIconPx = Math.max(12, Math.min(17, Math.round(cellSize * 0.34)));

  return (
    <div className="flex items-center justify-center shrink-0">
      {/* Exact Concentric 3D Board Geometry driven by integer pixel cellSize */}
      <div className="relative rounded-[15px] p-[5px] game-board-frame shrink-0">
        <div
          className="rounded-[9px] overflow-hidden"
          style={{
            width: `${innerWidth}px`,
            height: `${innerHeight}px`,
            backgroundColor: 'var(--lx-grid-line)',
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
            gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
            gap: `${gap}px`,
            padding: `${innerPad}px`,
          }}
        >
          {grid.flat().map((cell) => {
            if (cell.kind === 'block') {
              return (
                <div
                  key={cell.key}
                  style={{ borderRadius: `${cellRadius}px` }}
                  className="p-[3px] game-clue-3d flex items-center justify-center"
                >
                  <img
                    src="/app-icon-192.png"
                    alt=""
                    className="w-full h-full rounded-[4px] opacity-85 object-cover pointer-events-none"
                  />
                </div>
              );
            }

            if (cell.kind === 'clue') {
              const isSplit = cell.clues.length === 2;
              return (
                <div
                  key={cell.key}
                  style={{ borderRadius: `${cellRadius}px` }}
                  className="relative flex flex-col overflow-hidden game-clue-3d"
                >
                  {cell.clues.map((clueWord, idx) => {
                    const isActive = activeWordId === clueWord.id;
                    const isDone = completedSet.has(clueWord.id);
                    const hasImg = Boolean(clueWord.illustration);
                    const fontPx = hasImg ? 0 : computeClueFontPx(clueWord.clue, cellSize, isSplit);
                    const safePad = getArrowSafePadding(clueWord.arrow);

                    return (
                      <button
                        key={clueWord.id}
                        type="button"
                        onClick={() => onSelectClue(clueWord)}
                        aria-label={`${clueAriaPrefix} : ${clueWord.clue}`}
                        style={{
                          background: isActive
                            ? 'var(--lx-clue-active)'
                            : isDone
                              ? 'var(--lx-clue-done)'
                              : undefined,
                          color: 'var(--lx-clue-text)',
                          borderTop: isSplit && idx === 1 ? '1.5px solid var(--lx-grid-line)' : undefined,
                          boxShadow: isActive ? 'inset 0 0 0 2px var(--lx-accent)' : undefined,
                        }}
                        className={`relative flex-1 min-h-0 w-full flex flex-col items-center justify-center ${safePad} ${isSplit && idx === 0 ? 'pt-[2.5px]' : ''} text-center transition-colors cursor-pointer select-none overflow-hidden ${
                          isActive ? 'z-[4]' : ''
                        } ${isDone ? 'opacity-60' : ''}`}
                      >
                        {hasImg ? (
                          <img
                            src={clueWord.illustration}
                            alt={clueWord.clue}
                            draggable={false}
                            className={`object-contain pointer-events-none select-none ${
                              isSplit ? 'h-[86%] max-w-[78%]' : 'w-[82%] h-[82%]'
                            }`}
                          />
                        ) : (
                          <span
                            lang={lang}
                            style={{
                              fontSize: `${fontPx}px`,
                              lineHeight: isSplit ? 0.98 : 1.03,
                              overflowWrap: 'anywhere',
                              hyphens: 'auto',
                            }}
                            className={`font-extrabold uppercase tracking-[-0.02em] w-full ${
                              isSplit ? 'line-clamp-2' : 'line-clamp-3'
                            }`}
                          >
                            {clueWord.clue}
                          </span>
                        )}

                        <DirectionTriangle arrow={clueWord.arrow} />
                      </button>
                    );
                  })}
                </div>
              );
            }

            // Letter cell
            const locked = lockedCells[cell.key];
            const pending = pendingMap[cell.key];
            const isInActiveWord = activeWordKeys.has(cell.key);
            const isFocused = focusedCellKey === cell.key;
            const isHovered = hoverCellKey === cell.key;
            const isHint = hintCellKey === cell.key;
            const isWrong = wrongSet.has(cell.key);
            const isCeleb = celebSet.has(cell.key);
            const isRecentScored = recentSet.has(cell.key);
            const isRecentAi = recentAiSet.has(cell.key);
            const isAiTarget = aiTargetCellKey === cell.key;
            const isDraggingOrigin = draggingFromCellKey === cell.key;
            const isScoringWord = scoringSet.has(cell.key);
            const isTutTarget = tutorialTargetKey === cell.key && !locked && !pending;
            const isTutWord = tutWordSet.has(cell.key);
            const isBonus = bonusSet.has(cell.key);
            const isDoubleWord = doubleWordSet.has(cell.key);
            const pencilLetter = !locked && !pending ? pencilNotes[cell.key] : undefined;

            let cellBg = 'var(--lx-cell-bg)';
            let cellShadow: string | undefined;

            if (isWrong) {
              cellBg = '#FEE2E2';
              cellShadow = 'inset 0 0 0 2px #DC2626';
            } else if (isTutTarget) {
              cellBg = 'linear-gradient(135deg, #FEF9C3 0%, #FDE68A 100%)';
              cellShadow = 'inset 0 0 0 2.5px #D97706';
            } else if (isAiTarget && !locked) {
              cellBg = 'var(--lx-gold-soft)';
              cellShadow = 'inset 0 0 0 2px var(--lx-gold)';
            } else if (isHovered && !locked) {
              cellBg = 'var(--lx-cell-focus)';
              cellShadow = 'inset 0 0 0 2px var(--lx-accent)';
            } else if (isFocused && !locked && !pending) {
              cellBg = 'var(--lx-cell-focus)';
              cellShadow = pencilMode
                ? 'inset 0 0 0 2px #D97706'
                : 'inset 0 0 0 2px var(--lx-accent)';
            } else if (isDoubleWord && !locked && !pending) {
              cellBg = 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)';
              cellShadow = 'inset 0 0 0 1.5px #D97706';
            } else if (isBonus && !locked && !pending) {
              cellBg = 'var(--lx-cell-bonus)';
            } else if (isTutWord && !locked && !pending) {
              cellBg = 'var(--lx-accent-soft)';
            } else if (isInActiveWord && !locked && !pending) {
              cellBg = 'var(--lx-cell-word)';
            }

            return (
              <div
                key={cell.key}
                data-cell-key={cell.key}
                onClick={() => onClickLetterCell(cell.key)}
                onPointerDown={(e) => {
                  if (pending && !locked && !pencilMode) {
                    onStartDragFromBoard(cell.key, pending, e);
                  }
                }}
                style={{
                  borderRadius: `${cellRadius}px`,
                  background: pending || locked ? undefined : cellBg,
                  boxShadow: isScoringWord
                    ? '0 0 0 2px #F59E0B, inset 0 0 0 2px #FDE68A'
                    : pending || locked
                      ? isHint && !locked
                        ? 'inset 0 0 0 2px var(--lx-accent)'
                        : undefined
                      : isHint && !locked
                        ? 'inset 0 0 0 2px var(--lx-accent)'
                        : cellShadow,
                }}
                className={`relative flex items-center justify-center font-extrabold transition-colors duration-150 select-none ${
                  pending
                    ? 'lx-cell-pending touch-none cursor-grab active:cursor-grabbing z-[3]'
                    : locked
                      ? 'game-locked-tile-3d'
                      : 'game-well-3d'
                } ${isDraggingOrigin ? 'opacity-25' : ''} ${isWrong ? 'animate-wrong-shake z-10' : ''} ${
                  isFocused || isHovered || (isHint && !locked) ? 'z-[5]' : ''
                } ${isTutTarget ? 'animate-tutorial-pulse z-[14]' : ''} ${
                  isScoringWord ? 'animate-word-score-burst z-[16]' : isCeleb ? 'animate-word-glow z-10' : ''
                }`}
              >
                {isDoubleWord && !locked && !pending && !pencilLetter && (
                  <div className="pointer-events-none flex flex-col items-center justify-center leading-none">
                    <span
                      style={{ color: '#92400E', fontSize: cellSize >= 38 ? '10px' : '8.5px' }}
                      className="font-black tracking-tight"
                    >
                      ×2M
                    </span>
                  </div>
                )}

                {isBonus && !isDoubleWord && !locked && !pending && !pencilLetter && (
                  <div className="pointer-events-none flex flex-col items-center justify-center">
                    <span style={{ width: starIconPx, height: starIconPx }} className="flex items-center justify-center">
                      <StarGameIcon className="w-full h-full" active />
                    </span>
                    {showBonusTinyLabel && (
                      <span
                        style={{ color: 'var(--lx-gold)' }}
                        className="text-[7.5px] font-black leading-none -mt-[1px]"
                      >
                        +3
                      </span>
                    )}
                  </div>
                )}

                {locked ? (
                  <>
                    <span
                      style={{
                        fontSize: `${letterFontPx}px`,
                        color: isRecentAi
                          ? 'var(--lx-gold)'
                          : locked.owner === 'starter'
                            ? 'var(--lx-text-secondary)'
                            : 'var(--lx-text)',
                      }}
                      className="leading-none tracking-tight animate-tile-pop"
                    >
                      {locked.letter}
                    </span>
                    {isDoubleWord && (
                      <span
                        style={{ color: '#B45309' }}
                        className="pointer-events-none absolute bottom-[1px] right-[2px] text-[6.5px] font-black leading-none opacity-80"
                      >
                        ×2
                      </span>
                    )}
                  </>
                ) : pending ? (
                  <span
                    style={{
                      fontSize: `${letterFontPx}px`,
                      color: 'var(--lx-tile-text)',
                    }}
                    className="leading-none tracking-tight animate-tile-pop"
                  >
                    {pending.letter}
                  </span>
                ) : pencilLetter ? (
                  <>
                    <span
                      style={{
                        fontSize: `${Math.max(12, Math.round(letterFontPx * 0.72))}px`,
                        color: '#64748B',
                      }}
                      className="leading-none font-bold italic opacity-80 pointer-events-none"
                    >
                      {pencilLetter}
                    </span>
                    {(isDoubleWord || isBonus) && (
                      <span
                        style={{ color: '#B45309' }}
                        className="pointer-events-none absolute bottom-[1px] right-[2px] text-[6.5px] font-black leading-none"
                      >
                        {isDoubleWord ? '×2' : '★'}
                      </span>
                    )}
                  </>
                ) : null}

                {isRecentScored && (
                  <span
                    style={{
                      backgroundColor: isBonus ? 'var(--lx-gold)' : 'var(--lx-accent)',
                    }}
                    className="pointer-events-none absolute -top-1.5 -right-1.5 px-1 py-[1px] rounded-[5px] text-white text-[8.5px] font-black leading-none shadow-sm animate-chip-float z-20"
                  >
                    {isBonus ? '+4' : '+1'}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Unclipped overlay inside the 3D frame for floating word score pills & tutorial pointing hand */}
        {(scoringWordBadge || tutorialTargetKey) && (
          <div className="pointer-events-none absolute inset-0 z-30">
            {scoringWordBadge && (() => {
              const parts = scoringWordBadge.cellKey.split(',').map(Number);
              if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return null;
              const [r, c] = parts;
              const leftPx = 5 + innerPad + c * (cellSize + gap) + cellSize / 2;
              const topPx = Math.max(4, 5 + innerPad + r * (cellSize + gap) - 6);
              return (
                <div
                  key={scoringWordBadge.id}
                  style={{
                    left: `${leftPx}px`,
                    top: `${topPx}px`,
                    backgroundColor: scoringWordBadge.isDouble ? '#D97706' : '#15734E',
                    border: '1.5px solid #FFFDF7',
                  }}
                  className="absolute px-2 py-0.5 rounded-full text-white text-[12px] font-black leading-none shadow-lg whitespace-nowrap animate-word-badge-pop"
                >
                  {scoringWordBadge.label}
                </div>
              );
            })()}

            {tutorialShowHand && tutorialTargetKey && !lockedCells[tutorialTargetKey] && !pendingMap[tutorialTargetKey] && (() => {
              const parts = tutorialTargetKey.split(',').map(Number);
              if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return null;
              const [r, c] = parts;
              const leftPx =
                5 + innerPad + c * (cellSize + gap) + cellSize * (c === cols - 1 ? 0.36 : 0.56);
              const topPx = 5 + innerPad + r * (cellSize + gap) + cellSize * 0.58;
              return (
                <div
                  style={{ left: `${leftPx}px`, top: `${topPx}px` }}
                  className="absolute animate-hand-nudge"
                >
                  <PointerHandIcon className="w-8 h-8" />
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
