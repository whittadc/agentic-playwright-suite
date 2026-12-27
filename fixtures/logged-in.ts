import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { demoPassword, users } from './users';

// `page` arrives already logged in as the standard user, on the Products page.
export const test = base.extend({
  page: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(users.standard, demoPassword);
    await page.waitForURL('/inventory.html');
    await use(page);
  },
});

export { expect } from '@playwright/test';
