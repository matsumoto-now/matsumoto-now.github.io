import { describe, expect, it } from 'vitest';
import { parseCsv, parseCsvLine } from '../scripts/lib/csv.mjs';
import { assertNotShrunk } from '../scripts/lib/guard.mjs';
import { parseRss } from '../scripts/lib/rss.mjs';

const rss = (items: string) => `<?xml version="1.0"?><rss version="2.0"><channel><title>x</title>${items}</channel></rss>`;

describe('parseRss', () => {
  it('reads RSS 2.0 and RSS 1.0 items', () => {
    const item = '<item><title><![CDATA[A &amp; B]]></title><link>https://x.test/1</link><pubDate>Fri, 25 Dec 2026 09:00:00 +0900</pubDate></item>';
    expect(parseRss(rss(item))).toEqual([{ title: 'A & B', link: 'https://x.test/1', date: '2026-12-25T00:00:00.000Z' }]);
    const rdf = '<rdf:RDF><item rdf:about="u"><title>熊</title><link>u</link><dc:date>2026-12-25T09:00:00+09:00</dc:date></item></rdf:RDF>';
    expect(parseRss(rdf)).toEqual([{ title: '熊', link: 'u', date: '2026-12-25T00:00:00.000Z' }]);
  });
  it('accepts a valid empty feed', () => expect(parseRss(rss(''))).toEqual([]));
  it('keeps an item whose date is unreadable', () => {
    expect(parseRss(rss('<item><title>a</title><link>b</link><pubDate>soon</pubDate></item>'))[0]!.date).toBeNull();
  });
  it('rejects error pages, cut feeds and unreadable items', () => {
    expect(() => parseRss('<html>Maintenance</html>')).toThrow('not a complete');
    expect(() => parseRss('<rss><channel><item><title>a</title>')).toThrow('not a complete');
    expect(() => parseRss(rss('<item><name>a</name></item>'))).toThrow('none could be read');
  });
});

describe('CSV', () => {
  it('handles quotes, commas and empty fields', () => {
    expect(parseCsvLine('a,"b,c","say ""hi""",')).toEqual(['a', 'b,c', 'say "hi"', '']);
  });
  it('keys rows by header and fills short rows', () => {
    expect(parseCsv('x,y\r\n1, 2 \r\n\r\n3\r\n')).toEqual([{ x: '1', y: '2' }, { x: '3', y: '' }]);
    expect(parseCsv('')).toEqual([]);
  });
});

describe('assertNotShrunk', () => {
  it('accepts growth, small drops and a first run', () => {
    expect(() => assertNotShrunk({ a: 80 }, { a: 100 })).not.toThrow();
    expect(() => assertNotShrunk({ a: 1 }, null)).not.toThrow();
  });
  it('refuses zero, a missing count and a large drop', () => {
    expect(() => assertNotShrunk({ a: 0 }, null)).toThrow('a ? → 0');
    expect(() => assertNotShrunk({ a: Number.NaN }, null)).toThrow();
    expect(() => assertNotShrunk({ a: 79, b: 5 }, { a: 100, b: 5 })).toThrow('a 100 → 79');
  });
});
