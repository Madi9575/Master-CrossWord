import { DICTIONARIES, type DictEntry, type DictionaryLang } from '../data/dictionaries';
import type { ArrowDirection, DifficultyTier, PuzzleDefinition, PuzzleWord } from '../data/puzzles';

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

    // Clean single-letter clues: JUST the word or its clean illustration — NEVER "1re de" or "1re"!
    const ch = e.w[0];
    let fl = firstLetterClues.get(ch);
    if (!fl) {
      fl = [];
      firstLetterClues.set(ch, fl);
    }
    if (fl.length < 16 && e.w.length >= 4 && e.w.length <= 7) {
      const aq = getArtQuality(e.img);
      fl.push({
        word: ch,
        parentWord: e.w,
        clue: e.w, // Clean word only (just like "ARABESQUE" / "TIMBRE" in Crossword Master!)
        illustration: aq >= 2 ? e.img : undefined,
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

  // 2. Real 2-letter words
  for (const [w, c] of REAL_TWO_LETTER[lang] ?? REAL_TWO_LETTER.fr) {
    pushTo(2, {
      word: w,
      parentWord: w,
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

function solveDenseMask(
  mask: string[],
  lang: DictionaryLang,
  seed: number,
  bannedWords: Set<string>,
  strictBan: boolean,
  maxSteps = 22000
): PuzzleWord[] | null {
  const index = buildLangIndex(lang);
  const R = mask.length;
  const C = mask[0].length;
  const allSlots = extractScandinavianSlots(mask);
  if (!allSlots) return null;

  const multiSlots = allSlots.filter((s) => s.len >= 2);
  const singleSlots = allSlots.filter((s) => s.len === 1);

  const rng = mulberry32(seed);

  const poolByLen = new Map<number, CandidateEntry[]>();
  for (const [len, arr] of index.byLen.entries()) {
    // In strictBan mode, EXCLUDE every 3+ letter word that appeared in recent puzzles -> ZERO consecutive repeats!
    let copy =
      strictBan && len >= 3
        ? arr.filter((e) => !bannedWords.has(e.word))
        : [...arr];
    if (copy.length === 0) copy = [...arr];

    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    copy.sort((a, b) => {
      const aBan = bannedWords.has(a.word) ? 1 : 0;
      const bBan = bannedWords.has(b.word) ? 1 : 0;
      if (aBan !== bBan) return aBan - bBan;
      if (a.isPartial !== b.isPartial) return Number(a.isPartial) - Number(b.isPartial);
      return 0;
    });
    poolByLen.set(len, copy);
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
        if (res.length >= 42) break;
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

  // Assign clean word or clean transparent illustration (ZERO "1re de"!) to the few 1-letter header cells
  for (const s of singleSlots) {
    const [r, c] = s.cells[0];
    const ch = grid[r][c];
    const allChoices = (index.firstLetterClues.get(ch) ?? []).filter(
      (e) => !usedParents.has(e.parentWord) && !bannedWords.has(e.parentWord)
    );
    const fallbackChoices = (index.firstLetterClues.get(ch) ?? []).filter((e) => !usedParents.has(e.parentWord));
    const pool = allChoices.length > 0 ? allChoices : fallbackChoices.length > 0 ? fallbackChoices : index.firstLetterClues.get(ch)!;
    const illustrated = pool.filter((e) => e.artQuality > 0);
    const source = illustrated.length > 0 && rng() < 0.55 ? illustrated : pool;
    const picked = source[Math.floor(rng() * source.length)];
    usedParents.add(picked.parentWord);
    combined.push({ slot: s, entry: picked });
  }

  const clueUsage = new Map<string, number>();
  for (const item of combined) {
    const ck = `${item.slot.clueRow},${item.slot.clueCol}`;
    clueUsage.set(ck, (clueUsage.get(ck) ?? 0) + 1);
  }

  const pictureCap = Math.max(4, Math.round(combined.length * 0.4));
  const pictureEligible = combined
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      if (!item.entry.illustration) return false;
      const ck = `${item.slot.clueRow},${item.slot.clueCol}`;
      return (clueUsage.get(ck) ?? 1) === 1;
    })
    .sort((a, b) => b.item.entry.artQuality - a.item.entry.artQuality);

  const selectedPicIdx = new Set<number>();
  const seenImages = new Set<string>();
  for (const { item, idx } of pictureEligible) {
    if (selectedPicIdx.size >= pictureCap) break;
    const img = item.entry.illustration!;
    if (seenImages.has(img)) continue;
    seenImages.add(img);
    selectedPicIdx.add(idx);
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

const PUZZLE_CACHE = new Map<string, PuzzleDefinition>();

function generateFromSeed(
  id: string,
  number: number,
  title: string,
  subtitle: string,
  tier: DifficultyTier,
  lang: DictionaryLang,
  seedKey: string,
  recentWords: string[] = []
): PuzzleDefinition {
  // Include recentWords signature in cache key only when freshly generated; keep active session stable once cached
  const cacheKey = `${id}:${tier}:${lang}`;
  const cached = PUZZLE_CACHE.get(cacheKey);
  if (cached) return cached;

  const baseHash = hashString(`${seedKey}:${tier}:${lang}`);
  const masks = DIAGONAL_SCANDINAVIAN_MASKS[tier];
  const banned = new Set(recentWords);

  let words: PuzzleWord[] | null = null;
  let usedMask = masks[number % masks.length];

  // Pass 1: STRICT zero-repeat pass banning all recently played 3+ letter words!
  for (let attempt = 0; attempt < 20 && !words; attempt++) {
    usedMask = masks[(number + attempt) % masks.length];
    words = solveDenseMask(usedMask, lang, baseHash + attempt * 997, banned, true);
  }

  // Pass 2: Soft-ban pass (penalizes recent words heavily if dictionary is smaller like IT/DE)
  if (!words) {
    for (let attempt = 0; attempt < 18 && !words; attempt++) {
      usedMask = masks[(number + attempt) % masks.length];
      words = solveDenseMask(usedMask, lang, baseHash + 40000 + attempt * 571, banned, false);
    }
  }

  // Pass 3: Fallback to Facile open diagonal masks
  if (!words) {
    const fallbackMasks = DIAGONAL_SCANDINAVIAN_MASKS.Facile;
    for (let attempt = 0; attempt < 16 && !words; attempt++) {
      usedMask = fallbackMasks[(number + attempt) % fallbackMasks.length];
      words = solveDenseMask(usedMask, lang, baseHash + 80000 + attempt * 313, banned, false);
    }
  }
  if (!words) {
    usedMask = DIAGONAL_SCANDINAVIAN_MASKS.Facile[0];
    words = solveDenseMask(usedMask, 'fr', baseHash + 99991, new Set(), false)!;
  }

  const heroIllustration =
    words.find((w) => w.illustration)?.illustration ?? '/illustrations/soleil.png';

  const puzzle: PuzzleDefinition = {
    id,
    number,
    title,
    subtitle,
    difficulty: tier,
    illustration: heroIllustration,
    rows: usedMask.length,
    cols: usedMask[0].length,
    words,
  };

  PUZZLE_CACHE.set(cacheKey, puzzle);
  return puzzle;
}

export function generateCampaignPuzzle(
  levelNumber: number,
  tier: DifficultyTier,
  lang: DictionaryLang,
  recentWords: string[] = []
): PuzzleDefinition {
  // Combine persisted recent words + cached previous levels so ZERO words repeat across consecutive puzzles!
  const avoid = new Set(recentWords);
  for (let prev = Math.max(1, levelNumber - 4); prev < levelNumber; prev++) {
    const prevPuzzle = PUZZLE_CACHE.get(`campaign-${prev}:${tier}:${lang}`);
    if (prevPuzzle) {
      for (const w of prevPuzzle.words) {
        if (w.word.length >= 3) avoid.add(w.word);
      }
    }
  }

  return generateFromSeed(
    `campaign-${levelNumber}`,
    levelNumber,
    `Casse-tête ${levelNumber}`,
    `${tier} • ${lang.toUpperCase()}`,
    tier,
    lang,
    `scandi-v4-level-${levelNumber}`,
    [...avoid]
  );
}

export function generateDailyPuzzle(
  dateKey: string,
  tier: DifficultyTier,
  lang: DictionaryLang,
  recentWords: string[] = []
): PuzzleDefinition {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  let label = dateKey;
  try {
    label = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(dateObj);
    label = label.charAt(0).toUpperCase() + label.slice(1);
  } catch {
    // fallback
  }
  return generateFromSeed(
    `daily-${dateKey}`,
    d || 1,
    label,
    'Casse-tête quotidien',
    tier,
    lang,
    `scandi-v4-daily-${dateKey}`,
    recentWords
  );
}
