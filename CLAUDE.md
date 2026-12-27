# Playwright portfolio project

A proof of concept: an AI-built Playwright test suite for a public demo site,
made to show on a resume. Keep it small, clean and easy to explain.
It is not meant to cover the whole site.

Site under test: https://www.saucedemo.com (Swag Labs)
Stack: Playwright with TypeScript

The project first targeted automationexercise.com. That site blocks GitHub's
cloud runners some of the time, so CI could not stay green. A probe from
GitHub's runners found saucedemo reachable every time, so the suite moved
there. docs/run-log.md keeps the history of both.

## Phase 1 scope (now)
Four features, each with 2-3 cases: at least one happy path and one negative path.
About 10-12 cases in total. Do not add more without asking (phase 2 below was asked for).
- Login: valid user reaches Products; wrong password; locked-out user
- Cart: add a product and see it in the cart; remove it and the cart is empty
- Checkout: complete an order; missing first name; missing postal code
- Session: logout returns to login; opening the shop without logging in is refused

## Phase 2 (now, approved by the human)
Commit locally only; nothing is pushed until the human has reviewed it.
- More negative cases: LOGIN-04 empty username, LOGIN-05 empty password,
  CHECKOUT-04 empty last name
- Sorting: SORT-01 price low to high, SORT-02 name Z to A
- Known defects: DEFECT-01 problem_user, DEFECT-02 error_user. These document
  real bugs in the site's deliberately faulty users. They assert the correct
  behaviour and are marked with Playwright's `test.fail()` and a note, so CI
  stays green while the bug exists and turns red if the site ever fixes it.
  This is the only allowed use of `test.fail()`.
- Smoke: tag LOGIN-01, CART-01 and CHECKOUT-01 with `@smoke`; CI runs a fast
  smoke job first and the full suite only if it passes.
- API tests (approved by the human): restful-booker
  (https://restful-booker.herokuapp.com), a public practice API, since Swag
  Labs has none. A probe from 6 GitHub runners reached it 12/12. Specs live in
  tests/api/ and run in the `api` Playwright project, which starts no browser.
  Cases API-01..06 in the test plan.

## Phase 3 (now): toward what a real suite covers
- Cross-browser: every UI test runs on Chromium, Firefox, WebKit and a mobile
  viewport (Pixel 7). Smoke stays on Chromium; the API project runs once.
- Session reuse: a `setup` project logs in once and saves the session; the
  logged-in fixture starts from it. The login specs still use the real form.
- Edge cases and more: LOGIN-06 (every demo user, data-driven), CHECKOUT-05
  (order total maths), CHECKOUT-06 (unusual and long input), NET-01 (images
  fail to load), A11Y-01/02 (axe scan, WCAG 2 A/AA), API-07 (response
  contract), API-08 (search).
- Maintenance: self-reporting fallback locators (HEAL-01/02), the healer agent
  in .claude/agents/healer.md, and docs/maintenance.md. New manual cases enter
  through docs/adding-tests.md and the "New test case" issue template.
- Quality gates: `npm run typecheck` (tsc) runs in CI; CI publishes the merged
  HTML report to GitHub Pages.

## Roles and models
- You, the main session, are the orchestrator (Opus). Plan, delegate, review
  verdicts, update the test plan and run log, and commit. Do not write test
  code or page objects yourself; send that work to script-writer.
- script-writer and validator run on Sonnet, as set in their files.
  Do not override their model when you start them.
- Give each subagent only what it needs: the feature name, its case IDs and
  the file paths. Do not paste whole files or earlier conversation.

## Layout
- docs/test-plan.md: cases with IDs (e.g. LOGIN-01), each marked happy or negative
- docs/run-log.md: every validator verdict and every time the human stepped in
- docs/adding-tests.md: how a manual test case becomes an automated one
- docs/maintenance.md: fallback locators, the healer agent and the drift drill
- .claude/agents/: script-writer, validator, healer
- pages/: page objects (locators and actions)
- tests/: specs, one file per feature
- fixtures/: shared fixtures (e.g. a page that is already logged in)
- scripts/check-site.mjs: CI checks the site is reachable before the tests
- .github/workflows/playwright.yml: runs the suite on each push and pull request,
  on GitHub-hosted runners, and on demand from the Actions tab
- README.md

## Stages (migration to saucedemo)
Stop at the end of each stage marked REVIEW and wait for the human.
M0. Setup: this file, agent rules, config, site check, test plan, run log;
    remove the old site's specs, pages and fixtures. REVIEW
M1. Login (pilot feature): script-writer, then validator. REVIEW
M2. Cart
M3. Checkout
M4. Session
M5. README, final run-log summary, push, and several green CI runs. REVIEW

For each feature stage:
1. Delegate the feature to script-writer.
2. Delegate the result to validator. It starts fresh and has not seen the writer's reasoning.
3. On REJECT, send the reasons back to script-writer. After 2 rejections,
   mark the case blocked in the test plan and say why.
4. Log the verdict in docs/run-log.md.
5. Once all cases pass or are blocked, make one commit for the stage, e.g.
   "test(login): add LOGIN-01..03". The orchestrator commits; the subagents never do.

## Test data
- saucedemo has no real accounts. Use its demo users (standard_user,
  locked_out_user) and the shared demo password shown on its login page.
  These are public demo values, not secrets; keep them in one place in fixtures/.
- Checkout uses made-up names and postal codes.
- restful-booker's admin user and password are public demo values printed in
  its docs; keep them in fixtures/ too. Its data is shared by everyone and is
  reset often, so each API test creates its own booking with unique data,
  never relies on bookings it did not create, and deletes what it created.
- Cart and login state live in the browser, so each test starts clean in its
  own browser context. No cleanup on the site is needed.

## Rules
- Never weaken, skip or loosen a test to get a pass. `test.fail()` is only for
  the known-defect cases in phase 2, each with a note naming the bug.
- No real secrets in the repo.
- Locators: getByRole, getByLabel or getByTestId first. Playwright is set to
  read saucedemo's data-test attribute as the test ID. No brittle XPath.
- Keep it simple: no extra frameworks or abstractions. Allowed additions:
  TypeScript (type check only) and @axe-core/playwright (accessibility scans).
- Fallback locators: only through the helper in pages/locators.ts, which must
  record a visible "locator-fallback" warning whenever the backup is used.
  Never add silent fallbacks.
- The healer agent may change locators only, never expected results; a
  behaviour change is reported as a possible bug, not patched.

## README must include
- What the project is and that it was built with an AI agent workflow
  (orchestrator, script-writer, validator), with a short diagram or list
- Why the site changed, briefly, with the probe results
- How to install and run it
- Results: cases planned, passed, blocked, first-pass approval rate,
  rejections and why, flaky tests, and manual interventions (from docs/run-log.md)
- What phase 2 would add
