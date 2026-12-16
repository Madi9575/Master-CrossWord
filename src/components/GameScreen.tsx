import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Infinity as InfinityIcon,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  Settings,
  Shuffle,
  Star,
} from 'lucide-react';
import type { PuzzleDefinition, PuzzleWord } from '../data/puzzles';
import {
  DIFFICULTY_MODES,
  buildBoardModel,
  computeAiMove,
  createNewGame,
  evaluatePlacements,
  exchangeRackWithBag,
  findBestHint,
  getStreakMultiplier,
  isSavedGameValidForBoard,
  refillRack,
  type DifficultyModeId,
  type GameMode,
  type LockedCell,
  type PlacementEntry,
  type SavedGameState,
  type Tile,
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
import { CrosswordBoard } from './CrosswordBoard';
import { PatienceModal, VictoryModal, type RewardKind } from './Modals';

interface GameScreenProps {
  puzzle: PuzzleDefinition;
  mode: GameMode;
  difficultyMode: DifficultyModeId;
  isDaily: boolean;
  dailyDateKey?: string;
  campaignLevel?: number;
  consecutiveWins: number;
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
    wordsCompletedByPlayer: number;
    lettersPlacedByPlayer: number;
    bonusCellsHit: number;
    fullRacks: number;
    bestPrecisionStreak: number;
    xpEarned: number;
  }) => void;
  onNextPuzzle: () => void;
  onBackHome: () => void;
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
  word: string; // "Bien joué !", "Superbe !", "Brillant !", "Magistral !", "DIVIN !"
  subtitle: string; // "Continuez sur cette lancée" or "+14 pts • MAIN PLEINE"
  tier: 1 | 2 | 3 | 4 | 5;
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

export const GameScreen: React.FC<GameScreenProps> = ({
  puzzle,
  mode,
  difficultyMode,
  isDaily,
  dailyDateKey,
  campaignLevel,
  consecutiveWins,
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
}) => {
  const board = useMemo(() => buildBoardModel(puzzle), [puzzle]);
  const diffConfig = DIFFICULTY_MODES[difficultyMode];
  const saveKey = `${puzzle.id}_${mode}_${difficultyMode}_${settings.language}`;

  const [game, setGame] = useState<SavedGameState>(() => {
    const saved = loadGameSave(saveKey);
    if (isSavedGameValidForBoard(saved, board)) {
      return {
        ...saved,
        bonusCellKeys: saved.bonusCellKeys ?? [],
        playerStreak: saved.playerStreak ?? 0,
      };
    }
    return createNewGame(board, mode, difficultyMode, isDaily);
  });

  const [bestMatchStreak, setBestMatchStreak] = useState(0);
  const [consecutiveWordsSolved, setConsecutiveWordsSolved] = useState(0);
  const [candyBanner, setCandyBanner] = useState<CandyComboBanner | null>(null);
  const [scorePopKey, setScorePopKey] = useState(0);
  const [aiScorePopKey, setAiScorePopKey] = useState(0);
  const [showPatienceModal, setShowPatienceModal] = useState(false);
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
  const [feedback, setFeedback] = useState<FeedbackPill | null>(null);
  const [aiThinking, setAiThinking] = useState(false);

  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverCellKey, setHoverCellKey] = useState<string | null>(null);
  const suppressNextClickRef = useRef(false);
  const finishedReportedRef = useRef(false);
  const aiTimersRef = useRef<number[]>([]);
  const aiBadgeRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    aiTimersRef.current.forEach((id) => window.clearTimeout(id));
    aiTimersRef.current = [];
    const saved = loadGameSave(saveKey);
    if (isSavedGameValidForBoard(saved, board)) {
      setGame({
        ...saved,
        bonusCellKeys: saved.bonusCellKeys ?? [],
        playerStreak: saved.playerStreak ?? 0,
      });
    } else {
      setGame(createNewGame(board, mode, difficultyMode, isDaily));
    }
    setBestMatchStreak(0);
    setConsecutiveWordsSolved(0);
    setCandyBanner(null);
    setShowPatienceModal(false);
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
  }, [board, puzzle, mode, difficultyMode, isDaily, saveKey]);

  useEffect(() => {
    if (game.finished) {
      deleteGameSave(saveKey);
    } else {
      saveGameState(saveKey, { ...game, updatedAt: Date.now() });
    }
  }, [game, saveKey]);

  const xpEarned = useMemo(() => {
    const won = game.mode === 'solo' || game.playerScore > game.aiScore;
    const base = Math.max(25, game.playerScore);
    const tierMult = diffConfig.tier === 'Expert' ? 1.5 : diffConfig.tier === 'Difficile' ? 1.25 : 1;
    return Math.round((base + (won ? 35 : 15)) * tierMult);
  }, [diffConfig.tier, game.aiScore, game.mode, game.playerScore]);

  useEffect(() => {
    if (game.finished && !finishedReportedRef.current) {
      finishedReportedRef.current = true;
      const won = game.mode === 'solo' || game.playerScore > game.aiScore;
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
        won,
        wordsCompletedByPlayer: game.playerWordsCompleted,
        lettersPlacedByPlayer,
        bonusCellsHit,
        fullRacks: game.playerFullRacks,
        bestPrecisionStreak: bestMatchStreak,
        xpEarned,
      });

      // Exaggerated Grand Victory Fanfare + Real Crowd Applause & Cheering + Bouquet Explosion!
      playGrandVictoryFanfare(isDaily || (won && consecutiveWins + 1 >= 2));

      const bouquetColors = ['#F97316', '#F43F5E', '#FBBF24', '#1D6F5A', '#45B08E', '#EC4899'];
      confetti({
        particleCount: 95,
        spread: 85,
        origin: { y: 0.56 },
        colors: bouquetColors,
      });
      window.setTimeout(() => {
        confetti({
          particleCount: 55,
          angle: 60,
          spread: 60,
          origin: { x: 0.08, y: 0.65 },
          colors: bouquetColors,
        });
        confetti({
          particleCount: 55,
          angle: 120,
          spread: 60,
          origin: { x: 0.92, y: 0.65 },
          colors: bouquetColors,
        });
      }, 280);
    }
  }, [
    bestMatchStreak,
    campaignLevel,
    consecutiveWins,
    dailyDateKey,
    game.aiScore,
    game.bonusCellKeys,
    game.finished,
    game.lockedCells,
    game.mode,
    game.playerFullRacks,
    game.playerScore,
    game.playerWordsCompleted,
    isDaily,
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
    () => new Set(Object.values(pendingMap).map((t) => t.id)),
    [pendingMap]
  );

  const pendingCount = Object.keys(pendingMap).length;
  const isPlayerTurn = game.turn === 'player' && !game.finished && !aiThinking;
  const activeWord = activeWordId ? board.wordMap[activeWordId] ?? null : null;
  const totalWords = useMemo(
    () => puzzle.words.filter((w) => w.word.length >= 2).length,
    [puzzle.words]
  );

  // Candy Crush–inspired 3-Star Score Meter thresholds scaled to grid size
  const starTarget3 = useMemo(() => Math.max(24, Math.round(board.letterCells.length * 1.15)), [board.letterCells.length]);
  const starProgressPct = Math.min(100, Math.round((game.playerScore / starTarget3) * 100));
  const earnedStars =
    game.playerScore >= starTarget3
      ? 3
      : game.playerScore >= Math.round(starTarget3 * 0.65)
        ? 2
        : game.playerScore >= Math.round(starTarget3 * 0.3)
          ? 1
          : 0;
  const currentMultiplier = getStreakMultiplier(game.playerStreak);

  // Live visual word pattern (e.g. "S _ L _ I L") for the active word!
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
    const t = window.setTimeout(() => setCandyBanner(null), 1850);
    return () => window.clearTimeout(t);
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
    const t = window.setTimeout(() => setFeedback(null), 2050);
    return () => window.clearTimeout(t);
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
          for (const [k, t] of Object.entries(next)) {
            if (t.id === tile.id) delete next[k];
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
        const tile = game.playerRack.find((t) => t.id === selectedTileId);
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
          // Dragged off board or down onto the rack -> cleanly remove & return tile to rack!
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
      for (const [k, t] of Object.entries(next)) {
        if (t.id === hint.tile.id) delete next[k];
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
    showFeedback(`Indice placé : lettre ${hint.tile.letter}`, 'accent');
  }, [activeWordId, board, game.lockedCells, game.playerRack, pendingMap, showFeedback]);

  const executeShuffle = useCallback(() => {
    playTap();
    setPendingMap({});
    setSelectedTileId(null);
    setGame((prev) => {
      const exchanged = exchangeRackWithBag(prev.playerRack, prev.bag);
      return { ...prev, playerRack: exchanged.rack, bag: exchanged.bag };
    });
    showFeedback(game.bag.length > 0 ? 'Chevalet renouvelé' : 'Lettres mélangées', 'accent');
  }, [game.bag.length, showFeedback]);

  const executeWordReveal = useCallback(() => {
    const targetWord =
      (activeWordId && !game.completedWordIds.includes(activeWordId)
        ? board.wordMap[activeWordId]
        : null) ?? puzzle.words.find((w) => !game.completedWordIds.includes(w.id));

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
      let idx = nextPlayerRack.findIndex((t) => t.letter === ch);
      if (idx !== -1) {
        nextPlayerRack.splice(idx, 1);
        return;
      }
      idx = nextBag.findIndex((t) => t.letter === ch);
      if (idx !== -1) {
        nextBag.splice(idx, 1);
        return;
      }
      idx = nextAiRack.findIndex((t) => t.letter === ch);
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
      if (board.wordCells[w.id].every((k) => Boolean(nextLocked[k]))) {
        completedSet.add(w.id);
        newlyCompleted.push(w);
      }
    }

    if (newlyCompleted.length > 0) {
      onWordsLearned(newlyCompleted.filter((w) => !w.isPartial));
    }

    const bonus = missingKeys.length + newlyCompleted.reduce((s, w) => s + w.word.length, 0);
    const isBoardFull = Object.keys(nextLocked).length >= board.letterCells.length;

    setCelebratingCellKeys(board.wordCells[targetWord.id]);
    window.setTimeout(() => setCelebratingCellKeys([]), 700);
    showFeedback(`Mot « ${targetWord.word} » révélé (+${bonus} pts)`, 'accent');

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
  }, [activeWordId, board, game, onWordsLearned, puzzle.words, showFeedback]);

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
      // Merge any legacy aiRack tiles cleanly into bag so older saves migrate seamlessly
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

      // Wait 3 full seconds so the player can breathe and read the board before opponent glides tiles in!
      const startDelay = 3000;
      const flightMs = 460;
      const stepDelay = 740;
      const placedKeys: string[] = [];

      aiMoves.forEach((move, idx) => {
        const launchAt = startDelay + idx * stepDelay;

        // 1. Launch smooth gliding tile from opponent badge directly onto the target grid cell
        const launchTimer = window.setTimeout(() => {
          setAiTargetCellKey(move.cellKey);
          const targetEl = document.querySelector(`[data-cell-key="${move.cellKey}"]`) as HTMLElement | null;
          const originRect = aiBadgeRef.current?.getBoundingClientRect();

          if (targetEl) {
            const targetRect = targetEl.getBoundingClientRect();
            const size = Math.max(32, Math.round(targetRect.width));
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

            // Trigger CSS glide on next animation frame
            window.requestAnimationFrame(() => {
              window.requestAnimationFrame(() => {
                setFlyingAiTile((prev) => (prev && prev.id === fid ? { ...prev, inFlight: true } : prev));
              });
            });
          }
        }, launchAt);
        aiTimersRef.current.push(launchTimer);

        // 2. Land the tile smoothly into the cell right as the glide finishes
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

        // Remove the exact letters placed by AI from mergedBag first (or playerRack in the very final cells)
        // and refill playerRack up to 5 -> guarantees 100% exact multiset invariant & fair player hand!
        const nextBag = [...mergedBag];
        const nextPlayerRack = [...stateBeforeAi.playerRack];
        for (const placed of evalRes.correct) {
          const ch = placed.tile.letter;
          const bIdx = nextBag.findIndex((t) => t.letter === ch);
          if (bIdx !== -1) {
            nextBag.splice(bIdx, 1);
          } else {
            const pIdx = nextPlayerRack.findIndex((t) => t.letter === ch);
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
        showFeedback(
          `${aiCfg.aiName} +${evalRes.breakdown.totalPoints} pts${
            evalRes.breakdown.fullRackBonus > 0
              ? ' • Main pleine !'
              : evalRes.breakdown.bonusCellPoints > 0
                ? ' (★)'
                : ''
          }`,
          'gold'
        );

        // STRICT ALTERNATION: AI NEVER plays two turns in a row! Always returns turn to Player!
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
      }, startDelay + (aiMoves.length - 1) * stepDelay + flightMs + 350);

      aiTimersRef.current.push(finishTimerId);
    },
    [board, showFeedback]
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
    if (!isPlayerTurn) return;

    if (pendingCount === 0) {
      if (game.mode === 'duel') {
        playPatienceChime();
        setShowPatienceModal(true);
      }
      return;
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
      game.playerStreak
    );

    setHintCellKey(null);
    setSelectedTileId(null);
    setRecentAiTurnKeys([]);

    if (evalRes.wrong.length > 0) {
      setWrongCellKeys(evalRes.wrong.map((w) => w.cellKey));
      window.setTimeout(() => setWrongCellKeys([]), 450);
    }

    setPendingMap({});

    if (evalRes.correct.length === 0) {
      playWrong();
      setConsecutiveWordsSolved(0);
      if (game.mode === 'duel') {
        showFeedback(`Placement incorrect — au tour de ${diffConfig.aiName}`, 'rose');
        setGame((prev) => ({
          ...prev,
          playerStreak: 0,
          turn: 'ai',
          turnNumber: prev.turnNumber + 1,
          updatedAt: Date.now(),
        }));
      } else {
        setGame((prev) => ({ ...prev, playerStreak: 0 }));
        showFeedback('Case incorrecte — essayez ailleurs', 'rose');
      }
      return;
    }

    setRecentScoredKeys(evalRes.correct.map((c) => c.cellKey));
    window.setTimeout(() => setRecentScoredKeys([]), 1900);

    const nextStreak = evalRes.wrong.length === 0 ? game.playerStreak + 1 : 0;
    setBestMatchStreak((b) => Math.max(b, nextStreak));

    const isBoardFull = Object.keys(evalRes.nextLocked).length >= board.letterCells.length;
    setScorePopKey((k) => k + 1);

    const realCompletedWords = evalRes.breakdown.completedWords.filter((w) => w.word.length >= 2);
    const hasFullRack = evalRes.breakdown.fullRackBonus > 0;

    if (realCompletedWords.length > 0 || hasFullRack) {
      const nextConsecutiveWords = consecutiveWordsSolved + realCompletedWords.length;
      setConsecutiveWordsSolved(nextConsecutiveWords);
      if (realCompletedWords.length > 0) {
        onWordsLearned(realCompletedWords.filter((w) => !w.isPartial));
        const celebKeys = realCompletedWords.flatMap((w) => board.wordCells[w.id]);
        setCelebratingCellKeys(celebKeys);
        window.setTimeout(() => setCelebratingCellKeys([]), 750);
      }

      // Candy Crush–style Escalating Kinetic Non-Blocking Encouragement (1.8s, zero button, board stays readable!)
      if (!isBoardFull) {
        const comboRank =
          nextConsecutiveWords >= 5 || evalRes.breakdown.totalPoints >= 20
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
            particleCount: comboRank >= 4 ? 65 : 38,
            spread: comboRank >= 4 ? 80 : 60,
            origin: { y: 0.52 },
            colors: ['#F59E0B', '#1D6F5A', '#45B08E', '#F97316', '#EC4899'],
          });
          const titles: Record<number, string> = {
            2: 'Superbe',
            3: 'Brillant',
            4: 'Magistral',
            5: 'Exceptionnel',
          };
          showCandyBanner({
            word: titles[comboRank],
            subtitle: 'Continuez sur cette lancée',
            tier: comboRank as 2 | 3 | 4 | 5,
          });
        } else {
          playWordComplete();
          showCandyBanner({
            word: 'Bien joué',
            subtitle: `+${evalRes.breakdown.totalPoints} pts`,
            tier: 1,
          });
        }
      }
    } else {
      setConsecutiveWordsSolved(0);
      if (evalRes.breakdown.bonusCellPoints > 0) {
        playBonusMagic();
      } else {
        playCorrect();
      }
    }

    const usedIds = new Set(evalRes.correct.map((c) => c.tile.id));
    const remainingRack = game.playerRack.filter((t) => !usedIds.has(t.id));
    const refilled = refillRack(remainingRack, game.bag, 5);

    const extras: string[] = [];
    if (evalRes.breakdown.bonusCellPoints > 0) extras.push(`★ +${evalRes.breakdown.bonusCellPoints}`);
    if (evalRes.breakdown.completedWords.length > 0) {
      extras.push(evalRes.breakdown.completedWords.map((w) => `« ${w.word} »`).join(', '));
    }
    if (evalRes.breakdown.streakMultiplier > 1 && evalRes.breakdown.wordBonus > 0) {
      extras.push(`Série ×${evalRes.breakdown.streakMultiplier}`);
    }
    if (evalRes.breakdown.fullRackBonus > 0) extras.push('Main pleine +5');

    showFeedback(
      `+${evalRes.breakdown.totalPoints} pts${extras.length ? ` • ${extras.join(' • ')}` : ''}`,
      'accent'
    );

    const nextTurn = isBoardFull || game.mode === 'solo' ? 'player' : 'ai';

    setGame({
      ...game,
      lockedCells: evalRes.nextLocked,
      completedWordIds: evalRes.nextCompletedWordIds,
      playerRack: refilled.rack,
      aiRack: [],
      bag: refilled.bag,
      playerScore: game.playerScore + evalRes.breakdown.totalPoints,
      playerStreak: nextStreak,
      playerWordsCompleted: game.playerWordsCompleted + evalRes.breakdown.completedWords.length,
      playerBestTurn: Math.max(game.playerBestTurn, evalRes.breakdown.totalPoints),
      playerFullRacks: game.playerFullRacks + (evalRes.breakdown.fullRackBonus > 0 ? 1 : 0),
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
    deleteGameSave(saveKey);
    finishedReportedRef.current = false;
    setBestMatchStreak(0);
    setConsecutiveWordsSolved(0);
    setCandyBanner(null);
    setShowPatienceModal(false);
    setPendingMap({});
    setSelectedTileId(null);
    setFocusedCellKey(null);
    setHintCellKey(null);
    setRecentAiTurnKeys([]);
    setFlyingAiTile(null);
    setAiTargetCellKey(null);
    setFeedback(null);
    setAiThinking(false);
    setGame(createNewGame(board, mode, difficultyMode, isDaily));
  };

  const renderBoosterBadge = (count: number) => (
    <span
      style={{
        backgroundColor:
          settings.isSubscribed || count > 0 ? 'var(--lx-accent)' : 'var(--lx-text-secondary)',
      }}
      className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-white text-[9.5px] font-bold flex items-center justify-center shadow-xs"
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

  return (
    <div
      style={{ backgroundColor: 'var(--lx-board-bg)', color: 'var(--lx-text)' }}
      className="min-h-dvh flex flex-col pt-safe"
    >
      {/* Compact Header */}
      <header className="w-full max-w-md mx-auto h-10 px-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            playTap();
            onBackHome();
          }}
          style={{ color: 'var(--lx-accent)' }}
          className="w-9 h-9 rounded-full flex items-center justify-center active:opacity-60 cursor-pointer"
          aria-label="Retour"
        >
          <ChevronLeft className="w-6 h-6 stroke-[2.2]" />
        </button>

        <div className="text-center leading-tight">
          <h1 className="text-[16px] font-bold tracking-tight">{puzzle.title}</h1>
          <p style={{ color: 'var(--lx-text-muted)' }} className="text-[10.5px] font-medium">
            {diffConfig.shortLabel} • {puzzle.cols}×{puzzle.rows} • {settings.language.toUpperCase()}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playTap();
            onOpenSettings();
          }}
          style={{ color: 'var(--lx-accent)' }}
          className="w-9 h-9 rounded-full flex items-center justify-center active:opacity-60 cursor-pointer"
          aria-label="Paramètres"
        >
          <Settings className="w-5 h-5 stroke-[1.8]" />
        </button>
      </header>

      {/* Scoreboard + Candy Crush–inspired 3-Star Progress Bar */}
      <section className="w-full max-w-md mx-auto px-4 pt-0.5 pb-1.5 space-y-1.5">
        <div className="flex items-center justify-center gap-2">
          {mode === 'duel' ? (
            <div className="flex items-center gap-2 text-[13px]">
              <span
                style={{ color: game.turn === 'player' ? 'var(--lx-text)' : 'var(--lx-text-muted)' }}
                className="font-semibold"
              >
                Vous
              </span>
              <span
                key={`ps-${scorePopKey}`}
                style={{
                  backgroundColor: game.turn === 'player' ? 'var(--lx-accent-soft)' : 'var(--lx-surface-muted)',
                  color: game.turn === 'player' ? 'var(--lx-accent)' : 'var(--lx-text-secondary)',
                  border: game.turn === 'player' ? '1.5px solid var(--lx-accent-ring)' : '1px solid transparent',
                }}
                className={`min-w-[48px] h-7 px-2 rounded-lg flex items-center justify-center font-bold tabular-nums transition-all ${
                  scorePopKey > 0 ? 'animate-score-pop' : ''
                }`}
              >
                {game.playerScore}
              </span>
              <span style={{ color: 'var(--lx-text-muted)' }} className="text-[12px] font-medium">
                vs
              </span>
              <span
                key={`as-${aiScorePopKey}`}
                ref={aiBadgeRef}
                style={{
                  backgroundColor: game.turn === 'ai' ? 'var(--lx-gold-soft)' : 'var(--lx-surface-muted)',
                  color: game.turn === 'ai' ? 'var(--lx-gold)' : 'var(--lx-text-secondary)',
                  border: game.turn === 'ai' ? '1.5px solid var(--lx-gold)' : '1px solid transparent',
                }}
                className={`min-w-[48px] h-7 px-2 rounded-lg flex items-center justify-center font-bold tabular-nums transition-all ${
                  aiScorePopKey > 0 ? 'animate-score-pop' : ''
                }`}
              >
                {game.aiScore}
              </span>
              <span
                style={{ color: game.turn === 'ai' ? 'var(--lx-text)' : 'var(--lx-text-muted)' }}
                className="font-semibold"
              >
                {diffConfig.aiName}
              </span>
            </div>
          ) : (
            <div style={{ color: 'var(--lx-text-secondary)' }} className="flex items-center gap-3 text-[12.5px]">
              <span
                style={{
                  backgroundColor: 'var(--lx-accent-soft)',
                  color: 'var(--lx-accent)',
                  border: '1px solid var(--lx-accent-ring)',
                }}
                className="px-2.5 py-0.5 rounded-lg font-bold tabular-nums"
              >
                {game.playerScore} pts
              </span>
              <span>
                {game.completedWordIds.length}/{totalWords} mots
              </span>
              <span>Sac : {game.bag.length}</span>
            </div>
          )}

          {currentMultiplier > 1 && (
            <span
              style={{ backgroundColor: 'var(--lx-gold-soft)', color: 'var(--lx-gold)' }}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold animate-tile-pop"
              title="Série de précision active"
            >
              <Flame className="w-3 h-3" />
              <span>×{currentMultiplier}</span>
            </span>
          )}
        </div>

        {/* Slim 3-Star Goal Bar (inspired by Candy Crush top-bar micro-goals) */}
        <div className="max-w-[230px] mx-auto flex items-center gap-2">
          <div
            style={{ backgroundColor: 'var(--lx-surface-muted)' }}
            className="flex-1 h-[5px] rounded-full overflow-hidden"
          >
            <div
              style={{
                width: `${starProgressPct}%`,
                backgroundColor: earnedStars >= 3 ? 'var(--lx-gold)' : 'var(--lx-accent)',
              }}
              className="h-full rounded-full transition-all duration-300"
            />
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                style={{
                  color: earnedStars >= n ? 'var(--lx-gold)' : 'var(--lx-border)',
                }}
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  earnedStars >= n ? 'fill-current scale-105' : ''
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Exclusive Léxia Focus Ribbon with Live Visual Word Slots! */}
      <section className="w-full max-w-md mx-auto px-3 pb-1.5">
        <div
          style={{
            backgroundColor: 'var(--lx-surface)',
            border: '1px solid var(--lx-border)',
          }}
          className="rounded-[14px] p-[4px] flex items-center gap-1"
        >
          <button
            type="button"
            onClick={() => handleCycleClue(-1)}
            style={{ color: 'var(--lx-text-secondary)' }}
            className="w-7 h-7 rounded-[10px] flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Indice précédent"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 min-w-0 flex flex-col items-center justify-center gap-1 px-1">
            <div className="flex items-center justify-center gap-1.5 max-w-full">
              {activeWord?.illustration && (
                <img
                  src={activeWord.illustration}
                  alt={activeWord.clue}
                  className="w-5 h-5 object-contain shrink-0"
                />
              )}
              <p className="text-[12.5px] font-semibold truncate leading-tight">
                {activeWord
                  ? activeWord.clueOverlay
                    ? `${activeWord.clueOverlay} (compléter)`
                    : activeWord.clue
                  : 'Touchez une case d’indice'}
              </p>
            </div>

            {/* Live Word Slot Strip (e.g. L _ M P E) */}
            {activeWordSlots.length > 0 && (
              <div className="flex items-center justify-center gap-[3px]">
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
                    className="w-[18px] h-[18px] rounded-[4px] text-[10.5px] font-bold flex items-center justify-center leading-none"
                  >
                    {slot.letter || '·'}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleCycleClue(1)}
            style={{ color: 'var(--lx-text-secondary)' }}
            className="w-7 h-7 rounded-[10px] flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Indice suivant"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Portrait Crossword Board */}
      <main className="relative flex-1 flex flex-col items-center justify-center py-0.5">
        <CrosswordBoard
          board={board}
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
            className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 z-30 animate-chip-float"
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
              className="px-3.5 py-1 rounded-full text-white text-[11.5px] font-semibold shadow-md whitespace-nowrap"
            >
              {feedback.text}
            </div>
          </div>
        )}
      </main>

      {/* 5-Letter Tactile Sandstone Rack */}
      <section className="w-full max-w-md mx-auto px-4 pt-2.5 pb-2">
        <div className="grid grid-cols-5 gap-2 max-w-[295px] mx-auto">
          {Array.from({ length: 5 }).map((_, idx) => {
            const tile = game.playerRack[idx];
            if (!tile) {
              return (
                <div
                  key={`empty-${idx}`}
                  style={{ backgroundColor: 'var(--lx-surface-muted)' }}
                  className="aspect-square rounded-lg"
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
                    border: '1px dashed var(--lx-border)',
                  }}
                  className="aspect-square rounded-lg flex items-center justify-center"
                >
                  <span style={{ color: 'var(--lx-text-muted)' }} className="text-[19px] font-bold opacity-45">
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
                className={`aspect-square rounded-[9px] flex items-center justify-center text-[23px] font-bold select-none touch-none transition-transform cursor-grab active:cursor-grabbing ${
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

      {/* Refined Bottom Action Dock */}
      <footer
        style={{
          backgroundColor: 'var(--lx-surface)',
          borderTop: '1px solid var(--lx-border)',
        }}
        className="w-full"
      >
        <div className="w-full max-w-md mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
          {pendingCount > 0 ? (
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => {
                playRecall();
                setPendingMap({});
                setSelectedTileId(null);
              }}
              className="flex flex-col items-center gap-0.5 cursor-pointer active:scale-95 transition"
              aria-label="Rappeler"
            >
              <span
                style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-text-secondary)' }}
                className="w-11 h-11 rounded-full flex items-center justify-center"
              >
                <RotateCcw className="w-[19px] h-[19px] stroke-[1.9]" />
              </span>
              <span style={{ color: 'var(--lx-text-muted)' }} className="text-[10px] font-medium">
                Rappel
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={handleShuffleButton}
              className="flex flex-col items-center gap-0.5 disabled:opacity-45 cursor-pointer active:scale-95 transition"
              aria-label="Échanger"
            >
              <span
                style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-accent)' }}
                className="relative w-11 h-11 rounded-full flex items-center justify-center"
              >
                <Shuffle className="w-[19px] h-[19px] stroke-[1.9]" />
                {renderBoosterBadge(settings.freeShuffles)}
              </span>
              <span style={{ color: 'var(--lx-text-muted)' }} className="text-[10px] font-medium">
                Échanger
              </span>
            </button>
          )}

          {/* Center Pill: Passer / Valider */}
          <button
            type="button"
            disabled={!isPlayerTurn || (pendingCount === 0 && mode === 'solo')}
            onClick={handlePrimaryAction}
            style={{
              backgroundColor:
                pendingCount > 0 && isPlayerTurn
                  ? 'var(--lx-accent)'
                  : mode === 'duel' && isPlayerTurn
                    ? 'var(--lx-surface)'
                    : 'var(--lx-surface-muted)',
              color:
                pendingCount > 0 && isPlayerTurn
                  ? '#FFFFFF'
                  : mode === 'duel' && isPlayerTurn
                    ? 'var(--lx-accent)'
                    : 'var(--lx-text-muted)',
              border:
                pendingCount === 0 && mode === 'duel' && isPlayerTurn
                  ? '1px solid var(--lx-border)'
                  : '1px solid transparent',
            }}
            className="flex-1 max-w-[165px] h-11 rounded-full font-semibold text-[15px] shadow-xs transition active:scale-[0.98] cursor-pointer"
          >
            {aiThinking
              ? `${diffConfig.aiName} réfléchit…`
              : pendingCount > 0
                ? 'Valider'
                : mode === 'duel'
                  ? 'Passer'
                  : 'Valider'}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={handleWordRevealButton}
              className="flex flex-col items-center gap-0.5 disabled:opacity-45 cursor-pointer active:scale-95 transition"
              aria-label="Révéler un mot"
            >
              <span
                style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-accent)' }}
                className="relative w-11 h-11 rounded-full flex items-center justify-center"
              >
                <Search className="w-[19px] h-[19px] stroke-[1.9]" />
                {renderBoosterBadge(settings.freeWordReveals)}
              </span>
              <span style={{ color: 'var(--lx-text-muted)' }} className="text-[10px] font-medium">
                Mot
              </span>
            </button>

            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={handleHintButton}
              className="flex flex-col items-center gap-0.5 disabled:opacity-45 cursor-pointer active:scale-95 transition"
              aria-label="Indice"
            >
              <span
                style={{ backgroundColor: 'var(--lx-surface-muted)', color: 'var(--lx-accent)' }}
                className="relative w-11 h-11 rounded-full flex items-center justify-center"
              >
                <Lightbulb className="w-[19px] h-[19px] stroke-[1.9]" />
                {renderBoosterBadge(settings.freeHints)}
              </span>
              <span style={{ color: 'var(--lx-text-muted)' }} className="text-[10px] font-medium">
                Indice
              </span>
            </button>
          </div>
        </div>

        <div className="pb-safe" />
      </footer>

      {/* Floating Magnified Drag Tile Ghost */}
      {drag && drag.active && (
        <div
          className="pointer-events-none fixed z-50 w-14 h-14 rounded-xl lx-tile-selected flex items-center justify-center text-[28px] font-bold shadow-md"
          style={{
            left: drag.x - 28,
            top: drag.isTouch ? drag.y - 78 : drag.y - 36,
          }}
        >
          {drag.tile.letter}
        </div>
      )}

      {/* Smoothly Gliding Opponent Tile Animation */}
      {flyingAiTile && (
        <div
          key={flyingAiTile.id}
          className="pointer-events-none fixed left-0 top-0 z-50 rounded-[8px] lx-tile flex items-center justify-center font-bold shadow-md"
          style={{
            width: `${flyingAiTile.size}px`,
            height: `${flyingAiTile.size}px`,
            fontSize: `${Math.round(flyingAiTile.size * 0.56)}px`,
            borderColor: 'var(--lx-gold)',
            color: 'var(--lx-gold)',
            transform: flyingAiTile.inFlight
              ? `translate3d(${flyingAiTile.toX}px, ${flyingAiTile.toY}px, 0) scale(1)`
              : `translate3d(${flyingAiTile.fromX}px, ${flyingAiTile.fromY}px, 0) scale(1.18)`,
            transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {flyingAiTile.letter}
        </div>
      )}

      {/* Patience Popup when clicking Passer (with Cancel option!) */}
      {showPatienceModal && (
        <PatienceModal
          aiName={diffConfig.aiName}
          onConfirm={handleConfirmPass}
          onCancel={() => setShowPatienceModal(false)}
        />
      )}

      {/* Clean Unboxed Kinetic Combo Typography — board remains 100% readable behind it */}
      {candyBanner && !game.finished && (
        <div
          key={candyBanner.id}
          className="pointer-events-none fixed left-1/2 top-[43%] z-40 animate-candy-banner text-center"
        >
          <div
            style={{
              backgroundColor: 'color-mix(in srgb, var(--lx-surface) 88%, transparent)',
              border: '1px solid var(--lx-border)',
            }}
            className="px-5 py-2.5 rounded-[16px]"
          >
            <p
              style={{
                color: candyBanner.tier >= 3 ? 'var(--lx-gold)' : 'var(--lx-accent)',
              }}
              className="text-[22px] font-bold tracking-tight leading-none whitespace-nowrap"
            >
              {candyBanner.word}
            </p>
            <p
              style={{ color: 'var(--lx-text-secondary)' }}
              className="text-[12.5px] font-medium mt-1 whitespace-nowrap"
            >
              {candyBanner.subtitle}
            </p>
          </div>
        </div>
      )}

      {/* Exploding Bouquet Victory Summary */}
      {game.finished && (
        <VictoryModal
          mode={game.mode}
          playerScore={game.playerScore}
          aiScore={game.aiScore}
          aiName={diffConfig.aiName}
          wordsCompletedByPlayer={game.playerWordsCompleted}
          totalWords={totalWords}
          bestTurn={game.playerBestTurn}
          fullRacks={game.playerFullRacks}
          xpEarned={xpEarned}
          consecutiveWins={
            game.mode === 'solo' || game.playerScore > game.aiScore ? consecutiveWins + 1 : 0
          }
          isDaily={isDaily}
          hasNextPuzzle={true}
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
