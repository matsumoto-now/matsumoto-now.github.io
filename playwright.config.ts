import { defineConfig } from '@playwright/test';

/** Runs against the built site: `npm run build` first. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4329' },
  webServer: {
    // --ignore-lock keeps it in the foreground when an AI agent runs the tests
    command: 'npx astro preview --host 127.0.0.1 --port 4329 --ignore-lock',
    url: 'http://127.0.0.1:4329/en/',
    reuseExistingServer: false,
  },
});
