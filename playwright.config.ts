import { defineConfig } from '@playwright/test';

/**
 * Two builds of the same site, served at the same time:
 *
 *   4321 — `dist`, whatever the release shape is (CI: no Measurement ID).
 *   4325 — `dist-analytics`, built with `G-1X77JJDQ9E` and the review flag, so
 *          the consent-gated integration can be exercised for real.
 *
 * All analytics requests are intercepted by the specs; nothing reaches Google.
 */
export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4321',
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
      args: ['--no-sandbox'],
    },
  },
  projects: [
    {
      name: 'site',
      testIgnore: /analytics-enabled\.spec\.ts/,
    },
    {
      name: 'analytics',
      testMatch: /analytics-enabled\.spec\.ts/,
      use: { baseURL: 'http://127.0.0.1:4325' },
    },
  ],
  webServer: [
    {
      command: 'npm run preview -- --host 127.0.0.1 --ignore-lock',
      port: 4321,
      reuseExistingServer: false,
    },
    {
      command:
        'npm run build:analytics && node scripts/serve-static.mjs dist-analytics 4325',
      port: 4325,
      reuseExistingServer: false,
      timeout: 240_000,
    },
  ],
});
