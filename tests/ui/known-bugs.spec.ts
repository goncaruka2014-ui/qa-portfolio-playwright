import { test, expect } from '../../fixtures/test';
import { PASSWORD, USERS, PRODUCTS, CUSTOMER } from '../../fixtures/data';

/**
 * saucedemo.com ships a "problem_user" account with deliberate defects.
 * These tests document the defects found by exploratory testing (see docs/bug-reports.md).
 * They are marked test.fail(): the suite stays green while the bug exists,
 * and turns red the day the bug is fixed, so the expectation gets updated.
 */
test.describe('Known defects (problem_user)', () => {
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.problem, PASSWORD);
    await inventoryPage.expectLoaded();
  });

  test('BUG-1: every product shows its own image', async ({ inventoryPage }) => {
    test.fail(true, 'BUG-1: all products show the same image');
    const srcs = await inventoryPage.items.locator('img').evaluateAll((imgs) =>
      imgs.map((i) => (i as HTMLImageElement).getAttribute('src')),
    );
    expect(new Set(srcs).size).toBe(srcs.length);
  });

  test('BUG-2: sorting by price low→high reorders the list', async ({ inventoryPage }) => {
    test.fail(true, 'BUG-2: sort dropdown does nothing');
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('BUG-3: last name field keeps what the user typed', async ({ inventoryPage, cartPage, checkoutPage }) => {
    test.fail(true, 'BUG-3: typing in Last Name overwrites First Name');
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.firstName.fill(CUSTOMER.firstName);
    await checkoutPage.lastName.fill(CUSTOMER.lastName);
    await expect(checkoutPage.lastName).toHaveValue(CUSTOMER.lastName);
  });
});
