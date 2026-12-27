import type { Locator, Page } from '@playwright/test';

export class InventoryPage {
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly sortDropdown: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly productImages: Locator;

  constructor(private readonly page: Page) {
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.productNames = page.getByTestId('inventory-item-name');
    this.productPrices = page.getByTestId('inventory-item-price');
    this.productImages = page.getByTestId('inventory-item').getByRole('img');
  }

  product(name: string) {
    return this.page.getByTestId('inventory-item').filter({ hasText: name });
  }

  productPrice(name: string) {
    return this.product(name).getByTestId('inventory-item-price');
  }

  async addToCart(name: string) {
    await this.product(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async sortBy(option: 'Price (low to high)' | 'Name (Z to A)') {
    await this.sortDropdown.selectOption({ label: option });
  }

  async openCart() {
    await this.cartLink.click();
  }
}
