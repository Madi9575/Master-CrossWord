import type { DictionaryLang } from './dictionaries';

export const ORIGINAL_CHAPTER_COUNT = 8;
export const ADDED_CHAPTER_COUNT = 500;
export const TOTAL_CHAPTERS = ORIGINAL_CHAPTER_COUNT + ADDED_CHAPTER_COUNT; // 508 chapters
export const LEVELS_PER_CHAPTER = 5;
export const TOTAL_LEVELS = TOTAL_CHAPTERS * LEVELS_PER_CHAPTER; // 2 540 levels

export type ChapterPaletteClass =
  | 'journey-banner-emerald'
  | 'journey-banner-teal'
  | 'journey-banner-sapphire'
  | 'journey-banner-amber'
  | 'journey-banner-plum'
  | 'journey-banner-olive';

export interface ChapterInfo {
  number: number;
  title: string;
  startLevel: number;
  endLevel: number;
  leftArt: string;
  rightArt: string;
  paletteClass: ChapterPaletteClass;
}

const PALETTES: ChapterPaletteClass[] = [
  'journey-banner-emerald',
  'journey-banner-teal',
  'journey-banner-sapphire',
  'journey-banner-amber',
  'journey-banner-plum',
  'journey-banner-olive',
];

const ORIGINAL_TITLES: Record<DictionaryLang, string[]> = {
  fr: [
    'Jardin des Lettres',
    'Sentier Botanique',
    'Clairière d’Émeraude',
    'Vallée des Mots',
    'Crête des Érudits',
    'Sanctuaire Doré',
    'Bastion des Stratèges',
    'Sommet des Maîtres',
  ],
  en: [
    'Letter Garden',
    'Botanical Trail',
    'Emerald Glade',
    'Valley of Words',
    'Scholars’ Ridge',
    'Golden Sanctuary',
    'Strategists’ Bastion',
    'Masters’ Summit',
  ],
  es: [
    'Jardín de Letras',
    'Sendero Botánico',
    'Claro Esmeralda',
    'Valle de Palabras',
    'Cresta de Eruditos',
    'Santuario Dorado',
    'Bastión Estratega',
    'Cumbre de Maestros',
  ],
  it: [
    'Giardino delle Lettere',
    'Sentiero Botanico',
    'Radura di Smeraldo',
    'Valle delle Parole',
    'Cresta degli Eruditi',
    'Santuario Dorato',
    'Bastione degli Strateghi',
    'Vetta dei Maestri',
  ],
  de: [
    'Garten der Buchstaben',
    'Botanischer Pfad',
    'Smaragdlichtung',
    'Tal der Wörter',
    'Grat der Gelehrten',
    'Goldenes Heiligtum',
    'Bastion der Strategen',
    'Gipfel der Meister',
  ],
};

/**
 * 25 head nouns × 20 gender-invariant complements = 500 strictly unique,
 * grammatically natural new chapter titles in each of the 5 supported languages.
 * None of these combinations collide with the 8 original signature titles above.
 */
const NAME_PARTS: Record<DictionaryLang, { a: string[]; b: string[] }> = {
  fr: {
    a: [
      'Vallée',
      'Clairière',
      'Forêt',
      'Sentier',
      'Jardin',
      'Terrasse',
      'Oasis',
      'Lagune',
      'Archipel',
      'Belvédère',
      'Observatoire',
      'Citadelle',
      'Bibliothèque',
      'Passerelle',
      'Galerie',
      'Rivière',
      'Cascade',
      'Prairie',
      'Verger',
      'Colline',
      'Promenade',
      'Phare',
      'Pavillon',
      'Bastion',
      'Horizon',
    ],
    b: [
      'des Brumes',
      'des Étoiles',
      'du Matin',
      'des Lumières',
      'des Poètes',
      'des Voyages',
      'd’Automne',
      'du Printemps',
      'des Savoirs',
      'de l’Aurore',
      'des Rêveurs',
      'd’Ambre',
      'des Saisons',
      'des Alizés',
      'des Nuages',
      'des Légendes',
      'de Jade',
      'du Zénith',
      'des Lettres d’Or',
      'de Saphir',
    ],
  },
  en: {
    a: [
      'Whispering',
      'Sunlit',
      'Amber',
      'Misty',
      'Ivory',
      'Velvet',
      'Silver',
      'Starlit',
      'Breezy',
      'Radiant',
      'Autumn',
      'Springtime',
      'Coastal',
      'Highland',
      'Cedar',
      'Willow',
      'Jade',
      'Moonlit',
      'Crimson',
      'Azure',
      'Morning',
      'Dawn',
      'Sapphire',
      'Serene',
      'Luminous',
    ],
    b: [
      'Valley',
      'Glade',
      'Grove',
      'Orchard',
      'Terrace',
      'Oasis',
      'Lagoon',
      'Archipelago',
      'Overlook',
      'Observatory',
      'Citadel',
      'Library',
      'Pavilion',
      'Gallery',
      'Cascade',
      'Meadow',
      'Ridge',
      'Promenade',
      'Lighthouse',
      'Sanctuary',
    ],
  },
  es: {
    a: [
      'Valle',
      'Claro',
      'Bosque',
      'Sendero',
      'Jardín',
      'Terraza',
      'Oasis',
      'Laguna',
      'Archipiélago',
      'Mirador',
      'Observatorio',
      'Ciudadela',
      'Biblioteca',
      'Pasarela',
      'Galería',
      'Ribera',
      'Cascada',
      'Pradera',
      'Huerto',
      'Colina',
      'Paseo',
      'Faro',
      'Pabellón',
      'Bastión',
      'Horizonte',
    ],
    b: [
      'de la Bruma',
      'de las Estrellas',
      'del Alba',
      'de las Luces',
      'de los Poetas',
      'de los Viajes',
      'de Otoño',
      'de Primavera',
      'del Saber',
      'de la Aurora',
      'de los Sueños',
      'de Ámbar',
      'de las Estaciones',
      'de los Vientos',
      'de las Nubes',
      'de Leyenda',
      'de Jade',
      'del Cenit',
      'de Letras de Oro',
      'de Zafiro',
    ],
  },
  it: {
    a: [
      'Valle',
      'Radura',
      'Foresta',
      'Sentiero',
      'Giardino',
      'Terrazza',
      'Oasi',
      'Laguna',
      'Arcipelago',
      'Belvedere',
      'Osservatorio',
      'Cittadella',
      'Biblioteca',
      'Passerella',
      'Galleria',
      'Riviera',
      'Cascata',
      'Prateria',
      'Frutteto',
      'Collina',
      'Passeggiata',
      'Faro',
      'Padiglione',
      'Bastione',
      'Orizzonte',
    ],
    b: [
      'delle Nebbie',
      'delle Stelle',
      'del Mattino',
      'delle Luci',
      'dei Poeti',
      'dei Viaggi',
      'd’Autunno',
      'di Primavera',
      'del Sapere',
      'dell’Aurora',
      'dei Sogni',
      'd’Ambra',
      'delle Stagioni',
      'dei Venti',
      'delle Nuvole',
      'di Leggenda',
      'di Giada',
      'dello Zenit',
      'd’Oro Antico',
      'di Zaffiro',
    ],
  },
  de: {
    a: [
      'Tal',
      'Lichtung',
      'Hain',
      'Garten',
      'Terrasse',
      'Oase',
      'Lagune',
      'Archipel',
      'Kanzel',
      'Sternwarte',
      'Zitadelle',
      'Bibliothek',
      'Brücke',
      'Galerie',
      'Kaskade',
      'Wiese',
      'Kamm',
      'Hügel',
      'Promenade',
      'Leuchtturm',
      'Pavillon',
      'Bastion',
      'Horizont',
      'Bucht',
      'Pfad',
    ],
    b: [
      'des Morgens',
      'der Sterne',
      'des Nebels',
      'der Lichter',
      'der Dichter',
      'der Reisen',
      'des Herbstes',
      'des Frühlings',
      'des Wissens',
      'der Morgenröte',
      'der Träume',
      'des Bernsteins',
      'der Jahreszeiten',
      'der Winde',
      'der Wolken',
      'der Legenden',
      'der Jade',
      'des Zenits',
      'der Klänge',
      'der Ruhe',
    ],
  },
};

const ART_POOL: string[] = [
  '/illustrations/fleur.png',
  '/illustrations/soleil.png',
  '/illustrations/lavande.png',
  '/illustrations/livre.png',
  '/illustrations/bouquet.png',
  '/illustrations/lampe.png',
  '/illustrations/montagne.png',
  '/illustrations/bateau.png',
  '/illustrations/cle.png',
  '/illustrations/guitare.png',
  '/illustrations/etoile.png',
  '/illustrations/chateau.png',
  '/illustrations/couronne.png',
  '/illustrations/avion.png',
  '/illustrations/trophy.png',
  '/illustrations/mer.png',
  '/illustrations/lac.png',
  '/illustrations/velo.png',
  '/illustrations/train.png',
  '/illustrations/camera.png',
  '/illustrations/piano.png',
  '/illustrations/editorial/lantern.png',
  '/illustrations/editorial/map.png',
  '/illustrations/editorial/owl.png',
  '/illustrations/editorial/rainbow.png',
  '/illustrations/editorial/autumn.png',
  '/illustrations/editorial/ship.png',
  '/illustrations/editorial/fountainpen.png',
  '/illustrations/editorial/notebook.png',
  '/illustrations/editorial/bell.png',
  '/illustrations/editorial/candle.png',
  '/illustrations/editorial/eiffel.png',
];

const ORIGINAL_ART_PAIRS: { left: string; right: string }[] = [
  { left: '/illustrations/fleur.png', right: '/illustrations/soleil.png' },
  { left: '/illustrations/lavande.png', right: '/illustrations/livre.png' },
  { left: '/illustrations/bouquet.png', right: '/illustrations/lampe.png' },
  { left: '/illustrations/montagne.png', right: '/illustrations/bateau.png' },
  { left: '/illustrations/cle.png', right: '/illustrations/guitare.png' },
  { left: '/illustrations/etoile.png', right: '/illustrations/chateau.png' },
  { left: '/illustrations/couronne.png', right: '/illustrations/avion.png' },
  { left: '/illustrations/trophy.png', right: '/illustrations/etoile.png' },
];

// Deterministic permutation over 0..499 so every (a, b) pair appears exactly once
// and neighboring chapters vary both their head word and complement.
const SHUFFLED_PAIR_INDICES: number[] = (() => {
  const arr = Array.from({ length: ADDED_CHAPTER_COUNT }, (_, i) => i);
  let seed = 0x5f3759df;
  const nextRand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
})();

export function getChapterTitle(chapterNumber: number, lang: DictionaryLang): string {
  const clamped = Math.max(1, Math.min(TOTAL_CHAPTERS, Math.floor(chapterNumber)));
  if (clamped <= ORIGINAL_CHAPTER_COUNT) {
    return ORIGINAL_TITLES[lang][clamped - 1];
  }
  const offset = clamped - ORIGINAL_CHAPTER_COUNT - 1; // 0..499
  const pairIdx = SHUFFLED_PAIR_INDICES[offset];
  const parts = NAME_PARTS[lang];
  const aIdx = Math.floor(pairIdx / parts.b.length);
  const bIdx = pairIdx % parts.b.length;
  return `${parts.a[aIdx]} ${parts.b[bIdx]}`;
}

export function getChapterInfo(chapterNumber: number, lang: DictionaryLang): ChapterInfo {
  const number = Math.max(1, Math.min(TOTAL_CHAPTERS, Math.floor(chapterNumber)));
  const startLevel = (number - 1) * LEVELS_PER_CHAPTER + 1;
  const endLevel = startLevel + LEVELS_PER_CHAPTER - 1;

  let leftArt: string;
  let rightArt: string;
  if (number <= ORIGINAL_CHAPTER_COUNT) {
    leftArt = ORIGINAL_ART_PAIRS[number - 1].left;
    rightArt = ORIGINAL_ART_PAIRS[number - 1].right;
  } else {
    const idx = number - ORIGINAL_CHAPTER_COUNT - 1;
    const leftIdx = (idx * 5) % ART_POOL.length;
    const rightIdx = (leftIdx + 11) % ART_POOL.length;
    leftArt = ART_POOL[leftIdx];
    rightArt = ART_POOL[rightIdx];
  }

  // Keep Chapter 1 in classic signature emerald; cycle smoothly every chapter across 6 harmonious tones
  const paletteClass = PALETTES[(number - 1) % PALETTES.length];

  return {
    number,
    title: getChapterTitle(number, lang),
    startLevel,
    endLevel,
    leftArt,
    rightArt,
    paletteClass,
  };
}
