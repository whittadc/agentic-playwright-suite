import type { Locator, Page } from '@playwright/test';
import { withFallback } from './locators';

export class LoginPage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.getByRole('textbox', { name: 'Username' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorMessage = page.getByTestId('error');
  }

  async goto() {
    await this.page.goto('/');
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await (await this.resolveLoginButton()).click();
  }

  // The login button, or its test ID backup if the button's name changes.
  resolveLoginButton(options?: { timeout?: number }) {
    const backup = this.page.getByTestId('login-button');
    return withFallback(this.loginButton, backup, 'Login button', options);
  }
}
