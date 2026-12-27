import AxeBuilder from '@axe-core/playwright';
import { test as anonymous, type Page } from '@playwright/test';
import { expect, test } from '../fixtures/logged-in';
import { LoginPage } from '../pages/login-page';

// Runs axe with the WCAG 2 A and AA rules and returns one readable line for
// each critical or serious violation, so a failure says what to fix.
async function seriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return violations
    .filter(({ impact }) => impact === 'critical' || impact === 'serious')
    .map(({ id, impact, nodes }) => `${id} (${impact}): ${nodes.length} element(s)`);
}

// Uses the plain Playwright test, so this page is never logged in.
anonymous('A11Y-01 the login page has no critical or serious violations', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await expect(loginPage.loginButton).toBeVisible();

  expect(await seriousViolations(page)).toEqual([]);
});

// The logged-in fixture has already opened the Products page.
test('A11Y-02 the Products page has no critical or serious violations', async ({ page }) => {
  expect(await seriousViolations(page)).toEqual([]);
});
