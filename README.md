# Playwright portfolio project

An end-to-end test suite for the public demo shop
[automationexercise.com](https://automationexercise.com), written in
**Playwright with TypeScript**. It is a small proof of concept: four features,
nine test cases, page objects, shared fixtures and a CI workflow.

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
- **script-writer** writes the page object and spec for one feature and runs it once.
- **validator** starts fresh, without the writer's reasoning, and passes a
  feature only if:
  - every case has a test whose title starts with its ID
  - each test asserts a real outcome
  - the suite passes 3 repeats with no retries
  - locators prefer `getByRole`, `getByLabel` or `data-qa`
  - there are no sleeps, skips, secrets or leftover accounts
  - every test fails when its expected result is deliberately broken
- After 2 rejections a case is marked blocked. None needed to be.
- A human reviewed the setup and the pilot feature (Login) before the rest went ahead.

## What is tested

| Feature | Cases |
|---------|-------|
| Login | LOGIN-01 valid login · LOGIN-02 wrong password · LOGIN-03 unregistered email |
| Signup | SIGNUP-01 new user registers · SIGNUP-02 email already registered |
| Product search | SEARCH-01 matching term · SEARCH-02 nonsense term |
| Cart | CART-01 add a product · CART-02 remove it, cart is empty |

Full cases, expected results and status are in [docs/test-plan.md](docs/test-plan.md).

## Project layout

```
pages/      page objects (locators and actions)
tests/      one spec per feature
fixtures/   ad-block.ts: blocks ad and tracker hosts
            test-user.ts: creates a unique user through the site's API before a test, deletes it after
docs/       test-plan.md and run-log.md
.github/workflows/playwright.yml   runs the suite on every push and pull request
scripts/check-site.mjs             checks the site is reachable before CI runs the tests
```

All test data is made up, and every email is unique per run. Any account a
test creates is deleted before the test ends.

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

From [docs/run-log.md](docs/run-log.md):

| Measure | Result |
|---------|--------|
| Cases planned | 9 |
| Cases passed | 9 |
| Cases blocked | 0 |
| First-pass approval | 2 of 4 features (Login, Cart), or 5 of 9 cases |
| Rejections | 2 (Signup and Search, one each, both fixed on the second try) |
| Full suite | 9/9 passed in about 11 s locally and 17 s in GitHub Actions, no retries |

**Why the two rejections happened**
- **Signup:** SIGNUP-01 failed 2 times in 18 repeat runs, both caused by the demo site under load. One run got a "queue full" page. In the other, the delete API returned HTML instead of JSON, which broke cleanup. The fixtures now retry until the API sends JSON, name the email if cleanup fails, and require a confirmed delete. A heading locator also moved from `getByText` to `getByRole`.
- **Search:** the search box used `getByPlaceholder` where `getByRole` finds the same element.

**Flaky tests:** SIGNUP-01, as above, caused by the site rather than the test.
The API calls now retry. A "queue full" page during a browser step can still
cause a rare failure.

**CI:** the suite runs on GitHub's own runners on every push and pull
request, and can be rerun from the Actions tab. The demo site sits behind
Cloudflare and often blocks those shared runner addresses (HTTP 403): in the
first four runs only one got through, and it passed 9/9 in about 17 s, so a
red run here usually means the site refused the runner, not that a test broke.
The workflow first runs `scripts/check-site.mjs`, which stops the job with a
clear message if the site is refusing the runner. A block that starts mid-run
still shows up as test timeouts. A self-hosted runner would avoid the block,
but GitHub advises against them on public repos, so CI stays on GitHub's runners.

**Findings about the site**
- Searching "dress" also lists products whose names do not contain the word, probably because search matches categories.
- SEARCH-01 therefore searches "jeans". Its rule that every result name must match was kept.

**Manual interventions**
- The human approved the setup (stage 0) and the Login pilot (stage 1).
- The project's agent definitions did not load because the session was opened in the parent folder. General-purpose agents on the same model were given the same instructions word for word.
- One cleanup failure before the fix may have left a single made-up `@example.com` account on the site. Its email was not logged, so it could not be removed.

## What phase 2 would add

- A `@smoke` tag with a fast smoke job in CI
- Field validation tests (required fields, formats)
- Integration flows, such as signup through checkout
- API tests against the site's published [API list](https://automationexercise.com/api_list)
- Cross-browser runs (Firefox, WebKit) and richer reporting
