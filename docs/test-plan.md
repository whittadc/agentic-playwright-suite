# Test plan

Site under test: https://automationexercise.com
Browser: Chromium. Phase 1 covers four features with 9 cases.

Status: `planned`, `pass` or `blocked` (with the reason).

## Login

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| LOGIN-01 | happy | Log in with a valid email and password (user created by fixture) | "Logged in as <name>" shows in the header | pass |
| LOGIN-02 | negative | Log in with a registered email and a wrong password | "Your email or password is incorrect!" shows; user stays logged out | pass |
| LOGIN-03 | negative | Log in with an email that is not registered | "Your email or password is incorrect!" shows; user stays logged out | pass |

## Signup

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| SIGNUP-01 | happy | Register a new user with a unique email and fill in account details | "Account Created!" shows, then "Logged in as <name>"; account is deleted at the end | pass |
| SIGNUP-02 | negative | Start signup with an email that is already registered | "Email Address already exist!" shows; no account is created | pass |

## Product search

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| SEARCH-01 | happy | Search products for a term that matches ("jeans") | "Searched Products" heading shows and every listed product name matches the term | pass |
| SEARCH-02 | negative | Search products for a nonsense term | "Searched Products" heading shows with no products listed | pass |

## Cart

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| CART-01 | happy | Add a product to the cart and open the cart | The product shows in the cart with its name, price and quantity 1 | planned |
| CART-02 | negative | Remove the only product from the cart | The product row is gone and "Cart is empty!" shows | planned |

## Notes
- Test data is made up; emails are unique per run (timestamp).
- Every account a test creates is deleted before the test ends.
- Ads and trackers are blocked by `fixtures/ad-block.ts`.
- SEARCH-01 uses "jeans". With "dress" the site also lists products whose names lack the term
  (e.g. "Sleeveless Unicorn Patch Gown - Pink"), likely because search also matches categories.
  Found by script-writer on 2026-12-26; the expected result was kept, the term was changed.
