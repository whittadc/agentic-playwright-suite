import { defineConfig, devices } from '@playwright/test';

// Settings shared by every UI project (Swag Labs).
const ui = {
  baseURL: 'https://www.saucedemo.com',
  // saucedemo marks elements with data-test, so getByTestId reads that.
  testIdAttribute: 'data-test',
};
// UI projects skip the API specs and the one-off setup file.
const uiTests = { testIgnore: ['api/**', '**/*.setup.ts'], dependencies: ['setup'] };

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['list'], ['blob']] : 'list',
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      // Logs in once and saves the session for tests that start logged in.
      name: 'setup',
      testMatch: '**/*.setup.ts',
      use: { ...devices['Desktop Chrome'], ...ui },
    },
    { name: 'chromium', ...uiTests, use: { ...devices['Desktop Chrome'], ...ui } },
    { name: 'firefox', ...uiTests, use: { ...devices['Desktop Firefox'], ...ui } },
    { name: 'webkit', ...uiTests, use: { ...devices['Desktop Safari'], ...ui } },
    { name: 'mobile-chrome', ...uiTests, use: { ...devices['Pixel 7'], ...ui } },
    {
      // API tests against restful-booker. No browser is started.
      name: 'api',
      testMatch: 'api/**/*.spec.ts',
      use: {
        baseURL: 'https://restful-booker.herokuapp.com',
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
