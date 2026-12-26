#!/usr/bin/env node
/** Every internal link, image, script and #anchor of the built site must exist.
 *  Run after `npm run build`. External links are not checked here. */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const base = (process.env.BASE_PATH ?? '/').replace(/\/?$/, '/');
const pages = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
const idsOf = new Map();
const ids = (file) => {
  if (!idsOf.has(file)) idsOf.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idsOf.get(file);
};

const broken = new Set();
let checked = 0;
for (const page of pages) {
  const html = readFileSync(path.join(dist, page), 'utf8');
  const here = new URL(base + page.replace(/index\.html$/, ''), 'http://site.invalid');
  for (const [, raw] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(raw.replace(/&amp;|&#38;/g, '&'), here);
    if (url.origin !== here.origin) continue;
    checked++;
    let file = path.join(dist, decodeURIComponent(url.pathname).slice(base.length - 1));
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    const anchor = decodeURIComponent(url.hash.slice(1));
    if (!url.pathname.startsWith(base) || !existsSync(file)) broken.add(`${page} → ${raw}`);
    else if (anchor && file.endsWith('.html') && !ids(file).has(anchor)) broken.add(`${page} → ${raw} (no such anchor)`);
  }
}
for (const b of broken) console.error(`✗ ${b}`);
console.log(`${checked} internal links on ${pages.length} pages, ${broken.size} broken`);
process.exit(broken.size || !checked ? 1 : 0);
