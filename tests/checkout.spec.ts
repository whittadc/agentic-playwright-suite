import { expect, test } from '../fixtures/logged-in';
import { CartPage } from '../pages/cart-page';
import { CheckoutPage } from '../pages/checkout-page';
import { InventoryPage } from '../pages/inventory-page';

// Made-up customer, unique for each run.
function newCustomer() {
  const id = Date.now().toString();
  return {
    firstName: `Test${id}`,
    lastName: `Shopper${id}`,
    postalCode: id.slice(-5),
  };
}

// Each test starts on the checkout details form with one product in the cart.
test.beforeEach(async ({ page }) => {
  const inventoryPage = new InventoryPage(page);
  await inventoryPage.addToCart('Sauce Labs Backpack');
  await inventoryPage.openCart();
  await new CartPage(page).checkoutButton.click();
});

test('CHECKOUT-01: complete an order', { tag: '@smoke' }, async ({ page }) => {
  const checkoutPage = new CheckoutPage(page);

  await checkoutPage.fillDetails(newCustomer());
  await checkoutPage.finishButton.click();

  await expect(checkoutPage.completeMessage).toHaveText('Thank you for your order!');
  await expect(new InventoryPage(page).cartBadge).toBeHidden();
});

test('CHECKOUT-02: first name is required', async ({ page }) => {
  const checkoutPage = new CheckoutPage(page);

  await checkoutPage.fillDetails({ ...newCustomer(), firstName: '' });

  await expect(checkoutPage.errorMessage).toContainText('First Name is required');
  await expect(page).toHaveURL('/checkout-step-one.html');
  await expect(checkoutPage.finishButton).toBeHidden();
});

test('CHECKOUT-03: postal code is required', async ({ page }) => {
  const checkoutPage = new CheckoutPage(page);

  await checkoutPage.fillDetails({ ...newCustomer(), postalCode: '' });

  await expect(checkoutPage.errorMessage).toContainText('Postal Code is required');
  await expect(page).toHaveURL('/checkout-step-one.html');
  await expect(checkoutPage.finishButton).toBeHidden();
});

test('CHECKOUT-04: last name is required', async ({ page }) => {
  const checkoutPage = new CheckoutPage(page);

  await checkoutPage.fillDetails({ ...newCustomer(), lastName: '' });

  await expect(checkoutPage.errorMessage).toContainText('Last Name is required');
  await expect(page).toHaveURL('/checkout-step-one.html');
  await expect(checkoutPage.finishButton).toBeHidden();
});
