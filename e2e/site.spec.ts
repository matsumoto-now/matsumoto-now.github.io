import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { features } from '../src/features';

const PAGES = ['', 'weather', ...(features.alertsPage ? ['alerts'] : []), 'earthquakes', 'buses', 'shelters', 'garbage', 'safety', 'fire', 'medical', 'city-hall', 'residents', 'resources', 'about'];
const LANGS = ['de', 'en', 'es', 'fr', 'it', 'ja', 'ko', 'no', 'pt', 'th', 'tl', 'vi', 'zh'];
const HOUR = 3600 * 1000;

const open = async (page: Page, path: string) => {
  // the live sources are not under test, and may be down
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto(path, { waitUntil: 'networkidle' });
};
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const p of PAGES) {
  test(`${p || 'home'}: no script error, accessible`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await open(page, `/en/${p ? `${p}/` : ''}`);
    await expect(page.locator('h1').first()).toBeAttached();
    expect(errors).toEqual([]);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.html.slice(0, 160)).join(' | ')}`)).toEqual([]);
  });
}

for (const lang of LANGS) {
  test(`${lang}: fits a phone`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width: 375, height: 800 });
    for (const p of PAGES) {
      await open(page, `/${lang}/${p ? `${p}/` : ''}`);
      expect(await overflow(page), `/${lang}/${p}`).toBeLessThanOrEqual(0);
    }
  });
}

test.describe('city alerts', () => {
  test.skip(!features.alertsPage, 'the alerts page is off');
  const serve = (page: Page, body: object) => page.route('**/data/alerts.json', (r) => r.fulfill({ json: body }));
  const ago = (h: number) => new Date(Date.now() - h * HOUR).toISOString();

  test('a feed that is old says so, a fresh one does not', async ({ page }) => {
    await serve(page, { fetched: ago(1), sources: { emergency: ago(9), important: ago(1), news: ago(1), anshin: ago(1) }, items: [] });
    await open(page, '/en/alerts/');
    await expect(page.locator('[data-feed="emergency"] .stale-note a')).toHaveAttribute('href', /city\.matsumoto/);
    await expect(page.locator('.stale-note')).toHaveCount(1);
  });
  test('a feed never read is an error, not "nothing"', async ({ page }) => {
    await serve(page, { fetched: null, items: [] });
    await open(page, '/en/alerts/');
    await expect(page.locator('[data-feed="emergency"]')).not.toContainText('Nothing announced');
    await expect(page.locator('[data-feed="emergency"] button')).toBeVisible();
  });
});

test.describe('heat alert', () => {
  const jstDay = new Date(Date.now() + 9 * HOUR).toISOString().slice(0, 10);
  const heat = (today: number) => ({
    season: true, fetched: new Date().toISOString(), observed: [], forecast: [],
    current: { time: new Date(Date.now() - 5 * HOUR).toISOString(), wbgt: 31 },
    alert: { date: jstDay, today, tomorrow: 9, peakToday: 31, reportDate: null, reportTime: null },
  });
  test('outside issuing hours is unknown, and an old reading is not shown', async ({ page }) => {
    await page.route('**/data/heat.json', (r) => r.fulfill({ json: heat(9) }));
    await open(page, '/en/weather/');
    const card = page.locator('[data-widget="heat"]');
    await expect(card).toContainText('could not be confirmed');
    await expect(card).toContainText('too old to show');
  });
  test('an issued alert is shown', async ({ page }) => {
    await page.route('**/data/heat.json', (r) => r.fulfill({ json: heat(1) }));
    await open(page, '/en/weather/');
    await expect(page.locator('[data-widget="heat"]')).not.toContainText('could not be confirmed');
  });
});
