# Agentic Playwright test suite

[![Playwright tests](https://github.com/whittadc/agentic-playwright-suite/actions/workflows/playwright.yml/badge.svg)](https://github.com/whittadc/agentic-playwright-suite/actions/workflows/playwright.yml)
**[Latest test report](https://whittadc.github.io/agentic-playwright-suite/)**: every result from the last run on main, with traces, browsable without installing anything.

An end-to-end test suite built, checked and maintained by an **AI agent
workflow**, written in **Playwright with TypeScript**. It tests the demo shop
[Swag Labs](https://www.saucedemo.com) in four browsers and the practice API
[restful-booker](https://restful-booker.herokuapp.com).

It started as a small proof of concept and has grown toward what a real suite
considers: happy paths and negative paths, edge cases, known defects, API
contracts, accessibility, network failures, cross-browser runs, and, above all,
**keeping up with maintenance**: when the site changes, agents find and repair
broken locators, and a validator and a human check every repair.

## At a glance

| | |
|---|---|
| Test cases | 34 (26 UI, 8 API), all passing; 2 of them document known site bugs |
| Tests per run | 137: 32 UI tests on each of Chromium, Firefox, WebKit and a mobile viewport, 8 API tests, 1 login setup |
| CI | type check and smoke test first, then 5 jobs in parallel (one per browser, plus API), one merged HTML report published to GitHub Pages |
| Agent workflow | orchestrator, script-writer, validator, healer |
| Validator verdicts | 1 rejection in 34 cases, fixed on the second review |

## How it is built and maintained

```mermaid
flowchart LR
    T[Manual tester] -->|"New test case" issue| O
    H[Human reviewer] -->|approves| O[Orchestrator<br/>Claude Opus]
    O -->|case ID + files| W[script-writer<br/>Claude Sonnet]
    W --> V[validator<br/>Claude Sonnet, fresh context]
    V -->|REJECT + reasons| W
    V -->|PASS| O
    CI[CI fails after a site change] --> HL[healer<br/>Claude Sonnet]
    HL -->|locator fix| V
    O -->|commit, test plan, run log| R[(Git repo)]
```

- **Orchestrator** plans, gives each agent only the case IDs and files it
  needs, records every verdict in [docs/run-log.md](docs/run-log.md) and
  commits. It does not write test code.
- **script-writer** confirms messages and test IDs on the live site, then writes
  the page object and spec for one feature.
- **validator** starts fresh, without the writer's reasoning, and passes a
  feature only if every case has a test titled with its ID, each test asserts a
  real outcome, it passes 3 repeats with no retries, locators prefer
  `getByRole`, `getByLabel` or `getByTestId`, there are no sleeps, skips or
  secrets, and **every assertion fails when its expected result is
  deliberately broken**. After 2 rejections a case is marked blocked.
- **healer** ([.claude/agents/healer.md](.claude/agents/healer.md)) repairs
  tests when the site's markup changes. See *Maintenance* below.

The rules every agent follows are in [CLAUDE.md](CLAUDE.md).

## Maintenance: when the site changes

Most test maintenance is locators that stop matching after a site update. The
suite handles that in three layers, none of them silent:

1. **Self-reporting fallback locators.** Key elements have a main locator and
   a backup ([pages/locators.ts](pages/locators.ts)). If the main one stops
   matching, the test continues with the backup **and records a
   `locator-fallback` warning** in the report naming the locator that broke.
   Silent fallbacks are banned: they can let a test pass on the wrong element.
   HEAL-01/02 prove the warning is raised and that a double failure names both
   locators.
2. **A healer agent with guardrails.** It is based on Playwright's own
   test-healer agent (`npx playwright init-agents`), but that stock agent may
   change expected values and mark failing tests `test.fixme()`, which can hide
   a real bug. This healer may change **locators only**. A page that *behaves*
   differently is reported as a possible bug, never patched. Every repair goes
   to the validator, then to a human.
3. **A drift drill** that shows it working. See
   [docs/maintenance.md](docs/maintenance.md).

**Drift drill result.** On a separate branch, four locators were renamed as
if the site had shipped a redesign, and one expected message was changed as a
trap. Chromium went from 32 passing to 12 passing, 20 failing. The healer, told
only that CI was red, fixed all four locators in `pages/` (31 passing), and
**refused to "fix" the changed message**, reporting it as a possible bug for a
human. It also found a real flaky test on WebKit: the site's sidebar menu
clears keyboard focus just after the checkout form loads, so a typed first name
was occasionally lost (3 in 105 runs). That fix went through the normal
writer-and-validator loop: 0 failures in 420 runs after it. The healer's
four-line repair is shown in [docs/maintenance.md](docs/maintenance.md#the-healers-repair).

## Adding tests from manual testing

New cases come from manual testing. A tester files a **New test case** issue
(steps, data, an expected result specific enough to assert); the orchestrator
gives it an ID and a test-plan row; script-writer and validator automate and
check it; the commit closes the issue. The full path is in
[docs/adding-tests.md](docs/adding-tests.md).

**Worked example.** [Issue #1](https://github.com/whittadc/agentic-playwright-suite/issues/1)
was filed with the template as a manual tester would: add three products,
remove one on the Products page, check the badge and the cart. It became
CART-03; script-writer added a `removeFromCart` action and the test;
the validator passed it on first review after 11 deliberate breaks all failed;
the commit that added it closed the issue.

## What is tested

| Area | Cases |
|------|-------|
| Login | LOGIN-01 valid user · LOGIN-02 wrong password · LOGIN-03 locked-out user · LOGIN-04 empty username · LOGIN-05 empty password · LOGIN-06 every demo user, data-driven |
| Cart | CART-01 add a product, listed with name, price, quantity · CART-02 remove it, cart empty · CART-03 add three, remove one on Products: badge and cart agree (from manual testing, issue #1) |
| Checkout | CHECKOUT-01 complete an order · CHECKOUT-02/03/04 first name, postal code, last name required · CHECKOUT-05 item total and tax add up to the cent · CHECKOUT-06 accents, apostrophes and 100-character names |
| Session | SESSION-01 logout returns to login and blocks the shop · SESSION-02 the shop refuses a visitor not logged in |
| Sorting | SORT-01 price low to high · SORT-02 name Z to A (each first checks the default order differs) |
| Resilience | NET-01 every product image fails to load; the shop still lists products and takes orders |
| Accessibility | A11Y-01/02 axe scan of login and Products (WCAG 2 A and AA): no critical or serious violations |
| Maintenance | HEAL-01 a renamed button is found by its backup and reported · HEAL-02 both gone, the error names both |
| Known defects | DEFECT-01 `problem_user` sees one placeholder image for every product · DEFECT-02 `error_user` cannot finish a checkout |
| API | API-01 token · API-02 wrong password refused · API-03 create and read back · API-04 update with token · API-05 update without token refused, unchanged · API-06 delete, then 404 · API-07 response contract (fields and types) · API-08 search by name |

All cases, expected results and status: [docs/test-plan.md](docs/test-plan.md).

**Known defects.** Swag Labs ships deliberately faulty users. These tests
assert the *correct* behaviour and are marked `test.fail()`, so they pass while
the bug exists and turn red if it is fixed. `test.fail()` is called only after
the setup steps are checked, so a setup problem still fails the run.

**API.** Playwright's `request` fixture, in its own `api` project with no
browser. restful-booker's data is shared, so each test creates its own uniquely
named booking and a fixture deletes it afterwards (a failed cleanup fails the
test). The tests assert what the API really does, quirks included: a wrong
password answers 200 with "Bad credentials", a delete answers 201.

**Accessibility.** The scans fail on critical or serious WCAG 2 A/AA
violations, and list each one. axe also flags colour contrast on Products as
needing manual review; an automated pass is not proof of full accessibility.

**Cross-browser.** Every UI test runs on Chromium, Firefox, WebKit (Safari's
engine) and a Pixel 7 viewport. A `setup` project logs in once and saves the
session for tests that start logged in; the login tests still use the real form.

## Why these two sites

The suite first targeted automationexercise.com, which sits behind Cloudflare
and refused many of GitHub's cloud runners (HTTP 403). A one-off probe loaded
candidate sites twice from 6 GitHub runners:

| Site | Reached from GitHub's runners |
|------|-------------------------------|
| saucedemo.com (Swag Labs) | 12 / 12 |
| restful-booker API | 12 / 12 |
| demoqa.com | 12 / 12 |
| automationintesting.online | 12 / 12 |
| automationexercise.com (first target) | 8 / 12 |
| practicesoftwaretesting.com | 0 / 12 (Cloudflare challenge) |

CI checks both sites are reachable before testing
([scripts/check-site.mjs](scripts/check-site.mjs)).

## Project layout

```
pages/      page objects; locators.ts holds the self-reporting fallback helper
tests/      one spec per feature; tests/api/ for the API; auth.setup.ts logs in once
fixtures/   demo users, the logged-in page, API token and self-cleaning booking
docs/       test-plan.md, run-log.md, adding-tests.md, maintenance.md
.claude/agents/   script-writer, validator, healer
.github/    CI workflow and the "New test case" issue template
```

## Install and run

Requires Node.js 20 or later.

```bash
npm ci
npx playwright install chromium firefox webkit
npm test                                   # everything
npm run test:smoke                         # the @smoke set
npx playwright test --project=firefox      # one browser
npx playwright test --project=api          # just the API
npm run typecheck                          # TypeScript check
npm run report                             # open the last HTML report
```

## Results and history

From [docs/run-log.md](docs/run-log.md):

| Measure | Result |
|---------|--------|
| Cases | 34 planned, 34 passed, 0 blocked |
| First-pass approval | 33 of 34 cases |
| Rejections | 1: LOGIN-06 failed 5 of 8 on WebKit, because `performance_glitch_user` renders slowly after the URL changes and the longer wait covered only the URL check. Fixed and passed on the second review |
| Flaky tests | One found and fixed: on WebKit the checkout form occasionally lost typed text (3 in 105 runs) because the site blurs the focused field as the page loads; 0 in 420 runs after the fix. Locally, Firefox occasionally timed out while several agents ran suites at once; reruns passed |
| CI | Every run on main green since the move to Swag Labs (runs 8 to 17). The full pipeline (type check, smoke, 5 parallel jobs, merged report, publish) takes about 3 minutes; the latest report shows 140 of 140 passed (137 tests plus the login setup in each extra browser job) |
| Manual interventions | human approvals at each stage, the move to Swag Labs, and enabling GitHub Pages |

**How it grew.** First four features and ten cases; then negative cases,
sorting, known defects, a smoke job and the API tests; then cross-browser,
edge cases, accessibility, network failure, session reuse, the maintenance
layers, the intake process, a type check and the published report. The suite
was first built against automationexercise.com (9 cases, 2 rejections fixed);
that history is in the retired section of the run log.

**Notes.** The project's agent definitions did not load in the session that
built it, so general-purpose agents on the same model were given the same
instructions word for word. Session reuse removes repeated UI logins but gives
no measurable speed-up on this site, whose login takes under a second.

## What could come next

- Visual comparison tests (screenshots per browser)
- Run the healer automatically on a failed CI run and open a pull request
- Performance budgets for page load

## Licence

MIT, see [LICENSE](LICENSE).
