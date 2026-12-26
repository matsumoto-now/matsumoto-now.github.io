import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAlert, parseForecast, parseObserved, stampToIso, surelyInSeason, wbgt } from '../scripts/lib/heat.mjs';

// real files of the ministry, cut down to a few rows
const fixture = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');
const alertAt = (hour: string) => fixture(`alert_20260801_${hour}.csv`);

describe('parseAlert', () => {
  it('reads the 05:00 issue: alert today, tomorrow not yet issued', () => {
    expect(parseAlert(alertAt('05'), '長野県', '200000')).toMatchObject({ date: '2026-08-01', today: 1, tomorrow: 9, peakToday: 29 });
  });
  it('reads the 17:00 issue: tomorrow is known', () => {
    expect(parseAlert(alertAt('17'), '長野県', '200000')).toMatchObject({ date: '2026-08-01', today: 1, tomorrow: 0 });
  });
  it('never turns a blank or odd flag into "no alert"', () => {
    for (const flag of ['', '?', '12']) {
      const csv = alertAt('17').replace('長野,20,1,0,', `長野,20,${flag},${flag},`);
      expect(parseAlert(csv, '長野県', '200000')).toMatchObject({ today: 9, tomorrow: 9 });
    }
  });
  it('returns null without the prefecture or the date', () => {
    expect(parseAlert(alertAt('17'), '長野県', '999999')).toBeNull();
    expect(parseAlert(alertAt('17').replace(/^TargetDate1.*$/m, ''), '長野県', '200000')).toBeNull();
  });
});

describe('observed and forecast files', () => {
  it('skips blank hours and reads 24:00 as the next midnight, JST', () => {
    const hours = parseObserved(fixture('wbgt_48361_202608.csv'));
    expect(hours[0]).toEqual({ time: '2026-07-31T16:00:00.000Z', wbgt: 22.5 });
    expect(hours[23]!.time).toBe('2026-08-01T15:00:00.000Z');
    expect(hours).toHaveLength(25);
  });
  it('reads forecast tenths and skips blanks', () => {
    const f = parseForecast('48361,2026/08/01 14:25,2026080115,2026080118,2026080121\n48361,2026/08/01 14:25, 285, , 240');
    expect(f.hours).toEqual([
      { time: '2026-08-01T06:00:00.000Z', wbgt: 28.5 },
      { time: '2026-08-01T12:00:00.000Z', wbgt: 24 },
    ]);
  });
  it('rejects an error page', () => {
    expect(() => parseObserved('<html>')).toThrow();
    expect(() => parseForecast('<html>\n</html>')).toThrow();
  });
  it('converts values and stamps', () => {
    expect(wbgt('', true)).toBeNull();
    expect(wbgt('x', false)).toBeNull();
    expect(wbgt('22.5', false)).toBe(22.5);
    expect(stampToIso('2026080124')).toBe('2026-08-01T15:00:00.000Z');
  });
});

it('knows when a missing file is an outage', () => {
  const day = (s: string) => surelyInSeason(new Date(`${s}T00:00:00Z`));
  expect(['2026-04-28', '2026-04-29', '2026-10-20', '2026-10-21'].map(day)).toEqual([false, true, true, false]);
});
