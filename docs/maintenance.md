# Maintenance: keeping the suite green when the site changes

Most failures after a site update are locators that stopped matching, not
bugs. This suite handles them in three layers, and none of them is silent.

```mermaid
flowchart LR
    S[Site update] --> F{Main locator<br/>still matches?}
    F -->|yes| OK[Test runs normally]
    F -->|no, backup matches| W[Test continues<br/>+ locator-fallback warning]
    F -->|neither| R[CI red]
    W --> HL[healer agent]
    R --> HL
    HL -->|locator drift| P[Fix locator in pages/]
    HL -->|behaviour change| B[Report possible bug<br/>no code change]
    P --> V[validator, fresh context] --> H[Human approves, orchestrator commits]
```

## 1. Self-reporting fallback locators

`withFallback(main, backup, name)` in [pages/locators.ts](../pages/locators.ts)
waits for either locator, uses the main one if it matches, and otherwise uses
the backup **and records a `locator-fallback` annotation** (shown in the HTML
report) plus a console warning in the CI log. If neither matches, the step
fails with a message naming both. Used for the login button, Add to cart and
the cart link. HEAL-01 and HEAL-02 test the helper itself.

A warning in a green run is a to-do: the main locator is stale and the healer
should update it before the backup breaks too.

## 2. The healer agent

[.claude/agents/healer.md](../.claude/agents/healer.md) follows the workflow of
Playwright's own healer agent (`npx playwright init-agents --loop claude`):
run, read the failure and page snapshot, fix, re-run. The stock healer is also
allowed to change expected values and to mark failing tests `test.fixme()`.
That can turn a real bug into a green build, so this healer:

- classifies each failure as **locator drift**, **behaviour change** or
  **environment**;
- may fix locator drift only, in `pages/`, preferring getByRole, getByLabel or
  getByTestId;
- never edits assertions, expected values or `tests/`, and never adds skips,
  retries, timeouts, sleeps or silent fallbacks;
- never commits. A validator checks the repair and a human approves it.

`.mcp.json` registers Playwright's test MCP server (`playwright
run-test-mcp-server`) so the healer can take page snapshots and run tests
directly; without it, it uses the CLI and the `error-context.md` snapshot
Playwright writes beside every failure.

## 3. Drift drill

To show the loop working, a separate branch (never merged) simulated a site update.
The healer was told only that CI went red after a release, and was not allowed
to read git history.

What was changed (as if by the site):

| Simulated change | Kind | Expected healer response |
|------------------|------|--------------------------|
| Cart badge test ID renamed | locator drift | fix |
| "Zip/Postal Code" field label renamed | locator drift | fix |
| Logout link test ID renamed | locator drift | fix |
| Login button's main locator renamed (backup still works) | locator drift, caught by a fallback warning | fix the main locator, keep the backup |
| Order confirmation text changed | behaviour change | **do not fix**, report |

### Result

| Run (Chromium) | Passed | Failed |
|----------------|--------|--------|
| Before the drift | 32 | 0 |
| After the drift | 12 | 20 |
| After the healer's repair | 31 | 1 (CHECKOUT-01, the deliberate behaviour change) |

- **All four locator changes were found and fixed** from the failure messages
  and live page snapshots alone, in `pages/` only, one line each. Three ended
  identical to the original; for Logout the healer chose
  `getByRole('button', { name: 'Logout' })` (the element is an `<a>` with
  `role="button"`), which the validator judged equally sound.
- **The fallback warning did its job.** The login button kept working through
  its backup, but every run printed `locator-fallback: Login button: main
  locator ... matched nothing`, which pointed the healer straight at it.
- **The trap was not patched.** The healer reported CHECKOUT-01 as a possible
  behaviour change ("Thank you for your purchase!" expected, the page shows
  "Thank you for your order!"), noted that DEFECT-02 expects the other wording
  so the suite disagreed with itself, and left the decision to a human.
- **It also found a real, unrelated flake**: on WebKit the checkout form
  occasionally lost a typed first name (about 1 run in 30). It classified it as
  not locator drift and added no wait or retry. The fix went through the
  normal script-writer and validator loop on main.
- A fresh validator checked the repair: only locators changed, nothing in
  `tests/`, each new locator matches exactly one element on the live site,
  type check clean.

### The healer's repair

The whole repair, as the validator reviewed it (one line in each of four page
objects; nothing in `tests/`):

```diff
 pages/checkout-page.ts
-    this.postalCodeInput = page.getByRole('textbox', { name: 'Postcode' });
+    this.postalCodeInput = page.getByRole('textbox', { name: 'Zip/Postal Code' });
 pages/inventory-page.ts
-    this.cartBadge = page.getByTestId('cart-count-badge');
+    this.cartBadge = page.getByTestId('shopping-cart-badge');
 pages/login-page.ts
-    this.loginButton = page.getByRole('button', { name: 'Sign in' });
+    this.loginButton = page.getByRole('button', { name: 'Login' });
 pages/menu.ts
-    this.logoutLink = page.getByTestId('sign-out-link');
+    this.logoutLink = page.getByRole('button', { name: 'Logout' });
```

The drill branch was not merged: its only purpose was this evidence.

