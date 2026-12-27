import { randomUUID } from 'node:crypto';
import type { APIResponse } from '@playwright/test';
import { test as base, expect } from './ad-block';

export type TestUser = { name: string; email: string; password: string };

// Made-up data, different on every call, so parallel runs never collide.
export function newUser(): TestUser {
  const id = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  return { name: 'Test User', email: `pw-${id}@example.com`, password: randomUUID() };
}

// Under load the site can answer with an HTML page, so retry until it sends JSON.
async function readJson(send: () => Promise<APIResponse>, email: string) {
  let body: { responseCode?: number } = {};
  await expect(async () => {
    body = await (await send()).json();
  }, `no JSON from the account API for ${email}`).toPass({ timeout: 20_000 });
  return body;
}

// `testUser` is a registered account: created before the test, deleted after it.
export const test = base.extend<{ testUser: TestUser }>({
  testUser: async ({ request }, use) => {
    const user = newUser();
    const deleteUser = () =>
      request.delete('/api/deleteAccount', {
        form: { email: user.email, password: user.password },
      });

    const createUser = () =>
      request.post('/api/createAccount', {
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
    const created = await readJson(createUser, user.email);
    // A create whose reply was lost makes the retry fail, so remove that account first.
    if (created.responseCode !== 201) await readJson(deleteUser, user.email);
    expect(created, `creating ${user.email}`).toMatchObject({ responseCode: 201 });

    await use(user);

    const deleted = await readJson(deleteUser, user.email);
    expect(deleted, `deleting ${user.email}`).toMatchObject({ responseCode: 200 });
  },
});

export { expect };
