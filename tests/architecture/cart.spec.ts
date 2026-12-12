import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { ProductDetailsPage } from '../../pages/ProductDetailsPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutLoginPage } from '../../pages/CheckoutLoginPage';
import { HeaderComponent } from '../../components/HeaderComponent';

test.describe('CartPage architecture validation', () => {
  const productName = 'Combination Pliers';

  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    const homePage = new HomePage(page);
    const productDetailsPage = new ProductDetailsPage(page);

    cartPage = new CartPage(page);

    await homePage.goto();
    await homePage.selectProduct(productName);

    await productDetailsPage.waitForProductLoaded(productName);
    await productDetailsPage.addToCart();

    const header = new HeaderComponent(page);
    await header.openCart();

    await cartPage.waitForCartLoaded();

    await expect(cartPage.getProductRow(productName)).toHaveCount(1);

    await expect(cartPage.getProductRow(productName)).toBeVisible();

    await expect(cartPage.getProductQuantity(productName)).toHaveValue('1');
  });

  test('should display product in cart', async () => {
    await expect(cartPage.productRows).toHaveCount(1);

    await expect(cartPage.getProductTitle(productName)).toHaveText(productName);

    await expect(cartPage.getUnitPrice(productName)).toHaveText('$14.15');

    await expect(cartPage.cartTotal).toHaveText('$14.15');
  });

  test('should update product quantity', async () => {
    await cartPage.updateQuantity(productName, 3);

    await expect(cartPage.getProductQuantity(productName)).toHaveValue('3');

    await expect(cartPage.cartTotal).toHaveText('$42.45');
  });

  test('should proceed to customer login', async ({ page }) => {
    const checkoutLoginPage = new CheckoutLoginPage(page);

    await cartPage.proceedToCheckout();

    await checkoutLoginPage.waitForLoginLoaded();

    await expect(cartPage.cartStep).toBeHidden();

    await expect(checkoutLoginPage.form.emailInput).toBeVisible();

    await expect(checkoutLoginPage.form.passwordInput).toBeVisible();
  });

  test('should validate required checkout login fields', async ({ page }) => {
    const checkoutLoginPage = new CheckoutLoginPage(page);

    await cartPage.proceedToCheckout();

    await checkoutLoginPage.waitForLoginLoaded();

    await checkoutLoginPage.form.submit();

    await expect(checkoutLoginPage.emailRequiredError).toBeVisible();

    await expect(checkoutLoginPage.passwordRequiredError).toBeVisible();
  });
});
