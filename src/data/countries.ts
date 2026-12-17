import type { DictionaryLang } from './dictionaries';
import { getLangLocale } from '../utils/storage';

export interface CountryOption {
  code: string; // ISO 3166-1 alpha-2 uppercase
  flag: string;
  name: string;
  searchKey: string;
}

/**
 * All 195 UN-recognized sovereign states plus widely used territories/regions (ISO 3166-1 alpha-2).
 * English fallback names ensure reliability even on stripped WebViews without Intl.DisplayNames.
 */
const COUNTRY_FALLBACK_EN: Record<string, string> = {
  AF: 'Afghanistan', AL: 'Albania', DZ: 'Algeria', AD: 'Andorra', AO: 'Angola',
  AG: 'Antigua and Barbuda', AR: 'Argentina', AM: 'Armenia', AU: 'Australia', AT: 'Austria',
  AZ: 'Azerbaijan', BS: 'Bahamas', BH: 'Bahrain', BD: 'Bangladesh', BB: 'Barbados',
  BY: 'Belarus', BE: 'Belgium', BZ: 'Belize', BJ: 'Benin', BT: 'Bhutan',
  BO: 'Bolivia', BA: 'Bosnia and Herzegovina', BW: 'Botswana', BR: 'Brazil', BN: 'Brunei',
  BG: 'Bulgaria', BF: 'Burkina Faso', BI: 'Burundi', CV: 'Cabo Verde', KH: 'Cambodia',
  CM: 'Cameroon', CA: 'Canada', CF: 'Central African Republic', TD: 'Chad', CL: 'Chile',
  CN: 'China', CO: 'Colombia', KM: 'Comoros', CG: 'Congo', CD: 'DR Congo',
  CR: 'Costa Rica', CI: "Côte d'Ivoire", HR: 'Croatia', CU: 'Cuba', CY: 'Cyprus',
  CZ: 'Czechia', DK: 'Denmark', DJ: 'Djibouti', DM: 'Dominica', DO: 'Dominican Republic',
  EC: 'Ecuador', EG: 'Egypt', SV: 'El Salvador', GQ: 'Equatorial Guinea', ER: 'Eritrea',
  EE: 'Estonia', SZ: 'Eswatini', ET: 'Ethiopia', FJ: 'Fiji', FI: 'Finland',
  FR: 'France', GA: 'Gabon', GM: 'Gambia', GE: 'Georgia', DE: 'Germany',
  GH: 'Ghana', GR: 'Greece', GD: 'Grenada', GT: 'Guatemala', GN: 'Guinea',
  GW: 'Guinea-Bissau', GY: 'Guyana', HT: 'Haiti', HN: 'Honduras', HU: 'Hungary',
  IS: 'Iceland', IN: 'India', ID: 'Indonesia', IR: 'Iran', IQ: 'Iraq',
  IE: 'Ireland', IL: 'Israel', IT: 'Italy', JM: 'Jamaica', JP: 'Japan',
  JO: 'Jordan', KZ: 'Kazakhstan', KE: 'Kenya', KI: 'Kiribati', KP: 'North Korea',
  KR: 'South Korea', KW: 'Kuwait', KG: 'Kyrgyzstan', LA: 'Laos', LV: 'Latvia',
  LB: 'Lebanon', LS: 'Lesotho', LR: 'Liberia', LY: 'Libya', LI: 'Liechtenstein',
  LT: 'Lithuania', LU: 'Luxembourg', MG: 'Madagascar', MW: 'Malawi', MY: 'Malaysia',
  MV: 'Maldives', ML: 'Mali', MT: 'Malta', MH: 'Marshall Islands', MR: 'Mauritania',
  MU: 'Mauritius', MX: 'Mexico', FM: 'Micronesia', MD: 'Moldova', MC: 'Monaco',
  MN: 'Mongolia', ME: 'Montenegro', MA: 'Morocco', MZ: 'Mozambique', MM: 'Myanmar',
  NA: 'Namibia', NR: 'Nauru', NP: 'Nepal', NL: 'Netherlands', NZ: 'New Zealand',
  NI: 'Nicaragua', NE: 'Niger', NG: 'Nigeria', MK: 'North Macedonia', NO: 'Norway',
  OM: 'Oman', PK: 'Pakistan', PW: 'Palau', PS: 'Palestine', PA: 'Panama',
  PG: 'Papua New Guinea', PY: 'Paraguay', PE: 'Peru', PH: 'Philippines', PL: 'Poland',
  PT: 'Portugal', QA: 'Qatar', RO: 'Romania', RU: 'Russia', RW: 'Rwanda',
  KN: 'Saint Kitts and Nevis', LC: 'Saint Lucia', VC: 'Saint Vincent and the Grenadines',
  WS: 'Samoa', SM: 'San Marino', ST: 'São Tomé and Príncipe', SA: 'Saudi Arabia',
  SN: 'Senegal', RS: 'Serbia', SC: 'Seychelles', SL: 'Sierra Leone', SG: 'Singapore',
  SK: 'Slovakia', SI: 'Slovenia', SB: 'Solomon Islands', SO: 'Somalia', ZA: 'South Africa',
  SS: 'South Sudan', ES: 'Spain', LK: 'Sri Lanka', SD: 'Sudan', SR: 'Suriname',
  SE: 'Sweden', CH: 'Switzerland', SY: 'Syria', TJ: 'Tajikistan', TZ: 'Tanzania',
  TH: 'Thailand', TL: 'Timor-Leste', TG: 'Togo', TO: 'Tonga', TT: 'Trinidad and Tobago',
  TN: 'Tunisia', TR: 'Turkey', TM: 'Turkmenistan', TV: 'Tuvalu', UG: 'Uganda',
  UA: 'Ukraine', AE: 'United Arab Emirates', GB: 'United Kingdom', US: 'United States',
  UY: 'Uruguay', UZ: 'Uzbekistan', VU: 'Vanuatu', VA: 'Vatican City', VE: 'Venezuela',
  VN: 'Vietnam', YE: 'Yemen', ZM: 'Zambia', ZW: 'Zimbabwe',
  // Widely used territories & regions
  TW: 'Taiwan', HK: 'Hong Kong', MO: 'Macao', XK: 'Kosovo', PR: 'Puerto Rico',
  RE: 'Réunion', GP: 'Guadeloupe', MQ: 'Martinique', GF: 'French Guiana',
  PF: 'French Polynesia', NC: 'New Caledonia', YT: 'Mayotte',
};

export const ALL_COUNTRY_CODES = Object.keys(COUNTRY_FALLBACK_EN);

export function countryCodeToFlag(code: string): string {
  const up = code.trim().toUpperCase();
  if (up.length !== 2) return '🌍';
  const a = up.charCodeAt(0);
  const b = up.charCodeAt(1);
  if (a < 65 || a > 90 || b < 65 || b > 90) return '🌍';
  return String.fromCodePoint(0x1f1e6 + (a - 65), 0x1f1e6 + (b - 65));
}

function normalizeSearch(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const CACHE = new Map<DictionaryLang, CountryOption[]>();

export function getAllCountries(lang: DictionaryLang): CountryOption[] {
  const cached = CACHE.get(lang);
  if (cached) return cached;

  const locale = getLangLocale(lang);
  let displayNames: Intl.DisplayNames | null = null;
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      displayNames = new Intl.DisplayNames([locale], { type: 'region' });
    }
  } catch {
    displayNames = null;
  }

  const list: CountryOption[] = ALL_COUNTRY_CODES.map((code) => {
    const fallback = COUNTRY_FALLBACK_EN[code];
    let localized = fallback;
    if (displayNames) {
      try {
        const res = displayNames.of(code);
        if (res && res !== code) localized = res;
      } catch {
        localized = fallback;
      }
    }
    return {
      code,
      flag: countryCodeToFlag(code),
      name: localized,
      searchKey: `${normalizeSearch(localized)} ${normalizeSearch(fallback)} ${code.toLowerCase()}`,
    };
  }).sort((a, b) => a.name.localeCompare(b.name, locale, { sensitivity: 'base' }));

  CACHE.set(lang, list);
  return list;
}

export function findCountry(code: string, lang: DictionaryLang): CountryOption {
  const up = code.trim().toUpperCase();
  const list = getAllCountries(lang);
  return (
    list.find((c) => c.code === up) ?? {
      code: up || 'FR',
      flag: countryCodeToFlag(up || 'FR'),
      name: COUNTRY_FALLBACK_EN[up] ?? up,
      searchKey: (up || 'fr').toLowerCase(),
    }
  );
}

export function filterCountries(list: CountryOption[], query: string): CountryOption[] {
  const q = normalizeSearch(query);
  if (!q) return list;
  const starts: CountryOption[] = [];
  const contains: CountryOption[] = [];
  for (const c of list) {
    if (c.code.toLowerCase() === q || normalizeSearch(c.name).startsWith(q)) {
      starts.push(c);
    } else if (c.searchKey.includes(q)) {
      contains.push(c);
    }
  }
  return [...starts, ...contains];
}
