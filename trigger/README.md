# Half-hourly trigger

GitHub starts scheduled workflows late or not at all, so a Cloudflare Worker
(free plan) starts `fetch-data.yml` every 30 minutes. GitHub's schedule stays as
a fallback: if the Worker stops, the site only goes back to slower updates.

## Setup

1. On GitHub, with an account that can write to this repository, create a
   fine-grained token: resource owner `matsumoto-now`, only this repository,
   permission **Actions: Read and write**. Nothing else.
2. From this folder:

   ```bash
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put GITHUB_TOKEN   # paste the token when asked
   ```

3. After the next :00 or :30, `Fetch city data` shows a run started by
   `workflow_dispatch`.

## When the token expires

Create a new one and run `npx wrangler secret put GITHUB_TOKEN` again. The token
lives only in Cloudflare; never commit it.

To stop the trigger: `npx wrangler delete`.
