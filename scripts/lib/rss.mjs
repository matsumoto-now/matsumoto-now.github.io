/** RSS parsing for scripts/fetch-city-data.mjs. */

export function decodeEntities(s) {
  return s
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
}

function tag(block, name) {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? decodeEntities(m[1]) : null;
}

/** Parse both RSS 1.0 (RDF, dc:date) and RSS 2.0 (pubDate) items.
 *
 *  A valid feed may be empty: the city's emergency feed usually is. Anything
 *  that is not a complete feed throws, as does a feed whose items cannot be
 *  read, because an empty list is shown to readers as "nothing announced". */
export function parseRss(xml) {
  if (!/<(rdf:RDF|rss)[\s>]/i.test(xml) || !/<\/(rdf:RDF|rss)>\s*$/i.test(xml)) {
    throw new Error('not a complete RSS feed');
  }
  const items = [];
  const blocks = [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)];
  for (const [block] of blocks) {
    const title = tag(block, 'title');
    const link = tag(block, 'link');
    const date = tag(block, 'dc:date') ?? tag(block, 'pubDate');
    if (!title || !link) continue;
    let iso = null;
    if (date) {
      const d = new Date(date);
      if (!Number.isNaN(d.getTime())) iso = d.toISOString();
    }
    items.push({ title, link, date: iso });
  }
  if (blocks.length && !items.length) throw new Error('feed has items but none could be read');
  return items;
}
