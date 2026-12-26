#!/usr/bin/env node
/**
 * Are the hand-typed facts of the site still on the official pages they came
 * from?
 *
 * src/data/facts.json, which the site itself reads, ties each fact to its page and to the exact
 * wording found there. This script fetches each page and reports:
 *
 *   changed      the wording is gone, or the page is (404/410)
 *   updated      the wording is there but the page's 更新日 is later than
 *                FACTS_CHECKED (or the entry's own "checked" date), so a new
 *                notice may contradict us
 *   unreadable   the site did not answer; says nothing about the fact
 *
 * It never edits the site: see docs/official-facts.md for what to do next.
 *
 * Run: node scripts/check-official-facts.mjs [--report FILE] [--full]
 *   --report  write the Markdown report to FILE, only if there is one to make
 *   --full    always report, asking for every page to be re-read
 */

import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const args = process.argv.slice(2);
const full = args.includes('--full');
const reportFile = args.includes('--report') ? args[args.indexOf('--report') + 1] : null;

const facts = Object.values(JSON.parse(await readFile(new URL('../src/data/facts.json', import.meta.url), 'utf8')));
const source = await readFile(new URL('../src/lib/city-offices.ts', import.meta.url), 'utf8');
const checked = source.match(/FACTS_CHECKED = new Date\('(\d{4}-\d{2}-\d{2})/)?.[1];
if (!checked) throw new Error('FACTS_CHECKED not found in src/lib/city-offices.ts');

/** Full-width and half-width forms, dashes and spacing vary between edits that
 *  change nothing for the reader, so compare without them. */
const normalise = (s) =>
  s.normalize('NFKC').replace(/[〜～]/g, '~').replace(/[‐‑–−]/g, '-').replace(/[\s\p{Cf}]+/gu, '');

const toText = (html) =>
  normalise(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&'),
  );

async function load(url) {
  let reason = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { 'user-agent': 'Mozilla/5.0' } });
      if (res.status === 404 || res.status === 410) return { gone: `HTTP ${res.status}` };
      if (res.ok) {
        const bytes = await res.arrayBuffer();
        if (url.endsWith('.pdf')) {
          return { text: normalise(execFileSync('pdftotext', ['-', '-'], { input: Buffer.from(bytes), encoding: 'utf8' })) };
        }
        const head = new TextDecoder('latin1').decode(bytes.slice(0, 2048));
        const charset = (res.headers.get('content-type') + head).match(/charset=["']?([\w-]+)/i)?.[1] ?? 'utf-8';
        return { text: toText(new TextDecoder(charset).decode(bytes)) };
      }
      reason = `HTTP ${res.status}`;
    } catch (e) {
      reason = e.cause?.code ?? e.name;
    }
    if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 2000));
  }
  return { unreadable: reason };
}

const urls = [...new Set(facts.map((f) => f.url))];
const pages = new Map(await Promise.all(urls.map(async (u) => [u, await load(u)])));

const changed = [];
const unreadable = [];
for (const f of facts) {
  const page = pages.get(f.url);
  if (page.unreadable) {
    unreadable.push(`- [ ] ${f.fact} — ${page.unreadable} — ${f.url}`);
    continue;
  }
  const missing = page.gone ? f.expect : f.expect.filter((s) => !page.text.includes(normalise(s)));
  if (!missing.length) continue;
  const why = page.gone ? `page gone (${page.gone})` : 'no longer on the page';
  changed.push(`- [ ] **${f.fact}** (\`${f.page}\` page) — ${why}: ${missing.map((s) => `「${s}」`).join(' ')}\n  ${f.url}`);
}

const updated = [];
for (const [url, page] of pages) {
  const m = page.text?.match(/更新日:(\d{4})年(\d{1,2})月(\d{1,2})日/);
  if (!m) continue;
  const date = `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  // an entry re-read on its own carries its own date
  const read = facts.filter((f) => f.url === url).map((f) => f.checked ?? checked).sort()[0];
  if (date > checked && date > read) updated.push(`- [ ] updated ${date} — ${url}`);
}

const section = (title, lines) => (lines.length ? [`### ${title}`, '', ...lines, ''] : []);
const report = [
  `Facts last checked: **${checked}**. Follow \`docs/official-facts.md\` to handle this issue.`,
  '',
  ...section('Changed: probably wrong on our site', changed),
  ...section('Page updated since the last check: re-read for new notices', updated),
  ...section('Could not be read: open by hand', unreadable),
  ...(full ? section('Complete re-read due: every page', urls.map((u) => `- [ ] ${u}`)) : []),
].join('\n');

console.log(report);
console.log(`${facts.length} facts, ${changed.length} changed, ${updated.length} pages updated, ${unreadable.length} unreadable`);
if (reportFile && (full || changed.length || updated.length || unreadable.length)) await writeFile(reportFile, report);
