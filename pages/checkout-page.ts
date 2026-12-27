import type { Locator, Page } from '@playwright/test';

export class CheckoutPage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly errorMessage: Locator;
  readonly completeMessage: Locator;
  readonly itemPrices: Locator;
  readonly itemTotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;

  constructor(page: Page) {
    this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
    this.postalCodeInput = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.errorMessage = page.getByTestId('error');
    this.completeMessage = page.getByTestId('complete-header');
    // Order overview.
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemTotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
  }

  // Fields left out of `details` stay empty.
  async fillDetails(details: { firstName?: string; lastName?: string; postalCode?: string }) {
    await this.fillField(this.firstNameInput, details.firstName ?? '');
    await this.fillField(this.lastNameInput, details.lastName ?? '');
    await this.fillField(this.postalCodeInput, details.postalCode ?? '');
    await this.continueButton.click();
  }

  // Just after the form appears, the site's side menu blurs whatever has focus. If that
  // happens while Playwright is filling a field, the text is dropped without an error
  // (seen on WebKit). It happens only once per visit, so one re-fill is enough.
  // This does not assert the value: error_user's Last Name field rejects typing (a site bug).
  private async fillField(field: Locator, value: string) {
    await field.fill(value);
    if ((await field.inputValue()) !== value) {
      await field.fill(value);
    }
  }
}
