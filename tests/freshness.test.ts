import { describe, expect, it } from 'vitest';
import { heatAlertToday, isOlderThan } from '../src/lib/freshness';

describe('isOlderThan', () => {
  const now = new Date('2026-08-01T06:00:00Z');
  it('compares with the limit', () => {
    expect(isOlderThan('2026-08-01T00:00:00Z', 6, now)).toBe(false);
    expect(isOlderThan('2026-07-31T23:59:59Z', 6, now)).toBe(true);
  });
  it('treats a missing or unreadable time as old', () => {
    for (const t of [null, undefined, '', 'soon']) expect(isOlderThan(t, 6, now)).toBe(true);
  });
});

describe('heatAlertToday', () => {
  const a = { date: '2026-08-01', today: 1, tomorrow: 3 };
  const at = (iso: string) => heatAlertToday(a, new Date(iso));
  it('changes day at midnight in Japan', () => {
    expect(at('2026-08-01T14:59:59Z')).toBe('alert');
    expect(at('2026-08-01T15:00:00Z')).toBe('special');
  });
  it('says unknown once the file is too old, or not yet valid', () => {
    expect(at('2026-08-02T15:00:00Z')).toBe('unknown');
    expect(at('2026-07-31T14:00:00Z')).toBe('unknown');
    expect(heatAlertToday(null, new Date())).toBe('unknown');
  });
  it('maps every flag', () => {
    const flag = (today: number) => heatAlertToday({ ...a, today }, new Date('2026-08-01T03:00:00Z'));
    expect([0, 1, 2, 3, 9].map(flag)).toEqual(['none', 'alert', 'alert', 'special', 'unknown']);
  });
});
