import { test as base, expect, newUser, type TestUser } from '../fixtures/test-user';
import { SignupPage } from '../pages/signup-page';

// `unregisteredUser` is unused data for the UI to register. Whatever happens in
// the test, the account is deleted afterwards. The test sets `created` once the
// site confirms the registration.
const test = base.extend<{ unregisteredUser: TestUser & { created: boolean } }>({
  unregisteredUser: async ({ request }, use) => {
    const user = { ...newUser(), created: false };

    await use(user);

    // Under load the site can answer with an HTML page, so retry until it sends JSON.
    let responseCode: number | undefined;
    await expect(async () => {
      const response = await request.delete('/api/deleteAccount', {
        form: { email: user.email, password: user.password },
      });
      ({ responseCode } = await response.json());
    }, `no JSON from deleteAccount, ${user.email} may be left on the site`).toPass({ timeout: 20_000 });

    // 404 (no such account) is only fine if registration never succeeded.
    const allowed = user.created ? [200] : [200, 404];
    expect(allowed, `deleting ${user.email} returned ${responseCode}`).toContain(responseCode);
  },
});

test('SIGNUP-01: new user can register with a unique email', async ({ page, unregisteredUser }) => {
  const signupPage = new SignupPage(page);
  await signupPage.goto();

  await signupPage.startSignup(unregisteredUser.name, unregisteredUser.email);
  await signupPage.createAccount(unregisteredUser.password, {
    firstName: 'Test',
    lastName: 'User',
    address: '1 Example Street',
    country: 'Canada',
    state: 'Ontario',
    city: 'Toronto',
    zipcode: 'A1A 1A1',
    mobileNumber: '5550100',
  });

  await expect(signupPage.accountCreatedHeading).toHaveText('Account Created!');
  unregisteredUser.created = true;
  await signupPage.continueButton.click();
  await expect(signupPage.loggedInAs).toHaveText(`Logged in as ${unregisteredUser.name}`);
});

test('SIGNUP-02: signup with a registered email is rejected', async ({ page, testUser }) => {
  const signupPage = new SignupPage(page);
  await signupPage.goto();

  await signupPage.startSignup(testUser.name, testUser.email);

  await expect(signupPage.emailExistsError).toBeVisible();
  // The account details form never opens, so no account can be created.
  await expect(signupPage.accountInfoHeading).toBeHidden();
});
