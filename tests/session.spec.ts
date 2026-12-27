import { test as anonymous } from '@playwright/test';
import { expect, test } from '../fixtures/logged-in';
import { LoginPage } from '../pages/login-page';
import { Menu } from '../pages/menu';

const refusedMessage = "You can only access '/inventory.html' when you are logged in.";

test('SESSION-01 logging out returns to login and blocks the Products page', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await new Menu(page).logout();

  await expect(page).toHaveURL('/');
  await expect(loginPage.loginButton).toBeVisible();

  await page.goto('/inventory.html');

  await expect(loginPage.errorMessage).toContainText(refusedMessage);
  await expect(loginPage.loginButton).toBeVisible();
});

// Uses the plain Playwright test, so this page is never logged in.
anonymous('SESSION-02 opening the Products page without logging in is refused', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await page.goto('/inventory.html');

  await expect(loginPage.errorMessage).toContainText(refusedMessage);
  await expect(loginPage.loginButton).toBeVisible();
  await expect(page).toHaveURL('/');
});
