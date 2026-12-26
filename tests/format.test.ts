import { expect, it } from 'vitest';
import { fmtDateShort, fmtDateTime, fmtNum, fmtTime, fmtWeekday, jstParts, locale, pad2 } from '../src/lib/format';
import { formatDistance } from '../src/lib/format-distance';

const d = new Date('2026-12-31T15:05:00Z'); // 1 January 2027, 00:05 in Japan

it('splits an instant into Japanese date parts', () => {
  expect(jstParts(d)).toEqual({ y: 2027, m: 1, d: 1, h: 0, min: 5, dow: 5 });
});
it('formats in Japanese time whatever the reader’s time zone', () => {
  expect(fmtTime(d, 'fr')).toMatch(/^(00|24):05$/);
  expect(fmtDateShort(d, 'en')).toBe('01/01');
  expect(fmtWeekday(d, 'en')).toBe('Fri');
  expect(fmtDateTime(d, 'en')).toContain('1 Jan');
});
it('formats numbers per language', () => {
  expect(fmtNum(1234.5, 'en', 1)).toBe('1,234.5');
  expect(fmtNum(1234.5, 'de', 1)).toBe('1.234,5');
  expect(fmtNum(2, 'en')).toBe('2');
  expect(locale('no')).toBe('nb-NO');
});
it('pads', () => expect([pad2(3), pad2(12)]).toEqual(['03', '12']));
it('shortens distances', () => {
  expect([344, 999, 1000, 2440].map(formatDistance)).toEqual(['340 m', '1000 m', '1.0 km', '2.4 km']);
});
