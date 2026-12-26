#!/usr/bin/env node
/**
 * Scheduled fetch of sources that browsers cannot reach directly (no CORS):
 *   - Matsumoto City RSS: emergency (list8), important (list3), news (list1)
 *   - Matsumoto Anshin-net archive RSS (ktaiwork)
 * Writes public/data/alerts.json. If DEEPL_API_KEY is set, new Japanese titles
 * are translated to English (free tier: api-free.deepl.com); existing
 * translations are reused so the quota is only spent on new items.
 *
 * `sources` records when each feed was last read successfully. A feed that fails
 * keeps its previous items and its previous time, so the page can say how old
 * they are.
 *
 * Run: node scripts/fetch-city-data.mjs
 */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseRss } from './lib/rss.mjs';

const OUT = path.join(process.cwd(), 'public/data/alerts.json');
const MAX_PER_SOURCE = 15;

const FEEDS = [
  { source: 'emergency', url: 'https://www.city.matsumoto.nagano.jp/rss/10/list8.xml' },
  { source: 'important', url: 'https://www.city.matsumoto.nagano.jp/rss/10/list3.xml' },
  { source: 'news', url: 'https://www.city.matsumoto.nagano.jp/rss/10/list1.xml' },
  { source: 'anshin', url: 'https://matsumoto-city.site2.ktaiwork.jp/?feed=rss2' },
];

async function fetchFeed(feed) {
  try {
    const res = await fetch(feed.url, {
      headers: { 'user-agent': 'matsumoto-now/1.0 (community dashboard; scheduled fetch 2x/hour)' },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    return parseRss(xml)
      .slice(0, MAX_PER_SOURCE)
      .map((item) => ({ source: feed.source, ...item }));
  } catch (err) {
    console.error(`::warning::${feed.source}: ${err.message}`);
    return null; // keep previous items for this source
  }
}

async function translate(texts, apiKey, targetLang) {
  if (!texts.length) return [];
  const host = apiKey.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
  const res = await fetch(`https://${host}/v2/translate`, {
    method: 'POST',
    headers: {
      Authorization: `DeepL-Auth-Key ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: texts, source_lang: 'JA', target_lang: targetLang }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`DeepL HTTP ${res.status}`);
  const data = await res.json();
  return data.translations.map((t) => t.text);
}

async function main() {
  let previous = { fetched: null, items: [] };
  try {
    previous = JSON.parse(await readFile(OUT, 'utf8'));
  } catch {
    /* first run */
  }

  const results = await Promise.all(FEEDS.map(fetchFeed));
  const now = new Date().toISOString();
  const sources = {};
  const items = [];
  for (const [i, feed] of FEEDS.entries()) {
    const fetched = results[i];
    if (fetched) {
      items.push(...fetched);
      sources[feed.source] = now;
    } else {
      items.push(...previous.items.filter((item) => item.source === feed.source));
      sources[feed.source] = previous.sources?.[feed.source] ?? previous.fetched;
    }
  }

  // Reuse existing translations; translate only new titles.
  const targets = [
    { field: 'titleEn', deepl: 'EN' },
    { field: 'titleFr', deepl: 'FR' },
  ];
  for (const { field } of targets) {
    const known = new Map(
      previous.items.filter((i) => i[field]).map((i) => [`${i.source} ${i.title}`, i[field]]),
    );
    for (const item of items) {
      const hit = known.get(`${item.source} ${item.title}`);
      if (hit) item[field] = hit;
    }
  }

  const apiKey = process.env.DEEPL_API_KEY;
  if (apiKey) {
    for (const { field, deepl } of targets) {
      const pending = items.filter((i) => !i[field]);
      try {
        const translated = await translate(pending.map((i) => i.title), apiKey, deepl);
        pending.forEach((item, i) => {
          item[field] = translated[i];
        });
        console.log(`translated ${pending.length} new titles → ${deepl}`);
      } catch (err) {
        console.error(`[warn] ${deepl} translation skipped: ${err.message}`);
      }
    }
  }

  const out = { fetched: now, sources, items };
  await writeFile(OUT, JSON.stringify(out, null, 2) + '\n');
  console.log(`wrote ${items.length} items to ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
