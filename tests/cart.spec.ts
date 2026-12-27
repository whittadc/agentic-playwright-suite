import { test, expect } from '../fixtures/ad-block';
import { CartPage } from '../pages/cart-page';

test('CART-01: added product shows in the cart with name, price and quantity 1', async ({ page }) => {
  const cartPage = new CartPage(page);
  const product = await cartPage.addFirstProduct();

  await cartPage.openCartFromDialog();

  await expect(cartPage.rows).toHaveCount(1);
  await expect(cartPage.productName).toHaveText(product.name);
  await expect(cartPage.productPrice).toHaveText(product.price);
  await expect(cartPage.productQuantity).toHaveText('1');
});

test('CART-02: removing the only product empties the cart', async ({ page }) => {
  const cartPage = new CartPage(page);
  await cartPage.addFirstProduct();
  await cartPage.openCartFromDialog();
  await expect(cartPage.rows).toHaveCount(1);

  await cartPage.removeProduct();

  await expect(cartPage.rows).toHaveCount(0);
  await expect(cartPage.emptyMessage).toBeVisible();
});
