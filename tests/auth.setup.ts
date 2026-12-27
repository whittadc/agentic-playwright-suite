import { expect, test as setup } from '@playwright/test';
import { savedSession } from '../fixtures/logged-in';
import { demoPassword, users } from '../fixtures/users';
import { LoginPage } from '../pages/login-page';

setup('log in as standard_user and save the session', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(users.standard, demoPassword);

  await expect(page).toHaveURL('/inventory.html');
  await expect(page.getByTestId('title')).toHaveText('Products');

  await page.context().storageState({ path: savedSession });
});
