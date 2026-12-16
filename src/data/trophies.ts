export interface MonthlyTrophy {
  monthIndex: number; // 0 = Janvier ... 11 = Décembre
  monthName: string;
  title: string;
  image: string;
}

export const MONTHLY_TROPHIES: MonthlyTrophy[] = [
  { monthIndex: 0, monthName: 'Janvier', title: 'Coupe Cristal Polaire', image: '/illustrations/trophies/trophy-01.png' },
  { monthIndex: 1, monthName: 'Février', title: 'Coupe Rose Quartz', image: '/illustrations/trophies/trophy-02.png' },
  { monthIndex: 2, monthName: 'Mars', title: 'Coupe Émeraude', image: '/illustrations/trophies/trophy-03.png' },
  { monthIndex: 3, monthName: 'Avril', title: 'Coupe Florale d’Or', image: '/illustrations/trophies/trophy-04.png' },
  { monthIndex: 4, monthName: 'Mai', title: 'Coupe Jade & Or', image: '/illustrations/trophies/trophy-05.png' },
  { monthIndex: 5, monthName: 'Juin', title: 'Coupe Solstice', image: '/illustrations/trophies/trophy-06.png' },
  { monthIndex: 6, monthName: 'Juillet', title: 'Coupe Azur', image: '/illustrations/trophies/trophy-07.png' },
  { monthIndex: 7, monthName: 'Août', title: 'Coupe Ambre d’Été', image: '/illustrations/trophies/trophy-08.png' },
  { monthIndex: 8, monthName: 'Septembre', title: 'Coupe Vendanges', image: '/illustrations/trophies/trophy-09.png' },
  { monthIndex: 9, monthName: 'Octobre', title: 'Coupe Cuivre d’Automne', image: '/illustrations/trophies/trophy-10.png' },
  { monthIndex: 10, monthName: 'Novembre', title: 'Coupe Améthyste', image: '/illustrations/trophies/trophy-11.png' },
  { monthIndex: 11, monthName: 'Décembre', title: 'Coupe Étoile d’Hiver', image: '/illustrations/trophies/trophy-12.png' },
];

export function getTrophyForMonth(monthIndex: number): MonthlyTrophy {
  return MONTHLY_TROPHIES[((monthIndex % 12) + 12) % 12];
}
