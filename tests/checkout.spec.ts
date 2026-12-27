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

test.describe('order maths', () => {
  // Adds two more products to the one added above, then returns to the form.
  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory.html');
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.addToCart('Sauce Labs Bike Light');
    await inventoryPage.addToCart('Sauce Labs Bolt T-Shirt');
    await inventoryPage.openCart();
    await new CartPage(page).checkoutButton.click();
  });

  // Reads the amount from text such as "Tax: $4.48" as whole cents,
  // which avoids floating-point error when adding.
  function toCents(text: string) {
    return Math.round(Number(text.split('$')[1]) * 100);
  }

  test('CHECKOUT-05: overview totals add up to the cent', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.fillDetails(newCustomer());
    await expect(checkoutPage.itemPrices).toHaveCount(3);

    const prices = (await checkoutPage.itemPrices.allInnerTexts()).map(toCents);
    const itemTotal = toCents(await checkoutPage.itemTotal.innerText());
    const tax = toCents(await checkoutPage.tax.innerText());
    const total = toCents(await checkoutPage.total.innerText());

    expect(itemTotal).toBe(prices.reduce((sum, price) => sum + price, 0));
    expect(total).toBe(itemTotal + tax);
  });
});

const unusualNames = [
  {
    description: 'accents, apostrophes and hyphens',
    firstName: 'Zoë-Anne',
    lastName: "O'Brien-Núñez",
  },
  {
    description: '100-character names',
    firstName: 'Zoe'.padEnd(100, 'a'),
    lastName: 'Brien'.padEnd(100, 'n'),
  },
];

for (const { description, firstName, lastName } of unusualNames) {
  test(`CHECKOUT-06: ${description} are accepted`, async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.fillDetails({ ...newCustomer(), firstName, lastName });

    await expect(page).toHaveURL('/checkout-step-two.html');
    await expect(checkoutPage.finishButton).toBeVisible();
  });
}
