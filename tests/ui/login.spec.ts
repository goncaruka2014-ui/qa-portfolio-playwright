import { test, expect } from '../../fixtures/test';
import { PASSWORD, USERS } from '../../fixtures/data';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user logs in and sees the product list @smoke', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard, PASSWORD);
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('locked out user gets a clear error', async ({ loginPage }) => {
    await loginPage.login(USERS.lockedOut, PASSWORD);
    await loginPage.expectError('Sorry, this user has been locked out.');
  });

  // Equivalence partitions for the login form: each row is one class of invalid input.
  const invalid = [
    { title: 'empty username', user: '', pass: PASSWORD, error: 'Username is required' },
    { title: 'empty password', user: USERS.standard, pass: '', error: 'Password is required' },
    { title: 'wrong password', user: USERS.standard, pass: 'wrong', error: 'do not match any user' },
    { title: 'unknown user', user: 'no_such_user', pass: PASSWORD, error: 'do not match any user' },
    { title: 'username in other case', user: 'STANDARD_USER', pass: PASSWORD, error: 'do not match any user' },
    { title: 'username with spaces around', user: ` ${USERS.standard} `, pass: PASSWORD, error: 'do not match any user' },
  ];

  for (const c of invalid) {
    test(`rejects ${c.title}`, async ({ loginPage, page }) => {
      await loginPage.login(c.user, c.pass);
      await loginPage.expectError(c.error);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  test('inventory page is not reachable without login', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await loginPage.expectError("You can only access '/inventory.html' when you are logged in.");
  });

  test('logout ends the session', async ({ loggedIn, page, loginPage }) => {
    await loggedIn.logout();
    await expect(loginPage.loginButton).toBeVisible();
    await page.goto('/inventory.html');
    await expect(loginPage.error).toBeVisible();
  });
});
