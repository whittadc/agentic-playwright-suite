import { expect, test } from '../fixtures/logged-in';
import { CartPage } from '../pages/cart-page';
import { InventoryPage } from '../pages/inventory-page';

const product = 'Sauce Labs Backpack';

test.describe('Cart', () => {
  test('CART-01: added product is listed in the cart', { tag: '@smoke' }, async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const price = await inventoryPage.productPrice(product).innerText();

    await inventoryPage.addToCart(product);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await inventoryPage.openCart();

    await expect(page).toHaveURL('/cart.html');
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemName(product)).toHaveText(product);
    await expect(cartPage.itemPrice(product)).toHaveText(price);
    await expect(cartPage.itemQuantity(product)).toHaveText('1');
  });

  test('CART-02: removing the only product empties the cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    await inventoryPage.addToCart(product);
    await inventoryPage.openCart();
    // Confirm the product is there first, so the empty cart below means something.
    await expect(cartPage.item(product)).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await cartPage.removeItem(product);

    await expect(cartPage.items).toHaveCount(0);
    await expect(inventoryPage.cartBadge).toBeHidden();
  });
});
