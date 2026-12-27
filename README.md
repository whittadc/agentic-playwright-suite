# Agentic Playwright portfolio project

An end-to-end test suite for the demo shop [Swag Labs](https://www.saucedemo.com),
written in **Playwright with TypeScript**. It is a small proof of concept:
four features, ten test cases, page objects, a shared logged-in fixture and a
CI workflow on GitHub Actions.

The suite was built with an **AI agent workflow**: one agent planned and
reviewed, one wrote the tests, and a separate agent checked them before
anything was committed.

## How it was built

```mermaid
flowchart LR
    H[Human reviewer] -->|approves stages| O[Orchestrator<br/>Claude Opus]
    O -->|feature + case IDs| W[script-writer<br/>Claude Sonnet]
    W -->|tests + page objects| V[validator<br/>Claude Sonnet, fresh context]
    V -->|PASS| O
    V -->|REJECT + reasons| W
    O -->|commit, test plan, run log| R[(Git repo)]
```

- **Orchestrator** plans the stages, gives each agent only the case IDs and
  file paths it needs, records every verdict in `docs/run-log.md` and makes one
  commit per feature. It does not write test code.
- **script-writer** writes the page object and spec for one feature, checks the
  expected messages on the live site and runs the spec once.
- **validator** starts fresh, without the writer's reasoning, and passes a
  feature only if:
  - every case has a test whose title starts with its ID
  - each test asserts a real outcome
  - the spec passes 3 repeats with no retries
  - locators prefer `getByRole`, `getByLabel` or `getByTestId`
  - there are no sleeps, skips or real secrets
  - every assertion fails when its expected result is deliberately broken
- After 2 rejections a case is marked blocked. None needed to be.
- A human reviewed the setup and the pilot feature (Login) before the rest went ahead.

## Why Swag Labs

The suite first targeted automationexercise.com. All its tests passed
locally, but that site sits behind Cloudflare and refuses many of GitHub's
cloud runners (HTTP 403), so only 3 of 6 CI runs there went green. A
throwaway probe then loaded each candidate site twice from 6 GitHub runners:

| Site | Loaded from GitHub's runners |
|------|------------------------------|
| saucedemo.com (Swag Labs) | 12 / 12 |
| demoqa.com | 12 / 12 |
| automationintesting.online | 12 / 12 |
| automationexercise.com (first target) | 8 / 12 |
| practicesoftwaretesting.com | 0 / 12 (Cloudflare challenge every time) |

The suite moved to Swag Labs and was rebuilt with the same agent workflow.
The first version, its results and the probe are kept in git history and in
[docs/run-log.md](docs/run-log.md).

## What is tested

| Feature | Cases |
|---------|-------|
| Login | LOGIN-01 valid user reaches Products · LOGIN-02 wrong password · LOGIN-03 locked-out user |
| Cart | CART-01 add a product, it is listed with name, price and quantity · CART-02 remove it, cart is empty |
| Checkout | CHECKOUT-01 complete an order · CHECKOUT-02 first name required · CHECKOUT-03 postal code required |
| Session | SESSION-01 logout returns to login and blocks the shop · SESSION-02 the shop refuses a visitor who is not logged in |

Full cases, expected results and status are in [docs/test-plan.md](docs/test-plan.md).

## Project layout

```
pages/      page objects: login, inventory, cart, checkout, menu
tests/      one spec per feature
fixtures/   users.ts: the site's public demo users
            logged-in.ts: a page already logged in as the standard user
scripts/    check-site.mjs: CI checks the site is reachable before testing
docs/       test-plan.md and run-log.md
.github/workflows/playwright.yml   runs on every push and pull request, and on demand
```

Swag Labs has no server-side accounts: its demo users and shared password are
printed on its login page, and cart state lives in the browser. Each test runs
in its own browser context, so nothing needs cleaning up on the site.

## Install and run

Requires Node.js 20 or later.

```bash
npm ci
npx playwright install chromium
npm test                 # run the suite
npm run test:headed      # watch it in a browser
npx playwright test tests/login.spec.ts   # one feature
```

## Results

From [docs/run-log.md](docs/run-log.md), for the Swag Labs suite:

| Measure | Result |
|---------|--------|
| Cases planned | 10 |
| Cases passed | 10 |
| Cases blocked | 0 |
| First-pass approval | 4 of 4 features, 10 of 10 cases |
| Rejections | 0 |
| Full suite | 10/10 in about 3 s locally |
| CI on GitHub Actions | 3 of 3 runs green (one on push, two started by hand), about 1 min each |

**Validator notes:** in SESSION-01, flipping one "login button is visible"
check to "hidden" sometimes still passed, because the URL changes a moment
before the login form renders. The validator showed the real assertion is not
hollow: breaking it in other ways, or removing the logout step, fails the test.

**Manual interventions**
- The human approved the setup and the Login pilot, and chose to move sites
  after the CI problem.
- The project's agent definitions did not load because the session was opened
  in the parent folder. General-purpose agents on the same model were given the
  same instructions word for word.

**First version (automationexercise.com):** 9 of 9 cases passed locally, with
2 rejections fixed on the second review (a cleanup that broke when the site was
under load, and two locator choices). See the retired section of the run log.

## What phase 2 would add

- A `@smoke` tag with a fast smoke job in CI
- Product sorting tests
- The site's deliberately faulty users (`problem_user`, `error_user`)
- Cross-browser runs (Firefox, WebKit) and richer reporting
- API tests against a separate practice API, since Swag Labs has none
