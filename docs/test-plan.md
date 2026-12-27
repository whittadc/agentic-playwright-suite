# Test plan

Site under test: https://www.saucedemo.com (Swag Labs)
Browser: Chromium. Phase 1 covers four features with 10 cases; phase 2 adds 7 UI
cases and 6 API cases.
Cases tagged `@smoke` run in CI's fast smoke job first.

Status: `planned`, `pass` or `blocked` (with the reason).

Demo users: `standard_user` and `locked_out_user`, with the shared demo
password shown on the site's login page. Expected messages are as the site
showed them when this plan was written; script-writer confirms them on the
live site.

## Login

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| LOGIN-01 | happy | Log in as `standard_user` | The Products page opens with the product list | pass |
| LOGIN-02 | negative | Log in as `standard_user` with a wrong password | "Username and password do not match any user in this service" shows; user stays on the login page | pass |
| LOGIN-03 | negative | Log in as `locked_out_user` | "Sorry, this user has been locked out." shows; user stays on the login page | pass |
| LOGIN-04 | negative | Log in with the username left empty | "Username is required" shows; user stays on the login page | pass |
| LOGIN-05 | negative | Log in with the password left empty | "Password is required" shows; user stays on the login page | pass |

## Cart

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| CART-01 | happy | Add a product and open the cart | The cart badge shows 1, and the cart lists that product with its name, price and quantity 1 | pass |
| CART-02 | negative | Remove the only product from the cart | The cart has no items and the cart badge is gone | pass |

## Checkout

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| CHECKOUT-01 | happy | With one product in the cart, check out with a made-up name and postal code and finish | "Thank you for your order!" shows and the cart badge is gone | pass |
| CHECKOUT-02 | negative | Continue checkout with the first name left empty | "First Name is required" shows; the order overview does not open | pass |
| CHECKOUT-03 | negative | Continue checkout with the postal code left empty | "Postal Code is required" shows; the order overview does not open | pass |
| CHECKOUT-04 | negative | Continue checkout with the last name left empty | "Last Name is required" shows; the order overview does not open | pass |

## Session

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| SESSION-01 | happy | Log out from the menu | The login page shows, and opening the Products page again is refused | pass |
| SESSION-02 | negative | Open the Products page without logging in | The login page shows the "You can only access '/inventory.html' when you are logged in." error | pass |

## Sorting (phase 2)

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| SORT-01 | happy | Sort products by price, low to high | Every listed price is no lower than the one before it | pass |
| SORT-02 | happy | Sort products by name, Z to A | The product names are in reverse alphabetical order | pass |

## Known defects (phase 2)

These assert the correct behaviour for the site's deliberately faulty users and
are marked `test.fail()`, so they pass while the bug exists. script-writer
confirms each bug on the live site first; if a bug is not there, the case is
reported back rather than changed.

| ID | Type | Case | Expected result (correct behaviour) | Status |
|----|------|------|-------------------------------------|--------|
| DEFECT-01 | negative | Log in as `problem_user` and view the products | Each product shows its own image (bug: they all show the same image) | pass (expected failure: bug present) |
| DEFECT-02 | negative | Log in as `error_user` and complete a checkout | "Thank you for your order!" shows (bug: the order cannot be completed) | pass (expected failure: bug present) |

## API: restful-booker (phase 2)

Base URL https://restful-booker.herokuapp.com. Each test creates the booking it
needs with unique data and deletes it afterwards. script-writer confirms each
status code and body on the live API first.

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| API-01 | happy | POST /auth with the demo admin user | 200 with a non-empty token | planned |
| API-02 | negative | POST /auth with a wrong password | No token; body gives the reason "Bad credentials" | planned |
| API-03 | happy | Create a booking, then GET it by id | Create returns an id and the same data; GET returns that data | planned |
| API-04 | happy | Update a booking with PUT and a valid token | 200 and the new data; a later GET shows it | planned |
| API-05 | negative | Update a booking with no token | 403 Forbidden; the booking is unchanged | planned |
| API-06 | happy | Delete a booking with a valid token | Delete succeeds; a later GET returns 404 | planned |

## Smoke set (phase 2)

`@smoke` tags: LOGIN-01, CART-01, CHECKOUT-01.

## Notes
- saucedemo keeps login and cart state in the browser, so each test starts clean
  in its own browser context and nothing needs deleting on the site.
- Locators use getByRole, getByLabel or getByTestId; Playwright reads the site's
  `data-test` attribute as the test ID.
- The first version of this plan targeted automationexercise.com; its cases and
  results are kept in git history and in docs/run-log.md.
