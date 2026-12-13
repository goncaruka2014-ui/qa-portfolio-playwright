import { test, expect } from '../../fixtures/test';
import { CUSTOMER, PRODUCTS, TAX_RATE } from '../../fixtures/data';

test.describe('Checkout', () => {
  test.beforeEach(async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart(PRODUCTS.backpack);
    await loggedIn.addToCart(PRODUCTS.bikeLight);
    await loggedIn.openCart();
    expect(await cartPage.names()).toEqual([PRODUCTS.backpack, PRODUCTS.bikeLight]);
    await cartPage.checkout();
  });

  test('full purchase with correct totals @smoke', async ({ checkoutPage, page }) => {
    await checkoutPage.fillInfo(CUSTOMER);

    const { prices, subtotal, tax, total } = await checkoutPage.amounts();
    const expectedSubtotal = prices.reduce((sum, p) => sum + p, 0);
    expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(tax).toBeCloseTo(Math.round(expectedSubtotal * TAX_RATE * 100) / 100, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await checkoutPage.finishButton.click();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toBeHidden();
  });

  // Decision table: which required field is missing → which error is shown.
  const missing = [
    { field: 'first name', data: { ...CUSTOMER, firstName: '' }, error: 'First Name is required' },
    { field: 'last name', data: { ...CUSTOMER, lastName: '' }, error: 'Last Name is required' },
    { field: 'postal code', data: { ...CUSTOMER, postalCode: '' }, error: 'Postal Code is required' },
  ];

  for (const c of missing) {
    test(`blocks checkout without ${c.field}`, async ({ checkoutPage, page }) => {
      await checkoutPage.fillInfo(c.data);
      await expect(checkoutPage.error).toContainText(c.error);
      await expect(page).toHaveURL(/checkout-step-one/);
    });
  }

  test('cancel on the overview keeps the cart', async ({ checkoutPage, page, inventoryPage }) => {
    await checkoutPage.fillInfo(CUSTOMER);
    await page.locator('[data-test="cancel"]').click();
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.cartBadge).toHaveText('2');
  });
});
