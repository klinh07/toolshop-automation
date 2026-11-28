import { test, expect, type Page } from '@playwright/test';

async function addProduct(page: Page, productId: number) {
  await page.goto(`http://localhost:4200/#/product/${productId}`);
  await page.locator('[data-test="add-to-cart"]').click();
}

async function openCart(page: Page) {
  await page.goto('http://localhost:4200/#/checkout');
}

test.describe('Shopping Cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:4200/#/');
  });

  test('Cart table displays item details and columns', async ({ page }) => {
    // 1. Start from a fresh browser state and add an in-stock product to the cart.
    await addProduct(page, 1);
    await expect(page.locator('a[href="#/checkout"]').or(page.getByRole('link', { name: /cart/i })).first()).toBeVisible();

    // 2. Navigate through the header cart icon to the checkout cart page.
    await openCart(page);

    // 3. Inspect the table headers and the added product row.
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Item' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Quantity' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Price' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Total' }).first()).toBeVisible();
    await expect(page.getByText('Combination Pliers', { exact: true })).toBeVisible();
    await expect(page.getByRole('spinbutton')).toHaveValue('1');
    await expect(page.getByRole('row', { name: /Combination Pliers/ }).locator('[data-test="delete"], button').last()).toBeVisible();
  });

  test('Update item quantity recalculates totals', async ({ page }) => {
    // 1. Add an item and change its quantity to 3.
    await addProduct(page, 1);
    await openCart(page);

    const quantity = page.getByRole('spinbutton');
    await quantity.fill('3');
    await quantity.press('Enter');

    // 2. Verify the update confirmation and recalculated totals.
    await expect(page.getByText('Product quantity updated.', { exact: true })).toBeVisible();
    await expect(quantity).toHaveValue('3');
    await expect(page.getByRole('row', { name: /Combination Pliers/ })).toContainText('$14.15');
    await expect(page.getByRole('row', { name: /Total/ })).toContainText('$42.45');

    // 3. Change the quantity back to 1.
    await quantity.fill('1');
    await quantity.press('Enter');
    await expect(page.getByText('Product quantity updated.', { exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: /Total/ })).toContainText('$14.15');
  });

  test('Quantity boundary and invalid input handling', async ({ page }) => {
    await addProduct(page, 1);
    await openCart(page);

    const quantity = page.getByRole('spinbutton');
    for (const invalidQuantity of ['0', '-1', '1.5', 'abc']) {
      await quantity.fill(invalidQuantity);
      await quantity.press('Enter');
      await expect(page.locator('body')).not.toContainText(/NaN|Infinity/);
      await expect(quantity).not.toHaveValue('0');
      await expect(quantity).not.toHaveValue('-1');
    }

    await quantity.fill('999999');
    await quantity.press('Enter');
    await expect(page.locator('body')).not.toContainText(/NaN|Infinity/);
  });

  test('Delete a cart item', async ({ page }) => {
    await addProduct(page, 1);
    await openCart(page);

    const row = page.getByRole('row', { name: /Combination Pliers/ });
    await row.locator('[data-test="delete"], button').last().click();

    await expect(page.getByText('Your shopping cart is empty', { exact: true })).toBeVisible();
    await expect(page.getByText('Combination Pliers', { exact: true })).not.toBeVisible();

    await addProduct(page, 1);
    await addProduct(page, 2);
    await openCart(page);
    await expect(page.getByText('Combination Pliers', { exact: true })).toBeVisible();
    await expect(page.getByText('Pliers', { exact: true })).toBeVisible();

    await page.getByRole('row', { name: /Combination Pliers/ }).locator('[data-test="delete"], button').last().click();
    await expect(page.getByText('Combination Pliers', { exact: true })).not.toBeVisible();
    await expect(page.getByText('Pliers', { exact: true })).toBeVisible();
  });

  test('Empty cart state', async ({ page }) => {
    await openCart(page);
    await expect(page.getByText('Your shopping cart is empty', { exact: true })).toBeVisible();
    await expect(page.getByRole('table')).not.toBeVisible();
    await expect(page.getByRole('button', { name: /Proceed|checkout/i })).not.toBeVisible();
  });

  test('Proceed advances checkout', async ({ page }) => {
    await addProduct(page, 1);
    await openCart(page);

    await expect(page.getByRole('row', { name: /Combination Pliers/ })).toBeVisible();
    await page.getByRole('button', { name: 'Proceed to checkout' }).click();

    await expect(page).toHaveURL(/.*#\/checkout/);
    await expect(page.getByText(/Sign in|Address|Payment/i).first()).toBeVisible();
  });

  test('Discount badge and original/discounted prices', async ({ page }) => {
    await addProduct(page, 1);
    await openCart(page);

    const row = page.getByRole('row', { name: /Combination Pliers/ });
    await expect(row).toContainText(/discount|sale|%/i);
    await expect(row).toContainText(/\$[0-9]+\.[0-9]{2}/);

    const quantity = page.getByRole('spinbutton');
    await quantity.fill('2');
    await quantity.press('Enter');
    await expect(row).toContainText(/discount|sale|%/i);

    await row.locator('[data-test="delete"], button').last().click();
    await expect(row).not.toBeVisible();
  });

  test('Combined rental and non-rental discount', async ({ page }) => {
    await addProduct(page, 1);
    await addProduct(page, 2);
    await openCart(page);

    await expect(page.getByText('Combination Pliers', { exact: true })).toBeVisible();
    await expect(page.getByText('Pliers', { exact: true })).toBeVisible();
    await expect(page.getByText(/15%|15 %/i)).toBeVisible();
    await expect(page.getByText(/subtotal/i).first()).toBeVisible();
    await expect(page.getByText(/discount/i).first()).toBeVisible();
    await expect(page.getByText(/total/i).last()).toBeVisible();
  });

  test('Combined discount removed after category removal', async ({ page }) => {
    await addProduct(page, 1);
    await addProduct(page, 2);
    await openCart(page);

    await expect(page.getByText(/15%|15 %/i)).toBeVisible();

    await page.getByRole('row', { name: /Combination Pliers/ }).locator('[data-test="delete"], button').last().click();
    await expect(page.getByText(/15%|15 %/i)).not.toBeVisible();

    await addProduct(page, 1);
    await openCart(page);
    await page.getByRole('row', { name: /^Pliers/ }).locator('[data-test="delete"], button').last().click();
    await expect(page.getByText(/15%|15 %/i)).not.toBeVisible();
  });

  test('Cart state survives page refresh and navigation', async ({ page }) => {
    await addProduct(page, 1);
    await openCart(page);

    const quantity = page.getByRole('spinbutton');
    await quantity.fill('2');
    await quantity.press('Enter');
    await expect(quantity).toHaveValue('2');

    await page.reload();
    await expect(page.getByText('Combination Pliers', { exact: true })).toBeVisible();
    await expect(page.getByRole('spinbutton')).toHaveValue('2');

    await page.goto('http://localhost:4200/#/');
    await openCart(page);
    await expect(page.getByText('Combination Pliers', { exact: true })).toBeVisible();
    await expect(page.getByRole('spinbutton')).toHaveValue('2');
  });
});
