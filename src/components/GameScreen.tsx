import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Delete, Info, Infinity as InfinityIcon, Package, Pencil, Play, RefreshCw, X } from 'lucide-react';
import { TOTAL_LEVELS } from '../data/chapters';
import type { PuzzleDefinition, PuzzleWord } from '../data/puzzles';
import {
  DIFFICULTY_MODES,
  buildBoardModel,
  computeAiMove,
  createNewGame,
  evaluatePlacements,
  exchangeSelectedTiles,
  findBestHint,
  getStreakBonus,
  isSavedGameValidForBoard,
  refillRack,
  shuffleArray,
  type DifficultyModeId,
  type GameMode,
  type LastAiSummary,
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
import {
  deleteGameSave,
  hasCompletedTutorial,
  hasPlayerMadeProgress,
  loadGameSave,
  markTutorialComplete,
  saveGameState,
  type UserSettings,
} from '../utils/storage';
import { fmt, getStrings, type UiStrings } from '../i18n/translations';
import { CrosswordBoard } from './CrosswordBoard';
import {
  ArrowGameIcon,
  CheckGameIcon,
  FlameGameIcon,
  HintGameIcon,
  PointerHandIcon,
  RecallGameIcon,
  SettingsGameIcon,
  StarGameIcon,
  SwapGameIcon,
  WordGameIcon,
} from './GameIcons';
import { PatienceModal, VictoryModal, type RewardKind } from './Modals';

interface GameScreenProps {
  accountId: string;
  puzzle: PuzzleDefinition;
  mode: GameMode;
  difficultyMode: DifficultyModeId;
  isDaily: boolean;
  dailyDateKey?: string;
  campaignLevel?: number;
  gamesPlayed?: number;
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
  onRequestNewPuzzle?: () => void;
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
  icon?: 'star' | 'crown' | 'trophy' | 'bouquet';
  fast?: boolean;
}

const BANNER_ICON_SRC: Record<NonNullable<CandyComboBanner['icon']>, string> = {
  star: '/illustrations/etoile.png',
  crown: '/illustrations/couronne.png',
  trophy: '/illustrations/trophy.png',
  bouquet: '/illustrations/bouquet.png',
};

interface TutorialMove {
  tileId: string;
  letter: string;
  cellKey: string;
  row: number;
  col: number;
  wordId: string;
}

/** Pick a deterministic, guaranteed-valid tutorial move from the player's current unplaced rack. */
function pickTutorialMove(
  board: ReturnType<typeof buildBoardModel>,
  rack: Tile[],
  lockedCells: Record<string, LockedCell>,
  pendingMap: Record<string, Tile>,
  preferredWordId?: string | null
): TutorialMove | null {
  const placedIds = new Set(Object.values(pendingMap).map((tk) => tk.id));
  const availableTiles = rack.filter((tk) => !placedIds.has(tk.id));
  if (availableTiles.length === 0) return null;

  const tryWord = (w: PuzzleWord | undefined): TutorialMove | null => {
    if (!w) return null;
    const cells = board.wordCells[w.id] ?? [];
    for (const ck of cells) {
      if (lockedCells[ck] || pendingMap[ck]) continue;
      const cell = board.letterCells.find((lc) => lc.key === ck);
      if (!cell) continue;
      const tile = availableTiles.find((tk) => tk.letter === cell.solution);
      if (tile) {
        return { tileId: tile.id, letter: tile.letter, cellKey: ck, row: cell.row, col: cell.col, wordId: w.id };
      }
    }
    return null;
  };

  if (preferredWordId) {
    const m = tryWord(board.wordMap[preferredWordId]);
    if (m) return m;
  }

  const orderedWords = [...board.puzzle.words].sort((a, b) => {
    const score = (w: PuzzleWord) => (w.illustration ? 4 : 0) + (!w.isPartial && w.word.length >= 3 ? 2 : 0);
    return score(b) - score(a);
  });
  for (const w of orderedWords) {
    const m = tryWord(w);
    if (m) return m;
  }

  for (const cell of board.letterCells) {
    if (lockedCells[cell.key] || pendingMap[cell.key]) continue;
    const tile = availableTiles.find((tk) => tk.letter === cell.solution);
    if (tile) {
      return {
        tileId: tile.id,
        letter: tile.letter,
        cellKey: cell.key,
        row: cell.row,
        col: cell.col,
        wordId: cell.wordIds[0] ?? '',
      };
    }
  }
  return null;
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
  if (b.doubleWordBonus > 0) parts.push(`${t.doubleWordLabel} +${b.doubleWordBonus}`);
  if (b.bonusCellPoints > 0) parts.push(`★ +${b.bonusCellPoints}`);
  if (b.fullRackBonus > 0) parts.push(`${t.fullRackShort} +${b.fullRackBonus}`);
  if (b.streakBonus > 0) parts.push(`★ +${b.streakBonus}`);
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

function normalizeLoadedGame(saved: SavedGameState, puzzle: PuzzleDefinition): SavedGameState {
  let aiRack = saved.aiRack ?? [];
  let bag = saved.bag ?? [];
  // Seamlessly upgrade legacy v6 Duel saves to an independent blind 5-tile AI rack
  if (saved.mode === 'duel' && aiRack.length === 0 && bag.length > 0 && !saved.finished) {
    const dealt = refillRack([], bag, 5);
    aiRack = dealt.rack;
    bag = dealt.bag;
  }
  return {
    ...saved,
    puzzleSnapshot: saved.puzzleSnapshot ?? puzzle,
    bonusCellKeys: saved.bonusCellKeys ?? [],
    doubleWordCellKeys: saved.doubleWordCellKeys ?? puzzle.doubleWordCellKeys ?? [],
    pencilNotes: saved.pencilNotes ?? {},
    aiRack,
    bag,
    playerStreak: saved.playerStreak ?? 0,
    lastAiSwapped: saved.lastAiSwapped ?? false,
    lastAiSummary: saved.lastAiSummary ?? null,
  };
}

function stripPencilKeys(notes: Record<string, string> | undefined, keys: string[]): Record<string, string> {
  if (!notes || Object.keys(notes).length === 0) return {};
  const next = { ...notes };
  for (const k of keys) delete next[k];
  return next;
}

const KEYBOARD_AZERTY = [
  ['A', 'Z', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['Q', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M'],
  ['W', 'X', 'C', 'V', 'B', 'N'],
];
const KEYBOARD_QWERTY = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export const GameScreen: React.FC<GameScreenProps> = ({
  accountId,
  puzzle,
  mode,
  difficultyMode,
  isDaily,
  dailyDateKey,
  campaignLevel,
  gamesPlayed = 0,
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
  onRequestNewPuzzle,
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
    const saved = loadGameSave(saveKey, accountId);
    if (isSavedGameValidForBoard(saved, board) && hasPlayerMadeProgress(saved)) {
      return normalizeLoadedGame(saved, puzzle);
    }
    return createNewGame(board, mode, difficultyMode, isDaily, extraBonusCells);
  });

  const [bestMatchStreak, setBestMatchStreak] = useState(0);
  const [streakBeforeMatch] = useState(consecutiveWins);
  const [consecutiveWordsSolved, setConsecutiveWordsSolved] = useState(0);
  const [candyBanner, setCandyBanner] = useState<CandyComboBanner | null>(null);
  const [scorePopKey, setScorePopKey] = useState(0);
  const [aiScorePopKey, setAiScorePopKey] = useState(0);
  const [showPatienceModal, setShowPatienceModal] = useState(false);
  const [showCluePopover, setShowCluePopover] = useState(false);
  const [showScorePopover, setShowScorePopover] = useState(false);
  const [showAiPopover, setShowAiPopover] = useState(false);
  const [showBagModal, setShowBagModal] = useState(false);
  const [showNewGridConfirm, setShowNewGridConfirm] = useState(false);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [swapSelectedIds, setSwapSelectedIds] = useState<string[]>([]);
  const [pencilMode, setPencilMode] = useState(false);
  const [lastTurnBreakdown, setLastTurnBreakdown] = useState<TurnScoreBreakdown | null>(null);
  const [pendingMap, setPendingMap] = useState<Record<string, Tile>>({});
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [activeWordId, setActiveWordId] = useState<string | null>(() => {
    const willGuide =
      !hasCompletedTutorial(accountId) &&
      gamesPlayed === 0 &&
      !isDaily &&
      (campaignLevel ?? 1) === 1 &&
      !hasPlayerMadeProgress(game);
    if (willGuide) {
      const m = pickTutorialMove(board, game.playerRack, game.lockedCells, {});
      if (m?.wordId) return m.wordId;
    }
    return puzzle.words[0]?.id ?? null;
  });
  const [focusedCellKey, setFocusedCellKey] = useState<string | null>(null);

  const [hintCellKey, setHintCellKey] = useState<string | null>(null);
  const [wrongCellKeys, setWrongCellKeys] = useState<string[]>([]);
  const [celebratingCellKeys, setCelebratingCellKeys] = useState<string[]>([]);
  const [recentScoredKeys, setRecentScoredKeys] = useState<string[]>([]);
  const [recentAiTurnKeys, setRecentAiTurnKeys] = useState<string[]>([]);
  const [scoringWordKeys, setScoringWordKeys] = useState<string[]>([]);
  const [scoringWordBadge, setScoringWordBadge] = useState<{
    id: number;
    cellKey: string;
    label: string;
    isDouble?: boolean;
  } | null>(null);
  const [victoryModalDelay, setVictoryModalDelay] = useState(false);
  const [tutorialDismissed, setTutorialDismissed] = useState<boolean>(
    () =>
      hasCompletedTutorial(accountId) ||
      gamesPlayed > 0 ||
      isDaily ||
      (campaignLevel ?? 1) !== 1 ||
      hasPlayerMadeProgress(game)
  );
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
  const fxTimersRef = useRef<number[]>([]);
  const bannerQueueRef = useRef<CandyComboBanner[]>([]);
  const candyBannerActiveRef = useRef(false);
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

  // Smooth digit-by-digit rolling score counter (snaps immediately when animatedReactions is off)
  useEffect(() => {
    if (displayPlayerScore === game.playerScore) return;
    const diff = game.playerScore - displayPlayerScore;
    if (!settings.animatedReactions) {
      const snap = window.setTimeout(() => setDisplayPlayerScore(game.playerScore), 0);
      return () => window.clearTimeout(snap);
    }
    const step = Math.abs(diff) > 18 ? Math.sign(diff) * 2 : Math.sign(diff);
    const delay = Math.abs(diff) > 10 ? 26 : 48;
    const timer = window.setTimeout(() => setDisplayPlayerScore((s) => s + step), delay);
    return () => window.clearTimeout(timer);
  }, [displayPlayerScore, game.playerScore, settings.animatedReactions]);

  useEffect(() => {
    if (displayAiScore === game.aiScore) return;
    const diff = game.aiScore - displayAiScore;
    if (!settings.animatedReactions) {
      const snap = window.setTimeout(() => setDisplayAiScore(game.aiScore), 0);
      return () => window.clearTimeout(snap);
    }
    const step = Math.abs(diff) > 18 ? Math.sign(diff) * 2 : Math.sign(diff);
    const delay = Math.abs(diff) > 10 ? 26 : 48;
    const timer = window.setTimeout(() => setDisplayAiScore((s) => s + step), delay);
    return () => window.clearTimeout(timer);
  }, [displayAiScore, game.aiScore, settings.animatedReactions]);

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
    fxTimersRef.current.forEach((id) => window.clearTimeout(id));
    fxTimersRef.current = [];
    bannerQueueRef.current = [];
    candyBannerActiveRef.current = false;
    setScoringWordKeys([]);
    setScoringWordBadge(null);
    setVictoryModalDelay(false);
    submittingRef.current = false;
    setMatchDouble(doublePointsActive);
    setMatchShield(noPenaltyActive);

    const saved = loadGameSave(saveKey, accountId);
    const nextGame: SavedGameState =
      isSavedGameValidForBoard(saved, board) && hasPlayerMadeProgress(saved)
        ? normalizeLoadedGame(saved, puzzle)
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
    setShowAiPopover(false);
    setShowBagModal(false);
    setShowNewGridConfirm(false);
    setShowSwapModal(false);
    setPencilMode(false);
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
  }, [accountId, board, puzzle, mode, difficultyMode, isDaily, saveKey, doublePointsActive, noPenaltyActive, extraBonusCells]);

  useEffect(() => {
    submittingRef.current = false;
    // `new_unless_played`: only persist once the player has actually placed >= 1 letter or advanced a turn.
    if (game.finished || !hasPlayerMadeProgress(game)) {
      deleteGameSave(saveKey, accountId);
    } else {
      saveGameState(saveKey, { ...game, puzzleSnapshot: puzzle, updatedAt: Date.now() }, accountId);
    }
  }, [accountId, game, puzzle, saveKey]);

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
      if (showNewGridConfirm) {
        setShowNewGridConfirm(false);
        return true;
      }
      if (showSwapModal) {
        setShowSwapModal(false);
        return true;
      }
      if (showBagModal) {
        setShowBagModal(false);
        return true;
      }
      if (pencilMode) {
        setPencilMode(false);
        return true;
      }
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
      if (showAiPopover) {
        setShowAiPopover(false);
        return true;
      }
      playTap();
      onBackHome();
      return true;
    });
    return () => onRegisterBackHandler(null);
  }, [
    onBackHome,
    onRegisterBackHandler,
    pencilMode,
    showAiPopover,
    showBagModal,
    showCluePopover,
    showNewGridConfirm,
    showPatienceModal,
    showScorePopover,
    showSwapModal,
  ]);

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
        if (settings.animatedReactions) {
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
    settings.animatedReactions,
    xpEarned,
  ]);

  useEffect(() => {
    stopAllSounds();
    return () => {
      stopAllSounds();
      aiTimersRef.current.forEach((id) => window.clearTimeout(id));
      fxTimersRef.current.forEach((id) => window.clearTimeout(id));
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

  const dismissTutorial = useCallback(() => {
    markTutorialComplete(accountId);
    setTutorialDismissed(true);
  }, [accountId]);

  // Interactive 3-step spotlight guide on the player's very first match (adapts if they place elsewhere)
  const tutorialState = useMemo(() => {
    if (
      tutorialDismissed ||
      game.finished ||
      game.turnNumber !== 1 ||
      !isPlayerTurn ||
      pencilMode ||
      hasPlayerMadeProgress(game)
    ) {
      return null;
    }
    if (pendingCount === 0) {
      const move = pickTutorialMove(board, game.playerRack, game.lockedCells, pendingMap, activeWordId);
      return move ? { step: 1 as const, move } : null;
    }
    if (pendingCount === 1) {
      const move = pickTutorialMove(board, game.playerRack, game.lockedCells, pendingMap, activeWordId);
      return move ? { step: 2 as const, move } : { step: 3 as const, move: null };
    }
    return { step: 3 as const, move: null };
  }, [
    activeWordId,
    board,
    game,
    isPlayerTurn,
    pencilMode,
    pendingCount,
    pendingMap,
    tutorialDismissed,
  ]);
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

  const enqueueBanners = useCallback(
    (banners: Omit<CandyComboBanner, 'id'>[]) => {
      if (!settings.animatedReactions || banners.length === 0) return;
      const stamped = banners.map((b, i) => ({
        ...b,
        id: Date.now() + Math.random() + i * 0.001,
      }));
      if (candyBannerActiveRef.current) {
        bannerQueueRef.current.push(...stamped);
      } else {
        candyBannerActiveRef.current = true;
        setCandyBanner(stamped[0]);
        if (stamped.length > 1) {
          bannerQueueRef.current.push(...stamped.slice(1));
        }
      }
    },
    [settings.animatedReactions]
  );

  useEffect(() => {
    if (!candyBanner) {
      candyBannerActiveRef.current = false;
      return;
    }
    candyBannerActiveRef.current = true;
    const duration = candyBanner.fast ? 1250 : 1750;
    const timer = window.setTimeout(() => {
      const next = bannerQueueRef.current.shift() ?? null;
      candyBannerActiveRef.current = Boolean(next);
      setCandyBanner(next);
    }, duration);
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

      if (pencilMode) {
        if (!game.lockedCells[key] && !pendingMap[key]) {
          playTap();
          setFocusedCellKey(key);
        }
        return;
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
      pencilMode,
      pendingMap,
      placeTileOnCell,
      selectedTileId,
    ]
  );

  const handlePencilLetter = useCallback(
    (letter: string | null) => {
      playTap();
      let targetKey = focusedCellKey;
      if (!targetKey || game.lockedCells[targetKey] || pendingMap[targetKey]) {
        targetKey = findNextEmptyInWord(activeWordId, null, pendingMap);
      }
      if (!targetKey || game.lockedCells[targetKey] || pendingMap[targetKey]) return;
      const finalKey = targetKey;
      setGame((prev) => {
        const nextNotes = { ...(prev.pencilNotes ?? {}) };
        if (letter) nextNotes[finalKey] = letter;
        else delete nextNotes[finalKey];
        return { ...prev, pencilNotes: nextNotes };
      });
      if (letter) {
        const nextEmpty = findNextEmptyInWord(activeWordId, finalKey, pendingMap);
        if (nextEmpty) setFocusedCellKey(nextEmpty);
      }
    },
    [activeWordId, findNextEmptyInWord, focusedCellKey, game.lockedCells, pendingMap]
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

      // During the first-game tutorial, tapping the guided tile selects it instead of dropping it
      // into an unrelated auto-focused cell so the player can tap/drag straight onto the highlighted square.
      if (
        tutorialState?.move &&
        tile.id === tutorialState.move.tileId &&
        focusedCellKey !== tutorialState.move.cellKey
      ) {
        playTap();
        setFocusedCellKey(null);
        if (tutorialState.move.wordId) setActiveWordId(tutorialState.move.wordId);
        setSelectedTileId((prev) => (prev === tile.id ? null : tile.id));
        return;
      }

      if (focusedCellKey && !game.lockedCells[focusedCellKey] && !pendingMap[focusedCellKey]) {
        placeTileOnCell(tile, focusedCellKey);
        return;
      }

      playTap();
      setSelectedTileId((prev) => (prev === tile.id ? null : tile.id));
    },
    [
      focusedCellKey,
      game.lockedCells,
      isPlayerTurn,
      pendingMap,
      placedTileIds,
      placeTileOnCell,
      tutorialState,
    ]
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

  const executeSelectiveSwap = useCallback(
    (tileIds: string[]) => {
      playTap();
      setPendingMap({});
      setSelectedTileId(null);
      setShowSwapModal(false);
      setGame((prev) => {
        if (prev.bag.length === 0) {
          return { ...prev, playerRack: shuffleArray(prev.playerRack) };
        }
        const exchanged = exchangeSelectedTiles(prev.playerRack, tileIds, prev.bag);
        return { ...prev, playerRack: exchanged.rack, bag: exchanged.bag };
      });
      showFeedback(game.bag.length > 0 ? t.rackRenewed : t.swapEmptyBag, 'accent');
    },
    [game.bag.length, showFeedback, t.rackRenewed, t.swapEmptyBag]
  );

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
    const refilledAi =
      game.mode === 'duel'
        ? refillRack(nextAiRack, refilledPlayer.bag, 5)
        : { rack: [] as Tile[], bag: refilledPlayer.bag };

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

    const dwSet = new Set(game.doubleWordCellKeys ?? []);
    let doubleWordBonus = 0;
    const doubleWordWords: string[] = [];
    for (const w of newlyCompleted) {
      if (board.wordCells[w.id].some((k) => dwSet.has(k))) {
        doubleWordBonus += w.word.length;
        doubleWordWords.push(w.word);
      }
    }

    const letterPts = missingKeys.length;
    const wordPts = newlyCompleted.reduce((s, w) => s + w.word.length, 0);
    const bonus = letterPts + wordPts + doubleWordBonus;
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
      doubleWordBonus,
      doubleWordWords,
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
      pencilNotes: stripPencilKeys(prev.pencilNotes, missingKeys),
      completedWordIds: [...completedSet],
      playerRack: refilledPlayer.rack,
      aiRack: refilledAi.rack,
      bag: refilledAi.bag,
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
    playTap();
    if (game.bag.length === 0) {
      executeSelectiveSwap([]);
      return;
    }
    const maxSwap = Math.min(game.playerRack.length, game.bag.length);
    setSwapSelectedIds(game.playerRack.slice(0, maxSwap).map((tk) => tk.id));
    setPencilMode(false);
    setShowSwapModal(true);
  };

  const handleConfirmSelectiveSwap = () => {
    if (!isPlayerTurn || swapSelectedIds.length === 0) return;
    const ids = [...swapSelectedIds];
    if (settings.isSubscribed) return executeSelectiveSwap(ids);
    if (settings.freeShuffles > 0) {
      onConsumeShuffle();
      return executeSelectiveSwap(ids);
    }
    setShowSwapModal(false);
    onRequestRewardGate('shuffle', () => executeSelectiveSwap(ids));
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

      const aiCfg = DIFFICULTY_MODES[stateBeforeAi.difficultyMode];

      // Ensure AI plays strictly from its own blind `aiRack` (top up if a legacy save had an empty rack with bag > 0)
      let workingAiRack = [...(stateBeforeAi.aiRack ?? [])];
      let workingBag = [...(stateBeforeAi.bag ?? [])];
      if (workingAiRack.length === 0 && workingBag.length > 0) {
        const dealt = refillRack([], workingBag, 5);
        workingAiRack = dealt.rack;
        workingBag = dealt.bag;
      }

      if (workingAiRack.length === 0) {
        // AI has no tiles left and bag is empty -> hand turn back to player cleanly
        setAiThinking(false);
        showFeedback(fmt(t.aiPassedToast, { ai: aiCfg.aiName }), 'gold');
        setGame((prev) => ({
          ...prev,
          turn: 'player',
          lastAiSwapped: false,
          lastAiSummary: {
            action: 'pass',
            tileCount: 0,
            points: 0,
            completedWords: [],
            fullRack: false,
            doubleWordHit: false,
            bonusCount: 0,
            turnNumber: stateBeforeAi.turnNumber,
          },
          updatedAt: Date.now(),
        }));
        return;
      }

      setAiThinking(true);
      const decision = computeAiMove(
        board,
        stateBeforeAi.lockedCells,
        stateBeforeAi.completedWordIds,
        workingAiRack,
        workingBag.length,
        stateBeforeAi.difficultyMode,
        stateBeforeAi.bonusCellKeys,
        stateBeforeAi.doubleWordCellKeys ?? [],
        !stateBeforeAi.lastAiSwapped
      );

      if (decision.action === 'pass') {
        setAiThinking(false);
        setGame((prev) => ({ ...prev, turn: 'player', lastAiSwapped: false }));
        return;
      }

      if (decision.action === 'swap') {
        const swapTimer = window.setTimeout(() => {
          const exchanged = exchangeSelectedTiles(workingAiRack, decision.tileIds, workingBag);
          playTap();
          showFeedback(
            fmt(t.aiSwappedToast, { ai: aiCfg.aiName, n: exchanged.swappedCount }),
            'gold'
          );
          const summary: LastAiSummary = {
            action: 'swap',
            tileCount: exchanged.swappedCount,
            points: 0,
            completedWords: [],
            fullRack: false,
            doubleWordHit: false,
            bonusCount: 0,
            turnNumber: stateBeforeAi.turnNumber,
          };
          setGame({
            ...stateBeforeAi,
            aiRack: exchanged.rack,
            bag: exchanged.bag,
            turn: 'player',
            turnNumber: stateBeforeAi.turnNumber + 1,
            lastAiSwapped: true,
            lastAiSummary: summary,
            updatedAt: Date.now(),
          });
          setAiThinking(false);
        }, 1050);
        aiTimersRef.current.push(swapTimer);
        return;
      }

      const aiMoves = decision.placements;
      const aiRackSizeAtStart = workingAiRack.length;
      const startDelay = 1150;
      const flightMs = 380;
      const stepDelay = 520;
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
            pencilNotes: stripPencilKeys(prev.pencilNotes, [move.cellKey]),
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
          aiRackSizeAtStart,
          stateBeforeAi.bonusCellKeys,
          0,
          false,
          false,
          stateBeforeAi.doubleWordCellKeys ?? []
        );

        // Remove played tiles strictly from AI's own blind rack and refill ONLY from `bag` (NEVER touch `playerRack`!)
        const usedAiIds = new Set(evalRes.correct.map((c) => c.tile.id));
        const remainingAiRack = workingAiRack.filter((tk) => !usedAiIds.has(tk.id));
        const refilledAi = refillRack(remainingAiRack, workingBag, 5);
        const isBoardFull = Object.keys(evalRes.nextLocked).length >= board.letterCells.length;

        if (evalRes.breakdown.completedWords.length > 0) {
          playWordComplete();
          const celebKeys = evalRes.breakdown.completedWords.flatMap((w) => board.wordCells[w.id]);
          setCelebratingCellKeys(celebKeys);
          window.setTimeout(() => setCelebratingCellKeys([]), 700);
          if (settings.animatedReactions) {
            const aiDoubleSet = new Set(stateBeforeAi.doubleWordCellKeys ?? []);
            const aiRealWords = evalRes.breakdown.completedWords.filter((w) => w.word.length >= 2);
            aiRealWords.forEach((w, idx) => {
              const cells = board.wordCells[w.id] ?? [];
              const anchor = cells[0];
              if (!anchor) return;
              const hitsDouble = aiDoubleSet.size > 0 && cells.some((k) => aiDoubleSet.has(k));
              const pts = w.word.length + (hitsDouble ? w.word.length : 0);
              const tId = window.setTimeout(() => {
                setScoringWordKeys(cells);
                setScoringWordBadge({
                  id: Date.now() + Math.random() + idx,
                  cellKey: anchor,
                  label: hitsDouble ? `+${pts} ×2M` : `+${pts}`,
                  isDouble: hitsDouble,
                });
                setAiScorePopKey((k) => k + 1);
                if (idx > 0) playPlace(idx);
              }, idx * 320);
              fxTimersRef.current.push(tId);
            });
            if (aiRealWords.length > 0) {
              const clearId = window.setTimeout(() => {
                setScoringWordKeys([]);
                setScoringWordBadge(null);
              }, aiRealWords.length * 320 + 260);
              fxTimersRef.current.push(clearId);
            }
          }
        }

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
          if (evalRes.breakdown.doubleWordBonus > 0) {
            aiOrbItems.push({ cellKey: lastAiKey, label: `×2M +${evalRes.breakdown.doubleWordBonus}` });
          }
          if (evalRes.breakdown.fullRackBonus > 0) {
            aiOrbItems.push({ cellKey: lastAiKey, label: `+${evalRes.breakdown.fullRackBonus}` });
          }
        }
        launchPointOrbs(aiOrbItems, 'ai');
        const extraTag =
          evalRes.breakdown.doubleWordBonus > 0
            ? ' · ×2M'
            : evalRes.breakdown.fullRackBonus > 0
              ? ` · ${t.fullRack}`
              : evalRes.breakdown.bonusCellPoints > 0
                ? ' (★)'
                : '';
        showFeedback(
          `${fmt(t.aiPlayedSummary, {
            ai: aiCfg.aiName,
            n: evalRes.correct.length,
            pts: evalRes.breakdown.totalPoints,
          })}${extraTag}`,
          'gold'
        );

        const summary: LastAiSummary = {
          action: 'play',
          tileCount: evalRes.correct.length,
          points: evalRes.breakdown.totalPoints,
          completedWords: evalRes.breakdown.completedWords.map((w) => w.word),
          fullRack: evalRes.breakdown.fullRackBonus > 0,
          doubleWordHit: evalRes.breakdown.doubleWordBonus > 0,
          bonusCount: evalRes.breakdown.bonusCellCount,
          turnNumber: stateBeforeAi.turnNumber,
        };

        // Endgame race safety: if player has 0 tiles & bag is empty while AI still holds tiles, AI continues cleanly
        const playerOutOfTiles = stateBeforeAi.playerRack.length === 0 && refilledAi.bag.length === 0;
        const nextTurn: 'player' | 'ai' =
          !isBoardFull && playerOutOfTiles && refilledAi.rack.length > 0 ? 'ai' : 'player';

        const nextState: SavedGameState = {
          ...stateBeforeAi,
          lockedCells: evalRes.nextLocked,
          pencilNotes: stripPencilKeys(
            stateBeforeAi.pencilNotes,
            evalRes.correct.map((c) => c.cellKey)
          ),
          completedWordIds: evalRes.nextCompletedWordIds,
          playerRack: stateBeforeAi.playerRack,
          aiRack: refilledAi.rack,
          bag: refilledAi.bag,
          aiScore: stateBeforeAi.aiScore + evalRes.breakdown.totalPoints,
          turn: nextTurn,
          finished: isBoardFull,
          turnNumber: stateBeforeAi.turnNumber + 1,
          lastAiSwapped: false,
          lastAiSummary: summary,
          updatedAt: Date.now(),
        };

        setGame(nextState);
        setAiThinking(false);
      }, startDelay + (aiMoves.length - 1) * stepDelay + flightMs + 280);

      aiTimersRef.current.push(finishTimerId);
    },
    [
      board,
      launchPointOrbs,
      settings.animatedReactions,
      showFeedback,
      t.aiPassedToast,
      t.aiPlayedSummary,
      t.aiSwappedToast,
      t.fullRack,
    ]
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
      turn: prev.mode === 'duel' && (prev.aiRack.length > 0 || prev.bag.length > 0) ? 'ai' : 'player',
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
    if (!tutorialDismissed) {
      dismissTutorial();
    }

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
      matchShield,
      game.doubleWordCellKeys ?? []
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
    const doubleWordSet = new Set(game.doubleWordCellKeys ?? []);
    const realCompletedEarly = b.completedWords.filter((w) => w.word.length >= 2);
    const animateWordCascade = realCompletedEarly.length > 0 && settings.animatedReactions;
    const playerOrbs: { cellKey: string; label: string; isPenalty?: boolean }[] = [];
    for (const c of evalRes.correct) {
      const base = bonusSet.has(c.cellKey) ? 4 : 1;
      playerOrbs.push({ cellKey: c.cellKey, label: `+${base * mult}` });
    }
    const lastCorrectKey = evalRes.correct[evalRes.correct.length - 1]?.cellKey;
    if (lastCorrectKey) {
      for (const w of b.completedWords) {
        if (animateWordCascade && w.word.length >= 2) continue;
        playerOrbs.push({ cellKey: lastCorrectKey, label: `+${w.word.length * mult}` });
      }
      if (b.doubleWordBonus > 0 && !animateWordCascade) {
        playerOrbs.push({ cellKey: lastCorrectKey, label: `×2M +${b.doubleWordBonus * mult}` });
      }
      if (b.fullRackBonus > 0) {
        playerOrbs.push({ cellKey: lastCorrectKey, label: `+${b.fullRackBonus * mult}` });
      }
      if (b.streakBonus > 0) {
        playerOrbs.push({ cellKey: lastCorrectKey, label: `★+${b.streakBonus * mult}` });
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
        const aiCanAct = game.aiRack.length > 0 || game.bag.length > 0;
        showFeedback(
          aiCanAct ? `${penText} · ${fmt(t.aiTurnNote, { name: diffConfig.aiName })}` : penText,
          'rose'
        );
        setGame((prev) => ({
          ...prev,
          playerScore: nextPlayerScore,
          playerStreak: 0,
          turn: aiCanAct ? 'ai' : 'player',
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

    const realCompletedWords = realCompletedEarly;
    const hasFullRack = b.fullRackBonus > 0;
    const isPerfectMulti = evalRes.wrong.length === 0 && evalRes.correct.length >= 3;
    const queuedBanners: Omit<CandyComboBanner, 'id'>[] = [];

    if (realCompletedWords.length > 0 || hasFullRack) {
      const nextConsecutiveWords = consecutiveWordsSolved + realCompletedWords.length;
      setConsecutiveWordsSolved(nextConsecutiveWords);
      if (realCompletedWords.length > 0) {
        onWordsLearned(realCompletedWords.filter((w) => !w.isPartial));
        const celebKeys = realCompletedWords.flatMap((w) => board.wordCells[w.id]);
        setCelebratingCellKeys(celebKeys);
        window.setTimeout(() => setCelebratingCellKeys([]), 750);

        // Sequential word-by-word golden highlight + floating +L / +2L pill + flying orb
        if (animateWordCascade) {
          realCompletedWords.forEach((w, idx) => {
            const cells = board.wordCells[w.id] ?? [];
            const anchor = cells[0] ?? lastCorrectKey;
            if (!anchor) return;
            const hitsDouble = doubleWordSet.size > 0 && cells.some((k) => doubleWordSet.has(k));
            const wordPts = (w.word.length + (hitsDouble ? w.word.length : 0)) * mult;
            const stepTimer = window.setTimeout(() => {
              setScoringWordKeys(cells);
              setScoringWordBadge({
                id: Date.now() + Math.random() + idx,
                cellKey: anchor,
                label: hitsDouble ? `+${wordPts} ×2M` : `+${wordPts}`,
                isDouble: hitsDouble,
              });
              setScorePopKey((k) => k + 1);
              if (idx > 0) playPlace(idx);
              launchPointOrbs(
                [{ cellKey: anchor, label: hitsDouble ? `×2M +${wordPts}` : `+${wordPts}` }],
                'player'
              );
            }, idx * 380);
            fxTimersRef.current.push(stepTimer);
          });
          const clearTimer = window.setTimeout(() => {
            setScoringWordKeys([]);
            setScoringWordBadge(null);
          }, realCompletedWords.length * 380 + 360);
          fxTimersRef.current.push(clearTimer);
        }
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
          if (settings.animatedReactions) {
            confetti({
              particleCount: comboRank >= 4 ? 60 : 34,
              spread: comboRank >= 4 ? 80 : 60,
              origin: { y: 0.52 },
              colors: ['#F59E0B', '#1D6F5A', '#45B08E', '#F97316', '#EC4899'],
            });
          }
          const titles: Record<number, string> = {
            2: t.superb,
            3: t.brilliant,
            4: t.masterful,
            5: t.exceptional,
          };
          if (isPerfectMulti) {
            queuedBanners.push({
              word: fmt(t.perfectRackBanner, { n: evalRes.correct.length }),
              subtitle: t.perfectRackSub,
              tier: evalRes.correct.length >= 4 ? 4 : 3,
              icon: 'star',
            });
          }
          if (hasFullRack) {
            queuedBanners.push({
              word: t.fullRackBanner,
              subtitle: fmt(t.fullRackPoints, { n: b.fullRackBonus * mult }),
              tier: 5,
              icon: 'bouquet',
            });
          } else {
            queuedBanners.push({
              word: titles[comboRank],
              subtitle: t.keepGoing,
              tier: comboRank as 2 | 3 | 4 | 5,
              icon: comboRank >= 4 ? 'crown' : 'trophy',
            });
          }
        } else {
          playWordComplete();
          if (isPerfectMulti) {
            queuedBanners.push({
              word: fmt(t.perfectRackBanner, { n: evalRes.correct.length }),
              subtitle: t.perfectRackSub,
              tier: evalRes.correct.length >= 4 ? 4 : 3,
              icon: 'star',
            });
          }
          queuedBanners.push({
            word: t.goodJob,
            subtitle: `+${b.totalPoints} pts`,
            tier: 1,
            icon: 'star',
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
      if (!isBoardFull && isPerfectMulti) {
        queuedBanners.push({
          word: fmt(t.perfectRackBanner, { n: evalRes.correct.length }),
          subtitle: t.perfectRackSub,
          tier: evalRes.correct.length >= 4 ? 4 : 3,
          icon: 'star',
        });
      }
    }

    if (isBoardFull && game.mode === 'duel' && nextPlayerScore - game.aiScore >= 25 && settings.animatedReactions) {
      enqueueBanners([
        {
          word: t.legendaryLeadBanner,
          subtitle: fmt(t.legendaryLeadSub, { n: nextPlayerScore - game.aiScore }),
          tier: 5,
          icon: 'crown',
          fast: true,
        },
      ]);
      setVictoryModalDelay(true);
      const delayId = window.setTimeout(() => setVictoryModalDelay(false), 1100);
      fxTimersRef.current.push(delayId);
    } else if (queuedBanners.length > 0) {
      const capped = queuedBanners.slice(0, 2);
      const fast = capped.length > 1;
      enqueueBanners(capped.map((item) => ({ ...item, fast })));
    }

    const usedIds = new Set(evalRes.correct.map((c) => c.tile.id));
    const remainingRack = game.playerRack.filter((tk) => !usedIds.has(tk.id));
    const refilled = refillRack(remainingRack, game.bag, 5);

    showFeedback(buildBreakdownReceipt(b, t), b.totalPoints < 0 ? 'rose' : 'accent');

    const aiCanAct = game.mode === 'duel' && (game.aiRack.length > 0 || refilled.bag.length > 0);
    const nextTurn = isBoardFull || !aiCanAct ? 'player' : 'ai';

    setGame({
      ...game,
      lockedCells: evalRes.nextLocked,
      pencilNotes: stripPencilKeys(
        game.pencilNotes,
        evalRes.correct.map((c) => c.cellKey)
      ),
      completedWordIds: evalRes.nextCompletedWordIds,
      playerRack: refilled.rack,
      aiRack: game.aiRack,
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
    fxTimersRef.current.forEach((id) => window.clearTimeout(id));
    fxTimersRef.current = [];
    bannerQueueRef.current = [];
    candyBannerActiveRef.current = false;
    setScoringWordKeys([]);
    setScoringWordBadge(null);
    setVictoryModalDelay(false);
    submittingRef.current = false;
    deleteGameSave(saveKey, accountId);
    finishedReportedRef.current = false;
    if (onRequestNewPuzzle) {
      onRequestNewPuzzle();
      return;
    }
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

  // Combined unseen tile counts (bag in Solo; bag + AI's hidden rack in Duel — never leaks AI's exact hand!)
  const unseenCounts = useMemo(() => {
    const map = new Map<string, number>();
    const pool = mode === 'duel' ? [...game.bag, ...game.aiRack] : game.bag;
    for (const tk of pool) {
      map.set(tk.letter, (map.get(tk.letter) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [game.aiRack, game.bag, mode]);

  const unseenTotal = mode === 'duel' ? game.bag.length + game.aiRack.length : game.bag.length;

  const handleClickNewGrid = () => {
    if (!onRequestNewPuzzle) return;
    playTap();
    setShowCluePopover(false);
    setShowScorePopover(false);
    setShowAiPopover(false);
    if (hasPlayerMadeProgress(game) || pendingCount > 0) {
      setShowNewGridConfirm(true);
    } else {
      onRequestNewPuzzle();
    }
  };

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

        <div className="flex items-center gap-1.5 shrink-0">
          {onRequestNewPuzzle && (
            <button
              type="button"
              onClick={handleClickNewGrid}
              className="w-8.5 h-8.5 rounded-full game-btn-circle flex items-center justify-center shrink-0 cursor-pointer"
              aria-label={t.newGrid}
              title={t.newGrid}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playTap();
              onOpenSettings();
            }}
            className="w-8.5 h-8.5 rounded-full game-btn-circle flex items-center justify-center shrink-0 cursor-pointer"
            aria-label={t.settings}
          >
            <SettingsGameIcon className="w-5 h-5" />
          </button>
        </div>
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
                  setShowAiPopover(false);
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
                role="button"
                tabIndex={0}
                onClick={() => {
                  playTap();
                  setShowCluePopover(false);
                  setShowScorePopover(false);
                  setShowAiPopover((v) => !v);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setShowAiPopover((v) => !v);
                  }
                }}
                aria-label={fmt(t.aiLastMoveTitle, { ai: diffConfig.aiName })}
                style={{
                  backgroundColor: game.turn === 'ai' ? 'var(--lx-gold-soft)' : 'var(--lx-surface-muted)',
                  color: game.turn === 'ai' ? 'var(--lx-gold)' : 'var(--lx-text-secondary)',
                  border: game.turn === 'ai' ? '2px solid var(--lx-gold)' : '1.5px solid var(--lx-border)',
                }}
                className={`min-w-[50px] h-[30px] px-2 rounded-[9px] flex items-center justify-center text-[16px] font-black tabular-nums cursor-pointer active:scale-95 transition-all ${
                  aiScorePopKey > 0 ? 'animate-score-pop' : ''
                }`}
              >
                {displayAiScore}
              </span>
              <div className="flex flex-col items-start leading-none max-w-[70px]">
                <span
                  style={{ color: game.turn === 'ai' ? 'var(--lx-text)' : 'var(--lx-text-muted)' }}
                  className="font-extrabold truncate w-full text-[13px]"
                >
                  {diffConfig.aiName}
                </span>
                <span
                  className="flex items-center gap-[2px] mt-[2px]"
                  aria-label={fmt(t.aiTilesCount, { n: game.aiRack.length })}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span
                      key={i}
                      style={{
                        backgroundColor:
                          i < game.aiRack.length
                            ? 'var(--lx-gold)'
                            : 'color-mix(in srgb, var(--lx-border) 65%, transparent)',
                      }}
                      className="w-[4.5px] h-[6px] rounded-[1.5px] block"
                    />
                  ))}
                </span>
              </div>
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

        {/* Bag Peek Pill + Glossy Striped 3-Star Progress Bar + Pencil Toggle (same single row -> 0px extra height!) */}
        <div className="max-w-[356px] mx-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTap();
              setShowScorePopover(false);
              setShowAiPopover(false);
              setShowCluePopover(false);
              setShowBagModal(true);
            }}
            style={{
              backgroundColor: 'var(--lx-surface)',
              border: '1.5px solid var(--lx-border)',
              color: 'var(--lx-text-secondary)',
            }}
            className="h-[22px] px-2 rounded-full inline-flex items-center gap-1 text-[10px] font-black tabular-nums shrink-0 cursor-pointer active:scale-95 transition"
            aria-label={`${t.bagLabel} ${game.bag.length}`}
          >
            <Package className="w-3 h-3 opacity-75" />
            <span>
              {t.bagLabel} · {game.bag.length}
            </span>
          </button>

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
              <StarGameIcon key={n} className="w-3.5 h-3.5" active={earnedStars >= n} />
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              playTap();
              setShowScorePopover(false);
              setShowAiPopover(false);
              setShowCluePopover(false);
              setSelectedTileId(null);
              setPencilMode((v) => !v);
            }}
            style={{
              backgroundColor: pencilMode ? '#D97706' : 'var(--lx-surface)',
              border: pencilMode ? '1.5px solid #B45309' : '1.5px solid var(--lx-border)',
              color: pencilMode ? '#FFFFFF' : 'var(--lx-text-secondary)',
            }}
            className="h-[22px] px-2 rounded-full inline-flex items-center gap-1 text-[10px] font-black shrink-0 cursor-pointer active:scale-95 transition"
            aria-pressed={pencilMode}
            aria-label={t.pencilMode}
          >
            <Pencil className="w-3 h-3" />
            <span>{t.pencilMode}</span>
          </button>
        </div>

        {/* Floating AI Last-Turn Transparency Popover (overlay — never shifts grid) */}
        {showAiPopover && mode === 'duel' && (
          <div
            style={{ backgroundColor: 'var(--lx-surface)', border: '2px solid var(--lx-gold)' }}
            className="absolute right-3 top-full mt-1 z-40 w-[min(270px,calc(100%-24px))] rounded-[16px] p-3 shadow-xl space-y-2 animate-tile-pop"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12px] font-black uppercase tracking-wide truncate">
                  {fmt(t.aiLastMoveTitle, { ai: diffConfig.aiName })}
                </p>
                <p className="text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                  {t.aiFairBadge} · {fmt(t.aiTilesCount, { n: game.aiRack.length })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAiPopover(false)}
                className="w-6 h-6 rounded-full flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
                aria-label={t.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {!game.lastAiSummary ? (
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-[12px] font-medium">
                {t.noTurnYet}
              </p>
            ) : game.lastAiSummary.action === 'swap' ? (
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] font-semibold">
                {fmt(t.aiSwappedToast, { ai: diffConfig.aiName, n: game.lastAiSummary.tileCount })}
              </p>
            ) : game.lastAiSummary.action === 'pass' ? (
              <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] font-semibold">
                {fmt(t.aiPassedToast, { ai: diffConfig.aiName })}
              </p>
            ) : (
              <div className="space-y-1 text-[12px] font-semibold">
                <div className="flex justify-between">
                  <span style={{ color: 'var(--lx-text-secondary)' }}>
                    {fmt(t.aiPlayedSummary, {
                      ai: diffConfig.aiName,
                      n: game.lastAiSummary.tileCount,
                      pts: game.lastAiSummary.points,
                    })}
                  </span>
                </div>
                {game.lastAiSummary.completedWords.length > 0 && (
                  <p className="text-[11.5px] font-extrabold text-amber-700 dark:text-amber-300">
                    {game.lastAiSummary.completedWords.map((w) => `« ${w} »`).join(' · ')}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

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
                {lastTurnBreakdown.doubleWordBonus > 0 && (
                  <div className="flex justify-between">
                    <span className="font-extrabold text-amber-700 dark:text-amber-300">
                      {t.doubleWordLabel}
                      {lastTurnBreakdown.doubleWordWords.length > 0
                        ? ` (${lastTurnBreakdown.doubleWordWords.join(', ')})`
                        : ''}
                    </span>
                    <span className="font-black tabular-nums text-[#D4811B]">
                      +{lastTurnBreakdown.doubleWordBonus}
                    </span>
                  </div>
                )}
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
          doubleWordCellKeys={game.doubleWordCellKeys ?? []}
          pencilNotes={game.pencilNotes ?? {}}
          pencilMode={pencilMode}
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
          scoringWordKeys={scoringWordKeys}
          scoringWordBadge={scoringWordBadge}
          tutorialHighlightKeys={
            tutorialState?.move?.wordId ? board.wordCells[tutorialState.move.wordId] ?? [] : []
          }
          tutorialTargetKey={tutorialState?.move?.cellKey ?? null}
          tutorialShowHand={
            Boolean(tutorialState?.move) && selectedTileId === tutorialState?.move?.tileId
          }
          aiTargetCellKey={aiTargetCellKey}
          draggingFromCellKey={drag?.active && drag.source === 'board' ? drag.fromCellKey ?? null : null}
          onSelectClue={handleSelectClue}
          onClickLetterCell={handleClickLetterCell}
          onStartDragFromBoard={(key, tile, e) => startDrag(tile, 'board', e, key)}
        />

        {/* Non-blocking 3-step spotlight tutorial coach bubble (auto-positioned away from target cell) */}
        {tutorialState && !feedback && (
          <div
            className={`absolute left-1/2 -translate-x-1/2 z-[28] w-[calc(100%-24px)] max-w-[340px] pointer-events-auto ${
              tutorialState.step === 3 || (tutorialState.move && tutorialState.move.row < board.puzzle.rows / 2)
                ? 'bottom-1.5'
                : 'top-1.5'
            }`}
          >
            <div
              style={{
                backgroundColor: 'rgba(18, 61, 44, 0.96)',
                border: '1.5px solid #FBBF24',
                color: '#FFFDF7',
              }}
              className="rounded-[14px] px-3 py-2 shadow-xl flex items-center gap-2.5 animate-sheet-up"
            >
              <span className="px-2 py-0.5 rounded-full bg-[#FBBF24] text-[#1A231F] text-[10.5px] font-black shrink-0 tabular-nums">
                {fmt(t.tutStepCounter, { n: tutorialState.step, total: 3 })}
              </span>
              <p className="flex-1 min-w-0 text-[12px] font-bold leading-snug">
                {tutorialState.step === 1 && tutorialState.move
                  ? fmt(t.tutStep1, { letter: tutorialState.move.letter })
                  : tutorialState.step === 2 && tutorialState.move
                    ? fmt(t.tutStep2, { letter: tutorialState.move.letter })
                    : fmt(t.tutStep3, { btn: t.submit })}
              </p>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  dismissTutorial();
                }}
                className="text-[11px] font-extrabold text-[#FDE68A] underline underline-offset-2 shrink-0 cursor-pointer px-1 py-0.5"
              >
                {t.tutSkip}
              </button>
            </div>
          </div>
        )}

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

            const isTutorialTile =
              Boolean(tutorialState?.move) && tutorialState?.move?.tileId === tile.id && !isSelected;

            return (
              <button
                key={tile.id}
                type="button"
                disabled={!isPlayerTurn}
                onClick={() => handleClickRackTile(tile)}
                onPointerDown={(e) => startDrag(tile, 'rack', e)}
                className={`relative ${sizeCls} flex items-center justify-center text-[clamp(21px,3.1dvh,26px)] font-black select-none touch-none transition-transform cursor-grab active:cursor-grabbing ${
                  isSelected ? 'lx-tile-selected -translate-y-1.5 scale-105' : 'lx-tile hover:-translate-y-0.5'
                } ${isTutorialTile ? 'animate-tutorial-pulse z-20 -translate-y-1' : ''} ${
                  isBeingDragged ? 'opacity-25 scale-95' : ''
                } ${!isPlayerTurn ? 'opacity-55 cursor-not-allowed' : ''}`}
              >
                {tile.letter}
                {isTutorialTile && (
                  <span className="pointer-events-none absolute -bottom-3 -right-2.5 z-30 animate-hand-nudge">
                    <PointerHandIcon className="w-7 h-7" />
                  </span>
                )}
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
                tutorialState?.step === 3 && pendingCount > 0 && isPlayerTurn
                  ? undefined
                  : pendingCount > 0 && isPlayerTurn
                    ? '0 5px 0 #124E32, inset 0 2.5px 0 rgba(255,255,255,0.42), inset 0 -2px 0 rgba(0,0,0,0.16)'
                    : '0 5px 0 #A89062, inset 0 2px 0 rgba(255,255,255,0.85)',
            }}
            className={`relative flex-1 max-w-[172px] h-[52px] rounded-[15px] font-black text-[17px] tracking-tight flex items-center justify-center gap-2 cursor-pointer ${
              pendingCount > 0 && isPlayerTurn
                ? 'game-btn-emerald'
                : mode === 'duel' && isPlayerTurn
                  ? 'game-btn-cream'
                  : 'opacity-45 game-btn-cream cursor-not-allowed'
            } ${tutorialState?.step === 3 && pendingCount > 0 && isPlayerTurn ? 'animate-tutorial-pulse z-20' : ''}`}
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
            {tutorialState?.step === 3 && pendingCount > 0 && isPlayerTurn && (
              <span className="pointer-events-none absolute -top-3.5 right-2 z-30 animate-hand-nudge">
                <PointerHandIcon className="w-8 h-8" />
              </span>
            )}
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

      {/* Mode Crayon (Draft Notes) Floating A-Z Overlay — never shifts the board! */}
      {pencilMode && !game.finished && (
        <div
          style={{
            backgroundColor: 'var(--lx-surface)',
            borderTop: '2px solid #D97706',
            boxShadow: '0 -8px 24px rgba(0,0,0,0.18)',
          }}
          className="fixed inset-x-0 bottom-0 z-40 pb-safe px-2 pt-2 pb-2.5 animate-sheet-up"
        >
          <div className="w-full max-w-md mx-auto space-y-1.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <p className="text-[11px] font-extrabold text-amber-800 dark:text-amber-300 min-w-0 flex items-center gap-1">
                <Pencil className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.pencilHint}</span>
              </p>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setGame((prev) => ({ ...prev, pencilNotes: {} }));
                  }}
                  style={{ border: '1px solid var(--lx-border)', color: 'var(--lx-text-secondary)' }}
                  className="px-2 py-0.5 rounded-[7px] text-[10.5px] font-extrabold cursor-pointer"
                >
                  {t.pencilErase}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setPencilMode(false);
                  }}
                  className="w-6.5 h-6.5 rounded-full game-btn-circle flex items-center justify-center cursor-pointer"
                  aria-label={t.close}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            {(settings.language === 'fr' ? KEYBOARD_AZERTY : KEYBOARD_QWERTY).map((row, rIdx) => (
              <div key={rIdx} className="flex items-center justify-center gap-1">
                {row.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => handlePencilLetter(ch)}
                    style={{
                      backgroundColor: 'var(--lx-bg)',
                      border: '1.5px solid var(--lx-border)',
                      color: 'var(--lx-text)',
                    }}
                    className="flex-1 max-w-[36px] h-[34px] rounded-[8px] text-[14px] font-black active:scale-95 transition cursor-pointer"
                  >
                    {ch}
                  </button>
                ))}
                {rIdx === 2 && (
                  <button
                    type="button"
                    onClick={() => handlePencilLetter(null)}
                    style={{
                      backgroundColor: '#FEF3C7',
                      border: '1.5px solid #D97706',
                      color: '#92400E',
                    }}
                    className="px-2.5 h-[34px] rounded-[8px] text-[11px] font-black inline-flex items-center gap-1 active:scale-95 cursor-pointer"
                    aria-label={t.pencilClear}
                  >
                    <Delete className="w-3.5 h-3.5" />
                    <span>{t.pencilClear}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unseen Tile Bag Peek Modal (bag + AI hidden rack combined in Duel — zero cheating!) */}
      {showBagModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowBagModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--lx-surface)',
              color: 'var(--lx-text)',
              border: '2px solid var(--lx-border)',
            }}
            className="w-full max-w-sm rounded-[24px] p-4 shadow-xl space-y-3 animate-tile-pop"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Package className="w-5 h-5 text-[#1C6B56] shrink-0" />
                <h2 className="text-[16px] font-black truncate">
                  {fmt(t.bagModalTitle, { n: unseenTotal })}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowBagModal(false)}
                className="w-8 h-8 rounded-full game-btn-circle flex items-center justify-center cursor-pointer"
                aria-label={t.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12px] font-semibold leading-snug">
              {mode === 'duel'
                ? fmt(t.bagUnseenNoteDuel, {
                    bag: game.bag.length,
                    ai: diffConfig.aiName,
                    aiCount: game.aiRack.length,
                  })
                : t.bagUnseenNoteSolo}
            </p>
            {unseenCounts.length === 0 ? (
              <p style={{ color: 'var(--lx-text-muted)' }} className="text-center py-4 text-[13px] font-bold">
                {t.bagEmpty}
              </p>
            ) : (
              <div className="grid grid-cols-6 gap-1.5">
                {unseenCounts.map(([letter, count]) => (
                  <div
                    key={letter}
                    style={{
                      backgroundColor: 'var(--lx-bg)',
                      border: '1.5px solid var(--lx-border)',
                    }}
                    className="rounded-[9px] py-1.5 flex flex-col items-center justify-center leading-none"
                  >
                    <span className="text-[15px] font-black">{letter}</span>
                    <span style={{ color: 'var(--lx-text-muted)' }} className="text-[10px] font-extrabold mt-0.5">
                      ×{count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Selective 1-5 Tile Swap Modal */}
      {showSwapModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowSwapModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--lx-surface)',
              color: 'var(--lx-text)',
              border: '2px solid var(--lx-border)',
            }}
            className="w-full max-w-md rounded-t-[26px] sm:rounded-[26px] p-4 pb-safe shadow-xl space-y-3.5 animate-sheet-up"
          >
            {(() => {
              const maxSwap = Math.min(game.playerRack.length, game.bag.length);
              return (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[17px] font-black">
                      {fmt(t.swapSelectTitle, { max: maxSwap })}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        setSwapSelectedIds(game.playerRack.slice(0, maxSwap).map((tk) => tk.id));
                      }}
                      style={{ border: '1px solid var(--lx-border)', color: 'var(--lx-accent)' }}
                      className="px-2.5 py-1 rounded-[8px] text-[11.5px] font-black cursor-pointer"
                    >
                      {t.swapAllBtn}
                    </button>
                  </div>
                  <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[12.5px] font-semibold">
                    {t.swapSelectSub}
                  </p>
                  <div className="flex items-center justify-center gap-2.5 py-1">
                    {game.playerRack.map((tile) => {
                      const picked = swapSelectedIds.includes(tile.id);
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          onClick={() => {
                            playTap();
                            setSwapSelectedIds((prev) => {
                              if (prev.includes(tile.id)) return prev.filter((id) => id !== tile.id);
                              if (prev.length >= maxSwap) return [...prev.slice(1), tile.id];
                              return [...prev, tile.id];
                            });
                          }}
                          className={`w-12 h-12 rounded-[11px] flex items-center justify-center text-[22px] font-black transition cursor-pointer ${
                            picked ? 'lx-tile-selected -translate-y-1.5 scale-105' : 'lx-tile opacity-55'
                          }`}
                        >
                          {tile.letter}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowSwapModal(false)}
                      className="h-11 rounded-[12px] game-btn-cream font-extrabold text-[14px] cursor-pointer"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="button"
                      disabled={swapSelectedIds.length === 0}
                      onClick={handleConfirmSelectiveSwap}
                      className="h-11 rounded-[12px] game-btn-emerald font-black text-[14px] cursor-pointer disabled:opacity-45"
                    >
                      {fmt(t.swapConfirmBtn, { n: swapSelectedIds.length })}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Confirm "Nouvelle grille" when progress exists */}
      {showNewGridConfirm && onRequestNewPuzzle && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowNewGridConfirm(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--lx-surface)',
              color: 'var(--lx-text)',
              border: '2px solid var(--lx-border)',
            }}
            className="w-full max-w-sm rounded-[24px] p-5 shadow-xl space-y-3.5 animate-tile-pop"
          >
            <h2 className="text-[18px] font-black">{t.newGridConfirmTitle}</h2>
            <p style={{ color: 'var(--lx-text-secondary)' }} className="text-[13.5px] font-semibold leading-relaxed">
              {t.newGridConfirmBody}
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowNewGridConfirm(false)}
                className="h-11 rounded-[12px] game-btn-cream font-extrabold text-[14px] cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setShowNewGridConfirm(false);
                  onRequestNewPuzzle();
                }}
                className="h-11 rounded-[12px] game-btn-emerald font-black text-[14px] cursor-pointer"
              >
                {t.newGridConfirmBtn}
              </button>
            </div>
          </div>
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

      {/* Kinetic Non-Blocking Combo Typography (queued, painted assets, zero system emojis) */}
      {candyBanner && (!game.finished || victoryModalDelay) && (
        <div
          key={candyBanner.id}
          className={`pointer-events-none fixed left-1/2 top-[43%] z-40 text-center ${
            candyBanner.fast ? 'animate-candy-banner-fast' : 'animate-candy-banner'
          }`}
        >
          <div
            style={{
              backgroundColor: 'color-mix(in srgb, var(--lx-surface) 94%, transparent)',
              border: `2px solid ${candyBanner.tier >= 3 ? 'var(--lx-gold)' : 'var(--lx-accent)'}`,
            }}
            className="px-5 py-2.5 rounded-[18px] shadow-xl flex flex-col items-center gap-1"
          >
            {candyBanner.icon && (
              <img
                src={BANNER_ICON_SRC[candyBanner.icon]}
                alt=""
                aria-hidden="true"
                className="w-11 h-11 object-contain -mt-6 drop-shadow-md"
              />
            )}
            <p
              style={{
                color: candyBanner.tier >= 3 ? 'var(--lx-gold)' : 'var(--lx-accent)',
              }}
              className="text-[21px] font-black tracking-tight leading-none whitespace-nowrap"
            >
              {candyBanner.word}
            </p>
            <p
              style={{ color: 'var(--lx-text-secondary)' }}
              className="text-[12px] font-bold mt-0.5 whitespace-nowrap"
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
      {game.finished && !victoryModalDelay && (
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
          consecutiveWins={isVictory ? streakBeforeMatch + 1 : 0}
          isDaily={isDaily}
          hasNextPuzzle={isDaily || (campaignLevel ?? 1) < TOTAL_LEVELS}
          animatedReactions={settings.animatedReactions}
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
