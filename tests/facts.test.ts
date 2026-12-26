import { describe, expect, it } from 'vitest';
import facts from '../src/data/facts.json';
import { factMinutes, fillFacts, formatFact, formatValue, telHref } from '../src/i18n/facts';
import { locales, type Lang } from '../src/i18n/ui';

const KANJI = '〇一二三四五六七八九';
/** The wording kept from the official page, in one plain notation. */
const plain = (wording: string[]) =>
  wording.join('\n').normalize('NFKC').replace(/[〇一二三四五六七八九](?=丁目|番|号|か月|ヶ月)/g, (c) => String(KANJI.indexOf(c)));

const timePattern = (value: string) => {
  const [h, m] = value.split(':').map(Number) as [number, number];
  const at = (hour: number) => `${hour}(?::${String(m).padStart(2, '0')}|時${m ? `${m}分` : '(?:00分)?(?!\\d)'})`;
  const afternoon = h > 12 ? `|午後${at(h - 12)}` : '';
  return new RegExp(`(?<![\\d後])0?${at(h)}${afternoon}${value === '12:00' ? '|正午' : ''}`);
};

/** What must be in the official wording for `value` to be true. */
function supported(value: string | number, wording: string[]): boolean {
  const text = plain(wording);
  if (typeof value === 'number') return new RegExp(`(?<!\\d)${value}(?!\\d)`).test(text);
  if (/^\d+:\d\d/.test(value)) return value.split('-').every((v) => timePattern(v).test(text));
  if (value.endsWith('円')) {
    return value.slice(0, -1).split('-').every((n) => new RegExp(`(?<![\\d,])${n}(?!\\d)`).test(text.replaceAll(',', '')));
  }
  const numbers = text.replace(/丁目|番地?|号/g, '-').replace(/[()]/g, '-');
  return new RegExp(`(?<!\\d)${value}(?!\\d)`).test(numbers);
}

describe('src/data/facts.json', () => {
  for (const [id, entry] of Object.entries(facts)) {
    it(`${id}: every value is in the wording quoted from its page`, () => {
      expect(entry.url).toMatch(/^https:\/\//);
      expect(entry.expect.length).toBeGreaterThan(0);
      const unsupported = Object.entries(entry.values).filter(([, v]) => !supported(v as string | number, entry.expect));
      expect(unsupported).toEqual([]);
    });
  }

  it('notices a wrong value', () => {
    expect(supported('8:30-16:00', ['午前8時30分~午後4時30分'])).toBe(false);
    expect(supported('4:30', ['午後4時30分'])).toBe(false);
    expect(supported('0263-38-0623', ['0263-38-0622'])).toBe(false);
    expect(supported('850円', ['2,850円'])).toBe(false);
  });
});

describe('locale strings', () => {
  // gb.subscribeDesc is the time of our own calendar reminder
  const scope = /^(med|safety|gb|hall|resi)\.|^res\.dutyDoctor|^fire\.bureau/;
  const typedIn = /\d{1,2}:\d\d|\d ?(時|시)(?!間|间|간)|\d ?h ?\d\d|0\d{1,3}-\d{2,4}-\d{3,4}|¥ ?\d|\d ?(¥|円|엔|日元|เยน|yên)/;
  for (const lang of Object.keys(locales) as Lang[]) {
    it(`${lang}: hours, phones and fees come from facts.json`, () => {
      const found = Object.entries(locales[lang].dict).filter(([k, v]) => scope.test(k) && k !== 'gb.subscribeDesc' && typedIn.test(v));
      expect(found).toEqual([]);
    });
  }
});

describe('formatting', () => {
  it('writes hours the way each language does', () => {
    expect(formatValue('en', '9:00-16:30')).toBe('9:00–16:30');
    expect(formatValue('fr', '9:00-16:30')).toBe('9\u{a0}h – 16\u{a0}h\u{a0}30');
    expect(formatValue('ja', '9:00-16:30')).toBe('9:00～16:30');
    expect(formatValue('ko', '9:00')).toBe('9:00');
  });
  it('writes yen the way each language does', () => {
    expect(formatValue('en', '2850円')).toBe('¥2,850');
    expect(formatValue('en', '500-1400円')).toBe('¥500–1,400');
    expect(formatValue('ja', '500-1400円')).toBe('500～1,400円');
    expect(formatValue('de', '2850円')).toBe('2.850\u{a0}¥');
    expect(formatValue('es', '2850円')).toBe('2850\u{a0}¥');
    expect(formatValue('fr', '500-1400円')).toBe('500–1\u{a0}400\u{a0}¥');
    expect(formatValue('fr', '2850円')).toBe('2\u{a0}850\u{a0}¥');
  });
  it('leaves phones and block numbers alone', () => {
    expect(formatValue('fr', '0263-38-0622')).toBe('0263-38-0622');
    expect(formatValue('ja', '2-5-22')).toBe('2-5-22');
    expect(telHref('0263-38-0622')).toBe('tel:0263380622');
  });
  it('fills facts, keeps other placeholders, rejects unknown facts', () => {
    expect(fillFacts('en', '{time}: {nightClinic.tel}')).toBe(`{time}: ${formatFact('en', 'nightClinic.tel')}`);
    expect(() => fillFacts('en', '{nightClinic.nope}')).toThrow('nightClinic.nope');
  });
  it('reads a range as minutes', () => {
    expect(factMinutes('cleanCentre.saturday')).toEqual([510, 720]);
    expect(() => factMinutes('nightClinic.tel')).toThrow('not a time range');
  });
});
