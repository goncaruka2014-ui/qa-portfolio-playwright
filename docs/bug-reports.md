# Bug reports — saucedemo.com (problem_user)

Found during an exploratory session on https://www.saucedemo.com, a public demo shop built for test practice.
Each bug is also pinned as an automated test in [`tests/ui/known-bugs.spec.ts`](../tests/ui/known-bugs.spec.ts).

Environment for all reports: macOS 26, Chromium and WebKit (Safari engine) from Playwright 1.60, desktop 1280×720 and iPhone 13 emulation. Account `problem_user`.

---

## BUG-1 · All products show the same broken placeholder image

| | |
|---|---|
| **Type** | Content |
| **Severity** | High: customers cannot see what they buy |
| **Reproducible** | Always, Chromium and WebKit |

**Steps**
1. Open https://www.saucedemo.com
2. Log in as `problem_user` / `secret_sauce`

**Actual:** all 6 products show the same image (`/assets/sl-404-….jpg`), not the product photo.

**Expected:** each product shows its own photo, as it does for `standard_user`.


---

## BUG-2 · Sorting the product list does nothing

| | |
|---|---|
| **Type** | Functional |
| **Severity** | Medium: a main browsing feature does not work, products are still reachable |
| **Reproducible** | Always |

**Steps**
1. Log in as `problem_user`
2. In the sort dropdown pick **Price (low to high)**

**Actual:** the list order stays the same: `$29.99, $9.99, $15.99, $49.99, $7.99, $15.99`.

**Expected:** products sorted by price: `$7.99, $9.99, $15.99, $15.99, $29.99, $49.99`.

---

## BUG-3 · Text typed into "Last Name" goes into "First Name"

| | |
|---|---|
| **Type** | Functional |
| **Severity** | Critical: the customer cannot enter a last name, so checkout is blocked |
| **Reproducible** | Always |

**Steps**
1. Log in as `problem_user`
2. Add **Sauce Labs Backpack** to the cart → open the cart → **Checkout**
3. Type `Anna` in **First Name**
4. Click **Last Name** and type `Kowalska`

**Actual:** **Last Name** stays empty. The **First Name** field changes instead: when typing letter by letter it holds only the last typed letter (`a`); on paste it becomes `Kowalska`.

**Expected:** **Last Name** shows `Kowalska`, **First Name** keeps `Anna`, and the user can continue.

**Impact:** no order can be placed with this account, so the shop loses the sale.
