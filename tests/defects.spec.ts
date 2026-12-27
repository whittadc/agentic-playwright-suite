import { expect, test } from '@playwright/test';
import { demoPassword, users } from '../fixtures/users';
import { CartPage } from '../pages/cart-page';
import { CheckoutPage } from '../pages/checkout-page';
import { InventoryPage } from '../pages/inventory-page';
import { LoginPage } from '../pages/login-page';

// Known bugs in the site's faulty users. Each test asserts the correct behaviour.
// test.fail() is called after the setup checks, so a setup problem still fails the run.

test('DEFECT-01: problem_user sees a different image for each product', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  await loginPage.goto();
  await loginPage.login(users.problem, demoPassword);
  await expect(page).toHaveURL('/inventory.html');
  await expect(inventoryPage.productImages).toHaveCount(6);
  const sources = await inventoryPage.productImages.evaluateAll((images) =>
    images.map((image) => image.getAttribute('src')),
  );
  for (const src of sources) expect(src).toBeTruthy();

  // Bug: problem_user gets the same placeholder image for every product.
  test.fail();
  expect(new Set(sources).size).toBe(sources.length);
});

test('DEFECT-02: error_user can complete a checkout', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);
  const id = Date.now().toString();

  await loginPage.goto();
  await loginPage.login(users.error, demoPassword);
  await expect(page).toHaveURL('/inventory.html');
  await inventoryPage.addToCart('Sauce Labs Backpack');
  await expect(inventoryPage.cartBadge).toHaveText('1');
  await inventoryPage.openCart();
  await cartPage.checkoutButton.click();
  await checkoutPage.fillDetails({
    firstName: `Test${id}`,
    lastName: `Shopper${id}`,
    postalCode: id.slice(-5),
  });
  await expect(page).toHaveURL('/checkout-step-two.html');
  await checkoutPage.finishButton.click();

  // Bug: the Finish button does nothing for error_user, so the order is never placed.
  test.fail();
  await expect(checkoutPage.completeMessage).toHaveText('Thank you for your order!');
});
