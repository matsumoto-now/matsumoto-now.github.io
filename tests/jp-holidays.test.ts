import { expect, it } from 'vitest';
import { holidaysOf, isHoliday } from '../src/lib/jp-holidays';

it('matches the official 2026 list', () => {
  expect([...holidaysOf(2026)].sort()).toEqual([
    '2026-01-01', '2026-01-12', '2026-02-11', '2026-02-23', '2026-03-20', '2026-04-29',
    '2026-05-03', '2026-05-04', '2026-05-05', '2026-05-06', '2026-07-20', '2026-08-11',
    '2026-09-21', '2026-09-22', '2026-09-23', '2026-10-12', '2026-11-03', '2026-11-23',
  ]);
});
it('moves a Sunday holiday to the next free day', () => {
  expect(isHoliday(new Date(2025, 1, 24))).toBe(true);
  expect(isHoliday(new Date(2025, 4, 6))).toBe(true);
});
it('has no citizens’ holiday when the September holidays are apart', () => {
  expect(isHoliday(new Date(2025, 8, 22))).toBe(false);
});
it('leaves ordinary days alone', () => expect(isHoliday(new Date(2026, 11, 25))).toBe(false));
