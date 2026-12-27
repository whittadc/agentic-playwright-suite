import { expect, test as base } from '@playwright/test';

// Written by tests/auth.setup.ts, which runs once before the UI projects.
export const savedSession = '.auth/standard-user.json';

// `page` arrives already logged in as the standard user, on the Products page.
export const test = base.extend({
  storageState: savedSession,
  page: async ({ page }, use) => {
    await page.goto('/inventory.html');
    await expect(
      page.getByTestId('title'),
      'Saved session was not accepted (expired or missing). Re-run so the setup project logs in again.',
    ).toHaveText('Products');
    await use(page);
  },
});

export { expect };
