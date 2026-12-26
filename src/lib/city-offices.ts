/** City hall and its 20 branch offices (支所・出張所).
 *
 *  Names, addresses and phone numbers: https://www.city.matsumoto.nagano.jp/site/benricho/4203.html
 *  Coordinates: the evacuation-site and AED records at the same address in
 *  public/data/shelters.json; 安曇支所 is placed at its bus stop (city GTFS).
 */

import facts from '../data/facts.json';

/** The day every fact in src/data/facts.json was last compared with the
 *  official pages. Bump it only after re-checking them. */
export const FACTS_CHECKED = new Date('2026-12-25T00:00:00+09:00');

/** True once the last check is more than six months old: every card then asks
 *  the reader to confirm on the official page. */
export function factsAreStale(now = new Date()): boolean {
  const limit = new Date(FACTS_CHECKED);
  limit.setMonth(limit.getMonth() + 6);
  return now > limit;
}

export interface Office {
  ja: string;
  romaji: string;
  address: string;
  tel: string;
  lat: number;
  lon: number;
  main?: true;
}

export const cityHall: Office = {
  ja: '松本市役所',
  romaji: 'Matsumoto City Hall',
  address: '丸の内3-7',
  tel: facts.switchboard.values.tel,
  lat: 36.23805,
  lon: 137.97202,
  main: true,
};

export const branches: Office[] = [
  { ja: '本郷支所', romaji: 'Hongō', address: '浅間温泉2-9-1', tel: '0263-46-1500', lat: 36.26324, lon: 137.98673 },
  { ja: '四賀支所', romaji: 'Shiga', address: '会田1001-1', tel: '0263-64-3111', lat: 36.34932, lon: 137.99119 },
  { ja: '安曇支所', romaji: 'Azumi', address: '安曇1061-1', tel: '0263-94-2301', lat: 36.18262, lon: 137.78553 },
  { ja: '奈川支所', romaji: 'Nagawa', address: '奈川3301', tel: '0263-79-2121', lat: 36.08858, lon: 137.68169 },
  { ja: '梓川支所', romaji: 'Azusagawa', address: '梓川梓2288-3', tel: '0263-78-3000', lat: 36.22391, lon: 137.86772 },
  { ja: '波田支所', romaji: 'Hata', address: '波田4417-1', tel: '0263-92-3001', lat: 36.20061, lon: 137.8558 },
  { ja: '島内出張所', romaji: 'Shimauchi', address: '島内4970-1', tel: '0263-47-0264', lat: 36.25133, lon: 137.94231 },
  { ja: '中山出張所', romaji: 'Nakayama', address: '中山3746-1', tel: '0263-58-5822', lat: 36.19322, lon: 138.0018 },
  { ja: '島立出張所', romaji: 'Shimadachi', address: '島立3298-2', tel: '0263-47-2049', lat: 36.22109, lon: 137.94139 },
  { ja: '新村出張所', romaji: 'Niimura', address: '新村2179-7', tel: '0263-48-0375', lat: 36.22151, lon: 137.91511 },
  { ja: '和田出張所', romaji: 'Wada', address: '和田2240-31', tel: '0263-48-5445', lat: 36.20298, lon: 137.91516 },
  { ja: '神林出張所', romaji: 'Kanbayashi', address: '神林1557-1', tel: '0263-58-2039', lat: 36.19127, lon: 137.92208 },
  { ja: '笹賀出張所', romaji: 'Sasaga', address: '笹賀2929', tel: '0263-58-2046', lat: 36.17368, lon: 137.93564 },
  { ja: '芳川出張所', romaji: 'Yoshikawa', address: '野溝東2-10-1', tel: '0263-58-2034', lat: 36.18926, lon: 137.95445 },
  { ja: '寿出張所', romaji: 'Kotobuki', address: '寿豊丘424', tel: '0263-58-2038', lat: 36.18213, lon: 137.97576 },
  { ja: '岡田出張所', romaji: 'Okada', address: '岡田町517-1', tel: '0263-46-2313', lat: 36.26809, lon: 137.97872 },
  { ja: '入山辺出張所', romaji: 'Iriyamabe', address: '入山辺1509-1', tel: '0263-32-1389', lat: 36.22932, lon: 138.02492 },
  { ja: '里山辺出張所', romaji: 'Satoyamabe', address: '里山辺2943-1', tel: '0263-32-1077', lat: 36.23662, lon: 138.00379 },
  { ja: '今井出張所', romaji: 'Imai', address: '今井2231-1', tel: '0263-59-2001', lat: 36.15335, lon: 137.90406 },
  { ja: '内田出張所', romaji: 'Uchida', address: '内田2203-1', tel: '0263-58-2494', lat: 36.16405, lon: 137.98737 },
];

/** Japanese readers get the plain name; everyone else gets romaji first, with
 *  the Japanese kept because that is what the sign on the building says. */
export const officeName = (o: Office, lang: string): string =>
  lang === 'ja' ? o.ja : `${o.romaji} (${o.ja})`;

export const mapsUrl = (o: Office): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lon}`;
