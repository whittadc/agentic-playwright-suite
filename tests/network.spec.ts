import { expect, test } from '@playwright/test';
import { savedSession } from '../fixtures/logged-in';
import { InventoryPage } from '../pages/inventory-page';

// Starts logged in, but uses the plain Playwright test: the images have to be
// blocked before the Products page is first opened.
test.use({ storageState: savedSession });

test('NET-01 Products still works when every product image fails to load', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);
  const blocked: string[] = [];
  // The product photos are the .jpg files under /assets/.
  await page.route('**/assets/*.jpg', async (route) => {
    blocked.push(route.request().url());
    await route.abort();
  });

  await page.goto('/inventory.html');

  await expect(inventoryPage.productNames).toHaveText(Array(6).fill(/\S/));
  await expect(inventoryPage.productPrices).toHaveText(Array(6).fill(/^\$\d+\.\d{2}$/));
  // Proves the failure really happened, so the test cannot pass with images loading.
  await expect.poll(() => blocked.length, 'no product image request was blocked').toBeGreaterThan(0);

  await inventoryPage.addToCart('Sauce Labs Backpack');
  await expect(inventoryPage.cartBadge).toHaveText('1');
});
