/** Parsing for scripts/fetch-heat-data.mjs. Dates called `now` are shifted to
 *  JST: read them with the getUTC* methods. */

const pad = (n) => String(n).padStart(2, '0');

/** forecast files carry tenths of a degree, observed files plain degrees */
export function wbgt(raw, tenths) {
  const v = raw?.trim();
  if (!v) return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  return tenths ? n / 10 : n;
}

/** "2026080115" (JST) → ISO instant */
export function stampToIso(s) {
  const t = s.trim();
  const at = Date.UTC(+t.slice(0, 4), +t.slice(4, 6) - 1, +t.slice(6, 8), +t.slice(8, 10) - 9);
  return new Date(at).toISOString();
}

/** Hourly file for one month: "Date,Time,<point>". */
export function parseObserved(csv) {
  const lines = csv.trim().split(/\r?\n/);
  if (!lines[0].startsWith('Date,Time')) throw new Error('observed: unexpected shape');
  const hours = [];
  for (const line of lines.slice(1)) {
    const [date, time, value] = line.split(',');
    if (!date || !time) continue;
    const v = wbgt(value, false);
    if (v === null) continue; // future hours in the month file are blank
    // "24:00" means midnight ending that day, i.e. 00:00 the next day
    const [y, m, d] = date.split('/').map(Number);
    const h = Number(time.split(':')[0]);
    hours.push({ time: new Date(Date.UTC(y, m - 1, d, h - 9, 0, 0)).toISOString(), wbgt: v });
  }
  return hours;
}

/** 3-hourly file: a line of stamps, then a line of values. */
export function parseForecast(csv) {
  const [head, row] = csv.trim().split(/\r?\n/);
  if (!head || !row || !/^\d{10}$/.test(head.split(',')[2]?.trim() ?? '')) {
    throw new Error('forecast: unexpected shape');
  }
  const values = row.split(',');
  const hours = [];
  head.split(',').slice(2).forEach((stamp, i) => {
    const v = wbgt(values[i + 2], true);
    if (v !== null && stamp.trim()) hours.push({ time: stampToIso(stamp), wbgt: v });
  });
  return { reported: values[1]?.trim() ?? null, hours };
}

/** Flags per the file's own FlagExplanation row: 0 = none, 1 = 熱中症警戒情報
 *  issued, 2 = the special alert's threshold is met but it is not issued,
 *  3 = 熱中症特別警戒情報 issued, 9 = outside issuing hours. Anything else,
 *  blank included, is unknown, never "none". */
const flag = (s) => (/^[0-39]$/.test(s?.trim() ?? '') ? Number(s) : 9);

/** One prefecture's row of an alert file; null when it is not there.
 *  `date` is the day `today` speaks of; `tomorrow` is the day after it. */
export function parseAlert(csv, pref, prefCode) {
  const lines = csv.trim().split(/\r?\n/);
  const meta = {};
  for (const line of lines) {
    const [k, v] = line.split(',');
    if (k && v && /^[A-Za-z]/.test(k)) meta[k] = v.trim();
  }
  const row = lines.map((l) => l.split(',')).find((f) => f[0] === pref && f[3] === prefCode);
  const date = meta.TargetDate1?.replace(/\//g, '-');
  if (!row || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) return null;
  // per-point daily-max WBGT lists, e.g. "松本:29/奈川:28/…"; the three
  // columns are the 10:00, 17:00 and 05:00 issues, so take the first that
  // actually carries our point
  let peakToday = null;
  for (const col of [row[8], row[9], row[10]]) {
    const n = Number(col?.split('/').find((p) => p.startsWith('松本:'))?.split(':')[1] || NaN);
    if (Number.isFinite(n)) {
      peakToday = n;
      break;
    }
  }
  return {
    date,
    today: flag(row[6]),
    tomorrow: flag(row[7]),
    peakToday,
    reportDate: meta.ReportDate ?? null,
    reportTime: meta.ReportTime ?? null,
  };
}

/** Is the service certainly running? It opens on the fourth Wednesday of April
 *  and closes on 21 October. Inside this window a 404 is an outage, not the
 *  off-season. */
export function surelyInSeason(now) {
  const md = `${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`;
  return md >= '04-29' && md <= '10-20';
}
