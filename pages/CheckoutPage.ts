import { type Locator, type Page } from '@playwright/test';

export class CheckoutPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly error: Locator;
  readonly itemPrices: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.locator('[data-test="firstName"]');
    this.lastName = page.locator('[data-test="lastName"]');
    this.postalCode = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.error = page.locator('[data-test="error"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.subtotal = page.locator('[data-test="subtotal-label"]');
    this.tax = page.locator('[data-test="tax-label"]');
    this.total = page.locator('[data-test="total-label"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.completeHeader = page.locator('[data-test="complete-header"]');
  }

  async fillInfo(info: { firstName: string; lastName: string; postalCode: string }) {
    await this.firstName.fill(info.firstName);
    await this.lastName.fill(info.lastName);
    await this.postalCode.fill(info.postalCode);
    await this.continueButton.click();
  }

  /** Reads a money amount from a label like "Item total: $29.99". */
  static money(text: string): number {
    const match = text.match(/\$([\d.]+)/);
    if (!match) throw new Error(`No amount in "${text}"`);
    return Number(match[1]);
  }

  async amounts() {
    // allInnerTexts() does not wait, so wait for the overview to render first.
    await this.subtotal.waitFor();
    const prices = (await this.itemPrices.allInnerTexts()).map(CheckoutPage.money);
    return {
      prices,
      subtotal: CheckoutPage.money(await this.subtotal.innerText()),
      tax: CheckoutPage.money(await this.tax.innerText()),
      total: CheckoutPage.money(await this.total.innerText()),
    };
  }
}
