import type { Locator, Page } from '@playwright/test';

export type AccountDetails = {
  firstName: string;
  lastName: string;
  address: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
};

export class SignupPage {
  // Step 1: the "New User Signup!" form on /login.
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly signupButton: Locator;
  readonly emailExistsError: Locator;
  // Step 2: the account details form.
  readonly accountInfoHeading: Locator;
  // Step 3: confirmation and header.
  readonly accountCreatedHeading: Locator;
  readonly continueButton: Locator;
  readonly loggedInAs: Locator;

  constructor(private readonly page: Page) {
    this.nameInput = page.locator('[data-qa="signup-name"]');
    this.emailInput = page.locator('[data-qa="signup-email"]');
    this.signupButton = page.locator('[data-qa="signup-button"]');
    this.emailExistsError = page.getByText('Email Address already exist!');
    this.accountInfoHeading = page.getByRole('heading', { name: 'Enter Account Information' });
    this.accountCreatedHeading = page.locator('[data-qa="account-created"]');
    this.continueButton = page.locator('[data-qa="continue-button"]');
    this.loggedInAs = page.getByRole('banner').getByText('Logged in as');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async startSignup(name: string, email: string) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.signupButton.click();
  }

  async createAccount(password: string, details: AccountDetails) {
    await this.page.getByRole('radio', { name: 'Mr.' }).check();
    await this.page.locator('[data-qa="password"]').fill(password);
    await this.page.locator('[data-qa="days"]').selectOption('1');
    await this.page.locator('[data-qa="months"]').selectOption('1');
    await this.page.locator('[data-qa="years"]').selectOption('1990');
    await this.page.locator('[data-qa="first_name"]').fill(details.firstName);
    await this.page.locator('[data-qa="last_name"]').fill(details.lastName);
    await this.page.locator('[data-qa="address"]').fill(details.address);
    await this.page.locator('[data-qa="country"]').selectOption(details.country);
    await this.page.locator('[data-qa="state"]').fill(details.state);
    await this.page.locator('[data-qa="city"]').fill(details.city);
    await this.page.locator('[data-qa="zipcode"]').fill(details.zipcode);
    await this.page.locator('[data-qa="mobile_number"]').fill(details.mobileNumber);
    await this.page.locator('[data-qa="create-account"]').click();
  }
}
