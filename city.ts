import type { CityConfig } from '@/city';

const CITY = 'https://www.city.matsumoto.nagano.jp';

export const city: CityConfig = {
  id: 'matsumoto',
  region: 'nagano',
  regionArea: 'central',
  ja: '松本市',
  en: 'Matsumoto',
  rootTitle: 'Matsumoto Now · 松本なう',
  code: '20202',
  lat: 36.238,
  lon: 137.972,
  website: `${CITY}/`,
  prefecture: { ja: '長野県', en: 'Nagano' },
  jma: {
    station: '48361', // 松本特別地域気象観測所
    office: '200000',
    areas: ['2020201', '2020202'],
  },
  // The four AMeDAS points inside the city boundary (穂高 and 鹿教湯 look close
  // on a map but belong to Azumino and Ueda). Altitudes are JMA's own.
  stations: [
    { id: '48361', key: 'station.matsumoto', lat: 36.2467, lon: 137.97, alt: 610 },
    { id: '48363', key: 'station.imai', lat: 36.1667, lon: 137.9217, alt: 658 },
    { id: '48466', key: 'station.nagawa', lat: 36.0883, lon: 137.6833, alt: 1068 },
    { id: '48346', key: 'station.kamikochi', lat: 36.2483, lon: 137.6333, alt: 1510 },
  ],
  heat: { point: '48361', name: '松本' },
  // Open on the plain, where 17 of the 21 offices are: fitting 奈川 and 安曇 too
  // would shrink the city itself to a few pixels.
  officeMap: { lat: 36.222, lon: 137.95, zoom: 11 },
  dataCredit: { ja: '松本市', licence: 'CC BY 4.0' },
  alerts: {
    feeds: [
      { source: 'emergency', url: `${CITY}/rss/10/list8.xml` },
      { source: 'important', url: `${CITY}/rss/10/list3.xml` },
      { source: 'news', url: `${CITY}/rss/10/list1.xml` },
      { source: 'anshin', url: 'https://matsumoto-city.site2.ktaiwork.jp/?feed=rss2' },
    ],
    official: {
      emergency: `${CITY}/`,
      important: `${CITY}/`,
      news: `${CITY}/`,
      anshin: 'https://matsumoto-city.site2.ktaiwork.jp/',
    },
    words: {
      ハタチ: '20歳',
      女鳥羽川: 'Metoba River', // read "Meguro"
      ナガエツルノゲイトウ: 'alligator weed', // an invasive plant
    },
  },
  bus: {
    info: `${CITY}/soshiki/222/3237.html`,
    location: `${CITY}/soshiki/224/121490.html`,
  },
  // 松本クリーンセンター's own site has previously stayed open on 29–30 December
  // where the city page says the whole 年末年始 is closed. The stricter of the two
  // is used and the card links the facility's notice, because sending someone
  // home from a locked gate with a loaded car is the worse error.
  wasteClosed: { publicHolidays: true, yearEnd: { from: '12-29', to: '01-03' } },
  policeStationUrl: 'https://www.pref.nagano.lg.jp/police/keisatsusho/matsumoto.html',
  disasterUrl: `${CITY}/site/bousai/`,
  welfareShelters: ['特別養護老人ホーム木曽あすなろ荘'], // the data marks the others
  // City open data, CC BY 4.0
  aeds: 'https://www2.wagmap.jp/matsumoto/matsumoto/opendata/map_3/CSV/opendata_30.csv',
  // 松本市島立, the only station of the city that measures both PM2.5 and oxidants
  airStation: { code: '20202050', name: '松本', operator: '長野県' },
  jobs: {
    frequent: [{ script: 'fetch-fire-data.mjs', feature: 'fireLiveData' }],
    monthly: [
      { script: 'fetch-garbage-data.mjs', feature: 'garbagePage' },
      { script: 'fetch-garbage-dictionary.mjs', feature: 'garbageDictionary' },
      { script: 'fetch-fire-stats.mjs', feature: 'fireLiveData' },
    ],
  },
  storagePrefix: '',
  analyticsToken: '3ac05f0d825c4f7e8b4a9fa47eb93caf',
  factsChecked: '2026-12-25',
  termsRevised: '2026-12-25',
};
