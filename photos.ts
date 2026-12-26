import type { PlacePhoto } from '@/lib/place-photos';

/** Shown to readers without JavaScript. */
export const fallbackPhoto = { slug: 'spring-castle-alps', alt: 'alps', width: 1600, height: 727 } as const;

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
