import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Info, Infinity as InfinityIcon, Play, X } from 'lucide-react';
import { TOTAL_LEVELS } from '../data/chapters';
import type { PuzzleDefinition, PuzzleWord } from '../data/puzzles';
import {
  DIFFICULTY_MODES,
  buildBoardModel,
  computeAiMove,
  createNewGame,
  evaluatePlacements,
  exchangeRackWithBag,
  findBestHint,
  getStreakBonus,
  isSavedGameValidForBoard,
  refillRack,
  type DifficultyModeId,
  type GameMode,
  type LockedCell,
  type PlacementEntry,
  type SavedGameState,
  type Tile,
  type TurnScoreBreakdown,
} from '../engine/gameLogic';
import {
  playBonusMagic,
  playCorrect,
  playGrandVictoryFanfare,
  playHint,
  playOpponentPlace,
  playPatienceChime,
  playPlace,
  playRecall,
  playTap,
  playVictoryChant,
  playWordComplete,
  playWrong,
  stopAllSounds,
} from '../utils/sound';
import { deleteGameSave, loadGameSave, saveGameState, type UserSettings } from '../utils/storage';
import { fmt, getStrings, type UiStrings } from '../i18n/translations';
import { CrosswordBoard } from './CrosswordBoard';
import {
  ArrowGameIcon,
  CheckGameIcon,
  FlameGameIcon,
  HintGameIcon,
  RecallGameIcon,
  SettingsGameIcon,
  StarGameIcon,
  SwapGameIcon,
  WordGameIcon,
} from './GameIcons';
import { PatienceModal, VictoryModal, type RewardKind } from './Modals';

interface GameScreenProps {
  puzzle: PuzzleDefinition;
  mode: GameMode;
  difficultyMode: DifficultyModeId;
  isDaily: boolean;
  dailyDateKey?: string;
  campaignLevel?: number;
  consecutiveWins: number;
  totalXpBefore: number;
  doublePointsActive: boolean;
  noPenaltyActive: boolean;
  extraBonusCells: number;
  settings: UserSettings;
  onConsumeHint: () => void;
  onConsumeShuffle: () => void;
  onConsumeWordReveal: () => void;
  onRequestRewardGate: (kind: RewardKind, onGranted: () => void) => void;
  onWordsLearned: (words: PuzzleWord[]) => void;
  onOpenSettings: () => void;
  onFinishGame: (result: {
    puzzleId: string;
    isDaily: boolean;
    dailyDateKey?: string;
    campaignLevel?: number;
    playerScore: number;
    aiScore: number;
    won: boolean;
    isDraw: boolean;
    canUnlockNext: boolean;
    earnedStars: number;
    wordsCompletedByPlayer: number;
    lettersPlacedByPlayer: number;
    bonusCellsHit: number;
    fullRacks: number;
    bestPrecisionStreak: number;
    xpEarned: number;
    coinsEarned: number;
  }) => void;
  onNextPuzzle: () => void;
  onBackHome: () => void;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

interface DragState {
  tile: Tile;
  source: 'rack' | 'board';
  fromCellKey?: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isTouch: boolean;
  active: boolean;
}

interface FeedbackPill {
  id: number;
  text: string;
  tone: 'accent' | 'gold' | 'rose';
}

interface CandyComboBanner {
  id: number;
  word: string;
  subtitle: string;
  tier: 1 | 2 | 3 | 4 | 5;
}

interface FlyingPointOrb {
  id: string;
  label: string;
  isPenalty: boolean;
  isAi: boolean;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  inFlight: boolean;
}

interface FlyingAiTile {
  id: string;
  letter: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  size: number;
  inFlight: boolean;
}

function buildBreakdownReceipt(b: TurnScoreBreakdown, t: UiStrings): string {
  const parts: string[] = [];
  if (b.letterPoints > 0) parts.push(`${b.correctCount}${t.letterShort} +${b.letterPoints}`);
  for (const w of b.completedWords) {
    parts.push(`${w.word} +${w.word.length}`);
  }
  if (b.bonusCellPoints > 0) parts.push(`★ +${b.bonusCellPoints}`);
  if (b.fullRackBonus > 0) parts.push(`${t.fullRackShort} +${b.fullRackBonus}`);
  if (b.streakBonus > 0) parts.push(`🔥 +${b.streakBonus}`);
  let line = parts.join(' · ');
  if (b.doubleBoostApplied && line) {
    line = `(${line}) ×2`;
  }
  if (b.wrongPenalty > 0) {
    line = line ? `${line} · −${b.wrongPenalty}` : `−${b.wrongPenalty}`;
  }
  const sign = b.totalPoints >= 0 ? '+' : '−';
  const total = `${sign}${Math.abs(b.totalPoints)} pts`;
  return line ? `${total}  (${line})` : total;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  puzzle,
  mode,
  difficultyMode,
  isDaily,
  dailyDateKey,
  campaignLevel,
  consecutiveWins,
  totalXpBefore,
  doublePointsActive,
  noPenaltyActive,
  extraBonusCells,
  settings,
  onConsumeHint,
  onConsumeShuffle,
  onConsumeWordReveal,
  onRequestRewardGate,
  onWordsLearned,
  onOpenSettings,
  onFinishGame,
  onNextPuzzle,
  onBackHome,
  onRegisterBackHandler,
}) => {
  const t = getStrings(settings.language);
  const board = useMemo(() => buildBoardModel(puzzle), [puzzle]);
  const diffConfig = DIFFICULTY_MODES[difficultyMode];
  const localizedDiff = t.difficultyModes[difficultyMode];
  const saveKey = `${puzzle.id}_${mode}_${difficultyMode}_${settings.language}`;

  const [matchDouble, setMatchDouble] = useState(doublePointsActive);
  const [matchShield, setMatchShield] = useState(noPenaltyActive);

  const [game, setGame] = useState<SavedGameState>(() => {
    const saved = loadGameSave(saveKey);
    if (isSavedGameValidForBoard(saved, board)) {
      return {
        ...saved,
        bonusCellKeys: saved.bonusCellKeys ?? [],
        playerStreak: saved.playerStreak ?? 0,
      };
    }
    return createNewGame(board, mode, difficultyMode, isDaily, extraBonusCells);
  });

  const [bestMatchStreak, setBestMatchStreak] = useState(0);
  const [consecutiveWordsSolved, setConsecutiveWordsSolved] = useState(0);
  const [candyBanner, setCandyBanner] = useState<CandyComboBanner | null>(null);
  const [scorePopKey, setScorePopKey] = useState(0);
  const [aiScorePopKey, setAiScorePopKey] = useState(0);
  const [showPatienceModal, setShowPatienceModal] = useState(false);
  const [showCluePopover, setShowCluePopover] = useState(false);
  const [showScorePopover, setShowScorePopover] = useState(false);
  const [lastTurnBreakdown, setLastTurnBreakdown] = useState<TurnScoreBreakdown | null>(null);
  const [pendingMap, setPendingMap] = useState<Record<string, Tile>>({});
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [activeWordId, setActiveWordId] = useState<string | null>(() => puzzle.words[0]?.id ?? null);
  const [focusedCellKey, setFocusedCellKey] = useState<string | null>(null);

  const [hintCellKey, setHintCellKey] = useState<string | null>(null);
  const [wrongCellKeys, setWrongCellKeys] = useState<string[]>([]);
  const [celebratingCellKeys, setCelebratingCellKeys] = useState<string[]>([]);
  const [recentScoredKeys, setRecentScoredKeys] = useState<string[]>([]);
  const [recentAiTurnKeys, setRecentAiTurnKeys] = useState<string[]>([]);
  const [aiTargetCellKey, setAiTargetCellKey] = useState<string | null>(null);
  const [flyingAiTile, setFlyingAiTile] = useState<FlyingAiTile | null>(null);
  const [flyingOrbs, setFlyingOrbs] = useState<FlyingPointOrb[]>([]);
  const [displayPlayerScore, setDisplayPlayerScore] = useState(game.playerScore);
  const [displayAiScore, setDisplayAiScore] = useState(game.aiScore);
  const [feedback, setFeedback] = useState<FeedbackPill | null>(null);
  const [aiThinking, setAiThinking] = useState(false);

  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverCellKey, setHoverCellKey] = useState<string | null>(null);
  const suppressNextClickRef = useRef(false);
  const finishedReportedRef = useRef(false);
  const submittingRef = useRef(false);
  const aiTimersRef = useRef<number[]>([]);
  const playerBadgeRef = useRef<HTMLButtonElement | null>(null);
  const aiBadgeRef = useRef<HTMLSpanElement | null>(null);
  const boardStageRef = useRef<HTMLElement | null>(null);

  // Compute exact integer cell size so the board fits the viewport with 0px overflow on every screen!
  const [cellSize, setCellSize] = useState<number>(() => {
    const vh = typeof window !== 'undefined' ? window.innerHeight : 780;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 380;
    const estH = Math.max(160, vh - 318);
    const estW = Math.max(200, Math.min(vw - 16, 420));
    const cw = Math.floor((estW - 18 - (puzzle.cols + 1) * 2) / puzzle.cols);
    const ch = Math.floor((estH - 22 - (puzzle.rows + 1) * 2) / puzzle.rows);
    return Math.max(22, Math.min(58, cw, ch));
  });

  useLayoutEffect(() => {
    const el = boardStageRef.current;
    if (!el) return;

    const recalc = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const availW = Math.min(rect.width - 12, 424);
      const availH = rect.height - 10;
      const frameOverheadX = 18; // 5px pad * 2 + 2px border * 2 + margin
      const frameOverheadY = 22; // 5px pad * 2 + 2px border * 2 + 3D bottom shadow
      const gapsX = (puzzle.cols + 1) * 2;
      const gapsY = (puzzle.rows + 1) * 2;
      const cw = Math.floor((availW - frameOverheadX - gapsX) / puzzle.cols);
      const ch = Math.floor((availH - frameOverheadY - gapsY) / puzzle.rows);
      const next = Math.max(22, Math.min(58, cw, ch));
      setCellSize((prev) => (prev === next ? prev : next));
    };

    recalc();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(recalc);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', recalc);
    return () => window.removeEventListener('resize', recalc);
  }, [puzzle.cols, puzzle.rows]);

  // Smooth digit-by-digit rolling score counter (both + and - deductions)
  useEffect(() => {
    if (displayPlayerScore === game.playerScore) return;
    const diff = game.playerScore - displayPlayerScore;
    const step = Math.abs(diff) > 18 ? Math.sign(diff) * 2 : Math.sign(diff);
    const delay = Math.abs(diff) > 10 ? 26 : 48;
    const timer = window.setTimeout(() => setDisplayPlayerScore((s) => s + step), delay);
    return () => window.clearTimeout(timer);
  }, [displayPlayerScore, game.playerScore]);

  useEffect(() => {
    if (displayAiScore === game.aiScore) return;
    const diff = game.aiScore - displayAiScore;
    const step = Math.abs(diff) > 18 ? Math.sign(diff) * 2 : Math.sign(diff);
    const delay = Math.abs(diff) > 10 ? 26 : 48;
    const timer = window.setTimeout(() => setDisplayAiScore((s) => s + step), delay);
    return () => window.clearTimeout(timer);
  }, [displayAiScore, game.aiScore]);

  // Launch smooth flying point orbs from exact board squares straight into Player or AI score badge
  const launchPointOrbs = useCallback(
    (items: { cellKey: string; label: string; isPenalty?: boolean }[], target: 'player' | 'ai') => {
      const targetEl = target === 'player' ? playerBadgeRef.current : aiBadgeRef.current;
      const destRect = targetEl?.getBoundingClientRect();
      if (!destRect || items.length === 0) return;

      const toX = destRect.left + destRect.width / 2 - 18;
      const toY = destRect.top + destRect.height / 2 - 12;

      items.forEach((item, idx) => {
        const cellEl = document.querySelector(`[data-cell-key="${item.cellKey}"]`) as HTMLElement | null;
        if (!cellEl) return;
        const r = cellEl.getBoundingClientRect();
        const fromX = r.left + r.width / 2 - 18;
        const fromY = r.top + r.height / 2 - 12;
        const id = `orb-${Date.now()}-${idx}-${Math.random()}`;

        window.setTimeout(() => {
          setFlyingOrbs((prev) => [
            ...prev,
            {
              id,
              label: item.label,
              isPenalty: Boolean(item.isPenalty),
              isAi: target === 'ai',
              fromX,
              fromY,
              toX,
              toY,
              inFlight: false,
            },
          ]);

          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              setFlyingOrbs((prev) => prev.map((o) => (o.id === id ? { ...o, inFlight: true } : o)));
            });
          });

          window.setTimeout(() => {
            setFlyingOrbs((prev) => prev.filter((o) => o.id !== id));
          }, 680);
        }, idx * 80);
      });
    },
    []
  );

  // Reset cleanly only when puzzle/mode/difficulty/language changes (preserving extraBonusCells on initial mount!)
  const isFirstMountRef = useRef(true);
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    aiTimersRef.current.forEach((id) => window.clearTimeout(id));
    aiTimersRef.current = [];
    submittingRef.current = false;
    setMatchDouble(doublePointsActive);
    setMatchShield(noPenaltyActive);

    const saved = loadGameSave(saveKey);
    const nextGame: SavedGameState = isSavedGameValidForBoard(saved, board)
      ? {
          ...saved,
          bonusCellKeys: saved.bonusCellKeys ?? [],
          playerStreak: saved.playerStreak ?? 0,
        }
      : createNewGame(board, mode, difficultyMode, isDaily, extraBonusCells);

    setGame(nextGame);
    setDisplayPlayerScore(nextGame.playerScore);
    setDisplayAiScore(nextGame.aiScore);
    setBestMatchStreak(0);
    setConsecutiveWordsSolved(0);
    setCandyBanner(null);
    setShowPatienceModal(false);
    setShowCluePopover(false);
    setShowScorePopover(false);
    setLastTurnBreakdown(null);
    setPendingMap({});
    setSelectedTileId(null);
    setActiveWordId(puzzle.words[0]?.id ?? null);
    setFocusedCellKey(null);
    setHintCellKey(null);
    setWrongCellKeys([]);
    setCelebratingCellKeys([]);
    setRecentScoredKeys([]);
    setRecentAiTurnKeys([]);
    setFeedback(null);
    setAiThinking(false);
    finishedReportedRef.current = false;
  }, [board, puzzle, mode, difficultyMode, isDaily, saveKey, doublePointsActive, noPenaltyActive, extraBonusCells]);

  useEffect(() => {
    submittingRef.current = false;
    if (game.finished) {
      deleteGameSave(saveKey);
    } else {
      saveGameState(saveKey, { ...game, updatedAt: Date.now() });
    }
  }, [game, saveKey]);

  const starTarget3 = useMemo(
    () => Math.max(24, Math.round(board.letterCells.length * 1.15)),
    [board.letterCells.length]
  );
  const starProgressPct = Math.min(100, Math.round((game.playerScore / starTarget3) * 100));
  const earnedStars =
    game.playerScore >= starTarget3
      ? 3
      : game.playerScore >= Math.round(starTarget3 * 0.65)
        ? 2
        : game.playerScore >= Math.round(starTarget3 * 0.3)
          ? 1
          : 0;

  const isVictory = game.mode === 'solo' || game.playerScore > game.aiScore;
  const isDraw = game.mode === 'duel' && game.playerScore === game.aiScore;
  // Finishing any grid (Solo or Duel, even on a loss) unlocks the next level; wins & stars grant bonus rewards.
  const canUnlockNext = true;

  useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (showPatienceModal) {
        setShowPatienceModal(false);
        return true;
      }
      if (showCluePopover) {
        setShowCluePopover(false);
        return true;
      }
      if (showScorePopover) {
        setShowScorePopover(false);
        return true;
      }
      playTap();
      onBackHome();
      return true;
    });
    return () => onRegisterBackHandler(null);
  }, [onBackHome, onRegisterBackHandler, showCluePopover, showPatienceModal, showScorePopover]);

  const xpEarned = useMemo(() => {
    const base = Math.max(25, game.playerScore);
    const tierMult = diffConfig.tier === 'Expert' ? 1.5 : diffConfig.tier === 'Difficile' ? 1.25 : 1;
    return Math.round((base + (isVictory ? 35 : isDraw ? 25 : 15)) * tierMult);
  }, [diffConfig.tier, game.playerScore, isDraw, isVictory]);

  const coinsEarned = useMemo(() => {
    let c = game.mode === 'solo' ? 25 : isVictory ? 40 : isDraw ? 24 : 12;
    if (isDaily) c += 50;
    if (earnedStars >= 3) c += 15;
    if (settings.isSubscribed) c = Math.round(c * 1.5);
    return c;
  }, [earnedStars, game.mode, isDaily, isDraw, isVictory, settings.isSubscribed]);

  useEffect(() => {
    if (game.finished && !finishedReportedRef.current) {
      finishedReportedRef.current = true;
      const lettersPlacedByPlayer = Object.values(game.lockedCells).filter((c) => c.owner === 'player').length;
      const bonusCellsHit = (game.bonusCellKeys ?? []).filter(
        (k) => game.lockedCells[k]?.owner === 'player'
      ).length;

      onFinishGame({
        puzzleId: puzzle.id,
        isDaily,
        dailyDateKey,
        campaignLevel,
        playerScore: game.playerScore,
        aiScore: game.aiScore,
        won: isVictory,
        isDraw,
        canUnlockNext,
        earnedStars,
        wordsCompletedByPlayer: game.playerWordsCompleted,
        lettersPlacedByPlayer,
        bonusCellsHit,
        fullRacks: game.playerFullRacks,
        bestPrecisionStreak: bestMatchStreak,
        xpEarned,
        coinsEarned,
      });

      if (isVictory || isDraw || isDaily) {
        playGrandVictoryFanfare(isDaily || (isVictory && consecutiveWins + 1 >= 2));
        const bouquetColors = ['#F97316', '#F43F5E', '#FBBF24', '#1D6F5A', '#45B08E', '#EC4899'];
        confetti({
          particleCount: 90,
          spread: 85,
          origin: { y: 0.56 },
          colors: bouquetColors,
        });
        window.setTimeout(() => {
          confetti({
            particleCount: 50,
            angle: 60,
            spread: 60,
            origin: { x: 0.08, y: 0.65 },
            colors: bouquetColors,
          });
          confetti({
            particleCount: 50,
            angle: 120,
            spread: 60,
            origin: { x: 0.92, y: 0.65 },
            colors: bouquetColors,
          });
        }, 260);
      }
    }
  }, [
    bestMatchStreak,
    campaignLevel,
    canUnlockNext,
    coinsEarned,
    consecutiveWins,
    dailyDateKey,
    earnedStars,
    game.aiScore,
    game.bonusCellKeys,
    game.finished,
    game.lockedCells,
    game.playerFullRacks,
    game.playerScore,
    game.playerWordsCompleted,
    isDaily,
    isDraw,
    isVictory,
    onFinishGame,
    puzzle.id,
    xpEarned,
  ]);

  useEffect(() => {
    stopAllSounds();
    return () => {
      stopAllSounds();
      aiTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const placedTileIds = useMemo(
    () => new Set(Object.values(pendingMap).map((tile) => tile.id)),
    [pendingMap]
  );

  const pendingCount = Object.keys(pendingMap).length;
  const isPlayerTurn = game.turn === 'player' && !game.finished && !aiThinking;
  const activeWord = activeWordId ? board.wordMap[activeWordId] ?? null : null;
  const totalWords = useMemo(
    () => puzzle.words.filter((w) => w.word.length >= 2).length,
    [puzzle.words]
  );
  const currentStreakBonus = getStreakBonus(game.playerStreak);

  // Live visual word pattern slots for the active word (strictly single line, never wraps!)
  const activeWordSlots = useMemo(() => {
    if (!activeWord) return [];
    const keys = board.wordCells[activeWord.id] ?? [];
    return keys.map((k) => {
      const locked = game.lockedCells[k];
      const pend = pendingMap[k];
      return {
        key: k,
        letter: locked?.letter ?? pend?.letter ?? '',
        isPending: Boolean(!locked && pend),
        isFocused: focusedCellKey === k,
      };
    });
  }, [activeWord, board.wordCells, focusedCellKey, game.lockedCells, pendingMap]);

  const showCandyBanner = useCallback(
    (banner: Omit<CandyComboBanner, 'id'>) => {
      if (!settings.animatedReactions) return;
      setCandyBanner({ ...banner, id: Date.now() + Math.random() });
    },
    [settings.animatedReactions]
  );

  useEffect(() => {
    if (!candyBanner) return;
    const timer = window.setTimeout(() => setCandyBanner(null), 1850);
    return () => window.clearTimeout(timer);
  }, [candyBanner]);

  const showFeedback = useCallback(
    (text: string, tone: FeedbackPill['tone'] = 'accent') => {
      if (!settings.animatedReactions && tone !== 'rose') return;
      setFeedback({ id: Date.now() + Math.random(), text, tone });
    },
    [settings.animatedReactions]
  );

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 2600);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const findNextEmptyInWord = useCallback(
    (wordId: string | null, afterKey: string | null, nextPending: Record<string, Tile>) => {
      if (!wordId) return null;
      const keys = board.wordCells[wordId] ?? [];
      const startIdx = afterKey ? keys.indexOf(afterKey) : -1;
      for (let i = startIdx + 1; i < keys.length; i++) {
        const k = keys[i];
        if (!game.lockedCells[k] && !nextPending[k]) return k;
      }
      for (let i = 0; i <= startIdx; i++) {
        const k = keys[i];
        if (!game.lockedCells[k] && !nextPending[k]) return k;
      }
      return null;
    },
    [board.wordCells, game.lockedCells]
  );

  const placeTileOnCell = useCallback(
    (tile: Tile, targetKey: string, fromBoardKey?: string) => {
      if (!isPlayerTurn) return;
      if (game.lockedCells[targetKey]) return;

      setPendingMap((prev) => {
        const next = { ...prev };
        if (fromBoardKey && next[fromBoardKey]?.id === tile.id) {
          delete next[fromBoardKey];
        } else {
          for (const [k, existing] of Object.entries(next)) {
            if (existing.id === tile.id) delete next[k];
          }
        }
        const displaced = next[targetKey];
        if (displaced && fromBoardKey && fromBoardKey !== targetKey) {
          next[fromBoardKey] = displaced;
        }
        next[targetKey] = tile;

        const nextFocus = findNextEmptyInWord(activeWordId, targetKey, next);
        setFocusedCellKey(nextFocus);
        return next;
      });

      setSelectedTileId(null);
      setHintCellKey((prev) => (prev === targetKey ? null : prev));
      playPlace(pendingCount);
    },
    [activeWordId, findNextEmptyInWord, game.lockedCells, isPlayerTurn, pendingCount]
  );

  const handleSelectClue = useCallback(
    (word: PuzzleWord) => {
      playTap();
      setActiveWordId(word.id);
      setShowCluePopover(false);
      setShowScorePopover(false);
      const firstEmpty = (board.wordCells[word.id] ?? []).find(
        (k) => !game.lockedCells[k] && !pendingMap[k]
      );
      setFocusedCellKey(firstEmpty ?? null);
    },
    [board.wordCells, game.lockedCells, pendingMap]
  );

  const handleCycleClue = useCallback(
    (delta: number) => {
      const idx = puzzle.words.findIndex((w) => w.id === activeWordId);
      const nextIdx = ((idx === -1 ? 0 : idx) + delta + puzzle.words.length) % puzzle.words.length;
      handleSelectClue(puzzle.words[nextIdx]);
    },
    [activeWordId, handleSelectClue, puzzle.words]
  );

  const handleClickLetterCell = useCallback(
    (key: string) => {
      if (suppressNextClickRef.current) {
        suppressNextClickRef.current = false;
        return;
      }
      setShowCluePopover(false);
      setShowScorePopover(false);

      const cell = board.letterCells.find((c) => c.key === key);
      if (!cell) return;

      if (cell.wordIds.length > 0) {
        if (activeWordId && cell.wordIds.includes(activeWordId) && focusedCellKey === key && cell.wordIds.length > 1) {
          const other = cell.wordIds.find((id) => id !== activeWordId)!;
          setActiveWordId(other);
        } else if (!activeWordId || !cell.wordIds.includes(activeWordId)) {
          const uncompleted = cell.wordIds.find((id) => !game.completedWordIds.includes(id));
          setActiveWordId(uncompleted ?? cell.wordIds[0]);
        }
      }

      if (!isPlayerTurn) return;

      if (game.lockedCells[key]) {
        playTap();
        setFocusedCellKey(null);
        return;
      }

      if (pendingMap[key] && !selectedTileId) {
        playRecall();
        setPendingMap((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        setFocusedCellKey(key);
        return;
      }

      if (selectedTileId) {
        const tile = game.playerRack.find((tk) => tk.id === selectedTileId);
        if (tile) {
          placeTileOnCell(tile, key);
          return;
        }
      }

      playTap();
      setFocusedCellKey(key);
    },
    [
      activeWordId,
      board.letterCells,
      focusedCellKey,
      game.completedWordIds,
      game.lockedCells,
      game.playerRack,
      isPlayerTurn,
      pendingMap,
      placeTileOnCell,
      selectedTileId,
    ]
  );

  const handleClickRackTile = useCallback(
    (tile: Tile) => {
      if (suppressNextClickRef.current) {
        suppressNextClickRef.current = false;
        return;
      }
      if (!isPlayerTurn) return;
      if (placedTileIds.has(tile.id)) return;
      setShowCluePopover(false);
      setShowScorePopover(false);

      if (focusedCellKey && !game.lockedCells[focusedCellKey] && !pendingMap[focusedCellKey]) {
        placeTileOnCell(tile, focusedCellKey);
        return;
      }

      playTap();
      setSelectedTileId((prev) => (prev === tile.id ? null : tile.id));
    },
    [focusedCellKey, game.lockedCells, isPlayerTurn, pendingMap, placedTileIds, placeTileOnCell]
  );

  const startDrag = useCallback(
    (tile: Tile, source: 'rack' | 'board', e: React.PointerEvent, fromCellKey?: string) => {
      if (!isPlayerTurn) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      setDrag({
        tile,
        source,
        fromCellKey,
        startX: e.clientX,
        startY: e.clientY,
        x: e.clientX,
        y: e.clientY,
        isTouch: e.pointerType === 'touch',
        active: false,
      });
    },
    [isPlayerTurn]
  );

  useEffect(() => {
    if (!drag) return;

    const getTargetCellAt = (clientX: number, clientY: number, isTouch: boolean): string | null => {
      const probeY = isTouch ? clientY - 46 : clientY;
      const el = document.elementFromPoint(clientX, probeY);
      const cellEl = el?.closest?.('[data-cell-key]') as HTMLElement | null;
      const key = cellEl?.getAttribute('data-cell-key') ?? null;
      if (!key) return null;
      if (game.lockedCells[key]) return null;
      return key;
    };

    const handleMove = (e: PointerEvent) => {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const movedEnough = drag.active || Math.hypot(dx, dy) > 8;
      if (movedEnough) {
        e.preventDefault();
        setHoverCellKey(getTargetCellAt(e.clientX, e.clientY, drag.isTouch));
      }
      setDrag((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY, active: movedEnough } : null));
    };

    const handleUp = (e: PointerEvent) => {
      if (drag.active) {
        suppressNextClickRef.current = true;
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 60);

        const target = getTargetCellAt(e.clientX, e.clientY, drag.isTouch);
        if (target && target !== drag.fromCellKey) {
          placeTileOnCell(drag.tile, target, drag.fromCellKey);
        } else if (drag.source === 'board' && drag.fromCellKey && target !== drag.fromCellKey) {
          playRecall();
          setPendingMap((prev) => {
            const next = { ...prev };
            delete next[drag.fromCellKey!];
            return next;
          });
        }
      }
      setDrag(null);
      setHoverCellKey(null);
    };

    window.addEventListener('pointermove', handleMove, { passive: false });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [drag, game.lockedCells, placeTileOnCell]);

  /* ---------------- Boosters: Hint, Exchange, Full Word ---------------- */

  const executeHint = useCallback(() => {
    const hint = findBestHint(board, game.lockedCells, pendingMap, game.playerRack, activeWordId);
    if (!hint) return;
    playHint();
    setPendingMap((prev) => {
      const next = { ...prev };
      for (const [k, existing] of Object.entries(next)) {
        if (existing.id === hint.tile.id) delete next[k];
      }
      next[hint.cellKey] = hint.tile;
      return next;
    });
    setHintCellKey(hint.cellKey);
    const cell = board.letterCells.find((c) => c.key === hint.cellKey);
    if (cell && cell.wordIds.length > 0 && (!activeWordId || !cell.wordIds.includes(activeWordId))) {
      setActiveWordId(cell.wordIds[0]);
    }
    setSelectedTileId(null);
    showFeedback(fmt(t.hintPlaced, { letter: hint.tile.letter }), 'accent');
  }, [activeWordId, board, game.lockedCells, game.playerRack, pendingMap, showFeedback, t.hintPlaced]);

  const executeShuffle = useCallback(() => {
    playTap();
    setPendingMap({});
    setSelectedTileId(null);
    setGame((prev) => {
      const exchanged = exchangeRackWithBag(prev.playerRack, prev.bag);
      return { ...prev, playerRack: exchanged.rack, bag: exchanged.bag };
    });
    showFeedback(game.bag.length > 0 ? t.rackRenewed : t.lettersShuffled, 'accent');
  }, [game.bag.length, showFeedback, t.lettersShuffled, t.rackRenewed]);

  const executeWordReveal = useCallback(() => {
    const targetWord =
      (activeWordId && !game.completedWordIds.includes(activeWordId) && (board.wordMap[activeWordId]?.word.length ?? 0) >= 2
        ? board.wordMap[activeWordId]
        : null) ?? puzzle.words.find((w) => w.word.length >= 2 && !game.completedWordIds.includes(w.id));

    if (!targetWord) return;
    const missingKeys = (board.wordCells[targetWord.id] ?? []).filter((k) => !game.lockedCells[k]);
    if (missingKeys.length === 0) return;

    playWordComplete();
    setPendingMap({});
    setSelectedTileId(null);

    const nextLocked: Record<string, LockedCell> = { ...game.lockedCells };
    const nextPlayerRack = [...game.playerRack];
    const nextBag = [...game.bag];
    const nextAiRack = [...game.aiRack];

    const removeLetterFromPools = (ch: string) => {
      let idx = nextPlayerRack.findIndex((tk) => tk.letter === ch);
      if (idx !== -1) {
        nextPlayerRack.splice(idx, 1);
        return;
      }
      idx = nextBag.findIndex((tk) => tk.letter === ch);
      if (idx !== -1) {
        nextBag.splice(idx, 1);
        return;
      }
      idx = nextAiRack.findIndex((tk) => tk.letter === ch);
      if (idx !== -1) nextAiRack.splice(idx, 1);
    };

    for (const k of missingKeys) {
      const cell = board.letterCells.find((c) => c.key === k);
      if (!cell) continue;
      nextLocked[k] = { letter: cell.solution, owner: 'player' };
      removeLetterFromPools(cell.solution);
    }

    const refilledPlayer = refillRack(nextPlayerRack, nextBag, 5);

    const completedSet = new Set(game.completedWordIds);
    const newlyCompleted: PuzzleWord[] = [];
    for (const w of puzzle.words) {
      if (completedSet.has(w.id)) continue;
      if (w.word.length < 2) continue;
      if (board.wordCells[w.id].every((k) => Boolean(nextLocked[k]))) {
        completedSet.add(w.id);
        newlyCompleted.push(w);
      }
    }

    if (newlyCompleted.length > 0) {
      onWordsLearned(newlyCompleted.filter((w) => !w.isPartial));
    }

    const letterPts = missingKeys.length;
    const wordPts = newlyCompleted.reduce((s, w) => s + w.word.length, 0);
    const bonus = letterPts + wordPts;
    const isBoardFull = Object.keys(nextLocked).length >= board.letterCells.length;

    setLastTurnBreakdown({
      owner: 'player',
      correctCount: letterPts,
      wrongCount: 0,
      letterPoints: letterPts,
      wrongPenalty: 0,
      bonusCellCount: 0,
      bonusCellPoints: 0,
      completedWords: newlyCompleted,
      wordBonus: wordPts,
      streakCount: game.playerStreak,
      streakBonus: 0,
      streakMultiplier: 1,
      fullRackBonus: 0,
      subtotalPositive: bonus,
      doubleBoostApplied: false,
      totalPoints: bonus,
    });

    setCelebratingCellKeys(board.wordCells[targetWord.id]);
    window.setTimeout(() => setCelebratingCellKeys([]), 700);
    showFeedback(fmt(t.wordRevealed, { word: targetWord.word, pts: bonus }), 'accent');

    setGame((prev) => ({
      ...prev,
      lockedCells: nextLocked,
      completedWordIds: [...completedSet],
      playerRack: refilledPlayer.rack,
      aiRack: [],
      bag: refilledPlayer.bag,
      playerScore: prev.playerScore + bonus,
      playerWordsCompleted: prev.playerWordsCompleted + newlyCompleted.length,
      playerBestTurn: Math.max(prev.playerBestTurn, bonus),
      finished: isBoardFull,
      updatedAt: Date.now(),
    }));
  }, [activeWordId, board, game, onWordsLearned, puzzle.words, showFeedback, t.wordRevealed]);

  const handleHintButton = () => {
    if (!isPlayerTurn) return;
    if (settings.isSubscribed) return executeHint();
    if (settings.freeHints > 0) {
      onConsumeHint();
      return executeHint();
    }
    onRequestRewardGate('hint', () => executeHint());
  };

  const handleShuffleButton = () => {
    if (!isPlayerTurn) return;
    if (settings.isSubscribed) return executeShuffle();
    if (settings.freeShuffles > 0) {
      onConsumeShuffle();
      return executeShuffle();
    }
    onRequestRewardGate('shuffle', () => executeShuffle());
  };

  const handleWordRevealButton = () => {
    if (!isPlayerTurn) return;
    if (settings.isSubscribed) return executeWordReveal();
    if (settings.freeWordReveals > 0) {
      onConsumeWordReveal();
      return executeWordReveal();
    }
    onRequestRewardGate('word', () => executeWordReveal());
  };

  /* ---------------- Animated AI Turn ---------------- */

  const runAiTurn = useCallback(
    (stateBeforeAi: SavedGameState) => {
      if (stateBeforeAi.finished || stateBeforeAi.mode !== 'duel') return;
      const remainingEmpty = board.letterCells.length - Object.keys(stateBeforeAi.lockedCells).length;
      if (remainingEmpty <= 0) {
        setGame((prev) => ({ ...prev, finished: true, turn: 'player' }));
        return;
      }

      setAiThinking(true);
      const mergedBag = [...stateBeforeAi.bag, ...stateBeforeAi.aiRack];
      const aiMoves = computeAiMove(
        board,
        stateBeforeAi.lockedCells,
        stateBeforeAi.completedWordIds,
        mergedBag,
        stateBeforeAi.playerRack,
        stateBeforeAi.difficultyMode,
        stateBeforeAi.playerScore,
        stateBeforeAi.aiScore,
        stateBeforeAi.bonusCellKeys
      );

      if (aiMoves.length === 0) {
        setAiThinking(false);
        setGame((prev) => ({ ...prev, turn: 'player' }));
        return;
      }

      const startDelay = 2000;
      const flightMs = 420;
      const stepDelay = 640;
      const placedKeys: string[] = [];

      aiMoves.forEach((move, idx) => {
        const launchAt = startDelay + idx * stepDelay;

        const launchTimer = window.setTimeout(() => {
          setAiTargetCellKey(move.cellKey);
          const targetEl = document.querySelector(`[data-cell-key="${move.cellKey}"]`) as HTMLElement | null;
          const originRect = aiBadgeRef.current?.getBoundingClientRect();

          if (targetEl) {
            const targetRect = targetEl.getBoundingClientRect();
            const size = Math.max(24, Math.round(targetRect.width));
            const fromX = originRect
              ? originRect.left + originRect.width / 2 - size / 2
              : window.innerWidth * 0.65;
            const fromY = originRect ? originRect.top + originRect.height / 2 - size / 2 : 70;
            const toX = targetRect.left + (targetRect.width - size) / 2;
            const toY = targetRect.top + (targetRect.height - size) / 2;

            const fid = `${move.cellKey}-${idx}-${Date.now()}`;
            setFlyingAiTile({
              id: fid,
              letter: move.tile.letter,
              fromX,
              fromY,
              toX,
              toY,
              size,
              inFlight: false,
            });

            window.requestAnimationFrame(() => {
              window.requestAnimationFrame(() => {
                setFlyingAiTile((prev) => (prev && prev.id === fid ? { ...prev, inFlight: true } : prev));
              });
            });
          }
        }, launchAt);
        aiTimersRef.current.push(launchTimer);

        const landTimer = window.setTimeout(() => {
          playOpponentPlace();
          setFlyingAiTile(null);
          setAiTargetCellKey(null);
          placedKeys.push(move.cellKey);
          setRecentAiTurnKeys([...placedKeys]);
          setGame((prev) => ({
            ...prev,
            lockedCells: {
              ...prev.lockedCells,
              [move.cellKey]: { letter: move.tile.letter, owner: 'ai' },
            },
          }));
        }, launchAt + flightMs);
        aiTimersRef.current.push(landTimer);
      });

      const finishTimerId = window.setTimeout(() => {
        setFlyingAiTile(null);
        setAiTargetCellKey(null);
        const evalRes = evaluatePlacements(
          board,
          stateBeforeAi.lockedCells,
          stateBeforeAi.completedWordIds,
          aiMoves,
          'ai',
          5,
          stateBeforeAi.bonusCellKeys
        );

        const nextBag = [...mergedBag];
        const nextPlayerRack = [...stateBeforeAi.playerRack];
        for (const placed of evalRes.correct) {
          const ch = placed.tile.letter;
          const bIdx = nextBag.findIndex((tk) => tk.letter === ch);
          if (bIdx !== -1) {
            nextBag.splice(bIdx, 1);
          } else {
            const pIdx = nextPlayerRack.findIndex((tk) => tk.letter === ch);
            if (pIdx !== -1) nextPlayerRack.splice(pIdx, 1);
          }
        }
        const refilledPlayer = refillRack(nextPlayerRack, nextBag, 5);
        const isBoardFull = Object.keys(evalRes.nextLocked).length >= board.letterCells.length;

        if (evalRes.breakdown.completedWords.length > 0) {
          playWordComplete();
          const celebKeys = evalRes.breakdown.completedWords.flatMap((w) => board.wordCells[w.id]);
          setCelebratingCellKeys(celebKeys);
          window.setTimeout(() => setCelebratingCellKeys([]), 700);
        }

        const aiCfg = DIFFICULTY_MODES[stateBeforeAi.difficultyMode];
        setAiScorePopKey((k) => k + 1);
        const aiBonusSet = new Set(stateBeforeAi.bonusCellKeys ?? []);
        const aiOrbItems = evalRes.correct.map((c) => ({
          cellKey: c.cellKey,
          label: aiBonusSet.has(c.cellKey) ? '+4' : '+1',
        }));
        const lastAiKey = evalRes.correct[evalRes.correct.length - 1]?.cellKey;
        if (lastAiKey) {
          for (const w of evalRes.breakdown.completedWords) {
            aiOrbItems.push({ cellKey: lastAiKey, label: `+${w.word.length}` });
          }
          if (evalRes.breakdown.fullRackBonus > 0) {
            aiOrbItems.push({ cellKey: lastAiKey, label: `+${evalRes.breakdown.fullRackBonus}` });
          }
        }
        launchPointOrbs(aiOrbItems, 'ai');
        showFeedback(
          `${aiCfg.aiName} +${evalRes.breakdown.totalPoints} pts${
            evalRes.breakdown.fullRackBonus > 0
              ? ` · ${t.fullRack}`
              : evalRes.breakdown.bonusCellPoints > 0
                ? ' (★)'
                : ''
          }`,
          'gold'
        );

        const nextState: SavedGameState = {
          ...stateBeforeAi,
          lockedCells: evalRes.nextLocked,
          completedWordIds: evalRes.nextCompletedWordIds,
          playerRack: refilledPlayer.rack,
          aiRack: [],
          bag: refilledPlayer.bag,
          aiScore: stateBeforeAi.aiScore + evalRes.breakdown.totalPoints,
          turn: 'player',
          finished: isBoardFull,
          turnNumber: stateBeforeAi.turnNumber + 1,
          updatedAt: Date.now(),
        };

        setGame(nextState);
        setAiThinking(false);
      }, startDelay + (aiMoves.length - 1) * stepDelay + flightMs + 300);

      aiTimersRef.current.push(finishTimerId);
    },
    [board, launchPointOrbs, showFeedback, t.fullRack]
  );

  useEffect(() => {
    if (game.turn === 'ai' && !game.finished && !aiThinking && game.mode === 'duel') {
      runAiTurn(game);
    }
  }, [game, aiThinking, runAiTurn]);

  /* ---------------- Primary Submit / Pass ---------------- */

  const handleConfirmPass = () => {
    setShowPatienceModal(false);
    setRecentAiTurnKeys([]);
    setConsecutiveWordsSolved(0);
    setGame((prev) => ({
      ...prev,
      playerStreak: 0,
      turn: 'ai',
      turnNumber: prev.turnNumber + 1,
      updatedAt: Date.now(),
    }));
  };

  const handlePrimaryAction = () => {
    if (!isPlayerTurn || submittingRef.current) return;

    if (pendingCount === 0) {
      if (game.mode === 'duel') {
        playPatienceChime();
        setShowPatienceModal(true);
      }
      return;
    }

    submittingRef.current = true;
    setShowCluePopover(false);
    setShowScorePopover(false);

    const placements: PlacementEntry[] = Object.entries(pendingMap).map(([key, tile]) => ({
      cellKey: key,
      tile,
    }));

    const evalRes = evaluatePlacements(
      board,
      game.lockedCells,
      game.completedWordIds,
      placements,
      'player',
      game.playerRack.length,
      game.bonusCellKeys,
      game.playerStreak,
      matchDouble,
      matchShield
    );

    const b = evalRes.breakdown;
    setLastTurnBreakdown(b);
    setHintCellKey(null);
    setSelectedTileId(null);
    setRecentAiTurnKeys([]);

    if (evalRes.wrong.length > 0) {
      setWrongCellKeys(evalRes.wrong.map((w) => w.cellKey));
      window.setTimeout(() => setWrongCellKeys([]), 450);
    }

    setPendingMap({});

    // Launch smooth flying point orbs summing cleanly to the exact turn score
    const mult = b.doubleBoostApplied ? 2 : 1;
    const bonusSet = new Set(game.bonusCellKeys ?? []);
    const playerOrbs: { cellKey: string; label: string; isPenalty?: boolean }[] = [];
    for (const c of evalRes.correct) {
      const base = bonusSet.has(c.cellKey) ? 4 : 1;
      playerOrbs.push({ cellKey: c.cellKey, label: `+${base * mult}` });
    }
    const lastCorrectKey = evalRes.correct[evalRes.correct.length - 1]?.cellKey;
    if (lastCorrectKey) {
      for (const w of b.completedWords) {
        playerOrbs.push({ cellKey: lastCorrectKey, label: `+${w.word.length * mult}` });
      }
      if (b.fullRackBonus > 0) {
        playerOrbs.push({ cellKey: lastCorrectKey, label: `+${b.fullRackBonus * mult}` });
      }
      if (b.streakBonus > 0) {
        playerOrbs.push({ cellKey: lastCorrectKey, label: `🔥+${b.streakBonus * mult}` });
      }
    }
    for (const w of evalRes.wrong) {
      if (!matchShield) {
        playerOrbs.push({ cellKey: w.cellKey, label: '−1', isPenalty: true });
      }
    }
    launchPointOrbs(playerOrbs, 'player');

    const nextPlayerScore = Math.max(0, game.playerScore + b.totalPoints);

    if (evalRes.correct.length === 0) {
      playWrong();
      setScorePopKey((k) => k + 1);
      setConsecutiveWordsSolved(0);
      const missedWord = evalRes.wrong.length > 1 ? t.missedPlural : t.missedSingular;
      const penText = matchShield
        ? t.shieldBlocked
        : `−${b.wrongPenalty} pt${b.wrongPenalty > 1 ? 's' : ''} (${evalRes.wrong.length} ${missedWord})`;
      if (game.mode === 'duel') {
        showFeedback(`${penText} · ${fmt(t.aiTurnNote, { name: diffConfig.aiName })}`, 'rose');
        setGame((prev) => ({
          ...prev,
          playerScore: nextPlayerScore,
          playerStreak: 0,
          turn: 'ai',
          turnNumber: prev.turnNumber + 1,
          updatedAt: Date.now(),
        }));
      } else {
        setGame((prev) => ({ ...prev, playerScore: nextPlayerScore, playerStreak: 0, updatedAt: Date.now() }));
        showFeedback(penText, 'rose');
      }
      return;
    }

    setRecentScoredKeys(evalRes.correct.map((c) => c.cellKey));
    window.setTimeout(() => setRecentScoredKeys([]), 1900);

    const nextStreak = evalRes.wrong.length === 0 ? game.playerStreak + 1 : 0;
    setBestMatchStreak((best) => Math.max(best, nextStreak));

    const isBoardFull = Object.keys(evalRes.nextLocked).length >= board.letterCells.length;
    setScorePopKey((k) => k + 1);

    const realCompletedWords = b.completedWords.filter((w) => w.word.length >= 2);
    const hasFullRack = b.fullRackBonus > 0;

    if (realCompletedWords.length > 0 || hasFullRack) {
      const nextConsecutiveWords = consecutiveWordsSolved + realCompletedWords.length;
      setConsecutiveWordsSolved(nextConsecutiveWords);
      if (realCompletedWords.length > 0) {
        onWordsLearned(realCompletedWords.filter((w) => !w.isPartial));
        const celebKeys = realCompletedWords.flatMap((w) => board.wordCells[w.id]);
        setCelebratingCellKeys(celebKeys);
        window.setTimeout(() => setCelebratingCellKeys([]), 750);
      }

      if (!isBoardFull) {
        const comboRank =
          nextConsecutiveWords >= 5 || b.totalPoints >= 24
            ? 5
            : nextConsecutiveWords === 4 || (realCompletedWords.length >= 2 && hasFullRack)
              ? 4
              : nextConsecutiveWords === 3 || hasFullRack
                ? 3
                : nextConsecutiveWords >= 2 || realCompletedWords.length >= 2
                  ? 2
                  : 1;

        if (comboRank >= 2) {
          playVictoryChant();
          confetti({
            particleCount: comboRank >= 4 ? 60 : 34,
            spread: comboRank >= 4 ? 80 : 60,
            origin: { y: 0.52 },
            colors: ['#F59E0B', '#1D6F5A', '#45B08E', '#F97316', '#EC4899'],
          });
          const titles: Record<number, string> = {
            2: t.superb,
            3: t.brilliant,
            4: t.masterful,
            5: t.exceptional,
          };
          showCandyBanner({
            word: titles[comboRank],
            subtitle: t.keepGoing,
            tier: comboRank as 2 | 3 | 4 | 5,
          });
        } else {
          playWordComplete();
          showCandyBanner({
            word: t.goodJob,
            subtitle: `+${b.totalPoints} pts`,
            tier: 1,
          });
        }
      }
    } else {
      setConsecutiveWordsSolved(0);
      if (b.bonusCellPoints > 0) {
        playBonusMagic();
      } else {
        playCorrect();
      }
    }

    const usedIds = new Set(evalRes.correct.map((c) => c.tile.id));
    const remainingRack = game.playerRack.filter((tk) => !usedIds.has(tk.id));
    const refilled = refillRack(remainingRack, game.bag, 5);

    showFeedback(buildBreakdownReceipt(b, t), b.totalPoints < 0 ? 'rose' : 'accent');

    const nextTurn = isBoardFull || game.mode === 'solo' ? 'player' : 'ai';

    setGame({
      ...game,
      lockedCells: evalRes.nextLocked,
      completedWordIds: evalRes.nextCompletedWordIds,
      playerRack: refilled.rack,
      aiRack: [],
      bag: refilled.bag,
      playerScore: nextPlayerScore,
      playerStreak: nextStreak,
      playerWordsCompleted: game.playerWordsCompleted + b.completedWords.length,
      playerBestTurn: Math.max(game.playerBestTurn, Math.max(0, b.totalPoints)),
      playerFullRacks: game.playerFullRacks + (b.fullRackBonus > 0 ? 1 : 0),
      turn: nextTurn,
      finished: isBoardFull,
      turnNumber: game.turnNumber + 1,
      updatedAt: Date.now(),
    });
  };

  const handleReplay = () => {
    stopAllSounds();
    aiTimersRef.current.forEach((id) => window.clearTimeout(id));
    aiTimersRef.current = [];
    submittingRef.current = false;
    deleteGameSave(saveKey);
    finishedReportedRef.current = false;
    setMatchDouble(false);
    setMatchShield(false);
    setBestMatchStreak(0);
    setConsecutiveWordsSolved(0);
    setCandyBanner(null);
    setShowPatienceModal(false);
    setShowCluePopover(false);
    setShowScorePopover(false);
    setLastTurnBreakdown(null);
    setPendingMap({});
    setSelectedTileId(null);
    setFocusedCellKey(null);
    setHintCellKey(null);
    setRecentAiTurnKeys([]);
    setFlyingAiTile(null);
    setAiTargetCellKey(null);
    setFeedback(null);
    setAiThinking(false);
    const fresh = createNewGame(board, mode, difficultyMode, isDaily, 0);
    setDisplayPlayerScore(0);
    setDisplayAiScore(0);
    setGame(fresh);
  };

  const renderBoosterBadge = (count: number) => (
    <span
      style={{
        backgroundColor:
          settings.isSubscribed || count > 0 ? 'var(--lx-accent)' : 'var(--lx-text-secondary)',
      }}
      className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full text-white text-[9px] font-bold flex items-center justify-center shadow-xs"
    >
      {settings.isSubscribed ? (
        <InfinityIcon className="w-2.5 h-2.5" />
      ) : count > 0 ? (
        count
      ) : (
        <Play className="w-2 h-2 fill-current" />
      )}
    </span>
  );

  const hasActiveImage = Boolean(activeWord?.illustration);
  const completedMultiCount = useMemo(
    () => game.completedWordIds.filter((id) => (board.wordMap[id]?.word.length ?? 0) >= 2).length,
    [board.wordMap, game.completedWordIds]
  );

  return (
    <div
      style={{ backgroundColor: 'var(--lx-board-bg)', color: 'var(--lx-text)' }}
      className="fixed inset-0 h-dvh w-full overflow-hidden flex flex-col pt-safe select-none"
    >
      {/* Compact Game Header */}
      <header className="shrink-0 w-full max-w-md mx-auto h-10 px-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playTap();
            onBackHome();
          }}
          className="w-9 h-9 rounded-full game-btn-circle flex items-center justify-center shrink-0 cursor-pointer"
          aria-label={t.back}
        >
          <ArrowGameIcon dir="left" className="w-5 h-5" />
        </button>

        <div className="min-w-0 text-center leading-tight">
          <div className="flex items-center justify-center gap-1.5">
            <h1 className="text-[16px] font-black tracking-tight truncate">{puzzle.title}</h1>
            {matchDouble && (
              <span className="px-1.5 py-[1px] rounded-full game-btn-gold text-[10px] font-black shrink-0">
                ×2
              </span>
            )}
            {matchShield && (
              <span className="px-1.5 py-[1px] rounded-full game-btn-emerald text-[10px] font-black shrink-0">
                🛡
              </span>
            )}
          </div>
          <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] font-bold truncate">
            {localizedDiff.shortLabel} · {puzzle.cols}×{puzzle.rows} · {settings.language.toUpperCase()}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playTap();
            onOpenSettings();
          }}
          className="w-9 h-9 rounded-full game-btn-circle flex items-center justify-center shrink-0 cursor-pointer"
          aria-label={t.settings}
        >
          <SettingsGameIcon className="w-5 h-5" />
        </button>
      </header>

      {/* Scoreboard + Glossy Striped 3-Star Progress Bar */}
      <section className="relative shrink-0 w-full max-w-md mx-auto px-3 pt-0.5 pb-1 space-y-1">
        <div className="flex items-center justify-center gap-1.5">
          {mode === 'duel' ? (
            <div className="flex items-center gap-1.5 text-[13.5px]">
              <span
                style={{ color: game.turn === 'player' ? 'var(--lx-text)' : 'var(--lx-text-muted)' }}
                className="font-extrabold truncate max-w-[68px]"
              >
                {t.you}
              </span>
              <button
                type="button"
                key={`ps-${scorePopKey}`}
                ref={playerBadgeRef}
                onClick={() => {
                  playTap();
                  setShowCluePopover(false);
                  setShowScorePopover((v) => !v);
                }}
                aria-label={t.lastTurnTitle}
                title={t.tapScoreHint}
                style={{
                  backgroundColor: game.turn === 'player' ? 'var(--lx-accent-soft)' : 'var(--lx-surface-muted)',
                  color: game.turn === 'player' ? 'var(--lx-accent)' : 'var(--lx-text-secondary)',
                  border: game.turn === 'player' ? '2px solid var(--lx-accent-ring)' : '1.5px solid var(--lx-border)',
                }}
                className={`min-w-[54px] h-[30px] px-2 rounded-[9px] flex items-center justify-center gap-1 text-[16px] font-black tabular-nums cursor-pointer active:scale-95 transition-transform ${
                  scorePopKey > 0 ? 'animate-score-pop' : ''
                }`}
              >
                <span>{displayPlayerScore}</span>
                {lastTurnBreakdown && <Info className="w-3 h-3 opacity-60 shrink-0" />}
              </button>
              <span style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] font-bold">
                {t.vs}
              </span>
              <span
                key={`as-${aiScorePopKey}`}
                ref={aiBadgeRef}
                style={{
                  backgroundColor: game.turn === 'ai' ? 'var(--lx-gold-soft)' : 'var(--lx-surface-muted)',
                  color: game.turn === 'ai' ? 'var(--lx-gold)' : 'var(--lx-text-secondary)',
                  border: game.turn === 'ai' ? '2px solid var(--lx-gold)' : '1.5px solid var(--lx-border)',
                }}
                className={`min-w-[50px] h-[30px] px-2 rounded-[9px] flex items-center justify-center text-[16px] font-black tabular-nums transition-all ${
                  aiScorePopKey > 0 ? 'animate-score-pop' : ''
                }`}
              >
                {displayAiScore}
              </span>
              <span
                style={{ color: game.turn === 'ai' ? 'var(--lx-text)' : 'var(--lx-text-muted)' }}
                className="font-extrabold truncate max-w-[68px]"
              >
                {diffConfig.aiName}
              </span>
            </div>
          ) : (
            <div style={{ color: 'var(--lx-text-secondary)' }} className="flex items-center gap-2.5 text-[13px] font-bold">
              <button
                type="button"
                ref={playerBadgeRef}
                onClick={() => {
                  playTap();
                  setShowCluePopover(false);
                  setShowScorePopover((v) => !v);
                }}
                aria-label={t.lastTurnTitle}
                style={{
                  backgroundColor: 'var(--lx-accent-soft)',
                  color: 'var(--lx-accent)',
                  border: '2px solid var(--lx-accent-ring)',
                }}
                className="h-[30px] px-2.5 rounded-[9px] flex items-center gap-1 text-[15px] font-black tabular-nums cursor-pointer"
              >
                <span>{displayPlayerScore} pts</span>
                {lastTurnBreakdown && <Info className="w-3 h-3 opacity-60" />}
              </button>
              <span>
                {completedMultiCount}/{totalWords} {t.words}
              </span>
              <span>
                {t.bag} : {game.bag.length}
              </span>
            </div>
          )}

          {currentStreakBonus > 0 && (
            <span
              style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-black animate-tile-pop shrink-0"
            >
              <FlameGameIcon className="w-3.5 h-3.5" />
              <span>+{currentStreakBonus}</span>
            </span>
          )}
        </div>

        {/* Glossy Striped 3-Star Progress Bar */}
        <div className="max-w-[244px] mx-auto flex items-center gap-2">
          <div className="game-bar-track flex-1 h-[9px]">
            <div
              style={{ width: `${Math.max(starProgressPct > 0 ? 6 : 0, starProgressPct)}%` }}
              className={`${
                earnedStars >= 3 ? 'game-bar-fill-gold' : 'game-bar-fill-emerald'
              } transition-[width] duration-300`}
            />
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            {[1, 2, 3].map((n) => (
              <StarGameIcon key={n} className="w-4 h-4" active={earnedStars >= n} />
            ))}
          </div>
        </div>

        {/* Floating Last-Turn Score Breakdown Popover (overlay — never shifts grid) */}
        {showScorePopover && (
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '2px solid var(--lx-border)' }}
            className="absolute left-1/2 -translate-x-1/2 top-full mt-1 z-40 w-[min(300px,calc(100%-24px))] rounded-[16px] p-3 shadow-xl space-y-2 animate-tile-pop"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12.5px] font-black uppercase tracking-wide">{t.lastTurnTitle}</p>
              <button
                type="button"
                onClick={() => setShowScorePopover(false)}
                className="w-6 h-6 rounded-full flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
                aria-label={t.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {!lastTurnBreakdown ? (
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px] font-medium">
                {t.noTurnYet}
              </p>
            ) : (
              <div className="space-y-1 text-[12.5px] font-semibold">
                {lastTurnBreakdown.correctCount > 0 && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--lx-text-secondary)' }}>
                      {lastTurnBreakdown.correctCount}{' '}
                      {lastTurnBreakdown.correctCount > 1 ? t.letterPlural : t.letterSingular}
                    </span>
                    <span className="font-black tabular-nums text-[#1E7E5D]">
                      +{lastTurnBreakdown.letterPoints}
                    </span>
                  </div>
                )}
                {lastTurnBreakdown.completedWords.map((w) => (
                  <div key={w.id} className="flex justify-between">
                    <span style={{ color: 'var(--lx-text-secondary)' }} className="truncate pr-2">
                      « {w.word} »
                    </span>
                    <span className="font-black tabular-nums text-[#1E7E5D]">+{w.word.length}</span>
                  </div>
                ))}
                {lastTurnBreakdown.bonusCellPoints > 0 && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--lx-text-secondary)' }}>
                      {t.bonusStarLabel} (×{lastTurnBreakdown.bonusCellCount})
                    </span>
                    <span className="font-black tabular-nums text-[#D4811B]">
                      +{lastTurnBreakdown.bonusCellPoints}
                    </span>
                  </div>
                )}
                {lastTurnBreakdown.fullRackBonus > 0 && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--lx-text-secondary)' }}>{t.fullRack}</span>
                    <span className="font-black tabular-nums text-[#1E7E5D]">
                      +{lastTurnBreakdown.fullRackBonus}
                    </span>
                  </div>
                )}
                {lastTurnBreakdown.streakBonus > 0 && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--lx-text-secondary)' }}>
                      {t.streakLabel} (×{lastTurnBreakdown.streakCount})
                    </span>
                    <span className="font-black tabular-nums text-[#D4811B]">
                      +{lastTurnBreakdown.streakBonus}
                    </span>
                  </div>
                )}
                {lastTurnBreakdown.doubleBoostApplied && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--lx-gold)' }} className="font-extrabold">
                      {t.doubleBoostLabel}
                    </span>
                    <span className="font-black tabular-nums text-[#D4811B]">
                      {lastTurnBreakdown.subtotalPositive} × 2 = {lastTurnBreakdown.subtotalPositive * 2}
                    </span>
                  </div>
                )}
                {lastTurnBreakdown.wrongPenalty > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#DC2626]">
                      {lastTurnBreakdown.wrongCount}{' '}
                      {lastTurnBreakdown.wrongCount > 1 ? t.missedPlural : t.missedSingular}
                    </span>
                    <span className="font-black tabular-nums text-[#DC2626]">
                      −{lastTurnBreakdown.wrongPenalty}
                    </span>
                  </div>
                )}
                {lastTurnBreakdown.wrongCount > 0 && lastTurnBreakdown.wrongPenalty === 0 && (
                  <div className="text-[11.5px] font-bold text-[#1E7E5D]">{t.shieldBlocked}</div>
                )}
                <div
                  style={{ borderTop: '1.5px solid var(--lx-border)' }}
                  className="pt-1.5 mt-1 flex justify-between text-[13.5px] font-black"
                >
                  <span>Total</span>
                  <span
                    className={`tabular-nums ${
                      lastTurnBreakdown.totalPoints < 0 ? 'text-[#DC2626]' : 'text-[#1E7E5D]'
                    }`}
                  >
                    {lastTurnBreakdown.totalPoints >= 0 ? '+' : '−'}
                    {Math.abs(lastTurnBreakdown.totalPoints)} pts
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* STRICT FIXED-HEIGHT Clue Ribbon (58px exact for BOTH image and text clues — 0px grid shift!) */}
      <section className="relative shrink-0 w-full max-w-md mx-auto px-3 pb-1">
        <div
          data-testid="clue-ribbon"
          style={{
            backgroundColor: 'var(--lx-surface)',
            border: '2px solid var(--lx-border)',
          }}
          className="h-[58px] rounded-[14px] px-[4px] flex items-center gap-1 overflow-hidden shadow-[0_2px_0_rgba(0,0,0,0.06)]"
        >
          <button
            type="button"
            onClick={() => handleCycleClue(-1)}
            className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
            aria-label={t.prevClue}
          >
            <ArrowGameIcon dir="left" className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (!activeWord) return;
              playTap();
              setShowScorePopover(false);
              setShowCluePopover((v) => !v);
            }}
            className="flex-1 min-w-0 h-[48px] flex items-center justify-center gap-2 px-1 overflow-hidden cursor-pointer text-left"
          >
            {hasActiveImage && activeWord?.illustration && (
              <div
                style={{
                  backgroundColor: 'var(--lx-surface-muted)',
                  border: '1.5px solid var(--lx-border)',
                }}
                className="w-[40px] h-[40px] rounded-[8px] p-[2px] flex items-center justify-center shrink-0 overflow-hidden"
              >
                <img
                  src={activeWord.illustration}
                  alt={activeWord.clue}
                  className="w-full h-full object-contain pointer-events-none"
                />
              </div>
            )}

            <div
              className={`min-w-0 flex flex-col justify-center gap-[4px] overflow-hidden ${
                hasActiveImage ? 'flex-1 items-start' : 'w-full items-center'
              }`}
            >
              <p
                className={`text-[13px] font-extrabold truncate leading-[16px] h-[16px] w-full ${
                  hasActiveImage ? 'text-left' : 'text-center'
                }`}
              >
                {activeWord ? activeWord.clue : t.tapClueHint}
              </p>

              <div
                className={`flex items-center gap-[2px] flex-nowrap h-[19px] w-full max-w-[236px] ${
                  hasActiveImage ? 'justify-start' : 'justify-center'
                }`}
              >
                {activeWordSlots.map((slot) => (
                  <span
                    key={slot.key}
                    style={{
                      backgroundColor: slot.isFocused
                        ? 'var(--lx-accent)'
                        : slot.letter
                          ? 'var(--lx-accent-soft)'
                          : 'var(--lx-surface-muted)',
                      color: slot.isFocused ? '#FFFFFF' : 'var(--lx-text)',
                    }}
                    className={`flex-1 min-w-0 max-w-[20px] h-[18px] rounded-[4px] font-black flex items-center justify-center leading-none ${
                      activeWordSlots.length >= 10 ? 'text-[9.5px]' : 'text-[11px]'
                    }`}
                  >
                    {slot.letter || '·'}
                  </span>
                ))}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleCycleClue(1)}
            className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
            aria-label={t.nextClue}
          >
            <ArrowGameIcon dir="right" className="w-5 h-5" />
          </button>
        </div>

        {/* Optional Floating Expanded Clue Preview (never pushes the grid!) */}
        {showCluePopover && activeWord && (
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '2px solid var(--lx-accent)' }}
            className="absolute left-3 right-3 top-[62px] z-40 rounded-[16px] p-3 shadow-xl flex items-center gap-3 animate-tile-pop"
          >
            {activeWord.illustration && (
              <div
                style={{
                  backgroundColor: 'var(--lx-surface-muted)',
                  border: '1.5px solid var(--lx-border)',
                }}
                className="w-[72px] h-[72px] rounded-[12px] p-1.5 flex items-center justify-center shrink-0"
              >
                <img
                  src={activeWord.illustration}
                  alt={activeWord.clue}
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-[14.5px] font-extrabold leading-snug break-words">{activeWord.clue}</p>
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[11.5px] font-bold mt-1">
                {activeWord.word.length}{' '}
                {activeWord.word.length > 1 ? t.letterPlural : t.letterSingular}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCluePopover(false)}
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 opacity-70 hover:opacity-100 cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Flex-1 Measured Crossword Board Stage */}
      <main
        ref={boardStageRef}
        className="relative flex-1 min-h-0 w-full flex items-center justify-center px-2 overflow-hidden"
      >
        <CrosswordBoard
          board={board}
          cellSize={cellSize}
          lang={settings.language}
          clueAriaPrefix={t.clueAria}
          bonusCellKeys={game.bonusCellKeys}
          lockedCells={game.lockedCells}
          pendingMap={pendingMap}
          completedWordIds={game.completedWordIds}
          activeWordId={activeWordId}
          focusedCellKey={focusedCellKey}
          hoverCellKey={hoverCellKey}
          hintCellKey={hintCellKey}
          wrongCellKeys={wrongCellKeys}
          celebratingCellKeys={celebratingCellKeys}
          recentScoredKeys={recentScoredKeys}
          recentAiTurnKeys={recentAiTurnKeys}
          aiTargetCellKey={aiTargetCellKey}
          draggingFromCellKey={drag?.active && drag.source === 'board' ? drag.fromCellKey ?? null : null}
          onSelectClue={handleSelectClue}
          onClickLetterCell={handleClickLetterCell}
          onStartDragFromBoard={(key, tile, e) => startDrag(tile, 'board', e, key)}
        />

        {feedback && (
          <div
            key={feedback.id}
            className="pointer-events-none absolute top-1.5 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100%-24px)] animate-chip-float"
          >
            <div
              style={{
                backgroundColor:
                  feedback.tone === 'rose'
                    ? '#DC2626'
                    : feedback.tone === 'gold'
                      ? 'var(--lx-gold)'
                      : 'var(--lx-accent)',
              }}
              className="px-3 py-1 rounded-full text-white text-[11px] font-bold shadow-md truncate"
            >
              {feedback.text}
            </div>
          </div>
        )}
      </main>

      {/* Responsive 5-Letter Sculpted 3D Rack */}
      <section className="shrink-0 w-full max-w-md mx-auto px-3 pt-1.5 pb-1.5">
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: 5 }).map((_, idx) => {
            const tile = game.playerRack[idx];
            const sizeCls = 'h-[clamp(44px,6.3dvh,55px)] w-[clamp(44px,6.3dvh,55px)] rounded-[10px]';
            if (!tile) {
              return (
                <div
                  key={`empty-${idx}`}
                  style={{ backgroundColor: 'var(--lx-surface-muted)' }}
                  className={`${sizeCls} game-well-3d`}
                />
              );
            }
            const isPlaced = placedTileIds.has(tile.id);
            const isSelected = selectedTileId === tile.id;
            const isBeingDragged = drag?.active && drag.tile.id === tile.id;

            if (isPlaced) {
              return (
                <div
                  key={tile.id}
                  style={{
                    backgroundColor: 'var(--lx-surface-muted)',
                    border: '1.5px dashed var(--lx-border)',
                  }}
                  className={`${sizeCls} flex items-center justify-center`}
                >
                  <span style={{ color: 'var(--lx-text-muted)' }} className="text-[20px] font-black opacity-40">
                    {tile.letter}
                  </span>
                </div>
              );
            }

            return (
              <button
                key={tile.id}
                type="button"
                disabled={!isPlayerTurn}
                onClick={() => handleClickRackTile(tile)}
                onPointerDown={(e) => startDrag(tile, 'rack', e)}
                className={`${sizeCls} flex items-center justify-center text-[clamp(21px,3.1dvh,26px)] font-black select-none touch-none transition-transform cursor-grab active:cursor-grabbing ${
                  isSelected ? 'lx-tile-selected -translate-y-1.5 scale-105' : 'lx-tile hover:-translate-y-0.5'
                } ${isBeingDragged ? 'opacity-25 scale-95' : ''} ${
                  !isPlayerTurn ? 'opacity-55 cursor-not-allowed' : ''
                }`}
              >
                {tile.letter}
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact Non-Clipping 3D Sculpted Game Action Dock */}
      <footer
        style={{
          backgroundColor: 'var(--lx-surface)',
          borderTop: '2px solid var(--lx-border)',
        }}
        className="shrink-0 w-full pb-safe"
      >
        <div className="w-full max-w-md mx-auto px-3 pt-2 pb-1 flex items-start justify-between gap-2">
          {pendingCount > 0 ? (
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => {
                playRecall();
                setPendingMap({});
                setSelectedTileId(null);
              }}
              className="flex flex-col items-center gap-[3px] cursor-pointer transition min-w-[46px]"
              aria-label={t.recall}
            >
              <span className="w-11 h-11 rounded-full game-btn-circle flex items-center justify-center">
                <RecallGameIcon className="w-6 h-6" />
              </span>
              <span style={{ color: 'var(--lx-text-secondary)' }} className="text-[10.5px] font-extrabold leading-none">
                {t.recall}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={handleShuffleButton}
              className="flex flex-col items-center gap-[3px] disabled:opacity-45 cursor-pointer transition min-w-[46px]"
              aria-label={t.exchange}
            >
              <span className="relative w-11 h-11 rounded-full game-btn-circle flex items-center justify-center">
                <SwapGameIcon className="w-6 h-6" />
                {renderBoosterBadge(settings.freeShuffles)}
              </span>
              <span style={{ color: 'var(--lx-text-secondary)' }} className="text-[10.5px] font-extrabold leading-none">
                {t.exchange}
              </span>
            </button>
          )}

          {/* Primary Submit / Pass CTA */}
          <button
            type="button"
            disabled={!isPlayerTurn || (pendingCount === 0 && mode === 'solo')}
            onClick={handlePrimaryAction}
            style={{
              boxShadow:
                pendingCount > 0 && isPlayerTurn
                  ? '0 5px 0 #124E32, inset 0 2.5px 0 rgba(255,255,255,0.42), inset 0 -2px 0 rgba(0,0,0,0.16)'
                  : '0 5px 0 #A89062, inset 0 2px 0 rgba(255,255,255,0.85)',
            }}
            className={`flex-1 max-w-[172px] h-[52px] rounded-[15px] font-black text-[17px] tracking-tight flex items-center justify-center gap-2 cursor-pointer ${
              pendingCount > 0 && isPlayerTurn
                ? 'game-btn-emerald'
                : mode === 'duel' && isPlayerTurn
                  ? 'game-btn-cream'
                  : 'opacity-45 game-btn-cream cursor-not-allowed'
            }`}
          >
            {pendingCount > 0 && isPlayerTurn && <CheckGameIcon className="w-5 h-5" />}
            <span className="truncate px-1">
              {aiThinking
                ? `${diffConfig.aiName}…`
                : pendingCount > 0
                  ? t.submit
                  : mode === 'duel'
                    ? t.pass
                    : t.submit}
            </span>
          </button>

          <div className="flex items-start gap-1.5">
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={handleWordRevealButton}
              className="flex flex-col items-center gap-[3px] disabled:opacity-45 cursor-pointer transition min-w-[44px]"
              aria-label={t.wordBtn}
            >
              <span className="relative w-11 h-11 rounded-full game-btn-circle flex items-center justify-center">
                <WordGameIcon className="w-6 h-6" />
                {renderBoosterBadge(settings.freeWordReveals)}
              </span>
              <span style={{ color: 'var(--lx-text-secondary)' }} className="text-[10.5px] font-extrabold leading-none">
                {t.wordBtn}
              </span>
            </button>

            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={handleHintButton}
              className="flex flex-col items-center gap-[3px] disabled:opacity-45 cursor-pointer transition min-w-[44px]"
              aria-label={t.hint}
            >
              <span className="relative w-11 h-11 rounded-full game-btn-circle flex items-center justify-center">
                <HintGameIcon className="w-6 h-6" />
                {renderBoosterBadge(settings.freeHints)}
              </span>
              <span style={{ color: 'var(--lx-text-secondary)' }} className="text-[10.5px] font-extrabold leading-none">
                {t.hint}
              </span>
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Magnified Drag Tile Ghost */}
      {drag && drag.active && (
        <div
          className="pointer-events-none fixed z-50 w-13 h-13 rounded-xl lx-tile-selected flex items-center justify-center text-[26px] font-bold shadow-md"
          style={{
            left: drag.x - 26,
            top: drag.isTouch ? drag.y - 74 : drag.y - 34,
          }}
        >
          {drag.tile.letter}
        </div>
      )}

      {/* Smoothly Gliding Opponent Tile Animation */}
      {flyingAiTile && (
        <div
          key={flyingAiTile.id}
          className="pointer-events-none fixed left-0 top-0 z-50 rounded-[7px] lx-tile flex items-center justify-center font-bold shadow-md"
          style={{
            width: `${flyingAiTile.size}px`,
            height: `${flyingAiTile.size}px`,
            fontSize: `${Math.round(flyingAiTile.size * 0.54)}px`,
            borderColor: 'var(--lx-gold)',
            color: 'var(--lx-gold)',
            transform: flyingAiTile.inFlight
              ? `translate3d(${flyingAiTile.toX}px, ${flyingAiTile.toY}px, 0) scale(1)`
              : `translate3d(${flyingAiTile.fromX}px, ${flyingAiTile.fromY}px, 0) scale(1.18)`,
            transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {flyingAiTile.letter}
        </div>
      )}

      {/* Patience Popup when clicking Pass */}
      {showPatienceModal && (
        <PatienceModal
          lang={settings.language}
          aiName={diffConfig.aiName}
          onConfirm={handleConfirmPass}
          onCancel={() => setShowPatienceModal(false)}
        />
      )}

      {/* Kinetic Non-Blocking Combo Typography */}
      {candyBanner && !game.finished && (
        <div
          key={candyBanner.id}
          className="pointer-events-none fixed left-1/2 top-[43%] z-40 animate-candy-banner text-center"
        >
          <div
            style={{
              backgroundColor: 'color-mix(in srgb, var(--lx-surface) 90%, transparent)',
              border: '1.5px solid var(--lx-border)',
            }}
            className="px-5 py-2.5 rounded-[16px] shadow-md"
          >
            <p
              style={{
                color: candyBanner.tier >= 3 ? 'var(--lx-gold)' : 'var(--lx-accent)',
              }}
              className="text-[22px] font-black tracking-tight leading-none whitespace-nowrap"
            >
              {candyBanner.word}
            </p>
            <p
              style={{ color: 'var(--lx-text-secondary)' }}
              className="text-[12px] font-semibold mt-1 whitespace-nowrap"
            >
              {candyBanner.subtitle}
            </p>
          </div>
        </div>
      )}

      {/* Smooth Flying Point Orbs gliding directly to Score Counter */}
      {flyingOrbs.map((orb) => (
        <div
          key={orb.id}
          className="pointer-events-none fixed left-0 top-0 z-[60] px-2 py-0.5 rounded-full font-black text-[12px] text-white shadow-md whitespace-nowrap"
          style={{
            backgroundColor: orb.isPenalty
              ? '#DC2626'
              : orb.isAi
                ? '#D4811B'
                : '#1E7E5D',
            border: '1.5px solid rgba(255,255,255,0.75)',
            transform: orb.inFlight
              ? `translate3d(${orb.toX}px, ${orb.toY}px, 0) scale(0.85)`
              : `translate3d(${orb.fromX}px, ${orb.fromY}px, 0) scale(1.16)`,
            opacity: orb.inFlight ? 0.25 : 1,
            transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 560ms ease-in',
          }}
        >
          {orb.label}
        </div>
      ))}

      {/* Pro-Gamer Victory / Finish Summary */}
      {game.finished && (
        <VictoryModal
          lang={settings.language}
          mode={game.mode}
          playerScore={game.playerScore}
          aiScore={game.aiScore}
          aiName={diffConfig.aiName}
          wordsCompletedByPlayer={game.playerWordsCompleted}
          totalWords={totalWords}
          bestTurn={game.playerBestTurn}
          fullRacks={game.playerFullRacks}
          earnedStars={earnedStars}
          xpEarned={xpEarned}
          coinsEarned={coinsEarned}
          totalXpAfter={totalXpBefore + xpEarned}
          consecutiveWins={isVictory ? consecutiveWins + 1 : 0}
          isDaily={isDaily}
          hasNextPuzzle={isDaily || (campaignLevel ?? 1) < TOTAL_LEVELS}
          onReplay={handleReplay}
          onNextPuzzle={() => {
            stopAllSounds();
            onNextPuzzle();
          }}
          onHome={() => {
            stopAllSounds();
            onBackHome();
          }}
        />
      )}
    </div>
  );
};
