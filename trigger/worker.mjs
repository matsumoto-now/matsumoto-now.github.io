/** Cloudflare Worker that starts the "Fetch city data" workflow on time.
 *  GitHub's own schedule drops most runs. Setup: trigger/README.md */

const DISPATCH_URL = 'https://api.github.com/repos/matsumoto-now/matsumoto-now.github.io/actions/workflows/fetch-data.yml/dispatches';

export default {
  async scheduled(_event, env) {
    const res = await fetch(DISPATCH_URL, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: 'application/vnd.github+json',
        'content-type': 'application/json',
        'user-agent': 'matsumoto-now-trigger',
      },
      body: JSON.stringify({ ref: 'main' }),
    });
    // Throwing marks the run as failed in the Cloudflare dashboard.
    if (!res.ok) throw new Error(`GitHub answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  },
};
