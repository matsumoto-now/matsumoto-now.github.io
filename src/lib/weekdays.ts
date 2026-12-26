/** Localised weekday names for opening hours, so no locale file has to carry them. */
export function weekdays(lang: string): (...days: number[]) => string {
  const f = new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'UTC' });
  // 2023-01-01 was a Sunday, so day 0 = Sunday as in Date.getDay()
  const name = (d: number): string => f.format(new Date(Date.UTC(2023, 0, 1 + d)));
  return (...days) => days.map(name).join(', ');
}
