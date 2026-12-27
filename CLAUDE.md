# Playwright portfolio project

A proof of concept: an AI-built Playwright test suite for a public demo site,
made to show on a resume. Keep it small, clean and easy to explain.
It is not meant to cover the whole site.

Site under test: https://automationexercise.com
Stack: Playwright with TypeScript

## Phase 1 scope (now)
Four features, each with 2-3 cases: at least one happy path and one negative path.
About 10-12 cases in total. Do not add more without asking.
- Login: valid login; wrong password; unregistered email
- Signup: new user registers; email already registered
- Product search: matching term shows results; nonsense term shows no products
- Cart: add a product and see it in the cart; remove it and the cart is empty

## Phase 2 (not now: do not start these)
Smoke tag with one smoke job in CI, field validation, integration flows
(e.g. signup to checkout), API tests against the site's API list,
cross-browser runs and reporting.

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
- pages/: page objects (locators and actions)
- tests/: specs, one file per feature
- fixtures/: shared fixtures (ad blocking, test user setup and cleanup)
- .github/workflows/playwright.yml: runs the suite on each push and pull request
- README.md

## Stages
Stop at the end of each stage marked REVIEW and wait for the human.
0. Setup: git init, npm init playwright (Chromium only), .gitignore,
   the ad-blocking fixture, CI workflow, and docs/test-plan.md. REVIEW
1. Login (pilot feature): script-writer, then validator. REVIEW
2. Signup
3. Product search
4. Cart
5. README and final run-log summary. REVIEW

For each feature stage:
1. Delegate the feature to script-writer.
2. Delegate the result to validator. It starts fresh and has not seen the writer's reasoning.
3. On REJECT, send the reasons back to script-writer. After 2 rejections,
   mark the case blocked in the test plan and say why.
4. Log the verdict in docs/run-log.md.
5. Once all cases pass or are blocked, make one commit for the stage, e.g.
   "test(login): add LOGIN-01..03". The orchestrator commits; the subagents never do.

## Test data
- Use made-up data only. Emails must be unique per run (e.g. a timestamp).
- Any account a test creates must be deleted by the end of that test.
- Login tests get their user from a fixture that creates the account before
  the test and deletes it after (the site's API or its Delete Account page).

## Rules
- Never weaken, skip or loosen a test to get a pass.
- No secrets in the repo.
- Keep it simple: no extra frameworks, reporters or abstractions in phase 1.

## README must include
- What the project is and that it was built with an AI agent workflow
  (orchestrator, script-writer, validator), with a short diagram or list
- How to install and run it
- Results: cases planned, passed, blocked, first-pass approval rate,
  rejections and why, flaky tests, and manual interventions (from docs/run-log.md)
- What phase 2 would add
