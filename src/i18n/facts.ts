/** Hours, phone numbers, fees and deadlines typed in from official pages.
 *
 *  Each one is written once, in src/data/facts.json, next to its official page
 *  and the wording found there. Locale strings name it ("{nightClinic.hours}"),
 *  pages read it with formatFact, and scripts/check-official-facts.mjs compares
 *  the same file with the official pages.
 *
 *  Values are language-neutral: "9:00", "9:00-16:30", "2850円", "500-1400円", a
 *  count as a number. Anything else (phone, block number) is shown as it is.
 */

import facts from '../data/facts.json';
import type { Lang } from './ui';

type Facts = typeof facts;
export type FactId = {
  [K in keyof Facts]: `${K}.${keyof Facts[K]['values'] & string}`;
}[keyof Facts];

export function factValue(id: string): string | number {
  const [entry = '', name = ''] = id.split('.');
  const value = (facts as Record<string, { values: Record<string, string | number> }>)[entry]?.values[name];
  if (value === undefined) throw new Error(`No fact "${id}" in src/data/facts.json`);
  return value;
}

const NBSP = '\u{a0}';
const RANGE: Partial<Record<Lang, string>> = { ja: '～', ko: '~' };

function time(lang: Lang, value: string): string {
  if (lang !== 'fr') return value;
  const [h, m] = value.split(':');
  return `${h}${NBSP}h${m === '00' ? '' : `${NBSP}${m}`}`;
}

const THOUSANDS: Partial<Record<Lang, string>> = { de: '.', it: '.', pt: '.', vi: '.', es: '', fr: NBSP, no: NBSP };
const YEN: Record<Lang, (amount: string) => string> = {
  en: (n) => `¥${n}`,
  tl: (n) => `¥${n}`,
  pt: (n) => `¥${n}`,
  de: (n) => `${n}${NBSP}¥`,
  es: (n) => `${n}${NBSP}¥`,
  fr: (n) => `${n}${NBSP}¥`,
  it: (n) => `${n}${NBSP}¥`,
  no: (n) => `${n}${NBSP}¥`,
  ja: (n) => `${n}円`,
  ko: (n) => `${n}엔`,
  zh: (n) => `${n}日元`,
  th: (n) => `${n}${NBSP}เยน`,
  vi: (n) => `${n}${NBSP}yên`,
};

export function formatValue(lang: Lang, value: string | number): string {
  const text = String(value);
  const dash = RANGE[lang] ?? '–';
  if (/^\d+:\d\d(-\d+:\d\d)?$/.test(text)) {
    return text.split('-').map((v) => time(lang, v)).join(lang === 'fr' ? ' – ' : dash);
  }
  if (/^\d+(-\d+)?円$/.test(text)) {
    const group = (n: string) => n.replace(/\B(?=(\d{3})+$)/g, THOUSANDS[lang] ?? ',');
    return YEN[lang](text.slice(0, -1).split('-').map(group).join(dash));
  }
  return text;
}

export const formatFact = (lang: Lang, id: FactId): string => formatValue(lang, factValue(id));

/** Fills "{entry.name}". Placeholders without a dot ("{time}") belong to the caller. */
export const fillFacts = (lang: Lang, text: string): string =>
  text.replace(/\{(\w+\.\w+)\}/g, (_, id: string) => formatValue(lang, factValue(id)));

export const telHref = (number: string): string => `tel:${number.replaceAll('-', '')}`;

/** "8:30-16:30" as minutes since midnight. */
export function factMinutes(id: FactId): [open: number, close: number] {
  const m = /^(\d+):(\d\d)-(\d+):(\d\d)$/.exec(String(factValue(id)));
  if (!m) throw new Error(`${id} is not a time range`);
  return [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])];
}
