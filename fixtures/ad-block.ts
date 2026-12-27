import { test as base, expect } from '@playwright/test';

// Ad and tracking hosts that the demo site loads. Blocking them keeps
// pop-up ads and iframes from covering elements and slowing tests down.
const BLOCKED_HOSTS = [
  'googlesyndication.com',
  'doubleclick.net',
  'googleadservices.com',
  'adservice.google.com',
  'google-analytics.com',
  'googletagmanager.com',
  'fundingchoicesmessages.google.com',
  'amazon-adsystem.com',
  'adnxs.com',
];

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('**/*', (route) => {
      const host = new URL(route.request().url()).hostname;
      const blocked = BLOCKED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
      return blocked ? route.abort() : route.continue();
    });
    await use(page);
  },
});

export { expect };
