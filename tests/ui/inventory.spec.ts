import { test, expect } from '../../fixtures/test';
import { PRODUCTS } from '../../fixtures/data';

test.describe('Product list', () => {
  test('sort by name A→Z and Z→A', async ({ loggedIn }) => {
    await loggedIn.sortBy('az');
    const az = await loggedIn.names();
    expect(az).toEqual([...az].sort((a, b) => a.localeCompare(b)));

    await loggedIn.sortBy('za');
    const za = await loggedIn.names();
    expect(za).toEqual([...az].reverse());
  });

  test('sort by price low→high and high→low', async ({ loggedIn }) => {
    await loggedIn.sortBy('lohi');
    const lohi = await loggedIn.prices();
    expect(lohi).toEqual([...lohi].sort((a, b) => a - b));

    await loggedIn.sortBy('hilo');
    const hilo = await loggedIn.prices();
    expect(hilo).toEqual([...hilo].sort((a, b) => b - a));
  });

  test('every product has a name, a price and an image', async ({ loggedIn }) => {
    const count = await loggedIn.items.count();
    for (let i = 0; i < count; i++) {
      const item = loggedIn.items.nth(i);
      await expect(item.locator('[data-test="inventory-item-name"]')).not.toBeEmpty();
      await expect(item.locator('[data-test="inventory-item-price"]')).toHaveText(/^\$\d+\.\d{2}$/);
      const img = item.locator('img');
      // naturalWidth > 0 means the image file really loaded (not a broken image).
      expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    }
  });

  test('add and remove items updates the cart badge @smoke', async ({ loggedIn }) => {
    await expect(loggedIn.cartBadge).toBeHidden();

    await loggedIn.addToCart(PRODUCTS.backpack);
    await expect(loggedIn.cartBadge).toHaveText('1');

    await loggedIn.addToCart(PRODUCTS.bikeLight);
    await expect(loggedIn.cartBadge).toHaveText('2');

    await loggedIn.removeFromCart(PRODUCTS.backpack);
    await expect(loggedIn.cartBadge).toHaveText('1');

    await loggedIn.removeFromCart(PRODUCTS.bikeLight);
    await expect(loggedIn.cartBadge).toBeHidden();
  });

  test('cart survives a page reload', async ({ loggedIn, page }) => {
    await loggedIn.addToCart(PRODUCTS.boltTShirt);
    await page.reload();
    await expect(loggedIn.cartBadge).toHaveText('1');
    await expect(loggedIn.item(PRODUCTS.boltTShirt).getByRole('button', { name: 'Remove' })).toBeVisible();
  });
});
