import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { demoPassword, users } from '../fixtures/users';
import { LoginPage } from '../pages/login-page';

// LOGIN-06: every demo user and whether the site lets them in.
const demoUsers = [
  { username: users.standard, lockedOut: false },
  { username: users.problem, lockedOut: false },
  { username: users.performanceGlitch, lockedOut: false },
  { username: users.error, lockedOut: false },
  { username: users.visual, lockedOut: false },
  { username: users.lockedOut, lockedOut: true },
];

test.describe('Login', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('LOGIN-01: standard user reaches the Products page', { tag: '@smoke' }, async ({ page }) => {
    await loginPage.login(users.standard, demoPassword);

    await expect(page).toHaveURL('/inventory.html');
    await expect(page.getByTestId('title')).toHaveText('Products');
    await expect(page.getByTestId('inventory-item').first()).toBeVisible();
  });

  test('LOGIN-02: wrong password is rejected', async ({ page }) => {
    await loginPage.login(users.standard, `wrong-${randomUUID()}`);

    await expect(loginPage.errorMessage).toContainText(
      'Username and password do not match any user in this service',
    );
    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('LOGIN-03: locked-out user is rejected', async ({ page }) => {
    await loginPage.login(users.lockedOut, demoPassword);

    await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out.');
    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('LOGIN-04: username is required', async ({ page }) => {
    await loginPage.login('', demoPassword);

    await expect(loginPage.errorMessage).toContainText('Username is required');
    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('LOGIN-05: password is required', async ({ page }) => {
    await loginPage.login(users.standard, '');

    await expect(loginPage.errorMessage).toContainText('Password is required');
    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();
  });

  for (const { username, lockedOut } of demoUsers) {
    const outcome = lockedOut ? 'sees the locked-out error' : 'reaches Products';

    test(`LOGIN-06: ${username} ${outcome}`, async ({ page }) => {
      await loginPage.login(username, demoPassword);

      if (lockedOut) {
        await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out.');
        await expect(page).toHaveURL('/');
      } else {
        // performance_glitch_user is deliberately slow: the address and then the page can each
        // take longer than the default 5 seconds, so that user gets more time for both.
        const timeout = username === users.performanceGlitch ? 15_000 : undefined;
        await expect(page).toHaveURL('/inventory.html', { timeout });
        await expect(page.getByTestId('title')).toHaveText('Products', { timeout });
      }
    });
  }
});
