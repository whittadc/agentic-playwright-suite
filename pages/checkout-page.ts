import type { Locator, Page } from '@playwright/test';

export class CheckoutPage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly errorMessage: Locator;
  readonly completeMessage: Locator;

  constructor(page: Page) {
    this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
    this.postalCodeInput = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.errorMessage = page.getByTestId('error');
    this.completeMessage = page.getByTestId('complete-header');
  }

  // Fields left out of `details` stay empty.
  async fillDetails(details: { firstName?: string; lastName?: string; postalCode?: string }) {
    await this.firstNameInput.fill(details.firstName ?? '');
    await this.lastNameInput.fill(details.lastName ?? '');
    await this.postalCodeInput.fill(details.postalCode ?? '');
    await this.continueButton.click();
  }
}
