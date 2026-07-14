import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Configuration for Automation Anywhere Assignment.
 *
 * - UI tests (Use Case 1) run in Chromium with a visible browser.
 * - API tests (Use Case 2) do not need a browser.
 *
 * Usage:
 *   Run all tests:       npx playwright test
 *   Run UI tests only:   npx playwright test tests/ui/
 *   Run API tests only:  npx playwright test tests/api/
 */
export default defineConfig({
  testDir: './tests',

  /* Run tests sequentially within each file (important for stateful flows) */
  fullyParallel: false,

  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,

  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,

  /* Single worker to ensure test order is preserved */
  workers: 1,

  /* Reporter — generates an HTML report */
  reporter: [['html', { open: 'never' }], ['list']],

  /* Global test timeout — 120 seconds per test (AA CE SPA is slow) */
  timeout: 120_000,

  /* Shared settings for all tests */
  use: {
    /* Maximum time each action (click, fill, etc.) can take */
    actionTimeout: 30_000,

    /* Collect trace on first retry for debugging */
    trace: 'on-first-retry',

    /* Take screenshot on failure */
    screenshot: 'only-on-failure'
  },

  /* Configure projects for UI and API tests */
  projects: [
  {
    name: 'UI Tests - Chromium',
    testDir: './tests/ui',
    use: {
      ...devices['Desktop Chrome'],
      channel: 'chrome', // Use real Google Chrome to prevent blank pages / bot detection
      headless: false,
      viewport: { width: 1920, height: 1080 },
      launchOptions: {
        slowMo: 500 // Slow down actions for visibility
      }
    }
  },
  {
    name: 'API Tests',
    testDir: './tests/api',
    use: {
      /* API tests don't need a browser */
      extraHTTPHeaders: {
        'Accept': 'application/json'
      }
    }
  }]

});