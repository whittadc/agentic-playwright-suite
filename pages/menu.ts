import type { Locator, Page } from '@playwright/test';

export class Menu {
  readonly openButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.openButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
  }

  async logout() {
    await this.openButton.click();
    await this.logoutLink.click();
  }
}
