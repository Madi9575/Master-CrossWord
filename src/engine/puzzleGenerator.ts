import { DICTIONARIES, type DictEntry, type DictionaryLang } from '../data/dictionaries';
import type { ArrowDirection, DifficultyTier, PuzzleDefinition, PuzzleWord } from '../data/puzzles';
import { EXTRA_TWO_LETTER } from '../data/shortWordsExtra';
import { getStrings } from '../i18n/translations';
import {
  formatDateLong,
  generateCryptoNonce,
  getOrCreateDeviceSalt,
  type WordUsageEntry,
} from '../utils/storage';

interface CandidateEntry {
  word: string;
  parentWord: string;
  clue: string;
  illustration?: string;
  clueOverlay?: string;
  isPartial: boolean;
  artQuality: number;
}

interface LangIndex {
  byLen: Map<number, CandidateEntry[]>;
  firstLetterClues: Map<string, CandidateEntry[]>;
}

const REAL_TWO_LETTER: Record<DictionaryLang, [string, string][]> = {
  fr: [
    ['OR', 'Métal précieux'],
    ['AS', 'Carte maîtresse'],
    ['OS', 'Du squelette'],
    ['AN', 'Douze mois'],
    ['NU', 'Sans habit'],
    ['IF', 'Arbre toujours vert'],
    ['DO', 'Première note'],
    ['RE', 'Deuxième note'],
    ['MI', 'Troisième note'],
    ['FA', 'Quatrième note'],
    ['LA', 'Note du diapason'],
    ['SI', 'Septième note'],
    ['UN', 'Premier chiffre'],
    ['OU', 'Mot de choix'],
    ['ET', 'Relie deux mots'],
    ['EN', 'Dans ce lieu'],
    ['AU', 'Vers le'],
    ['DU', 'De le'],
    ['LE', 'Article masc.'],
    ['VU', 'Aperçu'],
    ['LU', 'Parcouru'],
    ['BU', 'Avalé liquide'],
    ['SU', 'Connu'],
    ['RU', 'Petit ruisseau'],
    ['PI', 'Nombre 3,14'],
    ['GO', 'Jeu de stratégie'],
    ['CE', 'Celui-ci'],
    ['IL', 'Pronom sujet'],
    ['ON', 'Tout le monde'],
    ['MA', 'À moi (fém.)'],
    ['TA', 'À toi (fém.)'],
    ['SA', 'À lui ou elle'],
    ['ME', 'À moi'],
    ['TE', 'À toi'],
    ['SE', 'Pronom réfléchi'],
    ['NE', 'Négation'],
    ['PU', 'Eu la capacité'],
    ['BI', 'Préfixe : deux'],
    ['US', 'Coutumes'],
  ],
  en: [
    ['OK', 'All good'],
    ['GO', 'Move forward'],
    ['UP', 'Higher'],
    ['IN', 'Inside'],
    ['ON', 'Switched active'],
    ['TO', 'Toward'],
    ['BY', 'Next to'],
    ['AT', 'Located here'],
    ['NO', 'Negative'],
    ['SO', 'Therefore'],
    ['DO', 'Perform'],
    ['BE', 'Exist'],
    ['WE', 'Us together'],
    ['ME', 'Myself'],
    ['OX', 'Farm bull'],
    ['AX', 'Wood cutter'],
    ['PI', '3.14 ratio'],
    ['AM', 'Morning'],
    ['AN', 'Article'],
    ['AS', 'Like'],
    ['HE', 'Pronoun'],
    ['IF', 'Condition'],
    ['IS', 'Exists'],
    ['IT', 'That thing'],
    ['MY', 'Belonging to me'],
    ['OF', 'From'],
    ['OR', 'Choice'],
    ['US', 'We'],
  ],
  es: [
    ['EL', 'Artículo masc.'],
    ['LA', 'Artículo fem.'],
    ['UN', 'Número uno'],
    ['EN', 'Dentro de'],
    ['DE', 'Pertenencia'],
    ['AL', 'A el'],
    ['SI', 'Afirmación'],
    ['NO', 'Negación'],
    ['YO', 'Primera persona'],
    ['TU', 'Segunda persona'],
    ['DO', 'Primera nota'],
    ['RE', 'Segunda nota'],
    ['MI', 'Tercera nota'],
    ['FA', 'Cuarta nota'],
    ['LO', 'Pronombre'],
    ['ME', 'A mí'],
    ['TE', 'A ti'],
    ['SE', 'Reflexivo'],
    ['SU', 'De él'],
    ['YA', 'Ahora mismo'],
  ],
  it: [
    ['RE', 'Sovrano'],
    ['IL', 'Articolo masc.'],
    ['LA', 'Articolo fem.'],
    ['UN', 'Numero uno'],
    ['IN', 'Dentro'],
    ['SU', 'Sopra'],
    ['DI', 'Preposizione'],
    ['DA', 'Provenienza'],
    ['SI', 'Affermazione'],
    ['NO', 'Negazione'],
    ['IO', 'Prima persona'],
    ['TU', 'Seconda persona'],
    ['DO', 'Prima nota'],
    ['MI', 'Terza nota'],
    ['FA', 'Quarta nota'],
    ['LO', 'Articolo'],
    ['LE', 'Plurale fem.'],
    ['MA', 'Congiunzione'],
    ['SE', 'Condizione'],
  ],
  de: [
    ['JA', 'Zustimmung'],
    ['IM', 'In dem'],
    ['AM', 'An dem'],
    ['AN', 'Neben'],
    ['IN', 'Drinnen'],
    ['ZU', 'Nach'],
    ['SO', 'Auf diese Art'],
    ['WO', 'An welchem Ort'],
    ['DU', 'Zweite Person'],
    ['ER', 'Männlich'],
    ['ES', 'Neutral'],
    ['DO', 'Erste Note'],
    ['AB', 'Weg von'],
    ['UM', 'Herum'],
    ['OB', 'Fragewort'],
  ],
};

const INDEX_CACHE = new Map<DictionaryLang, LangIndex>();

function getArtQuality(img?: string): number {
  if (!img) return 0;
  if (img.startsWith('/illustrations/editorial/')) return 2;
  return 3;
}

function buildLangIndex(lang: DictionaryLang): LangIndex {
  const cached = INDEX_CACHE.get(lang);
  if (cached) return cached;

  const entries: DictEntry[] = DICTIONARIES[lang] ?? DICTIONARIES.fr;
  const byLen = new Map<number, CandidateEntry[]>();
  const firstLetterClues = new Map<string, CandidateEntry[]>();

  const pushTo = (len: number, item: CandidateEntry) => {
    let arr = byLen.get(len);
    if (!arr) {
      arr = [];
      byLen.set(len, arr);
    }
    arr.push(item);
  };

  // 1. Add ALL real full words (lengths 3..9)
  for (const e of entries) {
    pushTo(e.w.length, {
      word: e.w,
      parentWord: e.w,
      clue: e.c,
      illustration: e.img,
      isPartial: false,
      artQuality: getArtQuality(e.img),
    });

    // Clean single-letter clues: keep ALL illustrated words (lengths 3..9) + up to 48 plain words per letter
    // so every single available PNG rotates instead of starving behind the first 16 entries!
    const ch = e.w[0];
    let fl = firstLetterClues.get(ch);
    if (!fl) {
      fl = [];
      firstLetterClues.set(ch, fl);
    }
    const aq = getArtQuality(e.img);
    const hasArt = aq >= 2 && Boolean(e.img);
    const plainCount = hasArt ? 0 : fl.filter((item) => !item.illustration).length;
    if ((hasArt && e.w.length >= 3 && e.w.length <= 9) || (!hasArt && plainCount < 48 && e.w.length >= 4 && e.w.length <= 7)) {
      fl.push({
        word: ch,
        parentWord: e.w,
        clue: e.w, // Clean word only (just like "ARABESQUE" / "TIMBRE" in Crossword Master!)
        illustration: hasArt ? e.img : undefined,
        clueOverlay: undefined, // NEVER print "1re" over the image!
        isPartial: true,
        artQuality: aq,
      });
    }
  }

  for (let code = 65; code <= 90; code++) {
    const ch = String.fromCharCode(code);
    if (!firstLetterClues.get(ch)?.length) {
      firstLetterClues.set(ch, [
        {
          word: ch,
          parentWord: `ALPHA_${ch}`,
          clue: ch,
          isPartial: true,
          artQuality: 0,
        },
      ]);
    }
  }

  // 2. Real 2-letter words (base + curated EXTRA_TWO_LETTER)
  const seenTwo = new Set<string>();
  const combinedTwo = [
    ...(REAL_TWO_LETTER[lang] ?? REAL_TWO_LETTER.fr),
    ...(EXTRA_TWO_LETTER[lang] ?? []),
  ];
  for (const [w, c] of combinedTwo) {
    const clean = w.toUpperCase().replace(/[^A-Z]/g, '');
    if (clean.length !== 2 || seenTwo.has(clean)) continue;
    seenTwo.add(clean);
    pushTo(2, {
      word: clean,
      parentWord: clean,
      clue: c,
      isPartial: false,
      artQuality: 0,
    });
  }

  // 3. Clean 2-letter fill-in-the-blank clues (e.g. "MA__ON", "CA__AU", "__LEIL", "PON__")
  const partialCount = new Map<string, number>();
  for (const e of entries) {
    const W = e.w;
    if (W.length < 5 || W.length > 7) continue;

    const midStart = Math.floor((W.length - 2) / 2);
    if (midStart >= 2 && midStart + 2 <= W.length - 2) {
      const seg = W.slice(midStart, midStart + 2);
      if ((partialCount.get(seg) ?? 0) < 3) {
        partialCount.set(seg, (partialCount.get(seg) ?? 0) + 1);
        pushTo(2, {
          word: seg,
          parentWord: W,
          clue: `${W.slice(0, midStart)}__${W.slice(midStart + 2)}`,
          isPartial: true,
          artQuality: 0,
        });
      }
    }

    {
      const seg = W.slice(W.length - 2);
      if ((partialCount.get(seg) ?? 0) < 3) {
        partialCount.set(seg, (partialCount.get(seg) ?? 0) + 1);
        pushTo(2, {
          word: seg,
          parentWord: W,
          clue: `${W.slice(0, W.length - 2)}__`,
          isPartial: true,
          artQuality: 0,
        });
      }
    }

    {
      const seg = W.slice(0, 2);
      if ((partialCount.get(seg) ?? 0) < 3) {
        partialCount.set(seg, (partialCount.get(seg) ?? 0) + 1);
        pushTo(2, {
          word: seg,
          parentWord: W,
          clue: `__${W.slice(2)}`,
          isPartial: true,
          artQuality: 0,
        });
      }
    }
  }

  const index: LangIndex = { byLen, firstLetterClues };
  INDEX_CACHE.set(lang, index);
  return index;
}

/**
 * OPEN DIAGONAL SCANDINAVIAN MASKS (modeled after authentic mots fléchés!):
 * - 100% Row 0 filled (↓), 100% Col 0 filled (→), ZERO empty dead blocks!
 * - Diagonal staggered internal clues give 15-24 REAL multi-letter words and ONLY 2-4 single-letter header cells!
 */
const DIAGONAL_SCANDINAVIAN_MASKS: Record<DifficultyTier, string[][]> = {
  Facile: [
    // 6x8 A — diagonal open weave (16 real multi-letter words, only 3 single-letter headers!)
    [
      '######',
      '#.....',
      '#...#.',
      '#.#...',
      '#....#',
      '#..#..',
      '#.#...',
      '#...#.',
    ],
    // 6x8 B — mirrored open diagonal weave
    [
      '######',
      '#.....',
      '#..#..',
      '#....#',
      '#.#...',
      '#...#.',
      '#..#..',
      '#.#...',
    ],
    // 7x8 C — airy 7x8 diagonal weave
    [
      '#######',
      '#......',
      '#....#.',
      '#..#...',
      '#.#..#.',
      '#...#..',
      '#.#...#',
      '#...#..',
    ],
  ],
  Difficile: [
    // 7x9 A — lush 7x9 diagonal weave (19 real multi-letter words!)
    [
      '#######',
      '#......',
      '#....#.',
      '#..#...',
      '#.#..#.',
      '#...#..',
      '#.#...#',
      '#...#..',
      '#.#..#.',
    ],
    // 7x9 B — varied 7x9 diagonal weave
    [
      '#######',
      '#......',
      '#...#..',
      '#.#...#',
      '#....#.',
      '#..#...',
      '#.#..#.',
      '#....#.',
      '#..#...',
    ],
  ],
  Expert: [
    // 8x9 A — rich 8x9 open diagonal weave (14+ real 3+ letter words, only 4-5 single-letter headers!)
    [
      '########',
      '#.......',
      '#....#..',
      '#..#...#',
      '#.#..#..',
      '#...#..#',
      '#.#...#.',
      '#...#...',
      '#.#..#..',
    ],
    // 8x9 B — mirrored open diagonal weave (14+ real 3+ letter words, only 4-5 single-letter headers!)
    [
      '########',
      '#.......',
      '#...#..#',
      '#.#...#.',
      '#....#..',
      '#..#...#',
      '#.#..#..',
      '#...#..#',
      '#..#...#',
    ],
  ],
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Horizontally mirrors the interior (cols 1..C-1) of a Scandinavian mask while keeping col 0 as '#'. */
function mirrorMaskInterior(mask: string[]): string[] {
  return mask.map((row, r) => {
    if (r === 0) return row;
    return '#' + row.slice(1).split('').reverse().join('');
  });
}

/** Vertically flips the interior (rows 1..R-1) of a Scandinavian mask while keeping row 0 as '#'. */
function flipMaskInterior(mask: string[]): string[] {
  return [mask[0], ...mask.slice(1).reverse()];
}

/**
 * Procedurally generates a fresh, valid Scandinavian crossword mask:
 * - Row 0 and Col 0 are 100% '#' clue cells.
 * - Zero 2×2 solid '#' blocks, zero dead internal '#' cells, zero isolated '.' cells.
 * - All '.' letter cells form one connected component.
 * - Max word length <= 8 (or 7 for Facile) so dictionaries solve rapidly with huge variety.
 * - Minimizes 1-letter & 2-letter dead-end stubs.
 */
function generateProceduralMask(tier: DifficultyTier, rng: () => number): string[] | null {
  const dimsByTier: Record<DifficultyTier, [number, number][]> = {
    Facile: [
      [8, 6],
      [8, 7],
      [7, 6],
    ],
    Difficile: [
      [9, 7],
      [8, 7],
      [9, 6],
    ],
    Expert: [
      [9, 8],
      [9, 7],
      [8, 8],
    ],
  };
  const choices = dimsByTier[tier];
  const [R, C] = choices[Math.floor(rng() * choices.length)];
  const maxRunLen = 7;

  const grid: string[][] = Array.from({ length: R }, (_, r) =>
    Array.from({ length: C }, (_, c) => (r === 0 || c === 0 ? '#' : '.'))
  );

  // Build candidate internal cells (staggered like classic Scandinavian grids, keeping row 1 open)
  const internal: [number, number][] = [];
  for (let r = 2; r < R; r++) {
    for (let c = 1; c < C; c++) {
      if (r === 2 && c === 1) continue;
      if (r === R - 1 && c === C - 1) continue;
      internal.push([r, c]);
    }
  }
  for (let i = internal.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [internal[i], internal[j]] = [internal[j], internal[i]];
  }

  const targetBlocks = Math.round((R - 1) * (C - 1) * (tier === 'Facile' ? 0.21 : tier === 'Difficile' ? 0.23 : 0.22));
  let placed = 0;

  const canPlaceBlock = (r: number, c: number): boolean => {
    // Must not sit orthogonally adjacent to another internal '#' (prevents 2×2 blocks & tight 1-cell tunnels)
    if (r - 1 >= 1 && grid[r - 1][c] === '#') return false;
    if (r + 1 < R && grid[r + 1][c] === '#') return false;
    if (c - 1 >= 1 && grid[r][c - 1] === '#') return false;
    if (c + 1 < C && grid[r][c + 1] === '#') return false;
    // Allow c === 1 rarely (only when row above & below are open) for authentic Scandinavian silhouettes
    if (c === 1 && rng() > 0.35) return false;
    // Must have at least one '.' exit right or down so it holds a real clue
    const hasRight = c + 1 < C && grid[r][c + 1] === '.';
    const hasDown = r + 1 < R && grid[r + 1][c] === '.';
    return hasRight || hasDown;
  };

  for (const [r, c] of internal) {
    if (placed >= targetBlocks) break;
    if (canPlaceBlock(r, c)) {
      grid[r][c] = '#';
      placed++;
    }
  }

  // Validate connectivity of all '.' cells & enforce maxRunLen <= maxRunLen
  let totalDots = 0;
  let start: [number, number] | null = null;
  for (let r = 1; r < R; r++) {
    let run = 0;
    for (let c = 1; c < C; c++) {
      if (grid[r][c] === '.') {
        totalDots++;
        if (!start) start = [r, c];
        run++;
        if (run > maxRunLen) return null;
      } else {
        run = 0;
      }
    }
  }
  for (let c = 1; c < C; c++) {
    let run = 0;
    for (let r = 1; r < R; r++) {
      if (grid[r][c] === '.') {
        run++;
        if (run > maxRunLen) return null;
      } else {
        run = 0;
      }
    }
  }
  if (!start || totalDots < 22) return null;

  // BFS connectivity check
  const seen = new Set<string>([`${start[0]},${start[1]}`]);
  const queue: [number, number][] = [start];
  while (queue.length > 0) {
    const [cr, cc] = queue.shift()!;
    for (const [dr, dc] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (nr < 1 || nr >= R || nc < 1 || nc >= C) continue;
      if (grid[nr][nc] !== '.') continue;
      const key = `${nr},${nc}`;
      if (!seen.has(key)) {
        seen.add(key);
        queue.push([nr, nc]);
      }
    }
  }
  if (seen.size !== totalDots) return null;

  const mask = grid.map((row) => row.join(''));
  const slots = extractScandinavianSlots(mask);
  if (!slots) return null;
  const singles = slots.filter((s) => s.len === 1).length;
  const multis = slots.filter((s) => s.len >= 3).length;
  const twos = slots.filter((s) => s.len === 2).length;
  if (singles > 6 || multis < 8 || twos > 10) return null;
  return mask;
}

function buildMaskCandidates(tier: DifficultyTier, rng: () => number): string[][] {
  const candidates: string[][] = [];
  const seen = new Set<string>();
  const add = (m: string[] | null) => {
    if (!m) return;
    const sig = m.join('|');
    if (!seen.has(sig)) {
      seen.add(sig);
      candidates.push(m);
    }
  };

  // Generate up to 16 fresh procedural masks first
  for (let i = 0; i < 65 && candidates.length < 16; i++) {
    add(generateProceduralMask(tier, rng));
  }

  // Add curated diagonal masks + their horizontal mirrors & vertical flips
  const curated = DIAGONAL_SCANDINAVIAN_MASKS[tier];
  for (const m of curated) {
    add(m);
    add(mirrorMaskInterior(m));
    add(flipMaskInterior(m));
  }

  // Shuffle so procedural and curated variants mix unpredictably on every single launch
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates;
}

interface Slot {
  dir: 'H' | 'V';
  r: number;
  c: number;
  len: number;
  clueRow: number;
  clueCol: number;
  arrow: ArrowDirection;
  cells: [number, number][];
}

/**
 * Extracts all Scandinavian clues with MINIMAL single-letter cells:
 * - Row 0 (1..C-1) & Col 0 (1..R-1) ALWAYS receive a clue so 100% of headers are filled!
 * - Internal '#' cells ONLY attach clues for real multi-letter runs (len >= 2), falling back to a 1-letter
 *   clue ONLY if an internal '#' has zero >=2-letter neighbors (preventing dead blocks while eliminating 1-letter spam!).
 */
function extractScandinavianSlots(mask: string[]): Slot[] | null {
  const R = mask.length;
  const C = mask[0].length;
  const slots: Slot[] = [];

  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (mask[r][c] !== '#') continue;
      if (r === 0 && c === 0) continue;

      let clueCount = 0;

      // Horizontal run to the right
      if (r >= 1 && c + 1 < C && mask[r][c + 1] === '.') {
        const startC = c + 1;
        let endC = startC;
        while (endC < C && mask[r][endC] === '.') endC++;
        const len = endC - startC;
        if (c === 0 || len >= 2) {
          slots.push({
            dir: 'H',
            r,
            c: startC,
            len,
            clueRow: r,
            clueCol: c,
            arrow: 'right',
            cells: Array.from({ length: len }, (_, i) => [r, startC + i]),
          });
          clueCount++;
        }
      }

      // Vertical run below
      if (c >= 1 && r + 1 < R && mask[r + 1][c] === '.') {
        const startR = r + 1;
        let endR = startR;
        while (endR < R && mask[endR][c] === '.') endR++;
        const len = endR - startR;
        if (r === 0 || len >= 2) {
          slots.push({
            dir: 'V',
            r: startR,
            c,
            len,
            clueRow: r,
            clueCol: c,
            arrow: 'down',
            cells: Array.from({ length: len }, (_, i) => [startR + i, c]),
          });
          clueCount++;
        }
      }

      // Ensure zero dead internal '#' cells
      if (clueCount === 0) {
        if (r >= 1 && c + 1 < C && mask[r][c + 1] === '.') {
          slots.push({
            dir: 'H',
            r,
            c: c + 1,
            len: 1,
            clueRow: r,
            clueCol: c,
            arrow: 'right',
            cells: [[r, c + 1]],
          });
          clueCount++;
        } else if (c >= 1 && r + 1 < R && mask[r + 1][c] === '.') {
          slots.push({
            dir: 'V',
            r: r + 1,
            c,
            len: 1,
            clueRow: r,
            clueCol: c,
            arrow: 'down',
            cells: [[r + 1, c]],
          });
          clueCount++;
        } else {
          return null;
        }
      }
    }
  }

  return slots;
}

export interface PuzzleGenOptions {
  /** Persisted per-language LRU history keyed `${lang}:${WORD}` */
  wordHistory?: Record<string, WordUsageEntry>;
  /** Optional explicit device salt (defaults to persisted CSPRNG salt) */
  deviceSalt?: string;
  /** Optional explicit nonce (defaults to fresh CSPRNG nonce per call) */
  nonce?: string;
}

interface PenaltyMaps {
  word: Map<string, number>;
  img: Map<string, number>;
}

function buildUsagePenaltyMaps(
  lang: DictionaryLang,
  recentWords: string[],
  wordHistory?: Record<string, WordUsageEntry>
): PenaltyMaps {
  const wordMap = new Map<string, number>();
  const imgMap = new Map<string, number>();

  // Legacy flat recentWords list (index 0 = most recent)
  recentWords.forEach((raw, idx) => {
    const w = raw.toUpperCase();
    const score = idx < 36 ? 2000 - idx * 30 : Math.max(40, 800 - idx * 2);
    wordMap.set(w, Math.max(wordMap.get(w) ?? 0, score));
  });

  if (wordHistory) {
    const entries: { word: string; count: number; lastAt: number }[] = [];
    const imgEntries: { img: string; count: number; lastAt: number }[] = [];
    const prefix = `${lang}:`;
    for (const [k, v] of Object.entries(wordHistory)) {
      if (!v || v.count <= 0) continue;
      if (k.startsWith('img:')) {
        imgEntries.push({ img: k.slice(4), count: v.count, lastAt: v.lastAt });
      } else if (k.startsWith(prefix)) {
        entries.push({ word: k.slice(prefix.length).toUpperCase(), count: v.count, lastAt: v.lastAt });
      } else if (!k.includes(':')) {
        entries.push({ word: k.toUpperCase(), count: v.count, lastAt: v.lastAt });
      }
    }
    // Sort newest first so the most recent ~3-4 games receive a sharp cooldown penalty
    entries.sort((a, b) => b.lastAt - a.lastAt);
    entries.forEach((e, rank) => {
      const recency = rank < 48 ? 2400 - rank * 34 : rank < 160 ? 900 - (rank - 48) * 6 : Math.max(20, 300 - rank * 0.5);
      const freq = Math.min(1800, e.count * 140);
      wordMap.set(e.word, Math.max(wordMap.get(e.word) ?? 0, Math.round(recency + freq)));
    });
    // Steep illustration-URL cooldown across the last ~60 displayed pictures (~15 consecutive games!)
    imgEntries.sort((a, b) => b.lastAt - a.lastAt);
    imgEntries.forEach((e, rank) => {
      const recency = rank < 55 ? 4200 - rank * 65 : rank < 140 ? 600 - (rank - 55) * 6 : 40;
      const freq = Math.min(1600, e.count * 180);
      imgMap.set(e.img, Math.round(recency + freq));
    });
  }

  return { word: wordMap, img: imgMap };
}

function solveDenseMask(
  mask: string[],
  lang: DictionaryLang,
  seed: number,
  penalties: PenaltyMaps,
  strictCooldown: boolean,
  maxSteps = 26000
): PuzzleWord[] | null {
  const penaltyMap = penalties.word;
  const imgPenaltyMap = penalties.img;
  const index = buildLangIndex(lang);
  const R = mask.length;
  const C = mask[0].length;
  const allSlots = extractScandinavianSlots(mask);
  if (!allSlots) return null;

  const multiSlots = allSlots.filter((s) => s.len >= 2);
  const singleSlots = allSlots.filter((s) => s.len === 1);

  const rng = mulberry32(seed);
  const candidateCap = strictCooldown ? 64 : 96;

  const poolByLen = new Map<number, CandidateEntry[]>();
  for (const [len, arr] of index.byLen.entries()) {
    // In strictCooldown mode, keep very-recent words (last ~2-3 games, penalty >= 1500) out when enough alternatives exist
    let copy = [...arr];
    if (strictCooldown && len >= 3) {
      const fresh = arr.filter((e) => (penaltyMap.get(e.word) ?? 0) < 1500);
      if (fresh.length >= Math.min(28, Math.ceil(arr.length * 0.35))) {
        copy = fresh;
      }
    }

    // Add deterministic jitter inside each LRU tier (combining word & image recency) so equal-penalty words shuffle unpredictably
    const scored = copy.map((e) => {
      const wPen = penaltyMap.get(e.word) ?? 0;
      const iPen = e.illustration ? imgPenaltyMap.get(e.illustration) ?? 0 : 0;
      const pen = Math.max(wPen, Math.round(iPen * 0.45));
      const tier = Math.floor(pen / 220);
      return { e, tier, jitter: rng() };
    });
    scored.sort((a, b) => {
      if (a.e.isPartial !== b.e.isPartial) return Number(a.e.isPartial) - Number(b.e.isPartial);
      if (a.tier !== b.tier) return a.tier - b.tier;
      return a.jitter - b.jitter;
    });
    poolByLen.set(len, scored.map((s) => s.e));
  }

  const grid: string[][] = Array.from({ length: R }, (_, r) =>
    Array.from({ length: C }, (_, c) => (mask[r][c] === '#' ? '#' : ''))
  );
  const usedWords = new Set<string>();
  const usedParents = new Set<string>();
  const assignedMulti: (CandidateEntry | null)[] = new Array(multiSlots.length).fill(null);

  function getCandidates(idx: number): CandidateEntry[] {
    const s = multiSlots[idx];
    const pool = poolByLen.get(s.len) ?? [];
    const res: CandidateEntry[] = [];
    for (const entry of pool) {
      if (usedWords.has(entry.word) || usedParents.has(entry.parentWord)) continue;
      let ok = true;
      for (let i = 0; i < s.len; i++) {
        const [r, c] = s.cells[i];
        const ch = grid[r][c];
        if (ch !== '' && ch !== entry.word[i]) {
          ok = false;
          break;
        }
      }
      if (ok) {
        res.push(entry);
        if (res.length >= candidateCap) break;
      }
    }
    return res;
  }

  let steps = 0;
  function backtrack(remaining: number): boolean {
    if (remaining === 0) return true;
    if (++steps > maxSteps) return false;

    let bestIdx = -1;
    let bestCands: CandidateEntry[] | null = null;
    for (let i = 0; i < multiSlots.length; i++) {
      if (assignedMulti[i] !== null) continue;
      const cands = getCandidates(i);
      if (cands.length === 0) return false;
      if (bestCands === null || cands.length < bestCands.length) {
        bestCands = cands;
        bestIdx = i;
        if (cands.length === 1) break;
      }
    }

    const s = multiSlots[bestIdx];
    for (const entry of bestCands!) {
      const prev: string[] = [];
      for (let i = 0; i < s.len; i++) {
        const [r, c] = s.cells[i];
        prev.push(grid[r][c]);
        grid[r][c] = entry.word[i];
      }
      assignedMulti[bestIdx] = entry;
      usedWords.add(entry.word);
      usedParents.add(entry.parentWord);

      if (backtrack(remaining - 1)) return true;

      usedParents.delete(entry.parentWord);
      usedWords.delete(entry.word);
      assignedMulti[bestIdx] = null;
      for (let i = 0; i < s.len; i++) {
        const [r, c] = s.cells[i];
        grid[r][c] = prev[i];
      }
    }
    return false;
  }

  if (!backtrack(multiSlots.length)) return null;

  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (mask[r][c] === '.' && grid[r][c] === '') return null;
    }
  }

  const combined: { slot: Slot; entry: CandidateEntry }[] = [];
  multiSlots.forEach((slot, idx) => {
    combined.push({ slot, entry: assignedMulti[idx]! });
  });

  // Assign clean word or clean transparent illustration (ZERO "1re de"!) to the few 1-letter header cells,
  // rotating strictly through least-recently-used words AND PNG URLs so the same image never repeats on restart!
  const usedSingleImgs = new Set<string>();
  for (const item of combined) {
    if (item.entry.illustration) usedSingleImgs.add(item.entry.illustration);
  }
  for (const s of singleSlots) {
    const [r, c] = s.cells[0];
    const ch = grid[r][c];
    const rawList = index.firstLetterClues.get(ch) ?? [];
    const notUsedOnBoard = rawList.filter((e) => !usedParents.has(e.parentWord));
    const basePool = notUsedOnBoard.length > 0 ? notUsedOnBoard : rawList;

    // Illustrated candidates not on recent image/word cooldown AND not already used on this board
    const freshArt = basePool
      .filter((e) => {
        if (!e.illustration || usedSingleImgs.has(e.illustration)) return false;
        const wPen = penaltyMap.get(e.parentWord) ?? 0;
        const iPen = imgPenaltyMap.get(e.illustration) ?? 0;
        return wPen < 1500 && iPen < 1800;
      })
      .map((e) => ({
        e,
        score: (imgPenaltyMap.get(e.illustration!) ?? 0) + (penaltyMap.get(e.parentWord) ?? 0),
        j: rng(),
      }))
      .sort((a, b) => Math.floor(a.score / 250) - Math.floor(b.score / 250) || a.j - b.j)
      .map((x) => x.e);

    const freshPlain = basePool.filter(
      (e) => !e.illustration && (penaltyMap.get(e.parentWord) ?? 0) < 1500
    );

    // Only pick a 1-letter picture clue when fresh unseen PNGs exist for this letter (scales with variety!)
    const artChance = freshArt.length >= 4 ? 0.58 : freshArt.length >= 2 ? 0.42 : freshArt.length === 1 ? 0.25 : 0;
    let picked: CandidateEntry;
    if (freshArt.length > 0 && rng() < artChance) {
      picked = freshArt[0];
    } else if (freshPlain.length > 0) {
      picked = freshPlain[Math.floor(rng() * freshPlain.length)];
    } else {
      picked = basePool[Math.floor(rng() * basePool.length)];
    }
    usedParents.add(picked.parentWord);
    if (picked.illustration) usedSingleImgs.add(picked.illustration);
    combined.push({ slot: s, entry: picked });
  }

  const clueUsage = new Map<string, number>();
  for (const item of combined) {
    const ck = `${item.slot.clueRow},${item.slot.clueCol}`;
    clueUsage.set(ck, (clueUsage.get(ck) ?? 0) + 1);
  }

  const pictureCap = Math.max(4, Math.min(8, Math.round(combined.length * 0.35)));
  // Rotate fairly across ALL illustrations (root painted + editorial) ordered by least-recently-used PNG + jitter!
  const pictureEligible = combined
    .map((item, idx) => ({
      item,
      idx,
      imgPen: item.entry.illustration ? imgPenaltyMap.get(item.entry.illustration) ?? 0 : 99999,
      jitter: rng(),
    }))
    .filter(({ item }) => {
      if (!item.entry.illustration) return false;
      const ck = `${item.slot.clueRow},${item.slot.clueCol}`;
      return (clueUsage.get(ck) ?? 1) === 1;
    })
    .sort((a, b) => Math.floor(a.imgPen / 250) - Math.floor(b.imgPen / 250) || a.jitter - b.jitter);

  const selectedPicIdx = new Set<number>();
  const seenImages = new Set<string>();
  // First pass: only show illustrations NOT recently displayed (imgPen < 2200)
  for (const { item, idx, imgPen } of pictureEligible) {
    if (selectedPicIdx.size >= pictureCap) break;
    if (imgPen >= 2200) continue;
    const img = item.entry.illustration!;
    if (seenImages.has(img)) continue;
    seenImages.add(img);
    selectedPicIdx.add(idx);
  }
  // Second pass: if fewer than 2 fresh pictures landed on the grid, allow least-recent ones so the board stays visual
  if (selectedPicIdx.size < 2) {
    for (const { item, idx } of pictureEligible) {
      if (selectedPicIdx.size >= 2) break;
      const img = item.entry.illustration!;
      if (seenImages.has(img)) continue;
      seenImages.add(img);
      selectedPicIdx.add(idx);
    }
  }

  return combined.map(({ slot, entry }, idx) => {
    const keepPic = selectedPicIdx.has(idx);
    return {
      id: `w-${idx + 1}`,
      word: entry.word,
      clue: entry.clue,
      illustration: keepPic ? entry.illustration : undefined,
      clueOverlay: undefined, // Clean pure art or clean text — ZERO "1re" text!
      isPartial: entry.isPartial,
      dir: slot.dir,
      startRow: slot.r,
      startCol: slot.c,
      clueRow: slot.clueRow,
      clueCol: slot.clueCol,
      arrow: slot.arrow,
    };
  });
}

function pickDoubleWordCell(words: PuzzleWord[], rng: () => number): string[] {
  const counts = new Map<string, number>();
  for (const w of words) {
    if (w.word.length < 3) continue;
    for (let i = 0; i < w.word.length; i++) {
      const r = w.dir === 'H' ? w.startRow : w.startRow + i;
      const c = w.dir === 'H' ? w.startCol + i : w.startCol;
      const k = `${r},${c}`;
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
  }
  const intersections = [...counts.entries()].filter(([, n]) => n >= 2).map(([k]) => k);
  const pool = intersections.length > 0 ? intersections : [...counts.keys()];
  if (pool.length === 0) return [];
  return [pool[Math.floor(rng() * pool.length)]];
}

function generateFreshPuzzle(
  id: string,
  number: number,
  title: string,
  subtitle: string,
  tier: DifficultyTier,
  lang: DictionaryLang,
  recentWords: string[] = [],
  options?: PuzzleGenOptions
): PuzzleDefinition {
  const deviceSalt = options?.deviceSalt ?? getOrCreateDeviceSalt();
  const nonce = options?.nonce ?? generateCryptoNonce();
  const baseHash = hashString(`${deviceSalt}:${nonce}:${id}:${tier}:${lang}`);
  const metaRng = mulberry32(baseHash ^ 0x9e3779b9);

  const masks = buildMaskCandidates(tier, metaRng);
  const penalties = buildUsagePenaltyMaps(lang, recentWords, options?.wordHistory);

  let words: PuzzleWord[] | null = null;
  let usedMask = masks[0];

  // Pass 1: Strict LRU cooldown (fast-fail budget on procedural masks so every grid solves snappily!)
  for (let attempt = 0; attempt < Math.min(22, masks.length * 2) && !words; attempt++) {
    usedMask = masks[attempt % masks.length];
    words = solveDenseMask(usedMask, lang, (baseHash + attempt * 997) >>> 0, penalties, true, 6500);
  }

  // Pass 2: Soft LRU weighting (still strongly prefers least-recently-used words, never drops history)
  if (!words) {
    const curated = DIAGONAL_SCANDINAVIAN_MASKS[tier];
    for (let attempt = 0; attempt < 18 && !words; attempt++) {
      usedMask =
        attempt % 2 === 0
          ? curated[attempt % curated.length]
          : mirrorMaskInterior(curated[attempt % curated.length]);
      words = solveDenseMask(usedMask, lang, (baseHash + 40009 + attempt * 571) >>> 0, penalties, false, 18000);
    }
  }

  // Pass 3: Fallback to Facile curated masks & mirrors (still LRU-weighted!)
  if (!words) {
    const fallbackMasks = DIAGONAL_SCANDINAVIAN_MASKS.Facile;
    for (let attempt = 0; attempt < 16 && !words; attempt++) {
      usedMask = fallbackMasks[attempt % fallbackMasks.length];
      words = solveDenseMask(usedMask, lang, (baseHash + 80021 + attempt * 313) >>> 0, penalties, false, 35000);
    }
  }
  if (!words) {
    usedMask = DIAGONAL_SCANDINAVIAN_MASKS.Facile[0];
    words = solveDenseMask(usedMask, 'fr', (baseHash + 99991) >>> 0, { word: new Map(), img: new Map() }, false, 40000)!;
  }

  const heroIllustration =
    words.find((w) => w.illustration)?.illustration ?? '/illustrations/soleil.png';
  const doubleWordCellKeys = pickDoubleWordCell(words, metaRng);

  return {
    id,
    number,
    title,
    subtitle,
    difficulty: tier,
    illustration: heroIllustration,
    rows: usedMask.length,
    cols: usedMask[0].length,
    words,
    doubleWordCellKeys,
    generationNonce: nonce,
  };
}

export function generateCampaignPuzzle(
  levelNumber: number,
  tier: DifficultyTier,
  lang: DictionaryLang,
  recentWords: string[] = [],
  options?: PuzzleGenOptions
): PuzzleDefinition {
  const t = getStrings(lang);
  return generateFreshPuzzle(
    `campaign-${levelNumber}`,
    levelNumber,
    `${t.puzzle} ${levelNumber}`,
    `${t.tierLabels[tier]} • ${lang.toUpperCase()}`,
    tier,
    lang,
    recentWords,
    options
  );
}

export function generateDailyPuzzle(
  dateKey: string,
  tier: DifficultyTier,
  lang: DictionaryLang,
  recentWords: string[] = [],
  options?: PuzzleGenOptions
): PuzzleDefinition {
  const [, , d] = dateKey.split('-').map(Number);
  const t = getStrings(lang);
  const label = formatDateLong(dateKey, lang);
  return generateFreshPuzzle(
    `daily-${dateKey}`,
    d || 1,
    label,
    t.dailyChallenge,
    tier,
    lang,
    recentWords,
    options
  );
}
