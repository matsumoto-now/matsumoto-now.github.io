/** Home-page photo strip: one photo of Matsumoto per day, chosen by season,
 *  with the night photo after dark. Only the chosen photo is downloaded.
 *  Sources and licences are listed per photo; each is credited on the page. */
import { isNight } from './sun';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter' | 'any';

export interface PlacePhoto {
  slug: string;
  season: Season;
  night: boolean;
  /** suffix of the photo.* translation key used as alt text */
  alt: string;
  by: string;
  lic: string;
  licUrl: string;
  page: string;
}

export const placePhotos: PlacePhoto[] = [
  {
    "slug": "spring-cherry-bridge",
    "season": "spring",
    "night": false,
    "alt": "cherry",
    "by": "Adrián Pérez",
    "lic": "CC BY-SA 2.0",
    "licUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Matsumoto_Castle_Moat_Bridge_(26828913331).jpg"
  },
  {
    "slug": "spring-castle-alps",
    "season": "spring",
    "night": false,
    "alt": "alps",
    "by": "663highland",
    "lic": "CC BY-SA 4.0",
    "licUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:250425_Mount_Nabekanmuri_and_Matsumoto_Castle_Matsumoto_Nagano_pref_Japan01s3.jpg"
  },
  {
    "slug": "spring-kamikochi-peaks",
    "season": "spring",
    "night": false,
    "alt": "kamikochi",
    "by": "CHIRDSAK SRICHAITON",
    "lic": "Pexels License",
    "licUrl": "https://www.pexels.com/license/",
    "page": "https://www.pexels.com/photo/4615048/"
  },
  {
    "slug": "summer-castle",
    "season": "summer",
    "night": false,
    "alt": "castle",
    "by": "Dariusz Jemielniak (\"Pundit\")",
    "lic": "CC BY-SA 3.0",
    "licUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Matsumoto_castle_3.jpg"
  },
  {
    "slug": "summer-kamikochi-river",
    "season": "summer",
    "night": false,
    "alt": "kamikochi",
    "by": "Lii Chun",
    "lic": "Pexels License",
    "licUrl": "https://www.pexels.com/license/",
    "page": "https://www.pexels.com/photo/32901389/"
  },
  {
    "slug": "summer-taisho-pond",
    "season": "summer",
    "night": false,
    "alt": "kamikochi",
    "by": "Miwa",
    "lic": "Pexels License",
    "licUrl": "https://www.pexels.com/license/",
    "page": "https://www.pexels.com/photo/33286871/"
  },
  {
    "slug": "autumn-castle-maple",
    "season": "autumn",
    "night": false,
    "alt": "castle",
    "by": "suradeach saetang",
    "lic": "Pexels License",
    "licUrl": "https://www.pexels.com/license/",
    "page": "https://www.pexels.com/photo/16553942/"
  },
  {
    "slug": "autumn-kamikochi-larch",
    "season": "autumn",
    "night": false,
    "alt": "kamikochi",
    "by": "miyou_ 77",
    "lic": "Pexels License",
    "licUrl": "https://www.pexels.com/license/",
    "page": "https://www.pexels.com/photo/40757381/"
  },
  {
    "slug": "autumn-castle-clear",
    "season": "autumn",
    "night": false,
    "alt": "castle",
    "by": "柑橘類",
    "lic": "CC BY-SA 3.0",
    "licUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Matsumoto_Castle_1-1.jpg"
  },
  {
    "slug": "winter-castle-snow",
    "season": "winter",
    "night": false,
    "alt": "castleSnow",
    "by": "Brian Jeffery Beggerly",
    "lic": "CC BY 2.0",
    "licUrl": "https://creativecommons.org/licenses/by/2.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Kasteel_van_Matsumoto_in_de_sneeuw,_-7_februari_2014_a.jpg"
  },
  {
    "slug": "winter-castle-alps",
    "season": "winter",
    "night": false,
    "alt": "castleAlps",
    "by": "tsuruta yosuke",
    "lic": "CC BY 2.0",
    "licUrl": "https://creativecommons.org/licenses/by/2.0/",
    "page": "https://commons.wikimedia.org/wiki/File:%E6%9D%BE%E6%9C%AC%E5%9F%8E_-_Matsumoto_Castle_-_Flickr_-_tsuruta_yosuke.jpg"
  },
  {
    "slug": "winter-castle-alps-2",
    "season": "winter",
    "night": false,
    "alt": "castleAlps",
    "by": "Robs Quiambao",
    "lic": "Pexels License",
    "licUrl": "https://www.pexels.com/license/",
    "page": "https://www.pexels.com/photo/21077158/"
  },
  {
    "slug": "night-castle-reflection",
    "season": "any",
    "night": true,
    "alt": "castleNight",
    "by": "Radek Kucharski",
    "lic": "CC BY 2.0",
    "licUrl": "https://creativecommons.org/licenses/by/2.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Matsumoto_Castle_Reflection_-_Flickr_-_radkuch.13.jpg"
  }
];

/** Meteorological seasons in JST: spring Mar–May, summer Jun–Aug, … */
export function seasonOf(now: Date): Exclude<Season, 'any'> {
  const m = new Date(now.getTime() + 9 * 3600 * 1000).getUTCMonth() + 1;
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}

/** Same photo for every visitor on the same day (and the same half of it). */
export function pickPhoto(now = new Date()): PlacePhoto {
  if (isNight(now)) {
    const night = placePhotos.filter((p) => p.night);
    if (night.length) return night[jstDay(now) % night.length];
  }
  const pool = placePhotos.filter((p) => !p.night && p.season === seasonOf(now));
  return pool[jstDay(now) % pool.length];
}

function jstDay(now: Date): number {
  return Math.floor((now.getTime() + 9 * 3600 * 1000) / 86400000);
}
