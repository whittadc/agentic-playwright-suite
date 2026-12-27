import { test, expect, newUser } from '../fixtures/test-user';
import { LoginPage } from '../pages/login-page';

test('LOGIN-01: valid email and password logs the user in', async ({ page, testUser }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();

  await loginPage.login(testUser.email, testUser.password);

  await expect(loginPage.loggedInAs).toHaveText(`Logged in as ${testUser.name}`);
});

test('LOGIN-02: wrong password for a registered email is rejected', async ({ page, testUser }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();

  await loginPage.login(testUser.email, `${testUser.password}-wrong`);

  await expect(loginPage.errorMessage).toBeVisible();
  await expect(loginPage.signupLoginLink).toBeVisible();
  await expect(loginPage.logoutLink).toBeHidden();
});

test('LOGIN-03: unregistered email is rejected', async ({ page }) => {
  const unregistered = newUser();
  const loginPage = new LoginPage(page);
  await loginPage.goto();

  await loginPage.login(unregistered.email, unregistered.password);

  await expect(loginPage.errorMessage).toBeVisible();
  await expect(loginPage.signupLoginLink).toBeVisible();
  await expect(loginPage.logoutLink).toBeHidden();
});
