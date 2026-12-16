import type { DictionaryLang } from './dictionaries';

export interface MonthlyTrophy {
  monthIndex: number; // 0 = Jan ... 11 = Dec
  monthName: string;
  title: string;
  shortTitle: string;
  image: string;
}

const TROPHY_IMAGES = [
  '/illustrations/trophies/trophy-01.png',
  '/illustrations/trophies/trophy-02.png',
  '/illustrations/trophies/trophy-03.png',
  '/illustrations/trophies/trophy-04.png',
  '/illustrations/trophies/trophy-05.png',
  '/illustrations/trophies/trophy-06.png',
  '/illustrations/trophies/trophy-07.png',
  '/illustrations/trophies/trophy-08.png',
  '/illustrations/trophies/trophy-09.png',
  '/illustrations/trophies/trophy-10.png',
  '/illustrations/trophies/trophy-11.png',
  '/illustrations/trophies/trophy-12.png',
];

const LOCALIZED_TROPHIES: Record<DictionaryLang, { month: string; short: string; full: string }[]> = {
  fr: [
    { month: 'Janvier', short: 'Cristal Polaire', full: 'Coupe Cristal Polaire' },
    { month: 'Février', short: 'Rose Quartz', full: 'Coupe Rose Quartz' },
    { month: 'Mars', short: 'Émeraude', full: 'Coupe Émeraude' },
    { month: 'Avril', short: 'Florale d’Or', full: 'Coupe Florale d’Or' },
    { month: 'Mai', short: 'Jade & Or', full: 'Coupe Jade & Or' },
    { month: 'Juin', short: 'Solstice', full: 'Coupe Solstice' },
    { month: 'Juillet', short: 'Azur', full: 'Coupe Azur' },
    { month: 'Août', short: 'Ambre d’Été', full: 'Coupe Ambre d’Été' },
    { month: 'Septembre', short: 'Vendanges', full: 'Coupe Vendanges' },
    { month: 'Octobre', short: 'Cuivre d’Automne', full: 'Coupe Cuivre d’Automne' },
    { month: 'Novembre', short: 'Améthyste', full: 'Coupe Améthyste' },
    { month: 'Décembre', short: 'Étoile d’Hiver', full: 'Coupe Étoile d’Hiver' },
  ],
  en: [
    { month: 'January', short: 'Polar Crystal', full: 'Polar Crystal Cup' },
    { month: 'February', short: 'Rose Quartz', full: 'Rose Quartz Cup' },
    { month: 'March', short: 'Emerald', full: 'Emerald Cup' },
    { month: 'April', short: 'Golden Blossom', full: 'Golden Blossom Cup' },
    { month: 'May', short: 'Jade & Gold', full: 'Jade & Gold Cup' },
    { month: 'June', short: 'Solstice', full: 'Solstice Cup' },
    { month: 'July', short: 'Azure', full: 'Azure Cup' },
    { month: 'August', short: 'Summer Amber', full: 'Summer Amber Cup' },
    { month: 'September', short: 'Harvest', full: 'Harvest Cup' },
    { month: 'October', short: 'Autumn Copper', full: 'Autumn Copper Cup' },
    { month: 'November', short: 'Amethyst', full: 'Amethyst Cup' },
    { month: 'December', short: 'Winter Star', full: 'Winter Star Cup' },
  ],
  es: [
    { month: 'Enero', short: 'Cristal Polar', full: 'Copa Cristal Polar' },
    { month: 'Febrero', short: 'Cuarzo Rosa', full: 'Copa Cuarzo Rosa' },
    { month: 'Marzo', short: 'Esmeralda', full: 'Copa Esmeralda' },
    { month: 'Abril', short: 'Flor de Oro', full: 'Copa Flor de Oro' },
    { month: 'Mayo', short: 'Jade y Oro', full: 'Copa Jade y Oro' },
    { month: 'Junio', short: 'Solsticio', full: 'Copa Solsticio' },
    { month: 'Julio', short: 'Azur', full: 'Copa Azur' },
    { month: 'Agosto', short: 'Ámbar Estival', full: 'Copa Ámbar Estival' },
    { month: 'Septiembre', short: 'Vendimia', full: 'Copa Vendimia' },
    { month: 'Octubre', short: 'Cobre Otoñal', full: 'Copa Cobre Otoñal' },
    { month: 'Noviembre', short: 'Amatista', full: 'Copa Amatista' },
    { month: 'Diciembre', short: 'Estrella Invernal', full: 'Copa Estrella Invernal' },
  ],
  it: [
    { month: 'Gennaio', short: 'Cristallo Polare', full: 'Coppa Cristallo Polare' },
    { month: 'Febbraio', short: 'Quarzo Rosa', full: 'Coppa Quarzo Rosa' },
    { month: 'Marzo', short: 'Smeraldo', full: 'Coppa Smeraldo' },
    { month: 'Aprile', short: 'Fiore d’Oro', full: 'Coppa Fiore d’Oro' },
    { month: 'Maggio', short: 'Giada e Oro', full: 'Coppa Giada e Oro' },
    { month: 'Giugno', short: 'Solstizio', full: 'Coppa Solstizio' },
    { month: 'Luglio', short: 'Azzurro', full: 'Coppa Azzurro' },
    { month: 'Agosto', short: 'Ambra Estiva', full: 'Coppa Ambra Estiva' },
    { month: 'Settembre', short: 'Vendemmia', full: 'Coppa Vendemmia' },
    { month: 'Ottobre', short: 'Rame d’Autunno', full: 'Coppa Rame d’Autunno' },
    { month: 'Novembre', short: 'Ametista', full: 'Coppa Ametista' },
    { month: 'Dicembre', short: 'Stella d’Inverno', full: 'Coppa Stella d’Inverno' },
  ],
  de: [
    { month: 'Januar', short: 'Polarkristall', full: 'Polarkristall-Pokal' },
    { month: 'Februar', short: 'Rosenquarz', full: 'Rosenquarz-Pokal' },
    { month: 'März', short: 'Smaragd', full: 'Smaragd-Pokal' },
    { month: 'April', short: 'Goldblüte', full: 'Goldblüte-Pokal' },
    { month: 'Mai', short: 'Jade & Gold', full: 'Jade-&-Gold-Pokal' },
    { month: 'Juni', short: 'Sonnenwende', full: 'Sonnenwende-Pokal' },
    { month: 'Juli', short: 'Azur', full: 'Azur-Pokal' },
    { month: 'August', short: 'Bernstein', full: 'Sommerbernstein-Pokal' },
    { month: 'September', short: 'Weinlese', full: 'Weinlese-Pokal' },
    { month: 'Oktober', short: 'Herbstkupfer', full: 'Herbstkupfer-Pokal' },
    { month: 'November', short: 'Amethyst', full: 'Amethyst-Pokal' },
    { month: 'Dezember', short: 'Winterstern', full: 'Winterstern-Pokal' },
  ],
};

export function getTrophiesForLang(lang: DictionaryLang = 'fr'): MonthlyTrophy[] {
  const list = LOCALIZED_TROPHIES[lang] ?? LOCALIZED_TROPHIES.en;
  return list.map((item, monthIndex) => ({
    monthIndex,
    monthName: item.month,
    title: item.full,
    shortTitle: item.short,
    image: TROPHY_IMAGES[monthIndex],
  }));
}

export const MONTHLY_TROPHIES: MonthlyTrophy[] = getTrophiesForLang('fr');

export function getTrophyForMonth(monthIndex: number, lang: DictionaryLang = 'fr'): MonthlyTrophy {
  const idx = ((monthIndex % 12) + 12) % 12;
  const list = LOCALIZED_TROPHIES[lang] ?? LOCALIZED_TROPHIES.en;
  const item = list[idx];
  return {
    monthIndex: idx,
    monthName: item.month,
    title: item.full,
    shortTitle: item.short,
    image: TROPHY_IMAGES[idx],
  };
}
