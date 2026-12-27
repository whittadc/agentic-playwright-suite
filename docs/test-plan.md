# Test plan

Site under test: https://www.saucedemo.com (Swag Labs)
Browser: Chromium. Phase 1 covers four features with 10 cases.

Status: `planned`, `pass` or `blocked` (with the reason).

Demo users: `standard_user` and `locked_out_user`, with the shared demo
password shown on the site's login page. Expected messages are as the site
showed them when this plan was written; script-writer confirms them on the
live site.

## Login

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| LOGIN-01 | happy | Log in as `standard_user` | The Products page opens with the product list | planned |
| LOGIN-02 | negative | Log in as `standard_user` with a wrong password | "Username and password do not match any user in this service" shows; user stays on the login page | planned |
| LOGIN-03 | negative | Log in as `locked_out_user` | "Sorry, this user has been locked out." shows; user stays on the login page | planned |

## Cart

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| CART-01 | happy | Add a product and open the cart | The cart badge shows 1, and the cart lists that product with its name, price and quantity 1 | planned |
| CART-02 | negative | Remove the only product from the cart | The cart has no items and the cart badge is gone | planned |

## Checkout

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| CHECKOUT-01 | happy | With one product in the cart, check out with a made-up name and postal code and finish | "Thank you for your order!" shows and the cart badge is gone | planned |
| CHECKOUT-02 | negative | Continue checkout with the first name left empty | "First Name is required" shows; the order overview does not open | planned |
| CHECKOUT-03 | negative | Continue checkout with the postal code left empty | "Postal Code is required" shows; the order overview does not open | planned |

## Session

| ID | Type | Case | Expected result | Status |
|----|------|------|-----------------|--------|
| SESSION-01 | happy | Log out from the menu | The login page shows, and opening the Products page again is refused | planned |
| SESSION-02 | negative | Open the Products page without logging in | The login page shows the "You can only access '/inventory.html' when you are logged in." error | planned |

## Notes
- saucedemo keeps login and cart state in the browser, so each test starts clean
  in its own browser context and nothing needs deleting on the site.
- Locators use getByRole, getByLabel or getByTestId; Playwright reads the site's
  `data-test` attribute as the test ID.
- The first version of this plan targeted automationexercise.com; its cases and
  results are kept in git history and in docs/run-log.md.
