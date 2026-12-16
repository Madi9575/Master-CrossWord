import React from 'react';
import { Star } from 'lucide-react';
import type { ArrowDirection, PuzzleWord } from '../data/puzzles';
import type { BoardModel, LockedCell, Tile } from '../engine/gameLogic';

interface CrosswordBoardProps {
  board: BoardModel;
  bonusCellKeys: string[];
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
          className="pointer-events-none absolute right-[0.5px] top-1/2 -translate-y-1/2 w-[5px] h-[9px] z-10"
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
          className="pointer-events-none absolute bottom-[0.5px] left-1/2 -translate-x-1/2 w-[9px] h-[5px] z-10"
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
          className="pointer-events-none absolute bottom-[1px] right-[1.5px] w-2.5 h-2.5 z-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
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
          className="pointer-events-none absolute bottom-[1px] right-[1px] w-2.5 h-2.5 z-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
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
          className="pointer-events-none absolute top-[1px] right-[1.5px] w-2.5 h-2.5 z-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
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
          className="pointer-events-none absolute bottom-[1px] left-[1.5px] w-2.5 h-2.5 z-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 3H5v6M2.8 7L5 9.2 7.2 7" />
        </svg>
      );
  }
}

export const CrosswordBoard: React.FC<CrosswordBoardProps> = ({
  board,
  bonusCellKeys,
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
  const bonusSet = new Set(bonusCellKeys);

  const maxWidthPx = rows >= 10 ? 375 : rows === 9 ? 360 : 340;

  const letterSizeClass =
    cols <= 6
      ? 'text-[22px] sm:text-[24px]'
      : cols === 7
        ? 'text-[19px] sm:text-[22px]'
        : 'text-[17px] sm:text-[20px]';

  const clueTextClass =
    cols <= 6
      ? 'text-[7.8px] sm:text-[8.8px] leading-[1.06]'
      : cols === 7
        ? 'text-[7px] sm:text-[8px] leading-[1.04]'
        : 'text-[6.2px] sm:text-[7.2px] leading-[1.02]';

  const splitTextClass =
    cols <= 6
      ? 'text-[6.2px] sm:text-[7px] leading-[1.02]'
      : cols === 7
        ? 'text-[5.7px] sm:text-[6.5px] leading-[1]'
        : 'text-[5.2px] sm:text-[6px] leading-[0.98]';

  return (
    <div className="w-full mx-auto px-2 flex justify-center">
      <div
        className="w-full rounded-[10px] overflow-hidden"
        style={{
          maxWidth: `${maxWidthPx}px`,
          aspectRatio: `${cols} / ${rows}`,
          backgroundColor: 'var(--lx-grid-line)',
          border: '1px solid var(--lx-grid-frame)',
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          gap: '1px',
        }}
      >
        {grid.flat().map((cell) => {
          if (cell.kind === 'block') {
            return <div key={cell.key} style={{ backgroundColor: 'var(--lx-clue-bg)' }} />;
          }

          if (cell.kind === 'clue') {
            const isSplit = cell.clues.length === 2;
            return (
              <div
                key={cell.key}
                className="relative flex flex-col overflow-visible"
                style={{ backgroundColor: 'var(--lx-clue-bg)' }}
              >
                {cell.clues.map((clueWord, idx) => {
                  const isActive = activeWordId === clueWord.id;
                  const isDone = completedSet.has(clueWord.id);
                  const hasImg = Boolean(clueWord.illustration);

                  return (
                    <button
                      key={clueWord.id}
                      type="button"
                      onClick={() => onSelectClue(clueWord)}
                      aria-label={`Indice : ${clueWord.clue}`}
                      style={{
                        backgroundColor: isActive
                          ? 'var(--lx-clue-active)'
                          : isDone
                            ? 'var(--lx-clue-done)'
                            : 'var(--lx-clue-bg)',
                        color: 'var(--lx-clue-text)',
                        borderTop: isSplit && idx === 1 ? '1px solid var(--lx-grid-line)' : undefined,
                        boxShadow: isActive ? 'inset 0 0 0 1.5px var(--lx-accent)' : undefined,
                      }}
                      className={`relative flex-1 w-full flex flex-col items-center justify-center p-[1.5px] text-center transition-colors cursor-pointer select-none overflow-visible ${
                        isActive ? 'z-[4]' : ''
                      } ${isDone ? 'opacity-60' : ''}`}
                    >
                      {hasImg ? (
                        <div className="relative w-full h-full flex items-center justify-center">
                          <img
                            src={clueWord.illustration}
                            alt={clueWord.clue}
                            draggable={false}
                            className={`object-contain pointer-events-none select-none ${
                              isSplit ? 'h-[85%] max-w-[76%]' : 'w-[80%] h-[80%]'
                            }`}
                          />
                          {clueWord.clueOverlay && (
                            <span
                              style={{
                                backgroundColor: 'var(--lx-clue-bg)',
                                color: 'var(--lx-clue-text)',
                              }}
                              className="pointer-events-none absolute top-[1px] left-[2px] px-[2px] rounded-[2px] font-extrabold text-[7.5px] sm:text-[8.5px] leading-none tracking-tight opacity-95"
                            >
                              {clueWord.clueOverlay}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span
                          className={`font-bold uppercase tracking-[-0.02em] break-words line-clamp-3 px-[1px] ${
                            isSplit ? splitTextClass : clueTextClass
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
          const isBonus = bonusSet.has(cell.key);

          let cellBg = 'var(--lx-cell-bg)';
          let cellShadow: string | undefined;

          if (isWrong) {
            cellBg = '#FEE2E2';
            cellShadow = 'inset 0 0 0 1.5px #DC2626';
          } else if (isAiTarget && !locked) {
            cellBg = 'var(--lx-gold-soft)';
            cellShadow = 'inset 0 0 0 2px var(--lx-gold)';
          } else if (pending) {
            cellBg = undefined as unknown as string;
          } else if (isHovered) {
            cellBg = 'var(--lx-cell-focus)';
            cellShadow = 'inset 0 0 0 2px var(--lx-accent)';
          } else if (isFocused && !locked) {
            cellBg = 'var(--lx-cell-focus)';
            cellShadow = 'inset 0 0 0 2px var(--lx-accent)';
          } else if (isBonus && !locked) {
            cellBg = 'var(--lx-cell-bonus)';
          } else if (isInActiveWord) {
            cellBg = 'var(--lx-cell-word)';
          }

          return (
            <div
              key={cell.key}
              data-cell-key={cell.key}
              onClick={() => onClickLetterCell(cell.key)}
              onPointerDown={(e) => {
                if (pending && !locked) {
                  onStartDragFromBoard(cell.key, pending, e);
                }
              }}
              style={{
                backgroundColor: pending ? undefined : cellBg,
                boxShadow: pending
                  ? undefined
                  : isHint && !locked
                    ? 'inset 0 0 0 2px var(--lx-accent)'
                    : cellShadow,
              }}
              className={`relative flex items-center justify-center font-bold transition-colors duration-150 select-none ${
                pending ? 'lx-cell-pending touch-none cursor-grab active:cursor-grabbing z-[3]' : ''
              } ${isDraggingOrigin ? 'opacity-25' : ''} ${isWrong ? 'animate-wrong-shake z-10' : ''} ${
                isFocused || isHovered || (isHint && !locked) ? 'z-[5]' : ''
              } ${isCeleb ? 'animate-word-glow z-10' : ''}`}
            >
              {/* Subtle Golden ★ Bonus Marker on strategic intersections */}
              {isBonus && !locked && !pending && (
                <div className="pointer-events-none flex flex-col items-center justify-center opacity-75">
                  <Star
                    style={{ color: 'var(--lx-gold)' }}
                    className="w-3 h-3 fill-current"
                  />
                  <span
                    style={{ color: 'var(--lx-gold)' }}
                    className="text-[7px] font-extrabold leading-none mt-[1px]"
                  >
                    +3
                  </span>
                </div>
              )}

              {locked ? (
                <span
                  style={{
                    color: isRecentAi
                      ? 'var(--lx-gold)'
                      : locked.owner === 'starter'
                        ? 'var(--lx-text-secondary)'
                        : 'var(--lx-text)',
                  }}
                  className={`${letterSizeClass} leading-none tracking-tight animate-tile-pop`}
                >
                  {locked.letter}
                </span>
              ) : pending ? (
                <span
                  style={{ color: 'var(--lx-tile-text)' }}
                  className={`${letterSizeClass} leading-none tracking-tight animate-tile-pop`}
                >
                  {pending.letter}
                </span>
              ) : null}

              {isRecentScored && (
                <span
                  style={{
                    backgroundColor: isBonus ? 'var(--lx-gold)' : 'var(--lx-accent)',
                  }}
                  className="pointer-events-none absolute -top-1.5 -right-1.5 px-1 py-[1px] rounded-[4px] text-white text-[8px] font-bold leading-none shadow-sm animate-chip-float z-20"
                >
                  {isBonus ? '+4' : '+1'}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
