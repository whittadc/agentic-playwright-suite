# Agentic Playwright test suite

An end-to-end and API test suite, built, checked and maintained by an AI agent
workflow. Keep it clean and easy to explain: every case should earn its place.

Sites under test:
- https://www.saucedemo.com (Swag Labs), the UI
- https://restful-booker.herokuapp.com, a public practice API (Swag Labs has none)

Stack: Playwright with TypeScript.

## Coverage
34 cases in docs/test-plan.md (26 UI, 8 API):
- Features: Login, Cart, Checkout, Session, Sorting, each with happy and
  negative paths.
- Edge cases: every demo user (LOGIN-06), order maths (CHECKOUT-05), unusual
  and long input (CHECKOUT-06).
- Resilience and accessibility: images failing to load (NET-01), axe scans for
  WCAG 2 A/AA (A11Y-01/02).
- Maintenance: self-reporting fallback locators (HEAL-01/02).
- Known defects: DEFECT-01 problem_user, DEFECT-02 error_user. They assert the
  correct behaviour and are marked `test.fail()` with a note, so CI stays green
  while the bug exists and turns red if the site fixes it.
- API: auth, CRUD, a response contract and search (API-01..08). Specs live in
  tests/api/ and run in the `api` Playwright project, which starts no browser.

Runs: every UI test runs on Chromium, Firefox, WebKit and a Pixel 7 viewport.
A `setup` project logs in once and saves the session for the logged-in
fixture; the login specs still use the real form. LOGIN-01, CART-01 and
CHECKOUT-01 are tagged `@smoke`.

CI (.github/workflows/playwright.yml): site check and type check, then the
smoke job on Chromium, then one job per browser plus API, then one merged HTML
report published to GitHub Pages.

The suite first targeted automationexercise.com, which blocks GitHub's cloud
runners some of the time. A probe from GitHub's runners found saucedemo and
restful-booker reachable every time, so the suite moved; docs/run-log.md
summarises the retired version.

## Roles and models
- You, the main session, are the orchestrator (Opus). Plan, delegate, review
  verdicts, update the test plan and run log, and commit. Do not write test
  code or page objects yourself; send that work to script-writer.
- script-writer, validator and healer run on Sonnet, as set in their files.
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
- README.md, LICENSE (MIT)

## Adding or changing a case
New cases come from manual testing through the "New test case" issue template;
docs/adding-tests.md has the full path. For each case or feature:
1. Give it an ID and a test-plan row with a specific expected result.
2. Delegate it to script-writer with the case IDs and file paths.
3. Delegate the result to validator. It starts fresh and has not seen the
   writer's reasoning.
4. On REJECT, send the reasons back to script-writer. After 2 rejections,
   mark the case blocked in the test plan and say why.
5. Log every verdict in docs/run-log.md.
6. Once all cases pass or are blocked, make one commit, e.g.
   "test(cart): add CART-03". The orchestrator commits; subagents never do.
Ask the human before adding a new feature area, site or dependency.

## When CI fails after a site change
Start the healer (.claude/agents/healer.md) with the failing run. It may change
locators in pages/ only. A behaviour change is reported, not patched. Its fix
goes to validator, then to the human. docs/maintenance.md has the details.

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
  the known-defect cases (DEFECT-01/02), each with a note naming the bug.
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
- What the project is and the agent workflow (orchestrator, script-writer,
  validator, healer), with a short diagram
- The maintenance layers and the drift drill result
- How new manual cases are added, with the worked example
- What is tested, and why these sites, with the probe results
- How to install and run it
- Results from docs/run-log.md: cases planned, passed, blocked, first-pass
  approval, rejections and why, flaky tests, and manual interventions
- What could come next
