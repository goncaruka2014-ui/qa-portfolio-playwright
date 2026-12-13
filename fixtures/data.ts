// Public demo credentials published on https://www.saucedemo.com login page.
export const PASSWORD = 'secret_sauce';

export const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
} as const;

export const CUSTOMER = {
  firstName: 'Anna',
  lastName: 'Kowalska',
  postalCode: '03181',
};

export const PRODUCTS = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
} as const;

/** Sales tax rate applied by the demo shop at checkout. */
export const TAX_RATE = 0.08;
