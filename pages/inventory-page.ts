import type { Locator, Page } from '@playwright/test';
import { withFallback } from './locators';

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

  // The product's one cart button, whichever way it currently reads. The image and
  // title links also have the button role, so match on the name.
  cartButton(name: string) {
    return this.product(name).getByRole('button', { name: /^(Add to cart|Remove)$/ });
  }

  async addToCart(name: string) {
    const main = this.product(name).getByRole('button', { name: 'Add to cart' });
    // The site's test IDs are the product name in lower case, with dashes for spaces.
    const slug = name.toLowerCase().replaceAll(' ', '-');
    const backup = this.product(name).getByTestId(`add-to-cart-${slug}`);
    await (await withFallback(main, backup, `Add to cart (${name})`)).click();
  }

  async removeFromCart(name: string) {
    await this.product(name).getByRole('button', { name: 'Remove' }).click();
  }

  async sortBy(option: 'Price (low to high)' | 'Name (Z to A)') {
    await this.sortDropdown.selectOption({ label: option });
  }

  async openCart() {
    // Backup is the link's CSS class: it has no accessible name to use instead.
    const backup = this.page.locator('.shopping_cart_link');
    await (await withFallback(this.cartLink, backup, 'Cart link')).click();
  }
}
