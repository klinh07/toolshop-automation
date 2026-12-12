import { test, expect } from '../../fixtures/base.fixture';

test.describe('CartPage architecture validation', () => {
  const productName = 'Combination Pliers';

  test.beforeEach(async ({ homePage, productDetailsPage, cartPage, header }) => {
    await homePage.goto();
    await homePage.selectProduct(productName);

    await productDetailsPage.waitForProductLoaded(productName);
    await productDetailsPage.addToCart();

    await header.openCart();

    await cartPage.waitForCartLoaded();

    await expect(cartPage.getProductRow(productName)).toHaveCount(1);

    await expect(cartPage.getProductRow(productName)).toBeVisible();

    await expect(cartPage.getProductQuantity(productName)).toHaveValue('1');
  });

  test('should display product in cart', async ({ cartPage }) => {
    await expect(cartPage.productRows).toHaveCount(1);

    await expect(cartPage.getProductTitle(productName)).toHaveText(productName);

    await expect(cartPage.getUnitPrice(productName)).toHaveText('$14.15');

    await expect(cartPage.cartTotal).toHaveText('$14.15');
  });

  test('should update product quantity', async ({ cartPage }) => {
    await cartPage.updateQuantity(productName, 3);

    await expect(cartPage.getProductQuantity(productName)).toHaveValue('3');

    await expect(cartPage.cartTotal).toHaveText('$42.45');
  });

  test('should proceed to customer login', async ({ cartPage, checkoutLoginPage }) => {
    await cartPage.proceedToCheckout();

    await checkoutLoginPage.waitForLoginLoaded();

    await expect(cartPage.cartStep).toBeHidden();

    await expect(checkoutLoginPage.form.emailInput).toBeVisible();

    await expect(checkoutLoginPage.form.passwordInput).toBeVisible();
  });

  test('should validate required checkout login fields', async ({
    cartPage,
    checkoutLoginPage,
  }) => {
    await cartPage.proceedToCheckout();

    await checkoutLoginPage.waitForLoginLoaded();

    await checkoutLoginPage.form.submit();

    await expect(checkoutLoginPage.emailRequiredError).toBeVisible();

    await expect(checkoutLoginPage.passwordRequiredError).toBeVisible();
  });
});
