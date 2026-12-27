import { test, expect } from '../fixtures/ad-block';
import { ProductsPage } from '../pages/products-page';

test('SEARCH-01: searching a matching term lists only matching products', async ({ page }) => {
  const productsPage = new ProductsPage(page);
  const term = 'jeans';

  await productsPage.goto();
  await productsPage.search(term);

  await expect(productsPage.searchedProductsHeading).toBeVisible();
  // Make sure something is listed, so the loop below cannot pass on an empty list.
  await expect(productsPage.productNames.first()).toBeVisible();
  for (const name of await productsPage.productNames.all()) {
    await expect(name).toContainText(term, { ignoreCase: true });
  }
});

test('SEARCH-02: searching a nonsense term lists no products', async ({ page }) => {
  const productsPage = new ProductsPage(page);

  await productsPage.goto();
  await productsPage.search(`nonsense${Date.now()}`);

  await expect(productsPage.searchedProductsHeading).toBeVisible();
  await expect(productsPage.productNames).toHaveCount(0);
});
