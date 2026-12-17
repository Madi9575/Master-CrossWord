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
    description: 'Grilles accessibles, 3 lettres offertes au départ et adversaire calme (1–5 tuiles libres).',
    starterLetters: 3,
    aiName: 'Léo',
    aiMinTiles: 1,
    aiMaxTiles: 5,
    aiSmartness: 0.25,
  },
  facile_2: {
    id: 'facile_2',
    tier: 'Facile',
    label: 'Facile — Classique',
    shortLabel: 'Facile II',
    description: 'Grilles accessibles, 2 lettres au départ et adversaire équilibré (1–5 tuiles libres).',
    starterLetters: 2,
    aiName: 'Chloé',
    aiMinTiles: 1,
    aiMaxTiles: 5,
    aiSmartness: 0.48,
  },
  difficile_1: {
    id: 'difficile_1',
    tier: 'Difficile',
    label: 'Difficile — Tactique',
    shortLabel: 'Difficile I',
    description: 'Grilles plus denses, 2 lettres au départ et adversaire stratège.',
    starterLetters: 2,
    aiName: 'Camille',
    aiMinTiles: 1,
    aiMaxTiles: 5,
    aiSmartness: 0.7,
  },
  difficile_2: {
    id: 'difficile_2',
    tier: 'Difficile',
    label: 'Difficile — Avancé',
    shortLabel: 'Difficile II',
    description: 'Grilles soutenues, 1 lettre au départ et adversaire offensif.',
    starterLetters: 1,
    aiName: 'Arthur',
    aiMinTiles: 1,
    aiMaxTiles: 5,
    aiSmartness: 0.85,
  },
  expert_1: {
    id: 'expert_1',
    tier: 'Expert',
    label: 'Expert — Maître',
    shortLabel: 'Expert I',
    description: 'Grandes grilles, 1 lettre au départ et recherche combinatoire poussée.',
    starterLetters: 1,
    aiName: 'Victor',
    aiMinTiles: 1,
    aiMaxTiles: 5,
    aiSmartness: 0.95,
  },
  expert_2: {
    id: 'expert_2',
    tier: 'Expert',
    label: 'Expert — Grand Maître',
    shortLabel: 'Expert II',
    description: 'Grille vierge (0 lettre offerte) face à une IA sans pitié (100 % loyale).',
    starterLetters: 0,
    aiName: 'Éléonore',
    aiMinTiles: 1,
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
  doubleWordBonus: number; // Extra +L for each completed word passing through a golden ×2 Mot cell
  doubleWordWords: string[];
  streakCount: number;
  streakBonus: number;
  /** @deprecated kept as 1 for compatibility; streak uses clean flat integer `streakBonus` */
  streakMultiplier: number;
  fullRackBonus: number;
  subtotalPositive: number;
  doubleBoostApplied: boolean;
  totalPoints: number; // Net integer points: can be negative when letters are missed!
}

export interface LastAiSummary {
  action: 'play' | 'swap' | 'pass';
  tileCount: number;
  points: number;
  completedWords: string[];
  fullRack: boolean;
  doubleWordHit: boolean;
  bonusCount: number;
  turnNumber: number;
}

export interface SavedGameState {
  puzzleId: string;
  boardSignature: string;
  /** Exact snapshot of the generated puzzle so an in-progress game resumes identically even with crypto-random generation. */
  puzzleSnapshot?: PuzzleDefinition;
  mode: GameMode;
  difficultyMode: DifficultyModeId;
  isDaily?: boolean;
  bonusCellKeys: string[];
  doubleWordCellKeys?: string[];
  pencilNotes?: Record<string, string>;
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
  lastAiSwapped?: boolean;
  lastAiSummary?: LastAiSummary | null;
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

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U', 'Y']);

function secureRandomFloat(): number {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      return arr[0] / 4294967296;
    }
  } catch {
    // fallback
  }
  return Math.random();
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(secureRandomFloat() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Soft vowel/consonant balanced draw: prevents frustrating all-vowel or all-consonant
 * 5-tile hands whenever the bag still holds both classes, while preserving exact randomness & fairness.
 */
function drawBalancedTile(currentRack: Tile[], bag: Tile[]): Tile | undefined {
  if (bag.length === 0) return undefined;
  if (currentRack.length < 3) return bag.shift();
  const vowelCount = currentRack.filter((t) => VOWELS.has(t.letter)).length;
  const allVowels = vowelCount === currentRack.length;
  const allConsonants = vowelCount === 0;
  if (allVowels && secureRandomFloat() < 0.78) {
    const idx = bag.findIndex((t) => !VOWELS.has(t.letter));
    if (idx !== -1) return bag.splice(idx, 1)[0];
  } else if (allConsonants && secureRandomFloat() < 0.78) {
    const idx = bag.findIndex((t) => VOWELS.has(t.letter));
    if (idx !== -1) return bag.splice(idx, 1)[0];
  }
  return bag.shift();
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

  // Designate 1 golden ×2 Mot cell (non-starter, preferably a rich intersection!)
  const remainingKeySet = new Set(remainingCells.map((c) => c.key));
  const presetDw = (board.puzzle.doubleWordCellKeys ?? []).filter((k) => remainingKeySet.has(k));
  const doubleWordCellKeys: string[] = [];
  if (presetDw.length > 0) {
    doubleWordCellKeys.push(presetDw[0]);
  } else if (remainingCells.length > 0) {
    const dwCandidates = shuffleArray(remainingCells).sort((a, b) => b.wordIds.length - a.wordIds.length);
    doubleWordCellKeys.push(dwCandidates[0].key);
  }
  const dwSet = new Set(doubleWordCellKeys);

  // Designate 2 strategic unplaced intersection cells (or 4 when Radar Bonus ★ booster is armed!)
  // Keep ★ distinct from the golden ×2 Mot cell for visual & scoring clarity.
  const bonusTargetCount = 2 + Math.max(0, extraBonusCells);
  const bonusCandidates = shuffleArray(remainingCells.filter((c) => !dwSet.has(c.key))).sort(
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

  let bag: Tile[] = shuffleArray(
    remainingCells.map((cell, idx) => ({
      id: `t-${idx}-${cell.solution}-${Math.floor(secureRandomFloat() * 1e9).toString(36)}`,
      letter: cell.solution,
    }))
  );

  // Deal player's blind 5-tile rack with soft vowel/consonant smoothing
  const pDraw = refillRack([], bag, 5);
  const playerRack = pDraw.rack;
  bag = pDraw.bag;

  // In Duel mode, AI receives its own persistent, independent blind 5-tile rack (zero cheating!).
  // In Solo mode, aiRack stays empty so every remaining tile sits in the player's bag.
  let aiRack: Tile[] = [];
  if (mode === 'duel') {
    const aDraw = refillRack([], bag, 5);
    aiRack = aDraw.rack;
    bag = aDraw.bag;
  }

  // Defensively mark any multi-letter word already 100% covered by starter letters as completed
  // so it can never be unexpectedly awarded on a later unrelated turn.
  const initialCompletedWordIds = board.puzzle.words
    .filter((w) => w.word.length >= 2 && board.wordCells[w.id].every((k) => Boolean(lockedCells[k])))
    .map((w) => w.id);

  return {
    puzzleId: board.puzzle.id,
    boardSignature: computeBoardSignature(board),
    puzzleSnapshot: board.puzzle,
    mode,
    difficultyMode,
    isDaily,
    bonusCellKeys,
    doubleWordCellKeys,
    pencilNotes: {},
    lockedCells,
    playerRack,
    aiRack,
    bag,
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
    lastAiSwapped: false,
    lastAiSummary: null,
    updatedAt: Date.now(),
  };
}

export function refillRack(rack: Tile[], bag: Tile[], maxSize = 5): { rack: Tile[]; bag: Tile[] } {
  const nextRack = [...rack];
  const nextBag = [...bag];
  while (nextRack.length < maxSize && nextBag.length > 0) {
    const drawn = drawBalancedTile(nextRack, nextBag);
    if (!drawn) break;
    nextRack.push(drawn);
  }
  return { rack: nextRack, bag: nextBag };
}

/**
 * Selective tile exchange (1–5 tiles): returns the chosen tiles to the bag AFTER drawing
 * replacements that avoid the exact same letters whenever distinct alternatives exist in the bag!
 * Preserves the exact multiset invariant at all times.
 */
export function exchangeSelectedTiles(
  rack: Tile[],
  selectedTileIds: string[],
  bag: Tile[]
): { rack: Tile[]; bag: Tile[]; swappedCount: number } {
  const selSet = new Set(selectedTileIds);
  const kept = rack.filter((t) => !selSet.has(t.id));
  const returned = rack.filter((t) => selSet.has(t.id));
  if (returned.length === 0 || bag.length === 0) {
    return { rack: shuffleArray(rack), bag: [...bag], swappedCount: 0 };
  }

  const count = Math.min(returned.length, bag.length);
  const toReturn = returned.slice(0, count);
  const unswapped = returned.slice(count);
  const returnedLetters = new Set(toReturn.map((t) => t.letter));

  const shuffledBag = shuffleArray(bag);
  const distinctPool = shuffledBag.filter((t) => !returnedLetters.has(t.letter));
  const samePool = shuffledBag.filter((t) => returnedLetters.has(t.letter));
  const prioritized = [...distinctPool, ...samePool];

  const drawn: Tile[] = [];
  const nextRack = [...kept, ...unswapped];
  for (let i = 0; i < count; i++) {
    const pick = prioritized.shift();
    if (!pick) break;
    drawn.push(pick);
    nextRack.push(pick);
  }

  const nextBag = shuffleArray([...prioritized, ...toReturn]);
  return { rack: nextRack, bag: nextBag, swappedCount: drawn.length };
}

/**
 * Exchanges current player rack tiles with fresh tiles from the bag (preserving exact multiset invariant!).
 * If bag is empty, shuffles the rack.
 */
export function exchangeRackWithBag(rack: Tile[], bag: Tile[]): { rack: Tile[]; bag: Tile[] } {
  if (bag.length === 0) {
    return { rack: shuffleArray(rack), bag: [] };
  }
  const res = exchangeSelectedTiles(
    rack,
    rack.map((t) => t.id),
    bag
  );
  return { rack: res.rack, bag: res.bag };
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
  noPenaltyShield = false,
  doubleWordCellKeys: string[] = []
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
  const dwSet = new Set(doubleWordCellKeys);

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

  let doubleWordBonus = 0;
  const doubleWordWords: string[] = [];
  if (dwSet.size > 0) {
    for (const w of newlyCompletedWords) {
      if (board.wordCells[w.id].some((k) => dwSet.has(k))) {
        doubleWordBonus += w.word.length;
        doubleWordWords.push(w.word);
      }
    }
  }

  const fullRackBonus = rackSizeAtStartOfTurn === 5 && correct.length === 5 && wrong.length === 0 ? 5 : 0;

  const subtotalPositive =
    letterPoints + bonusCellPoints + wordBonus + doubleWordBonus + fullRackBonus + streakBonus;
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
      doubleWordBonus,
      doubleWordWords,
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

export type AiDecision =
  | { action: 'play'; placements: PlacementEntry[] }
  | { action: 'swap'; tileIds: string[] }
  | { action: 'pass' };

interface ScoredCandidate {
  placements: PlacementEntry[];
  points: number;
  utility: number;
  signature: string;
}

/** Hypergeometric probability that an opponent holding `handSize` drawn from `unseenTotal` holds >= 1 copy of a letter with `copies` unseen. */
function probOpponentHolds(unseenTotal: number, copies: number, handSize: number): number {
  if (copies <= 0 || unseenTotal <= 0 || handSize <= 0) return 0;
  if (copies >= unseenTotal || handSize >= unseenTotal) return 1;
  let probNone = 1;
  const draws = Math.min(handSize, unseenTotal);
  for (let i = 0; i < draws; i++) {
    probNone *= (unseenTotal - copies - i) / (unseenTotal - i);
  }
  return Math.max(0, Math.min(1, 1 - probNone));
}

/**
 * 100% FAIR, AUTONOMOUS, COMBINATORIAL AI:
 * - Plays strictly from its own persistent blind `aiRack` (NEVER inspects `playerRack` or live scores!).
 * - Zero artificial tile-count caps (can freely play 1, 2, 3, 4, or 5 tiles on EVERY tier!).
 * - Zero rubber-banding or score manipulation.
 * - Searches combinatorial subsets + explicit multi-word completion sequences (bounded DFS + pair seeds).
 * - Uses exact hypergeometric 1-ply defensive lookahead (computed purely from public board unseen counts)
 *   to avoid gifting 1-letter-left high-value words in Difficile / Expert.
 * - Can autonomously execute a tactical tile swap in Difficile II / Expert when stuck with a poor trap hand.
 */
export function computeAiMove(
  board: BoardModel,
  lockedCells: Record<string, LockedCell>,
  completedWordIds: string[],
  aiRack: Tile[],
  bagCount: number,
  difficultyMode: DifficultyModeId,
  bonusCellKeys: string[] = [],
  doubleWordCellKeys: string[] = [],
  canSwap = true
): AiDecision {
  const emptyCells = board.letterCells.filter((c) => !lockedCells[c.key]);
  if (emptyCells.length === 0 || aiRack.length === 0) {
    return { action: 'pass' };
  }

  const bonusSet = new Set(bonusCellKeys);
  const dwSet = new Set(doubleWordCellKeys);
  const completedSet = new Set(completedWordIds);
  const activeWords = board.puzzle.words.filter((w) => w.word.length >= 2 && !completedSet.has(w.id));

  // Public unseen letter counts = all empty board cells MINUS AI's own visible rack (never reads playerRack!)
  const unseenCounts = new Map<string, number>();
  for (const c of emptyCells) {
    unseenCounts.set(c.solution, (unseenCounts.get(c.solution) ?? 0) + 1);
  }
  for (const t of aiRack) {
    const cur = unseenCounts.get(t.letter) ?? 0;
    if (cur > 0) unseenCounts.set(t.letter, cur - 1);
  }
  const unseenTotal = Math.max(0, emptyCells.length - aiRack.length);
  const oppHandSize = Math.max(0, Math.min(5, unseenTotal));

  const profile: Record<
    DifficultyModeId,
    { defense: number; allowSwap: boolean; mode: 'calm' | 'balanced' | 'tactical' | 'sharp' | 'ruthless' }
  > = {
    facile_1: { defense: 0.0, allowSwap: false, mode: 'calm' },
    facile_2: { defense: 0.08, allowSwap: false, mode: 'balanced' },
    difficile_1: { defense: 0.28, allowSwap: false, mode: 'tactical' },
    difficile_2: { defense: 0.48, allowSwap: true, mode: 'sharp' },
    expert_1: { defense: 0.78, allowSwap: true, mode: 'ruthless' },
    expert_2: { defense: 1.0, allowSwap: true, mode: 'ruthless' },
  };
  const prof = profile[difficultyMode];

  const cellByKey = new Map<string, LetterCellModel>();
  const cellsByLetter = new Map<string, LetterCellModel[]>();
  for (const c of emptyCells) {
    cellByKey.set(c.key, c);
    const list = cellsByLetter.get(c.solution) ?? [];
    list.push(c);
    cellsByLetter.set(c.solution, list);
  }

  const wordEmptyBefore = new Map<string, string[]>();
  const wordHasDw = new Set<string>();
  for (const w of activeWords) {
    const keys = board.wordCells[w.id];
    const missing = keys.filter((k) => !lockedCells[k]);
    wordEmptyBefore.set(w.id, missing);
    if (keys.some((k) => dwSet.has(k))) wordHasDw.add(w.id);
  }

  const cellHeuristic = (c: LetterCellModel): number => {
    let h = 0;
    if (bonusSet.has(c.key)) h += 7;
    if (dwSet.has(c.key)) h += 10;
    for (const wid of c.wordIds) {
      const rem = wordEmptyBefore.get(wid)?.length ?? 0;
      if (rem === 0) continue;
      const wLen = board.wordMap[wid]?.word.length ?? 0;
      const mult = wordHasDw.has(wid) ? 2 : 1;
      if (rem === 1) h += wLen * mult * 6;
      else if (rem === 2) h += wLen * mult * 2.5;
      else h += (wLen * mult) / rem;
    }
    return h + c.wordIds.length * 0.5;
  };
  for (const list of cellsByLetter.values()) {
    list.sort((a, b) => cellHeuristic(b) - cellHeuristic(a));
  }

  const candidatesBySig = new Map<string, ScoredCandidate>();
  const recordCandidate = (placements: PlacementEntry[]) => {
    if (placements.length === 0) return;
    const sig = placements
      .map((p) => p.cellKey)
      .sort()
      .join('|');
    if (candidatesBySig.has(sig)) return;

    const placedSet = new Set(placements.map((p) => p.cellKey));
    let bonusPts = 0;
    let dwHits = 0;
    for (const p of placements) {
      if (bonusSet.has(p.cellKey)) bonusPts += 3;
      if (dwSet.has(p.cellKey)) dwHits += 1;
    }

    let wordPts = 0;
    let giftPenalty = 0;
    const clearsBoard = placements.length === emptyCells.length;

    for (const w of activeWords) {
      const before = wordEmptyBefore.get(w.id)!;
      let leftCount = 0;
      let lastLeftKey = '';
      for (const k of before) {
        if (!placedSet.has(k)) {
          leftCount++;
          lastLeftKey = k;
        }
      }
      if (leftCount === before.length) continue;
      if (leftCount === 0) {
        wordPts += w.word.length * (wordHasDw.has(w.id) ? 2 : 1);
      } else if (leftCount === 1 && !clearsBoard && prof.defense > 0 && oppHandSize > 0) {
        const lastCell = cellByKey.get(lastLeftKey);
        if (lastCell) {
          const copies = unseenCounts.get(lastCell.solution) ?? 0;
          const pHold = probOpponentHolds(unseenTotal, copies, oppHandSize);
          const payoff =
            1 +
            w.word.length * (wordHasDw.has(w.id) ? 2 : 1) +
            (bonusSet.has(lastLeftKey) ? 3 : 0);
          giftPenalty += pHold * payoff;
        }
      }
    }

    const fullRack = aiRack.length === 5 && placements.length === 5 ? 5 : 0;
    const points = placements.length + bonusPts + wordPts + fullRack;
    const endgameBonus = clearsBoard ? 3.5 : 0;
    const tieBreak = dwHits * 0.15 + (bonusPts > 0 ? 0.08 : 0) + (fullRack > 0 ? 0.05 : 0);
    const utility = points - prof.defense * giftPenalty + endgameBonus + tieBreak;

    candidatesBySig.set(sig, {
      placements: [...placements],
      points,
      utility,
      signature: sig,
    });
  };

  // Seed 1: Explicit multi-word completion builder (finds combos across distant cells even beyond DFS top-K)
  const completable: { id: string; missing: LetterCellModel[]; payoff: number }[] = [];
  for (const w of activeWords) {
    const missingKeys = wordEmptyBefore.get(w.id)!;
    if (missingKeys.length === 0 || missingKeys.length > aiRack.length) continue;
    const missing = missingKeys.map((k) => cellByKey.get(k)!).filter(Boolean);
    const need = new Map<string, number>();
    for (const c of missing) need.set(c.solution, (need.get(c.solution) ?? 0) + 1);
    const have = new Map<string, number>();
    for (const t of aiRack) have.set(t.letter, (have.get(t.letter) ?? 0) + 1);
    let ok = true;
    for (const [ch, cnt] of need.entries()) {
      if ((have.get(ch) ?? 0) < cnt) {
        ok = false;
        break;
      }
    }
    if (ok) {
      const payoff =
        w.word.length * (wordHasDw.has(w.id) ? 2 : 1) +
        missing.reduce((s, c) => s + (bonusSet.has(c.key) ? 3 : 0), 0);
      completable.push({ id: w.id, missing, payoff });
    }
  }
  completable.sort((a, b) => b.payoff - a.payoff);

  const assignCellsWithRack = (targetCells: LetterCellModel[]): { matched: PlacementEntry[]; rest: Tile[] } | null => {
    const pool = [...aiRack];
    const matched: PlacementEntry[] = [];
    for (const c of targetCells) {
      const idx = pool.findIndex((t) => t.letter === c.solution);
      if (idx === -1) return null;
      const [tile] = pool.splice(idx, 1);
      matched.push({ cellKey: c.key, tile });
    }
    return { matched, rest: pool };
  };

  const tryRecordAndExtend = (coreCells: LetterCellModel[]) => {
    const assigned = assignCellsWithRack(coreCells);
    if (!assigned) return;
    recordCandidate(assigned.matched);

    if (assigned.rest.length === 0) return;
    const used = new Set(assigned.matched.map((p) => p.cellKey));
    const ext = [...assigned.matched];
    for (const t of assigned.rest) {
      const opts = (cellsByLetter.get(t.letter) ?? []).filter((c) => !used.has(c.key));
      if (opts.length === 0) continue;
      let bestOpt = opts[0];
      let bestScore = -1e9;
      for (const opt of opts.slice(0, 6)) {
        let s = bonusSet.has(opt.key) ? 3 : 0;
        for (const wid of opt.wordIds) {
          const bef = wordEmptyBefore.get(wid);
          if (!bef) continue;
          const rem = bef.filter((k) => !used.has(k)).length;
          if (rem === 1) s += (board.wordMap[wid]?.word.length ?? 0) * (wordHasDw.has(wid) ? 2 : 1);
          else if (rem === 2 && prof.defense > 0.3) s -= (board.wordMap[wid]?.word.length ?? 0) * 0.6;
        }
        if (s > bestScore) {
          bestScore = s;
          bestOpt = opt;
        }
      }
      used.add(bestOpt.key);
      ext.push({ cellKey: bestOpt.key, tile: t });
      recordCandidate(ext);
    }
  };

  const topComp = completable.slice(0, 12);
  for (let i = 0; i < topComp.length; i++) {
    tryRecordAndExtend(topComp[i].missing);
    for (let j = i + 1; j < topComp.length; j++) {
      const union = new Map<string, LetterCellModel>();
      for (const c of topComp[i].missing) union.set(c.key, c);
      for (const c of topComp[j].missing) union.set(c.key, c);
      if (union.size <= aiRack.length) {
        tryRecordAndExtend([...union.values()]);
      }
    }
  }

  // Seed 2: Bounded combinatorial DFS over all subsets of `aiRack` (1..5 tiles)
  const maxK = aiRack.length >= 5 ? 3 : aiRack.length === 4 ? 4 : 5;
  const maxNodes = 3600;
  let nodes = 0;
  const current: PlacementEntry[] = [];
  const usedKeys = new Set<string>();
  const sortedRack = [...aiRack].sort((a, b) => {
    const aOpts = cellsByLetter.get(a.letter)?.length ?? 0;
    const bOpts = cellsByLetter.get(b.letter)?.length ?? 0;
    return aOpts - bOpts;
  });

  const dfs = (idx: number) => {
    if (nodes >= maxNodes) return;
    nodes++;
    if (idx === sortedRack.length) {
      if (current.length > 0) recordCandidate(current);
      return;
    }
    const tile = sortedRack[idx];
    const opts = cellsByLetter.get(tile.letter) ?? [];
    let tried = 0;
    for (let i = 0; i < opts.length && tried < maxK; i++) {
      const cell = opts[i];
      if (usedKeys.has(cell.key)) continue;
      tried++;
      usedKeys.add(cell.key);
      current.push({ cellKey: cell.key, tile });
      dfs(idx + 1);
      current.pop();
      usedKeys.delete(cell.key);
    }
    dfs(idx + 1);
  };
  dfs(0);

  if (candidatesBySig.size === 0) {
    for (const tile of aiRack) {
      const opt = (cellsByLetter.get(tile.letter) ?? [])[0];
      if (opt) {
        recordCandidate([{ cellKey: opt.key, tile }]);
        break;
      }
    }
  }

  const ranked = [...candidatesBySig.values()].sort((a, b) => {
    if (Math.abs(b.utility - a.utility) > 0.001) return b.utility - a.utility;
    if (b.points !== a.points) return b.points - a.points;
    return b.placements.length - a.placements.length;
  });

  if (ranked.length === 0) {
    if (canSwap && bagCount > 0) {
      return { action: 'swap', tileIds: aiRack.slice(0, Math.min(aiRack.length, bagCount)).map((t) => t.id) };
    }
    return { action: 'pass' };
  }

  const best = ranked[0];

  // Autonomous tactical swap in Difficile II / Expert when stuck with a poor trap hand
  if (
    canSwap &&
    prof.allowSwap &&
    bagCount >= 3 &&
    aiRack.length >= 3 &&
    emptyCells.length > aiRack.length + 2 &&
    best.utility <= 2.2
  ) {
    const keepIdx = aiRack.findIndex((t) => VOWELS.has(t.letter));
    const toSwap = aiRack
      .filter((_, idx) => idx !== keepIdx)
      .slice(0, Math.min(4, bagCount))
      .map((t) => t.id);
    if (toSwap.length >= 2) {
      return { action: 'swap', tileIds: toSwap };
    }
  }

  // Adaptive fairness selection (zero tile caps, zero cheating — smooth Boltzmann softmax temperature over all 1–5 tile moves!)
  if (prof.mode === 'ruthless') {
    return { action: 'play', placements: best.placements };
  }
  if (prof.mode === 'sharp') {
    const top = ranked.slice(0, 4);
    const weights = top.map((c) => Math.exp((c.utility - best.utility) / 1.4));
    const totalW = weights.reduce((a, b) => a + b, 0);
    let r = secureRandomFloat() * totalW;
    for (let i = 0; i < top.length; i++) {
      r -= weights[i];
      if (r <= 0) return { action: 'play', placements: top[i].placements };
    }
    return { action: 'play', placements: best.placements };
  }

  // Calm (Facile I), Balanced (Facile II), Tactical (Difficile I):
  // Evaluate real point score (plus light defense on Tactical) with temperature sampling across distinct tile counts 1..5
  // so beginners get an enjoyable, winnable opponent that still freely plays 1–5 tiles!
  const temperature = prof.mode === 'calm' ? 9.5 : prof.mode === 'balanced' ? 3.8 : 2.2;
  const maxPool = prof.mode === 'calm' ? 48 : prof.mode === 'balanced' ? 32 : 16;
  // Represent every playable tile count (1..5) in the sampled slice so calm/balanced AI isn't drowned out by 5-tile permutations
  const byLen = new Map<number, ScoredCandidate[]>();
  for (const c of ranked) {
    const l = c.placements.length;
    const arr = byLen.get(l) ?? [];
    if (arr.length < (prof.mode === 'calm' ? 6 : prof.mode === 'balanced' ? 5 : 4)) {
      arr.push(c);
      byLen.set(l, arr);
    }
  }
  const chosenPool = [...byLen.values()].flat().slice(0, maxPool);
  if (chosenPool.length === 0) return { action: 'play', placements: best.placements };

  const weights = chosenPool.map((c) => Math.exp((c.utility - best.utility) / temperature));
  const totalW = weights.reduce((a, b) => a + b, 0);
  let r = secureRandomFloat() * totalW;
  for (let i = 0; i < chosenPool.length; i++) {
    r -= weights[i];
    if (r <= 0) return { action: 'play', placements: chosenPool[i].placements };
  }
  return { action: 'play', placements: chosenPool[0].placements };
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
