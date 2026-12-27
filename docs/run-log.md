# Run log

Every validator verdict and every time the human stepped in, oldest first.
"Human decision" and "Human review" rows are the points where the human
approved or redirected the work.

## Summary

| Measure | Result |
|---------|--------|
| Cases planned / passed / blocked | 34 / 34 / 0 (26 UI, 8 API; DEFECT-01/02 pass as expected failures) |
| First-pass approval | 33 of 34 cases |
| Rejections | 1: LOGIN-06, a slow demo user timed out on WebKit; passed on the second review |
| Flaky tests | 1 found by the healer and fixed: WebKit checkout lost typed text 3 in 105 runs, 0 in 420 after the fix |
| CI on GitHub | Every run on main green since the move to Swag Labs (runs 8 to 17) |
| Manual interventions | Human approvals at each stage, the move to Swag Labs, enabling GitHub Pages, and the agent-loading workaround |

## Log: Swag Labs and restful-booker

| Date | Stage | Case IDs | Event | Verdict / detail |
|------|-------|----------|-------|------------------|
| 2026-12-26 | Probe | - | Site probe | One-off workflow on 6 GitHub-hosted runners, each loading every candidate twice in Chromium: saucedemo 12/12, demoqa 12/12, automationintesting.online 12/12, practicesoftwaretesting.com UI 0/12 (Cloudflare challenge), automationexercise 8/12. Probe run and branch deleted afterwards. |
| 2026-12-26 | Probe | - | Human decision | Move the suite to saucedemo.com. Features: Login, Cart, Checkout, Session (Checkout and Session replace Signup and Search, which saucedemo lacks). |
| 2026-12-26 | M0 Setup | - | Setup | Updated CLAUDE.md, agent rules (getByTestId on `data-test`, no account cleanup), config (baseURL, `testIdAttribute`), site check and test plan (10 cases). Removed the old site's specs, pages and fixtures. Awaiting human review. |
| 2026-12-26 | M0 Setup | - | Human review | Approved M0; asked to run the Login pilot. |
| 2026-12-26 | M1 Login | - | Workaround | Project agents still did not load in this session. Ran general-purpose agents on Sonnet with each agent's current instructions copied verbatim. |
| 2026-12-26 | M1 Login | LOGIN-01..03 | script-writer | Wrote `fixtures/users.ts` (public demo users and password), `pages/login-page.ts`, `tests/login.spec.ts`. Both planned error messages match the live site. 3/3 passed in 1.5 s. |
| 2026-12-26 | M1 Login | LOGIN-01..03 | validator | **PASS** on first review. `--repeat-each=3 --retries=0`: 9/9. All 9 assertions failed when broken one at a time; file restored byte-identical. Locators: getByRole and getByTestId only. |
| 2026-12-26 | M1 Login | - | Human review | Approved the Login pilot; asked to run M2 to M5. |
| 2026-12-26 | M2-M4 | - | Orchestration | Cart first (it creates the shared logged-in fixture and cart page object), then Checkout and Session writers in parallel on separate files. |
| 2026-12-26 | M2 Cart | CART-01..02 | script-writer | Wrote `fixtures/logged-in.ts`, `pages/inventory-page.ts`, `pages/cart-page.ts`, `tests/cart.spec.ts`. 2/2 passed in 1.2 s. |
| 2026-12-26 | M2 Cart | CART-01..02 | validator | **PASS** on first review. 6/6 with `--repeat-each=3 --retries=0`; each of 9 expectations failed when broken, as did removing the remove step. |
| 2026-12-26 | M3 Checkout | CHECKOUT-01..03 | script-writer | Wrote `pages/checkout-page.ts`, `tests/checkout.spec.ts` (made-up customer per run). All planned messages match the live site. 3/3 passed in 3.1 s. |
| 2026-12-26 | M3 Checkout | CHECKOUT-01..03 | validator | **PASS** on first review. 9/9 with `--repeat-each=3 --retries=0`; every assertion failed when broken, and filling the missing field made each negative case fail. |
| 2026-12-26 | M4 Session | SESSION-01..02 | script-writer | Wrote `pages/menu.ts`, `tests/session.spec.ts` (SESSION-02 uses plain Playwright `test`, never logs in). Message matches the live site. 2/2 passed in 2.0 s. |
| 2026-12-26 | M4 Session | SESSION-01..02 | validator | **PASS** on first review. 6/6 with `--repeat-each=3 --retries=0`; each assertion failed when broken, and removing the logout step failed SESSION-01. One inverted check (Login button visible to hidden) sometimes still passed, because the URL changes before the form renders; the real assertion was shown not to be hollow. |
| 2026-12-26 | M2-M4 | all | Full suite | `npx playwright test --retries=0`: 10/10 in 2.6 s locally. |
| 2026-12-27 | M5 | all | CI | Pushed M0-M4. GitHub Actions runs 8 (push), 9 and 10 (manual "Run workflow") all green on GitHub-hosted runners. README rewritten for Swag Labs with the probe results. |
| 2026-12-27 | Phase 2 | - | Human decision | Asked for broader coverage (a smoke job, API tests, more negative cases), committed locally for review before any push. |
| 2026-12-27 | Phase 2 | - | Orchestration | Planned 7 cases (LOGIN-04/05, CHECKOUT-04, SORT-01/02, DEFECT-01/02) plus a `@smoke` CI job. API tests held: Swag Labs has none, and adding a separate practice API needs the human's go-ahead. Negatives and Sorting writers ran in parallel on separate files. |
| 2026-12-27 | Phase 2 negatives | LOGIN-04/05, CHECKOUT-04 | script-writer | Added to `tests/login.spec.ts` and `tests/checkout.spec.ts`; messages match the live site. 9/9 in those files passed. |
| 2026-12-27 | Phase 2 negatives | LOGIN-04/05, CHECKOUT-04 | validator | **PASS** on first review. 27/27 with `--repeat-each=3 --retries=0`; each test failed when its message, URL or missing field was broken. |
| 2026-12-27 | Phase 2 sorting | SORT-01/02 | script-writer | Added sorting to `pages/inventory-page.ts` (existing members unchanged) and wrote `tests/sort.spec.ts`. Each test first checks the default order differs from the expected one. 4/4 with Cart passed. |
| 2026-12-27 | Phase 2 sorting | SORT-01/02 | validator | **PASS** on first review. 6/6 with `--repeat-each=3 --retries=0`; failed with the expected order reversed and with the sort step removed. One Cart/Checkout regression run hit the other validator's temporary break in `checkout.spec.ts` at the same moment and passed on rerun. Orchestrator checked no break edit reached a commit. Lesson: run validators one at a time when their files share a run. |
| 2026-12-27 | Phase 2 smoke | LOGIN-01, CART-01, CHECKOUT-01 | script-writer | Added `{ tag: '@smoke' }` to the three tests and an `npm run test:smoke` script; `--grep @smoke --list` shows exactly those 3. 11/11 in the three specs passed. |
| 2026-12-27 | Phase 2 smoke | - | Orchestrator | Reviewed the diff: tags only, no test body changed, so no validator break checks were needed (those tests were already validated). Split CI into a `smoke` job and a `full` job that needs it. |
| 2026-12-27 | Phase 2 defects | DEFECT-01/02 | script-writer | Confirmed both bugs on the live site first: problem_user gets one placeholder image for all 6 products; error_user's Finish button does nothing (page logs JS errors). Wrote `tests/defects.spec.ts` with `test.fail()` placed after the setup checks; added the two users and `productImages`. 2/2 passed as expected failures. |
| 2026-12-27 | Phase 2 defects | DEFECT-01/02 | validator | **PASS** on first review. 6/6 with `--repeat-each=3 --retries=0`. Without `test.fail()` each fails only at its bug assertion; as standard_user each passes; every unrelated break (wrong user, wrong password, wrong URL, broken locator, timeout) failed the run instead of counting as the expected failure. Noted one gap: in DEFECT-01, reading the wrong attribute (all values null) would still look like the bug. |
| 2026-12-27 | Phase 2 defects | DEFECT-01 | script-writer | Hardened at the orchestrator's request: every image `src` must be non-empty before `test.fail()`. Reading a non-existent attribute now fails the run. 2/2 still pass. |
| 2026-12-27 | Phase 2 | all | Full suite | `npx playwright test --retries=0`: 17/17 in 8.0 s locally (15 passes, 2 expected failures). `--grep @smoke` selects exactly LOGIN-01, CART-01, CHECKOUT-01. |
| 2026-12-27 | Phase 2 | - | Human review | Approved pushing phase 2. |
| 2026-12-27 | Phase 2 | all | CI | Pushed 6 commits. Run 12 (push): `smoke` job 3 passed in 30 s, then `full` job 17 passed in 40 s, on GitHub-hosted runners. |
| 2026-12-27 | API | - | Human decision | Asked to probe restful-booker from GitHub's runners, then plan and build API cases. |
| 2026-12-27 | API | - | Probe | One-off branch `probe-api`, 6 GitHub runners x 2 rounds: restful-booker ping, auth, list and create all OK 12/12; Practice Software Testing API (fallback) 12/12. Booking ids rose by hundreds in a minute, so the data is shared and busy: tests create and delete their own bookings. |
| 2026-12-27 | API | API-01..06 | Orchestration | Added an `api` Playwright project (no browser, restful-booker base URL) and the API ping to `scripts/check-site.mjs`. Planned 6 cases. |
| 2026-12-27 | API | API-01..06 | script-writer | Confirmed the live API first; wrote `fixtures/api.ts` (public demo admin, a token fixture, a booking fixture that creates a uniquely named booking and deletes it afterwards, reporting failed cleanup) and `tests/api/booking.spec.ts`. Asserts the API's real behaviour: wrong-password auth answers 200 with "Bad credentials", create answers 200, delete answers 201. 12/12 with `--repeat-each=2`. |
| 2026-12-27 | API | API-01..06 | validator | **PASS** on first review. 18/18 with `--repeat-each=3 --retries=0`; whole suite 23/23. Checked the API's answers with curl; every break per case failed its intended assertion; 12 bookings in a repeat run had 12 unique names and were all gone afterwards; a failed cleanup fails the test. Minor note: the create status is checked as "ok", not pinned to 200 (the plan asks only for id and data, which are exact). |
| 2026-12-27 | API | - | Human decision | Asked to delete the probe branch and, once the API tests were validated, to push without waiting for review. Remote branch `probe-api` deleted; its Actions run is left in place (deleting runs is permanent and was not asked). |
| 2026-12-27 | API | all | CI | Pushed. Run 14: site check HTTP 200 (Swag Labs) and 201 (restful-booker ping); `smoke` 3/3; `full` 23/23 in 16 s, including the 6 API tests, on GitHub-hosted runners. |
| 2026-12-27 | Phase 3 | - | Human decision | Approved the full set: cross-browser runs, edge cases with accessibility, a maintenance loop (healer agent, self-reporting fallback locators, intake process for manual cases), a type check and a published report. |
| 2026-12-27 | Phase 3 | - | Orchestration | Added TypeScript (tsc check, passes on existing code), @axe-core/playwright, and Firefox, WebKit and Pixel 7 projects; the existing 17 UI tests passed 51/51 on the three new browsers at once. Tried Playwright's `init-agents --loop claude` in a scratch copy: its stock healer may change expected values and mark tests `test.fixme()`, which this project forbids, so `.claude/agents/healer.md` keeps its workflow with locator-only guardrails. |
| 2026-12-27 | Phase 3 API | API-07/08 | script-writer | Added a response-contract test (exact fields and types) and a search test. 8/8 API passed. |
| 2026-12-27 | Phase 3 API | API-07/08 | validator | **PASS** on first review. 24/24 with `--repeat-each=3`; each wrong type, unexpected field, missing field, date format, wrong name and extra id failed. Note: the date check tests the format only. |
| 2026-12-27 | Phase 3 session | - | script-writer | `tests/auth.setup.ts` logs in once and saves the session; `fixtures/logged-in.ts` starts from it and fails clearly if it is stale. UI suite 69/69 on 4 browsers, twice. No measurable speed-up (this site's login takes under a second); kept as standard practice. The saved cookie lasts 10 minutes, far longer than a run. |
| 2026-12-27 | Phase 3 session | - | Orchestrator | Reviewed: infrastructure only, no test case changed; the writer showed a stale session fails with a clear message. No validator break checks needed. |
| 2026-12-27 | Phase 3 resilience, a11y | NET-01, A11Y-01/02 | script-writer | `tests/network.spec.ts` aborts every product image and checks the shop still works; `tests/a11y.spec.ts` runs axe (wcag2a, wcag2aa) and fails on critical or serious violations, listing each. Live site: no WCAG A/AA violations; axe flags colour contrast on Products as needing manual review (not a violation), and two moderate best-practice findings outside the tags. Passed on all 4 browsers. |
| 2026-12-27 | Phase 3 resilience, a11y | NET-01, A11Y-01/02 | validator | **PASS** on first review. Chromium 3 repeats clean. Removing the route failed NET-01 ("no image request was blocked"); injecting an `<img>` without alt and an unnamed button failed both scans with `image-alt (critical)` and `button-name (critical)`. Firefox a11y timed out once while two validators shared the machine; three reruns passed. |
| 2026-12-27 | Phase 3 edge | LOGIN-06, CHECKOUT-05/06 | script-writer | Data-driven login over all six demo users; order maths in cents; unusual and 100-character input. 73/73 on 4 browsers. |
| 2026-12-27 | Phase 3 edge | LOGIN-06, CHECKOUT-05/06 | validator | **REJECT** (LOGIN-06 only). performance_glitch_user failed 5/8 on WebKit: the 15 s wait was on the URL check, but the page renders after the URL changes, so the title check timed out. CHECKOUT-05/06 PASS (maths read from the page; hard-coded or wrong relations failed). Sent back to script-writer. |
| 2026-12-27 | Phase 3 edge | LOGIN-06 | script-writer | Applied the 15 s explicit timeout to both the URL and title checks, for performance_glitch_user only. WebKit 8/8. |
| 2026-12-27 | Phase 3 edge | LOGIN-06 | validator | **PASS** on second review. WebKit 8 repeats 49/49; all 4 browsers x2 89/89. Flipping each user's outcome failed exactly that user's test; failure messages showed 15000 ms only for the slow user. |
| 2026-12-27 | Phase 3 maintenance | HEAL-01/02 | script-writer | `pages/locators.ts` `withFallback()` uses the main locator, or else the backup with a recorded "locator-fallback" annotation and a console warning; neither matching fails naming both. Applied to the login button, Add to cart and the cart link (backup `.shopping_cart_link`, a documented CSS exception: the link has no accessible name). HEAL-01 simulates a site change by renaming the login button's accessible name in the live page. Full UI suite 125/125 on 4 browsers. |
| 2026-12-27 | Phase 3 maintenance | HEAL-01/02 | validator | **PASS** on first review. Breaking the cart link's main test ID left CART-01 passing *and* recorded the warning (never silent). Removing the simulated change failed HEAL-01; breaking only the main locator failed HEAL-02. A normal full run recorded fallback warnings only in HEAL-01. |
| 2026-12-27 | Phase 3 | - | Orchestrator | Wrote `.claude/agents/healer.md` (Playwright's healer workflow, locator-only guardrails) and `.mcp.json` for Playwright's test MCP server; enabled GitHub Pages (source: GitHub Actions) for the published report. |
| 2026-12-27 | Phase 3 maintenance | drift drill | healer | A separate, unmerged branch simulated a site update: 4 renamed locators and 1 changed confirmation text. Chromium 32/0 before, 12/20 after the drift. The healer fixed all 4 locators in `pages/` (31/1 after), reported CHECKOUT-01 as a possible behaviour change instead of editing it, and found an unrelated WebKit flake. Details in docs/maintenance.md. |
| 2026-12-27 | Phase 3 maintenance | drift drill | validator | **PASS**. Only `pages/` locators changed, each matches exactly one live element, nothing in `tests/`, type check clean. |
| 2026-12-27 | Phase 3 | CHECKOUT-01..06 | script-writer | WebKit flake found by the healer: the site's sidebar menu blurs the focused field just after the checkout form mounts, so WebKit sometimes drops the First Name text (3/105 runs). `fillDetails` now reads each value back and fills once more if it did not stick. WebKit 420/420. |
| 2026-12-27 | Phase 3 | CHECKOUT-01..06 | validator | **PASS**. Without the re-fill: 12 failures in 210 WebKit runs; with it: 0, and the re-fill fired 9 times, all on First Name. A field that discards all input still fails the test; DEFECT-02 is still an expected failure. Full UI suite 125/125. |
| 2026-12-27 | Phase 3 intake | CART-03 | Orchestrator | Worked example of docs/adding-tests.md: a manual case filed as GitHub issue #1 ("New test case" template), given ID CART-03 and a test-plan row. |
| 2026-12-27 | Phase 3 intake | CART-03 | script-writer | Added `removeFromCart` and a by-name `cartButton` to InventoryPage; test in tests/cart.spec.ts. 4 browsers pass. |
| 2026-12-27 | Phase 3 intake | CART-03 | validator | **PASS** on first review. 3 repeats on each of 4 browsers. 11 deliberate breaks (counts, button text, an extra, missing or wrong cart item, quantities, removing the Remove step) all failed. |
| 2026-12-27 | Phase 3 CI | - | Orchestrator | Run 16, the first with the new pipeline: type check, smoke, 5 matrix jobs, merged report and Pages publish all green in 3m 13s; report shows 136/136. Bumped all GitHub Actions to their Node 24 majors after deprecation warnings. |
| 2026-12-27 | Phase 3 CI | - | Orchestrator | Run 17 after the Actions bump: all 9 jobs green in 3m 14s with no deprecation warnings; the published report shows 140/140 (137 tests plus the login setup in each extra browser job). |
| 2026-12-27 | Tidy-up | - | Orchestrator | Removed one-off material: the local drill branch (its repair diff is in docs/maintenance.md), the retired site's per-row log (summary kept below) and phase wording in the docs. |

## Retired: automationexercise.com

The suite was first built against automationexercise.com (Login, Signup,
Search, Cart; 9 cases). The validator rejected two features on first review,
both fixed on the second. The site then blocked GitHub's cloud runners
intermittently (HTTP 403), so CI could not stay green, and the probe above led
to the move. The full row-by-row log is in git history.

| Measure | Result |
|---------|--------|
| Cases planned / passed / blocked | 9 / 9 / 0 |
| First-pass approval | 2 of 4 features (Login, Cart); 5 of 9 cases |
| Rejections | 2: Signup (site-load flakiness broke cleanup; getByText heading) and Search (getByPlaceholder instead of getByRole). Both passed on the second review. |
| Flaky tests | SIGNUP-01: 2 of 18 repeat runs, caused by the site under load. API calls now retry; a "queue full" page during a UI step is still possible. |
| CI on GitHub | 1 of 4 runs green (run 3: 9/9 in 17 s). The others failed because the site blocks GitHub-hosted runners intermittently (HTTP 403). A reachability check stops the job early when the block is already in place at the start. CI stays on GitHub-hosted runners, with the block explained in the README. |
| Manual interventions | 2 human stage approvals (0 and 1); agent-loading workaround; one possible leftover made-up account that could not be removed. |
