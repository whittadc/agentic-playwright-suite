# Agentic Playwright portfolio project

An end-to-end test suite for the demo shop [Swag Labs](https://www.saucedemo.com),
plus API tests for the practice API [restful-booker](https://restful-booker.herokuapp.com),
written in **Playwright with TypeScript**. It is a small proof of concept:
23 test cases (17 UI, 6 API), page objects, a shared logged-in fixture, a
smoke set, tests that document two known bugs, and a two-stage CI workflow on
GitHub Actions.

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
| Login | LOGIN-01 valid user reaches Products · LOGIN-02 wrong password · LOGIN-03 locked-out user · LOGIN-04 empty username · LOGIN-05 empty password |
| Cart | CART-01 add a product, it is listed with name, price and quantity · CART-02 remove it, cart is empty |
| Checkout | CHECKOUT-01 complete an order · CHECKOUT-02 first name required · CHECKOUT-03 postal code required · CHECKOUT-04 last name required |
| Session | SESSION-01 logout returns to login and blocks the shop · SESSION-02 the shop refuses a visitor who is not logged in |
| Sorting | SORT-01 price low to high · SORT-02 name Z to A (each first checks the default order differs) |
| API (restful-booker) | API-01 sign-in returns a token · API-02 wrong password is refused · API-03 create a booking and read it back · API-04 update it with a token · API-05 update without a token is refused, booking unchanged · API-06 delete it, then it is gone (404) |
| Known defects | DEFECT-01 `problem_user` sees one placeholder image for every product · DEFECT-02 `error_user` cannot finish a checkout |

**Smoke set:** LOGIN-01, CART-01 and CHECKOUT-01 are tagged `@smoke`. In CI a
fast smoke job runs them first, and the full suite runs only if they pass.

**API tests:** they use Playwright's `request` fixture in a separate `api`
project that starts no browser. restful-booker's data is shared by everyone, so
each test creates its own uniquely named booking and a fixture deletes it
afterwards (a failed cleanup fails the test). The tests assert what the API
really does, quirks included: a wrong password answers 200 with
"Bad credentials" rather than 401, and a delete answers 201. Before adding it,
a throwaway probe from 6 GitHub runners reached it 12 times out of 12.

**Known defects:** Swag Labs ships deliberately faulty users. These two tests
assert the *correct* behaviour and are marked with Playwright's `test.fail()`,
so they pass while the bug exists and turn red if it is ever fixed. That way the
suite records real bugs without going red. `test.fail()` is called only after the
setup steps are checked, so a broken login or a wrong locator still fails the
run rather than passing as "the bug". The list reporter shows these two with an
`x`, but counts them as passed.

Full cases, expected results and status are in [docs/test-plan.md](docs/test-plan.md).

## Project layout

```
pages/      page objects: login, inventory, cart, checkout, menu
tests/      one spec per feature; tests/api/ for the API tests
fixtures/   users.ts: the site's public demo users
            logged-in.ts: a page already logged in as the standard user
            (users.ts also holds the faulty problem_user and error_user)
            api.ts: API demo admin, a token, and a self-cleaning booking
scripts/    check-site.mjs: CI checks both sites are reachable before testing
docs/       test-plan.md and run-log.md
.github/workflows/playwright.yml   smoke job, then the full suite; on every push,
                                   pull request, and on demand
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
npm run test:smoke       # just the @smoke set
npm run test:headed      # watch it in a browser
npx playwright test tests/login.spec.ts   # one feature
npx playwright test --project=api         # just the API tests
```

## Results

From [docs/run-log.md](docs/run-log.md), for the Swag Labs suite:

| Measure | Result |
|---------|--------|
| Cases planned | 23 (10 in phase 1; 7 UI and 6 API in phase 2) |
| Cases passed | 23 (including 2 known-defect tests that pass while the bug exists) |
| Cases blocked | 0 |
| First-pass approval | 9 of 9 features, 23 of 23 cases |
| Rejections | 0 |
| Full suite | 23/23 in about 10 s locally |
| CI on GitHub Actions | Every run green since the move (runs 8-14). Latest, run 14: site check reached both sites, smoke 3/3, then full 23/23 (UI and API) |

**Validator notes:** in SESSION-01, flipping one "login button is visible"
check to "hidden" sometimes still passed, because the URL changes a moment
before the login form renders. The validator showed the real assertion is not
hollow: breaking it in other ways, or removing the logout step, fails the test.
For DEFECT-01 the validator found that reading the wrong image attribute would
still look like the bug, so a check that every image has a real source was added
before `test.fail()`.

**Manual interventions**
- The human approved the setup and the Login pilot, and chose to move sites
  after the CI problem.
- The project's agent definitions did not load because the session was opened
  in the parent folder. General-purpose agents on the same model were given the
  same instructions word for word.

**First version (automationexercise.com):** 9 of 9 cases passed locally, with
2 rejections fixed on the second review (a cleanup that broke when the site was
under load, and two locator choices). See the retired section of the run log.

## Phase 2 and what could come next

Phase 2 added the negative cases, sorting, the known-defect tests, the API
tests and the smoke job above, using the same writer and validator loop. Still to come:

- Cross-browser runs (Firefox, WebKit) and richer reporting
