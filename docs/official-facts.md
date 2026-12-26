# Keeping the official facts true

Instructions for the agent (or person) handling an issue labelled
`official-facts`. Hours, phones, fees and deadlines are typed by
hand, once, in `src/data/facts.json`; `.github/workflows/check-official-facts.yml` compares them with their
sources each week and opens the issue. To start an agent:

> Read docs/official-facts.md and handle issue #N.

## Where things are

| What | File |
|---|---|
| Every value, its official page, the wording found there | `src/data/facts.json` |
| How a value is written in each language | `src/i18n/facts.ts` |
| Place names, opening days, links | `src/pages/[lang]/*.astro` |
| City hall and the 20 branches, date of the last check | `src/lib/city-offices.ts` |
| Sentences, in 13 languages, with `{entry.name}` where a value goes | `src/i18n/locales/*.ts` |

## What to do

1. Open every page the issue lists and read it whole, notices at the top and
   bottom included. Search results and memory are not sources.
2. For each item decide: the fact changed, or only the wording did.
   - Value changed: correct `values` and `expect` in `facts.json`; every page and
     language follows. Never type the value in a sentence. Then search the
     locales for `{entry.` and read each sentence again in full.
   - Rule changed (who, which day, what to bring): correct the sentence in
     **all 13** locales.
   - Only the wording changed: update `expect` in `facts.json`.
   - A new notice affects readers (suspension, closure): add a note, and an
     `expect` entry for the notice, so its removal is reported too.
   - Page moved: find the new address from the site's own menu and update the
     link and `facts.json`.
   - Could not be read, or unclear: leave the fact alone and say so in the pull
     request. Never guess.
3. Complete re-read (April and October): do this for every page in
   `facts.json` and every link on the `city-hall` and `residents` pages. Also re-read what the
   script cannot see: the Multicultural Plaza timetable (an image), which
   consulates cover Nagano, and the PDFs.
4. Move `FACTS_CHECKED` only after a complete re-read. A partial correction does
   not make the other facts fresh: for a page re-read on its own, add
   `"checked": "YYYY-MM-DD"` to its entries, so its update is not reported again. More than six months after that date, every
   card tells readers to confirm on the official page.
5. Check: `node scripts/check-official-facts.mjs` reports nothing changed
   (it needs `pdftotext`, from poppler), `npm test`, `npm run check:locales` and `npm run build` pass.
6. Open a pull request that closes the issue, with a table: fact, old value, new
   value, official link, sentence quoted from the page. A person validates and
   merges it; never merge it yourself.
