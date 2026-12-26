# Matsumoto Now

Public site for people living in Matsumoto, in 13 languages. Some of them read it
during an emergency, and may read no Japanese: a wrong or outdated statement does
harm. `README.md` is the design reference; read the section you are touching.

## Commands

- `npm run dev`, `npm run build`
- Before every push: `npm run check && npm run check:locales && npm test && npm run lint && npm run build`
- After a change to pages or styles: also `npm run check:links` and `npm run test:e2e` (both read `dist/`)

`package.json` pins `@astrojs/language-server`: 2.17.4 crashes `npm run check`. Drop the pin once a later version passes.

## Git

- Work on `main`; branches only for parallel work. Every push to `main` deploys the public site.
- GitHub Actions commits data to `main` too: `git pull --rebase` before pushing.
- `.envrc` stays out of commits.

## Data

- `public/data/` is written by `scripts/fetch-*.mjs`. Do not edit it by hand.
- A failed fetch or parse must never look like good news. "Nothing announced" is only for a feed that was read; anything else is an error, "unknown", or a dated warning.
- A parser throws on unexpected input. It does not guess, and does not replace good data with empty data (`scripts/lib/guard.mjs`).
- Parsers live in `scripts/lib/` and are tested on trimmed real files in `tests/fixtures/`.
- No new source, and no flag switched on in `src/features.ts`, without the permission recorded in the README. The workflows grep that file for the literal `name: true`.

## Content

- Every interface string goes into all 13 files of `src/i18n/locales/`.
- Hours, addresses, phone numbers and procedures come from an official page. Values live once, in `src/data/facts.json`; locales and pages name them (`{nightClinic.hours}`), never retype them. Follow `docs/official-facts.md`; move `FACTS_CHECKED` only after re-reading all of them.
- The privacy text must match what the browser stores. If that changes, update it in every language, and `TERMS_REVISED`.
- Dates and times are Japanese time: `jstParts` or `timeZone: 'Asia/Tokyo'`, never the reader's own zone.
- Links use `localePath` / `withBase`. Fetched text goes in through `textContent` or `escapeHtml`.
