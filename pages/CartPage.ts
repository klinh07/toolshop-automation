import { expect, type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly root: Locator;
  readonly cartStep: Locator;

  // Cart contents
  readonly cartTable: Locator;
  readonly tableHeaders: Locator;
  readonly productRows: Locator;
  readonly cartTotal: Locator;
  readonly emptyCartMessage: Locator;

  // Checkout navigation
  readonly proceedButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.locator('app-checkout');

    this.cartStep = this.root.locator('aw-wizard-step[steptitle="Cart"]');

    // Cart contents
    this.cartTable = this.cartStep.getByRole('table');

    this.tableHeaders = this.cartTable.getByRole('columnheader');

    this.productRows = this.cartTable.locator('tbody tr');

    this.cartTotal = this.cartStep.getByTestId('cart-total');

    this.emptyCartMessage = this.cartStep.getByText('The cart is empty. Nothing to display.', {
      exact: true,
    });

    // Checkout navigation
    this.proceedButton = this.cartStep.getByTestId('proceed-1');
  }

  // Navigation

  async goto(): Promise<void> {
    await this.page.goto('/#/checkout');
  }

  async waitForCartLoaded(): Promise<void> {
    await expect(this.cartStep).toBeVisible();

    await expect(this.cartTable.or(this.emptyCartMessage)).toBeVisible();
  }

  // Dynamic product row locators

  getProductRow(productName: string): Locator {
    return this.productRows.filter({
      has: this.page
        .getByTestId('product-title')
        .and(this.page.getByText(productName, { exact: true })),
    });
  }

  getProductTitle(productName: string): Locator {
    return this.getProductRow(productName).getByTestId('product-title');
  }

  getProductQuantity(productName: string): Locator {
    return this.getProductRow(productName).getByTestId('product-quantity');
  }

  getUnitPrice(productName: string): Locator {
    return this.getProductRow(productName).getByTestId('product-price');
  }

  getLineTotal(productName: string): Locator {
    return this.getProductRow(productName).getByTestId('line-price');
  }

  getRemoveButton(productName: string): Locator {
    return this.getProductRow(productName).locator('a.btn-danger');
  }

  getRentalQualifier(productName: string): Locator {
    return this.getProductRow(productName).getByText('Item for rent, price per hour', {
      exact: true,
    });
  }

  // Quantity actions

  async setQuantity(productName: string, quantity: number | string): Promise<void> {
    await this.getProductQuantity(productName).fill(String(quantity));
  }

  async commitQuantity(productName: string): Promise<void> {
    await this.getProductQuantity(productName).press('Tab');
  }

  async updateQuantity(productName: string, quantity: number | string): Promise<void> {
    await this.setQuantity(productName, quantity);
    await this.commitQuantity(productName);
  }

  // Product removal

  async removeProduct(productName: string): Promise<void> {
    await this.getRemoveButton(productName).click();
  }

  // Checkout

  async proceedToCheckout(): Promise<void> {
    await this.proceedButton.click();
  }
}
