import type { Locator, Page } from '@playwright/test';

export class ProductsPage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchedProductsHeading: Locator;
  readonly productNames: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByRole('textbox', { name: 'Search Product' });
    // The button is an icon with no accessible name, so use its id.
    this.searchButton = page.locator('#submit_search');
    this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
    // Product cards have no role or data-qa. Each repeats its name in a hover
    // overlay, so target only the always-visible copy.
    this.productNames = page.locator('.features_items .productinfo p');
  }

  async goto() {
    await this.page.goto('/products');
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }
}
