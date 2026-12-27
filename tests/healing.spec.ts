import { expect, test } from '@playwright/test';
import { demoPassword, users } from '../fixtures/users';
import { LoginPage } from '../pages/login-page';

// These tests edit the live page in the browser to simulate a site change.
test.describe('Self-reporting fallback locators', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
    // Rename the button, so the main locator (role button "Login") no longer matches.
    await page.getByTestId('login-button').evaluate((button) => button.setAttribute('aria-label', 'Sign in'));
  });

  test('HEAL-01: a renamed button is found by its backup and reported', async ({ page }) => {
    await loginPage.login(users.standard, demoPassword);

    await expect(page).toHaveURL('/inventory.html');
    await expect(page.getByTestId('title')).toHaveText('Products');
    expect(test.info().annotations).toContainEqual(
      expect.objectContaining({
        type: 'locator-fallback',
        description: expect.stringContaining(
          "main locator getByRole('button', { name: 'Login' }) matched nothing",
        ),
      }),
    );
  });

  test('HEAL-02: when the backup is gone too, the error names both locators', async ({ page }) => {
    await page.getByTestId('login-button').evaluate((button) => button.removeAttribute('data-test'));

    await expect(loginPage.resolveLoginButton({ timeout: 1_000 })).rejects.toThrow(
      /neither main locator getByRole\('button', \{ name: 'Login' \}\) nor backup locator getByTestId\('login-button'\)/,
    );
  });
});
