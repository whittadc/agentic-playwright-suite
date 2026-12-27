import type { Locator, Page } from '@playwright/test';

export class CartPage {
  readonly items: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.items = page.getByTestId('inventory-item');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  item(name: string) {
    return this.items.filter({ hasText: name });
  }

  itemName(name: string) {
    return this.item(name).getByTestId('inventory-item-name');
  }

  itemPrice(name: string) {
    return this.item(name).getByTestId('inventory-item-price');
  }

  itemQuantity(name: string) {
    return this.item(name).getByTestId('item-quantity');
  }

  async removeItem(name: string) {
    await this.item(name).getByRole('button', { name: 'Remove' }).click();
  }
}
