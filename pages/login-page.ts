import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  // Header items show whether a user is logged in.
  readonly loggedInAs: Locator;
  readonly signupLoginLink: Locator;
  readonly logoutLink: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.locator('[data-qa="login-email"]');
    this.passwordInput = page.locator('[data-qa="login-password"]');
    this.loginButton = page.locator('[data-qa="login-button"]');
    this.errorMessage = page.getByText('Your email or password is incorrect!');

    const header = page.getByRole('banner');
    this.loggedInAs = header.getByText('Logged in as');
    this.signupLoginLink = header.getByRole('link', { name: 'Signup / Login' });
    this.logoutLink = header.getByRole('link', { name: 'Logout' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
