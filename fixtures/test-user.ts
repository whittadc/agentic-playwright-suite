import { randomUUID } from 'node:crypto';
import { test as base, expect } from './ad-block';

export type TestUser = { name: string; email: string; password: string };

// Made-up data, different on every call, so parallel runs never collide.
export function newUser(): TestUser {
  const id = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  return { name: 'Test User', email: `pw-${id}@example.com`, password: randomUUID() };
}

// `testUser` is a registered account: created before the test, deleted after it.
export const test = base.extend<{ testUser: TestUser }>({
  testUser: async ({ request }, use) => {
    const user = newUser();

    const created = await request.post('/api/createAccount', {
      form: {
        ...user,
        title: 'Mr',
        birth_date: '1',
        birth_month: '1',
        birth_year: '1990',
        firstname: 'Test',
        lastname: 'User',
        company: 'Example Co',
        address1: '1 Example Street',
        address2: '',
        country: 'Canada',
        zipcode: 'A1A 1A1',
        state: 'Ontario',
        city: 'Toronto',
        mobile_number: '5550100',
      },
    });
    // The API answers HTTP 200 even on failure; the real status is in the body.
    expect(await created.json()).toMatchObject({ responseCode: 201 });

    await use(user);

    const deleted = await request.delete('/api/deleteAccount', {
      form: { email: user.email, password: user.password },
    });
    expect(await deleted.json()).toMatchObject({ responseCode: 200 });
  },
});

export { expect };
