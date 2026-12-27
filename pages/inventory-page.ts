import type { Locator, Page } from '@playwright/test';

export class InventoryPage {
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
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

  async openCart() {
    await this.cartLink.click();
  }
}
