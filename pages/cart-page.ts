import type { Locator, Page } from '@playwright/test';

export class CartPage {
  // The first product card on the products page.
  private readonly firstProduct: Locator;
  private readonly addedDialog: Locator;
  // One row per product in the cart. The site gives the cells no roles or data-qa.
  readonly rows: Locator;
  readonly productName: Locator;
  readonly productPrice: Locator;
  readonly productQuantity: Locator;
  readonly emptyMessage: Locator;
  private readonly removeButton: Locator;

  constructor(private readonly page: Page) {
    this.firstProduct = page.locator('.product-image-wrapper').first();
    this.addedDialog = page.locator('#cartModal');
    this.rows = page.locator('#cart_info_table tbody tr');
    this.productName = this.rows.locator('.cart_description').getByRole('link');
    this.productPrice = this.rows.locator('.cart_price');
    this.productQuantity = this.rows.locator('.cart_quantity');
    this.emptyMessage = page.getByText('Cart is empty!');
    this.removeButton = this.rows.locator('.cart_quantity_delete');
  }

  /** Adds the first listed product and returns its name and price as listed. */
  async addFirstProduct() {
    await this.page.goto('/products');
    const info = this.firstProduct.locator('.productinfo');
    const name = await info.locator('p').innerText();
    const price = await info.getByRole('heading').innerText();

    // Hovering slides an overlay over the card, so click the button on the overlay.
    await this.firstProduct.hover();
    await this.firstProduct.locator('.product-overlay').getByText('Add to cart').click();

    return { name, price };
  }

  async openCartFromDialog() {
    await this.addedDialog.getByRole('link', { name: 'View Cart' }).click();
  }

  async removeProduct() {
    await this.removeButton.click();
  }
}
