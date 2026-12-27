import { expect, test } from '../fixtures/logged-in';
import { InventoryPage } from '../pages/inventory-page';

const toNumber = (price: string) => Number(price.replace('$', ''));

test.describe('Sorting', () => {
  test('SORT-01: sorting by price, low to high, lists the cheapest first', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await expect(inventoryPage.productPrices).not.toHaveCount(0);
    const defaultPrices = await inventoryPage.productPrices.allInnerTexts();
    const ascending = [...defaultPrices].sort((a, b) => toNumber(a) - toNumber(b));
    // The default order must differ, or the check below would pass without sorting.
    expect(defaultPrices).not.toEqual(ascending);

    await inventoryPage.sortBy('Price (low to high)');

    await expect(inventoryPage.productPrices).toHaveText(ascending);
  });

  test('SORT-02: sorting by name, Z to A, lists names in reverse order', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    await expect(inventoryPage.productNames).not.toHaveCount(0);
    const defaultNames = await inventoryPage.productNames.allInnerTexts();
    const descending = [...defaultNames].sort().reverse();
    // The default order must differ, or the check below would pass without sorting.
    expect(defaultNames).not.toEqual(descending);

    await inventoryPage.sortBy('Name (Z to A)');

    await expect(inventoryPage.productNames).toHaveText(descending);
  });
});
