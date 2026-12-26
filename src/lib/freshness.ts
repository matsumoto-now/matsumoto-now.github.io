/** Is fetched data still recent enough to be shown as current? Pure functions:
 *  the scheduled fetch can be hours late, and old data must not look like news. */

import { jstParts } from './format';

const HOUR = 3600 * 1000;

/** GitHub starts the half-hourly fetch only every few hours, so a shorter limit
 *  would warn permanently. */
export const ALERTS_MAX_AGE_H = 6;
export const HEAT_MAX_AGE_H = 3;

/** True also when the time is missing or unreadable. */
export function isOlderThan(iso: string | null | undefined, hours: number, now: Date): boolean {
  const at = iso ? new Date(iso).getTime() : NaN;
  return !(now.getTime() - at <= hours * HOUR);
}

export interface HeatAlert {
  /** JST day that `today` speaks of, YYYY-MM-DD */
  date: string;
  today: number;
  tomorrow: number;
}

const jstDay = (d: Date): string => {
  const p = jstParts(d);
  return `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
};

/** The heat alert in force today. Yesterday's file still answers through its
 *  "tomorrow" flag. Flags: see scripts/lib/heat.mjs. */
export function heatAlertToday(alert: HeatAlert | null, now: Date): 'special' | 'alert' | 'none' | 'unknown' {
  let flag: number | undefined;
  if (alert?.date === jstDay(now)) flag = alert.today;
  else if (alert?.date === jstDay(new Date(now.getTime() - 24 * HOUR))) flag = alert.tomorrow;
  if (flag === 3) return 'special';
  // 2: past the special threshold, though only the ordinary alert is certain
  if (flag === 1 || flag === 2) return 'alert';
  return flag === 0 ? 'none' : 'unknown';
}
