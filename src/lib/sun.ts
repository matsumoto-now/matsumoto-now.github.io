/** Sunrise, sunset and twilight for Matsumoto — computed, not fetched.
 *
 *  Same approach as moon.ts: the sun's position is arithmetic (the NOAA /
 *  Meeus low-precision solar formulae), good to about a minute here. */

const RAD = Math.PI / 180;
const DAY_MS = 86400000;
const J2000 = 946728000000;
const MATSUMOTO = { lat: 36.238, lon: 137.972 };

const days = (d: Date): number => (d.getTime() - J2000) / DAY_MS;

function sunEquatorial(d: number): { ra: number; dec: number } {
  const M = (357.5291 + 0.98560028 * d) * RAD;
  const C = (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) * RAD;
  const lon = M + C + 102.9372 * RAD + Math.PI;
  const e = 23.4397 * RAD;
  return {
    ra: Math.atan2(Math.sin(lon) * Math.cos(e), Math.cos(lon)),
    dec: Math.asin(Math.sin(e) * Math.sin(lon)),
  };
}

/** Altitude of the sun's centre above the horizon, in degrees. */
export function sunAltitude(date: Date): number {
  const d = days(date);
  const s = sunEquatorial(d);
  const lst = (280.16 + 360.9856235 * d) * RAD + MATSUMOTO.lon * RAD;
  const H = lst - s.ra;
  const phi = MATSUMOTO.lat * RAD;
  return (
    Math.asin(Math.sin(phi) * Math.sin(s.dec) + Math.cos(phi) * Math.cos(s.dec) * Math.cos(H)) / RAD
  );
}

/** Start of the JST day containing `now`, as a UTC instant. */
export function jstDayStart(now: Date): Date {
  const j = new Date(now.getTime() + 9 * 3600 * 1000);
  return new Date(Date.UTC(j.getUTCFullYear(), j.getUTCMonth(), j.getUTCDate()) - 9 * 3600 * 1000);
}

/** First upward and downward crossings of `deg` in the JST day, found by a
 *  2-minute scan refined by bisection to the second. */
function crossings(dayStart: Date, deg: number): { up: Date | null; down: Date | null } {
  const STEP = 2 * 60 * 1000;
  const refine = (lo: number, hi: number, rising: boolean) => {
    while (hi - lo > 1000) {
      const mid = (lo + hi) / 2;
      const above = sunAltitude(new Date(mid)) >= deg;
      if (above === rising) hi = mid;
      else lo = mid;
    }
    return new Date(hi);
  };
  let up: Date | null = null;
  let down: Date | null = null;
  const t0 = dayStart.getTime();
  let prev = sunAltitude(dayStart);
  for (let t = t0 + STEP; t <= t0 + DAY_MS; t += STEP) {
    const alt = sunAltitude(new Date(t));
    if (!up && prev < deg && alt >= deg) up = refine(t - STEP, t, true);
    if (!down && prev >= deg && alt < deg) down = refine(t - STEP, t, false);
    prev = alt;
  }
  return { up, down };
}

export interface SunInfo {
  dawn: Date | null; // civil twilight begins (sun 6° below the horizon)
  rise: Date | null;
  noon: Date | null; // highest point
  set: Date | null;
  dusk: Date | null; // civil twilight ends
  /** daylight, ms */
  dayLength: number;
  /** today's daylight minus yesterday's, ms */
  change: number;
  /** current altitude, degrees */
  altitude: number;
  /** highest altitude today, degrees */
  noonAltitude: number;
}

const HORIZON = -0.833; // refraction + the sun's semidiameter
const CIVIL = -6;

function dayLengthOn(dayStart: Date): number {
  const { up, down } = crossings(dayStart, HORIZON);
  return up && down ? down.getTime() - up.getTime() : 0;
}

export function sunInfo(now = new Date()): SunInfo {
  const start = jstDayStart(now);
  const { up: rise, down: set } = crossings(start, HORIZON);
  const { up: dawn, down: dusk } = crossings(start, CIVIL);
  const noon = rise && set ? new Date((rise.getTime() + set.getTime()) / 2) : null;
  const dayLength = rise && set ? set.getTime() - rise.getTime() : 0;
  return {
    dawn,
    rise,
    noon,
    set,
    dusk,
    dayLength,
    change: dayLength - dayLengthOn(new Date(start.getTime() - DAY_MS)),
    altitude: sunAltitude(now),
    noonAltitude: noon ? sunAltitude(noon) : 0,
  };
}

/** True between civil dusk and civil dawn in Matsumoto. */
export function isNight(now = new Date()): boolean {
  return sunAltitude(now) < CIVIL;
}
