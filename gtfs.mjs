/** What scripts/fetch-bus-data.mjs of the core needs to know about this city's
 *  buses: its GTFS feeds, readings of the line names, and the timetable PDFs. */

/** Publisher on the GTFS data repository (gtfs-data.jp), CC BY 4.0. */
export const organization = 'matsumotocity';
export const attribution = '松本市 (Matsumoto City), CC BY 4.0, via GTFSデータリポジトリ (gtfs-data.jp)';

export const feeds = [
  { id: 'guruttomatsumotobus1', key: 'station' }, // lines from Matsumoto Sta. / bus terminal
  { id: 'guruttomatsumotobus2', key: 'regional' }, // Town Sneaker + regional community lines
];

/* ---- per-line timetable PDFs (city page) --------------------------------- */

const CITY_BUS_PAGE = 'https://www.city.matsumoto.nagano.jp/soshiki/222/3237.html';

/** The city publishes one timetable PDF and one fare PDF per line, but every
 *  link is labelled the same ("時刻表（R8.3.14～）") — the line name is in the
 *  <h5> above the list. The attachment IDs change at each timetable revision,
 *  so the mapping is scraped here rather than hardcoded.
 *
 *  Returns Map(routeName -> { timetable, fare }), or null on any failure, in
 *  which case the links of the last run are kept. */
export async function linePdfs(headers) {
  const strip = (s) =>
    s
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;|​|　/g, ' ')
      .replace(/&amp;/g, '&')
      .trim();
  const out = new Map();
  try {
    const res = await fetch(CITY_BUS_PAGE, { headers, signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    // sections: <h5>line name</h5> … up to the next heading of any level
    const parts = html.split(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/);
    for (let i = 1; i < parts.length; i += 3) {
      if (parts[i] !== '5') continue;
      const body = parts[i + 2];
      const pick = (label) => {
        const links = [...body.matchAll(/<a[^>]+href="([^"]+\.pdf)"[^>]*>([\s\S]*?)<\/a>/g)];
        const hit = links.find((m) => strip(m[2]).includes(label));
        return hit ? new URL(hit[1], CITY_BUS_PAGE).href : null;
      };
      const timetable = pick('時刻表');
      if (!timetable) continue;
      const fare = pick('運賃表');
      // one heading can cover several lines ("空港今井線、大久保工場団地・神林線")
      for (const name of strip(parts[i + 1]).split(/[、,]/)) {
        const key = name.trim();
        if (key) out.set(key, { timetable, fare });
      }
    }
    if (!out.size) throw new Error('no timetable found on the page');
  } catch (err) {
    console.warn(`per-line timetables unavailable (${err.message}) — keeping the last links`);
    return null;
  }
  return out;
}

/** Line names have no translation in the feeds (stops do, via
 *  translations.txt), so non-Japanese readers get a hand-kept Hepburn reading.
 *  A new or renamed line simply shows without one until added here. */
export const routeRomaji = {
  信大横田循環線: 'Shindai–Yokota Loop',
  横田信大循環線: 'Yokota–Shindai Loop',
  浅間線: 'Asama Line',
  新浅間線: 'Shin-Asama Line',
  美ヶ原温泉線: 'Utsukushigahara Onsen Line',
  北市内線: 'Kita-Shinai Line',
  岡田線: 'Okada Line',
  アルプス公園線: 'Alps Kōen Line',
  鹿教湯温泉線: 'Kakeyu Onsen Line',
  空港今井線: 'Kūkō–Imai Line',
  '大久保工場団地・神林線': 'Ōkubo Kōjō Danchi–Kambayashi Line',
  山形線: 'Yamagata Line',
  寿台線: 'Kotobukidai Line',
  松原線: 'Matsubara Line',
  内田線: 'Uchida Line',
  並柳団地線: 'Namiyanagi Danchi Line',
  四賀線: 'Shiga Line',
  タウンスニーカー北コース: 'Town Sneaker North',
  タウンスニーカー東コース: 'Town Sneaker East',
  タウンスニーカー南コース: 'Town Sneaker South',
  南部循環線: 'Nambu Loop',
  合庁ライナー: 'Gōchō Liner',
  '松本・島内線': 'Matsumoto–Shimauchi Line',
  '南松本・山形線': 'Minami-Matsumoto–Yamagata Line',
  '梓川・波田線': 'Azusagawa–Hata Line',
  '村井・山形線': 'Murai–Yamagata Line',
  '朝日・波田線': 'Asahi–Hata Line',
  '奈川・安曇線': 'Nagawa–Azumi Line',
  四賀循環線: 'Shiga Loop',
  波田循環バス: 'Hata Loop Bus',
  ほしみ線: 'Hoshimi Line',
  入山辺線: 'Iriyamabe Line',
  中山線: 'Nakayama Line',
  '浅間・大村線': 'Asama–Ōmura Line',
};

/** Landmarks the headsigns name ("松本城経由…") that are not stop names. */
export const placeRomaji = {
  松本駅: 'Matsumoto Sta.',
  松本城: 'Matsumoto Castle',
  並柳団地: 'Namiyanagi Danchi',
  秀峰学校: 'Shuho Gakko',
  信州大学: 'Shinshu University',
  イオンモール: 'AEON Mall',
  あがたの森: 'Agatanomori',
  旧開智学校: 'Former Kaichi School',
};
