import type { DifficultyTier, PuzzleDefinition, PuzzleWord } from '../data/puzzles';

export type GameMode = 'duel' | 'solo';
export type TurnOwner = 'player' | 'ai' | 'starter';

export type DifficultyModeId =
  | 'facile_1'
  | 'facile_2'
  | 'difficile_1'
  | 'difficile_2'
  | 'expert_1'
  | 'expert_2';

export interface DifficultyModeConfig {
  id: DifficultyModeId;
  tier: DifficultyTier;
  label: string;
  shortLabel: string;
  description: string;
  starterLetters: number;
  aiName: string;
  aiMinTiles: number;
  aiMaxTiles: number;
  aiSmartness: number; // 0 to 1
}

export const DIFFICULTY_MODES: Record<DifficultyModeId, DifficultyModeConfig> = {
  facile_1: {
    id: 'facile_1',
    tier: 'Facile',
    label: 'Facile — Détente',
    shortLabel: 'Facile I',
    description: 'Grilles accessibles, 3 lettres offertes au départ et adversaire calme.',
    starterLetters: 3,
    aiName: 'Léo',
    aiMinTiles: 1,
    aiMaxTiles: 2,
    aiSmartness: 0.15,
  },
  facile_2: {
    id: 'facile_2',
    tier: 'Facile',
    label: 'Facile — Classique',
    shortLabel: 'Facile II',
    description: 'Grilles accessibles, 2 lettres au départ et adversaire équilibré.',
    starterLetters: 2,
    aiName: 'Chloé',
    aiMinTiles: 2,
    aiMaxTiles: 3,
    aiSmartness: 0.35,
  },
  difficile_1: {
    id: 'difficile_1',
    tier: 'Difficile',
    label: 'Difficile — Tactique',
    shortLabel: 'Difficile I',
    description: 'Grilles plus denses, 2 lettres au départ et adversaire stratège.',
    starterLetters: 2,
    aiName: 'Camille',
    aiMinTiles: 2,
    aiMaxTiles: 4,
    aiSmartness: 0.62,
  },
  difficile_2: {
    id: 'difficile_2',
    tier: 'Difficile',
    label: 'Difficile — Avancé',
    shortLabel: 'Difficile II',
    description: 'Grilles soutenues, 1 lettre au départ et adversaire offensif.',
    starterLetters: 1,
    aiName: 'Arthur',
    aiMinTiles: 3,
    aiMaxTiles: 4,
    aiSmartness: 0.78,
  },
  expert_1: {
    id: 'expert_1',
    tier: 'Expert',
    label: 'Expert — Maître',
    shortLabel: 'Expert I',
    description: 'Grandes grilles, 1 lettre au départ et adversaire très opportuniste.',
    starterLetters: 1,
    aiName: 'Victor',
    aiMinTiles: 3,
    aiMaxTiles: 5,
    aiSmartness: 0.9,
  },
  expert_2: {
    id: 'expert_2',
    tier: 'Expert',
    label: 'Expert — Grand Maître',
    shortLabel: 'Expert II',
    description: 'Grille entièrement vierge (0 lettre offerte) face à un adversaire redoutable.',
    starterLetters: 0,
    aiName: 'Éléonore',
    aiMinTiles: 4,
    aiMaxTiles: 5,
    aiSmartness: 1.0,
  },
};

export const DIFFICULTY_MODE_GROUPS: { tier: DifficultyTier; modes: DifficultyModeId[] }[] = [
  { tier: 'Facile', modes: ['facile_1', 'facile_2'] },
  { tier: 'Difficile', modes: ['difficile_1', 'difficile_2'] },
  { tier: 'Expert', modes: ['expert_1', 'expert_2'] },
];

export interface Tile {
  id: string;
  letter: string;
}

export interface LockedCell {
  letter: string;
  owner: TurnOwner;
}

export interface LetterCellModel {
  kind: 'letter';
  row: number;
  col: number;
  key: string;
  solution: string;
  wordIds: string[];
}

export interface ClueCellModel {
  kind: 'clue';
  row: number;
  col: number;
  key: string;
  clues: PuzzleWord[];
}

export interface BlockCellModel {
  kind: 'block';
  row: number;
  col: number;
  key: string;
}

export type CellModel = LetterCellModel | ClueCellModel | BlockCellModel;

export interface BoardModel {
  puzzle: PuzzleDefinition;
  grid: CellModel[][];
  letterCells: LetterCellModel[];
  wordMap: Record<string, PuzzleWord>;
  wordCells: Record<string, string[]>;
}

export interface TurnScoreBreakdown {
  owner: 'player' | 'ai';
  correctCount: number;
  wrongCount: number;
  letterPoints: number;
  wrongPenalty: number;
  bonusCellCount: number;
  bonusCellPoints: number;
  completedWords: PuzzleWord[];
  wordBonus: number;
  streakCount: number;
  streakBonus: number;
  /** @deprecated kept as 1 for compatibility; streak uses clean flat integer `streakBonus` */
  streakMultiplier: number;
  fullRackBonus: number;
  subtotalPositive: number;
  doubleBoostApplied: boolean;
  totalPoints: number; // Net integer points: can be negative when letters are missed!
}

export interface SavedGameState {
  puzzleId: string;
  boardSignature: string;
  mode: GameMode;
  difficultyMode: DifficultyModeId;
  isDaily?: boolean;
  bonusCellKeys: string[];
  lockedCells: Record<string, LockedCell>;
  playerRack: Tile[];
  aiRack: Tile[];
  bag: Tile[];
  playerScore: number;
  aiScore: number;
  playerStreak: number;
  completedWordIds: string[];
  playerWordsCompleted: number;
  playerBestTurn: number;
  playerFullRacks: number;
  turn: 'player' | 'ai';
  finished: boolean;
  turnNumber: number;
  updatedAt: number;
}

export function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}

export function buildBoardModel(puzzle: PuzzleDefinition): BoardModel {
  const wordMap: Record<string, PuzzleWord> = {};
  const wordCells: Record<string, string[]> = {};
  const letterMap = new Map<string, LetterCellModel>();
  const clueMap = new Map<string, PuzzleWord[]>();

  for (const w of puzzle.words) {
    wordMap[w.id] = w;
    const ck = cellKey(w.clueRow, w.clueCol);
    const list = clueMap.get(ck) ?? [];
    list.push(w);
    clueMap.set(ck, list);

    const keys: string[] = [];
    for (let i = 0; i < w.word.length; i++) {
      const r = w.dir === 'H' ? w.startRow : w.startRow + i;
      const c = w.dir === 'H' ? w.startCol + i : w.startCol;
      const k = cellKey(r, c);
      keys.push(k);
      const existing = letterMap.get(k);
      if (existing) {
        if (!existing.wordIds.includes(w.id)) existing.wordIds.push(w.id);
      } else {
        letterMap.set(k, {
          kind: 'letter',
          row: r,
          col: c,
          key: k,
          solution: w.word[i],
          wordIds: [w.id],
        });
      }
    }
    wordCells[w.id] = keys;
  }

  const grid: CellModel[][] = [];
  const letterCells: LetterCellModel[] = [];

  for (let r = 0; r < puzzle.rows; r++) {
    const row: CellModel[] = [];
    for (let c = 0; c < puzzle.cols; c++) {
      const k = cellKey(r, c);
      const letterCell = letterMap.get(k);
      if (letterCell) {
        row.push(letterCell);
        letterCells.push(letterCell);
      } else if (clueMap.has(k)) {
        row.push({
          kind: 'clue',
          row: r,
          col: c,
          key: k,
          clues: clueMap.get(k)!,
        });
      } else {
        row.push({ kind: 'block', row: r, col: c, key: k });
      }
    }
    grid.push(row);
  }

  return { puzzle, grid, letterCells, wordMap, wordCells };
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function computeBoardSignature(board: BoardModel): string {
  return board.letterCells.map((c) => `${c.key}:${c.solution}`).join('|');
}

export function isSavedGameValidForBoard(saved: SavedGameState | null, board: BoardModel): saved is SavedGameState {
  if (!saved || saved.finished) return false;
  if (saved.puzzleId !== board.puzzle.id) return false;
  if (saved.boardSignature !== computeBoardSignature(board)) return false;

  // Verify every locked cell matches exact board solution
  const cellLookup = new Map(board.letterCells.map((c) => [c.key, c]));
  for (const [k, lc] of Object.entries(saved.lockedCells)) {
    const cell = cellLookup.get(k);
    if (!cell || cell.solution !== lc.letter) return false;
  }

  // Verify exact multiset invariant: playerRack + bag + aiRack === remaining empty cells!
  const emptyLetters = board.letterCells
    .filter((c) => !saved.lockedCells[c.key])
    .map((c) => c.solution)
    .sort()
    .join('');
  const poolLetters = [...saved.playerRack, ...saved.bag, ...(saved.aiRack ?? [])]
    .map((t) => t.letter)
    .sort()
    .join('');
  return emptyLetters === poolLetters;
}

export function createNewGame(
  board: BoardModel,
  mode: GameMode,
  difficultyMode: DifficultyModeId,
  isDaily = false,
  extraBonusCells = 0
): SavedGameState {
  const cfg = DIFFICULTY_MODES[difficultyMode];
  const lockedCells: Record<string, LockedCell> = {};

  // Pick well-spaced starter letters (preferring intersection cells just like Crossword Master!)
  const starterCount = Math.min(cfg.starterLetters, Math.max(0, board.letterCells.length - 10));
  if (starterCount > 0) {
    const candidates = shuffleArray([...board.letterCells]).sort(
      (a, b) => b.wordIds.length - a.wordIds.length
    );
    const chosenStarterKeys = new Set<string>();
    for (const c of candidates) {
      if (chosenStarterKeys.size >= starterCount) break;
      // Avoid revealing two letters right next to each other
      const tooClose = [...chosenStarterKeys].some((k) => {
        const [sr, sc] = k.split(',').map(Number);
        return Math.abs(sr - c.row) + Math.abs(sc - c.col) <= 2;
      });
      if (!tooClose) {
        chosenStarterKeys.add(c.key);
        lockedCells[c.key] = { letter: c.solution, owner: 'starter' };
      }
    }
  }

  // Build tile pool from strictly all REMAINING unplaced cells -> exact multiset invariant!
  const remainingCells = board.letterCells.filter((c) => !lockedCells[c.key]);

  // Designate 2 strategic unplaced intersection cells (or 4 when Radar Bonus ★ booster is armed!)
  const bonusTargetCount = 2 + Math.max(0, extraBonusCells);
  const bonusCandidates = shuffleArray(remainingCells).sort(
    (a, b) => b.wordIds.length - a.wordIds.length
  );
  const bonusCellKeys: string[] = [];
  for (const c of bonusCandidates) {
    if (bonusCellKeys.length >= bonusTargetCount) break;
    const farEnough = bonusCellKeys.every((bk) => {
      const [br, bc] = bk.split(',').map(Number);
      return Math.abs(br - c.row) + Math.abs(bc - c.col) >= 2;
    });
    if (farEnough) bonusCellKeys.push(c.key);
  }

  const allTiles: Tile[] = shuffleArray(
    remainingCells.map((cell, idx) => ({
      id: `t-${idx}-${cell.solution}-${Math.random().toString(36).slice(2, 6)}`,
      letter: cell.solution,
    }))
  );

  const playerRack = allTiles.splice(0, Math.min(5, allTiles.length));
  // AI shares the remaining pool fairly (never hoards 5 hidden tiles that starve the player in the endgame!)
  const aiRack: Tile[] = [];

  // Defensively mark any multi-letter word already 100% covered by starter letters as completed
  // so it can never be unexpectedly awarded on a later unrelated turn.
  const initialCompletedWordIds = board.puzzle.words
    .filter((w) => w.word.length >= 2 && board.wordCells[w.id].every((k) => Boolean(lockedCells[k])))
    .map((w) => w.id);

  return {
    puzzleId: board.puzzle.id,
    boardSignature: computeBoardSignature(board),
    mode,
    difficultyMode,
    isDaily,
    bonusCellKeys,
    lockedCells,
    playerRack,
    aiRack,
    bag: allTiles,
    playerScore: 0,
    aiScore: 0,
    playerStreak: 0,
    completedWordIds: initialCompletedWordIds,
    playerWordsCompleted: 0,
    playerBestTurn: 0,
    playerFullRacks: 0,
    turn: 'player',
    finished: false,
    turnNumber: 1,
    updatedAt: Date.now(),
  };
}

export function refillRack(rack: Tile[], bag: Tile[], maxSize = 5): { rack: Tile[]; bag: Tile[] } {
  const nextRack = [...rack];
  const nextBag = [...bag];
  while (nextRack.length < maxSize && nextBag.length > 0) {
    nextRack.push(nextBag.shift()!);
  }
  return { rack: nextRack, bag: nextBag };
}

/**
 * Exchanges current player rack tiles with fresh tiles from the bag (preserving exact multiset invariant!).
 * If bag is empty, shuffles the rack.
 */
export function exchangeRackWithBag(rack: Tile[], bag: Tile[]): { rack: Tile[]; bag: Tile[] } {
  if (bag.length === 0) {
    return { rack: shuffleArray(rack), bag: [] };
  }
  const combined = shuffleArray([...bag, ...rack]);
  const newRack = combined.splice(0, rack.length);
  return { rack: newRack, bag: combined };
}

export interface PlacementEntry {
  cellKey: string;
  tile: Tile;
}

/**
 * Clean, flat integer streak bonus (no fractional rounding or ×4 stacking with Score ×2):
 * 2 flawless turns -> +2, 3 flawless turns -> +4, 4+ flawless turns -> +6.
 */
export function getStreakBonus(streak: number): number {
  if (streak >= 4) return 6;
  if (streak === 3) return 4;
  if (streak === 2) return 2;
  return 0;
}

export function getStreakMultiplier(_streak: number): number {
  return 1;
}

/**
 * Exact, transparent integer turn scoring:
 *   +1 pt per correct letter placed
 *   +L pts per newly completed word of length L >= 2
 *   +3 pts per ★ bonus cell captured
 *   +5 pts Full Rack bonus (5/5 tiles placed correctly, 0 wrong)
 *   +streakBonus (player only, 0 wrong & >=1 right: +2 at 2, +4 at 3, +6 at 4+)
 *   If Score ×2 booster is armed: positive subtotal is doubled ONCE (never ×4!)
 *   −1 pt per wrong letter (0 if Zero-Penalty Shield is armed)
 */
export function evaluatePlacements(
  board: BoardModel,
  lockedCells: Record<string, LockedCell>,
  completedWordIds: string[],
  placements: PlacementEntry[],
  owner: 'player' | 'ai',
  rackSizeAtStartOfTurn: number,
  bonusCellKeys: string[] = [],
  currentStreak = 0,
  doublePointsBoost = false,
  noPenaltyShield = false
): {
  correct: PlacementEntry[];
  wrong: PlacementEntry[];
  nextLocked: Record<string, LockedCell>;
  nextCompletedWordIds: string[];
  breakdown: TurnScoreBreakdown;
} {
  const cellLookup = new Map<string, LetterCellModel>();
  for (const lc of board.letterCells) cellLookup.set(lc.key, lc);
  const bonusSet = new Set(bonusCellKeys);

  const correct: PlacementEntry[] = [];
  const wrong: PlacementEntry[] = [];
  const nextLocked: Record<string, LockedCell> = { ...lockedCells };

  for (const p of placements) {
    const cell = cellLookup.get(p.cellKey);
    if (!cell || nextLocked[p.cellKey]) {
      wrong.push(p);
      continue;
    }
    if (cell.solution === p.tile.letter) {
      correct.push(p);
      nextLocked[p.cellKey] = { letter: p.tile.letter, owner };
    } else {
      wrong.push(p);
    }
  }

  const completedSet = new Set(completedWordIds);
  const newlyCompletedWords: PuzzleWord[] = [];

  for (const w of board.puzzle.words) {
    if (completedSet.has(w.id)) continue;
    if (w.word.length < 2) continue;
    const keys = board.wordCells[w.id];
    if (keys.every((k) => Boolean(nextLocked[k]))) {
      completedSet.add(w.id);
      newlyCompletedWords.push(w);
    }
  }

  const letterPoints = correct.length;
  const wrongPenalty = owner === 'player' && noPenaltyShield ? 0 : wrong.length;
  const bonusCellCount = correct.filter((c) => bonusSet.has(c.cellKey)).length;
  const bonusCellPoints = bonusCellCount * 3;
  const effectiveStreak = owner === 'player' && wrong.length === 0 && correct.length > 0 ? currentStreak + 1 : 0;
  const streakBonus = owner === 'player' ? getStreakBonus(effectiveStreak) : 0;
  const wordBonus = newlyCompletedWords.reduce((sum, w) => sum + w.word.length, 0);
  const fullRackBonus = rackSizeAtStartOfTurn === 5 && correct.length === 5 && wrong.length === 0 ? 5 : 0;

  const subtotalPositive = letterPoints + bonusCellPoints + wordBonus + fullRackBonus + streakBonus;
  const doubleBoostApplied = owner === 'player' && doublePointsBoost && subtotalPositive > 0;
  const finalPositive = doubleBoostApplied ? subtotalPositive * 2 : subtotalPositive;
  const totalPoints = finalPositive - wrongPenalty;

  return {
    correct,
    wrong,
    nextLocked,
    nextCompletedWordIds: [...completedSet],
    breakdown: {
      owner,
      correctCount: correct.length,
      wrongCount: wrong.length,
      letterPoints,
      wrongPenalty,
      bonusCellCount,
      bonusCellPoints,
      completedWords: newlyCompletedWords,
      wordBonus,
      streakCount: effectiveStreak,
      streakBonus,
      streakMultiplier: 1,
      fullRackBonus,
      subtotalPositive,
      doubleBoostApplied,
      totalPoints,
    },
  };
}

/**
 * STRATEGIC COMPETITIVE AI:
 * - Strictly takes ONE turn per round (never double-turns!), while genuinely playing to WIN!
 * - Aware of the live scoreboard (playerScore vs aiScore) & ★ Bonus cells!
 * - Evaluates word completions, multi-word intersections, ★ Bonus captures, and Full-Rack (+5) plays!
 * - When trailing, in a close fight, or able to finish the board to WIN, deploys ALL 5 cards strategically!
 */
export function computeAiMove(
  board: BoardModel,
  lockedCells: Record<string, LockedCell>,
  completedWordIds: string[],
  bag: Tile[],
  playerRack: Tile[],
  difficultyMode: DifficultyModeId,
  playerScore = 0,
  aiScore = 0,
  bonusCellKeys: string[] = []
): PlacementEntry[] {
  const emptyCells = board.letterCells.filter((c) => !lockedCells[c.key]);
  if (emptyCells.length === 0) return [];

  const cfg = DIFFICULTY_MODES[difficultyMode];
  const bonusSet = new Set(bonusCellKeys);
  const completedSet = new Set(completedWordIds);

  // Build AI's 5-card virtual hand from the shared pool (preferring bag first, then remaining empty cells)
  const poolTiles: Tile[] = [...shuffleArray(bag), ...shuffleArray(playerRack)];
  const aiHand = poolTiles.slice(0, Math.min(5, poolTiles.length));
  if (aiHand.length === 0) return [];

  const aiBehind = playerScore - aiScore;
  const isClutch = aiBehind >= 0 || emptyCells.length <= 7;

  // Determine strategic card budget:
  // - If AI can finish the entire board with its 5-card hand AND wants to win -> USE ALL CARDS!
  // - If AI is trailing or on Difficile/Expert -> willingly deploy 4 to 5 cards for Full-Rack (+5) & combos!
  let targetCount: number;
  if (emptyCells.length <= aiHand.length && (cfg.aiSmartness >= 0.35 || aiBehind > 0)) {
    targetCount = emptyCells.length; // Go for the win!
  } else if (isClutch && cfg.aiSmartness >= 0.6) {
    // Offensive push: play 4 or all 5 cards to chase +5 Full-Rack & big word completions!
    targetCount = Math.min(aiHand.length, Math.random() < cfg.aiSmartness ? 5 : 4);
  } else if (aiBehind >= 8 && cfg.aiSmartness >= 0.3) {
    // Even Facile II wakes up and fights back if falling behind by 8+ pts!
    targetCount = Math.min(aiHand.length, Math.min(5, cfg.aiMaxTiles + 1));
  } else {
    const span = cfg.aiMaxTiles - cfg.aiMinTiles + 1;
    targetCount = Math.min(aiHand.length, cfg.aiMinTiles + Math.floor(Math.random() * span));
  }
  targetCount = Math.min(targetCount, emptyCells.length);

  // Group empty cells by required solution letter
  const cellsByLetter = new Map<string, LetterCellModel[]>();
  for (const c of emptyCells) {
    const arr = cellsByLetter.get(c.solution) ?? [];
    arr.push(c);
    cellsByLetter.set(c.solution, arr);
  }

  // Helper: score a complete candidate move by real points gained (letters + ★ bonus + completed words + Full Rack +5)
  const scorePlacementSet = (entries: PlacementEntry[]): number => {
    const ev = evaluatePlacements(
      board,
      lockedCells,
      completedWordIds,
      entries,
      'ai',
      aiHand.length,
      bonusCellKeys,
      0
    );
    return ev.breakdown.totalPoints;
  };

  // Strategy A: Greedy Word-Completion + ★ Bonus Hunter!
  const buildStrategicMove = (maxTiles: number): PlacementEntry[] => {
    const chosen: PlacementEntry[] = [];
    const usedCellKeys = new Set<string>();
    const remainingTiles = [...aiHand];

    // 1. Prioritize completable multi-letter words sorted by highest point payoff (word.length + bonus stars!)
    const completableWords = board.puzzle.words
      .filter((w) => w.word.length >= 2 && !completedSet.has(w.id))
      .map((w) => {
        const missing = board.wordCells[w.id]
          .filter((k) => !lockedCells[k])
          .map((k) => emptyCells.find((c) => c.key === k)!)
          .filter(Boolean);
        const bonusHits = missing.filter((c) => bonusSet.has(c.key)).length;
        return { word: w, missing, payoff: w.word.length + bonusHits * 3 };
      })
      .filter((item) => item.missing.length > 0 && item.missing.length <= maxTiles)
      .sort((a, b) => b.payoff / a.missing.length - a.payoff / b.missing.length);

    for (const cw of completableWords) {
      const stillNeeded = cw.missing.filter((c) => !usedCellKeys.has(c.key));
      if (stillNeeded.length === 0) continue;
      if (chosen.length + stillNeeded.length > maxTiles) continue;

      const tempTiles = [...remainingTiles];
      const matched: PlacementEntry[] = [];
      let ok = true;
      for (const cell of stillNeeded) {
        const tIdx = tempTiles.findIndex((t) => t.letter === cell.solution);
        if (tIdx === -1) {
          ok = false;
          break;
        }
        const [tile] = tempTiles.splice(tIdx, 1);
        matched.push({ cellKey: cell.key, tile });
      }
      if (ok && matched.length > 0) {
        for (const m of matched) {
          chosen.push(m);
          usedCellKeys.add(m.cellKey);
          const idx = remainingTiles.findIndex((t) => t.id === m.tile.id);
          if (idx !== -1) remainingTiles.splice(idx, 1);
        }
      }
    }

    // 2. Capture any available ★ Bonus Cells (+3 pts!)
    for (const tile of [...remainingTiles]) {
      if (chosen.length >= maxTiles) break;
      const bonusOption = (cellsByLetter.get(tile.letter) ?? []).find(
        (c) => bonusSet.has(c.key) && !usedCellKeys.has(c.key)
      );
      if (bonusOption) {
        chosen.push({ cellKey: bonusOption.key, tile });
        usedCellKeys.add(bonusOption.key);
        const idx = remainingTiles.findIndex((t) => t.id === tile.id);
        if (idx !== -1) remainingTiles.splice(idx, 1);
      }
    }

    // 3. Fill remaining slots up to maxTiles, avoiding leaving easy 1-letter gifts for the player on Expert!
    for (const tile of shuffleArray(remainingTiles)) {
      if (chosen.length >= maxTiles) break;
      const options = (cellsByLetter.get(tile.letter) ?? []).filter((c) => !usedCellKeys.has(c.key));
      if (options.length === 0) continue;

      // Pick the cell that contributes to the most high-value intersections (or completes a word!)
      options.sort((a, b) => {
        const val = (cell: LetterCellModel) =>
          (bonusSet.has(cell.key) ? 6 : 0) +
          cell.wordIds.reduce((acc, wid) => {
            const w = board.wordMap[wid];
            if (!w || w.word.length < 2 || completedSet.has(wid)) return acc;
            const rem = board.wordCells[wid].filter((k) => !lockedCells[k] && !usedCellKeys.has(k)).length;
            // Completing a word (rem === 1) is huge; leaving rem === 2 gives the player a finish next turn -> slightly penalize on Expert!
            if (rem === 1) return acc + w.word.length * 4;
            if (rem === 2 && cfg.aiSmartness >= 0.75) return acc - w.word.length;
            return acc + w.word.length / rem;
          }, 0);
        return val(b) - val(a);
      });

      const picked =
        cfg.aiSmartness >= 0.5 ? options[0] : options[Math.floor(Math.random() * options.length)];
      chosen.push({ cellKey: picked.key, tile });
      usedCellKeys.add(picked.key);
    }

    return chosen;
  };

  // Compare strategic targetCount vs Full-Rack (all 5 cards) — if Full-Rack scores significantly higher & AI wants to win, GO ALL-IN!
  const primaryMove = buildStrategicMove(targetCount);
  if (aiHand.length === 5 && emptyCells.length >= 5 && targetCount < 5 && (cfg.aiSmartness >= 0.5 || aiBehind >= 4)) {
    const fullRackMove = buildStrategicMove(5);
    if (fullRackMove.length === 5) {
      const fullPts = scorePlacementSet(fullRackMove);
      const basePts = scorePlacementSet(primaryMove);
      if (fullPts >= basePts + 6 || aiBehind >= 6) {
        return fullRackMove;
      }
    }
  }

  return primaryMove;
}

export function findBestHint(
  board: BoardModel,
  lockedCells: Record<string, LockedCell>,
  pendingMap: Record<string, Tile>,
  playerRack: Tile[],
  activeWordId: string | null
): { tile: Tile; cellKey: string } | null {
  const placedIds = new Set(Object.values(pendingMap).map((t) => t.id));
  const freeRackTiles = playerRack.filter((t) => !placedIds.has(t.id));
  const poolTiles = freeRackTiles.length > 0 ? freeRackTiles : playerRack;

  const isCellAvailable = (k: string) => {
    if (lockedCells[k]) return false;
    const pend = pendingMap[k];
    if (!pend) return true;
    const cell = board.letterCells.find((c) => c.key === k);
    return cell ? pend.letter !== cell.solution : false;
  };

  if (activeWordId && board.wordCells[activeWordId]) {
    for (const k of board.wordCells[activeWordId]) {
      if (!isCellAvailable(k)) continue;
      const cell = board.letterCells.find((c) => c.key === k);
      if (!cell) continue;
      const tile = poolTiles.find((t) => t.letter === cell.solution);
      if (tile) return { tile, cellKey: k };
    }
  }

  for (const tile of poolTiles) {
    const match = board.letterCells.find((c) => c.solution === tile.letter && isCellAvailable(c.key));
    if (match) return { tile, cellKey: match.key };
  }

  return null;
}
