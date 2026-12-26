# Matsumoto Now

Matsumoto's part of a public site in 13 languages. Some readers come during an
emergency and may read no Japanese: a wrong or outdated statement does harm.
`README.md` says what each file holds and which permissions are missing.

- The pages, checks and scripts are in the private repository `city-now`. Work from
  there: `npm run city ../matsumoto`, and follow its `CLAUDE.md`.
- This repository is public: never copy shared code into it.
- Every push to `main` deploys the site. GitHub Actions commits data there too:
  `git pull --rebase` before pushing.
- `.github/workflows/` and `.gitignore` come from the shared `template/`: change them
  there.
- The city's website may not be reused, except for the datasets its open-data catalogue
  names: for the rest, restate facts, copy nothing, and link the page.
- No flag switched on in `features.ts` without the permission recorded in `README.md`.
