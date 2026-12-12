import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';
import { ProductDetailsPage } from '../../pages/ProductDetailsPage';
import { CartPage } from '../../pages/CartPage';
import { HeaderComponent } from '../../components/HeaderComponent';

test.describe('HeaderComponent architecture validation', () => {
  test('should navigate to sign in', async ({ page }) => {
    const homePage = new HomePage(page);
    const header = new HeaderComponent(page);
    const loginPage = new LoginPage(page);

    await homePage.goto();
    await header.openSignIn();

    await expect(page).toHaveURL(/#\/auth\/login$/);
    await loginPage.waitForLoginLoaded();
  });

  test('should display cart quantity and open cart', async ({ page }) => {
    const homePage = new HomePage(page);
    const productDetailsPage = new ProductDetailsPage(page);
    const header = new HeaderComponent(page);
    const cartPage = new CartPage(page);

    const productName = 'Combination Pliers';

    await homePage.goto();
    await homePage.selectProduct(productName);
    await productDetailsPage.waitForProductLoaded(productName);

    await productDetailsPage.addToCart();

    await expect(header.cartQuantity).toHaveText('1');

    await header.openCart();
    await cartPage.waitForCartLoaded();

    await expect(cartPage.getProductRow(productName)).toBeVisible();
  });

  test('should navigate using the mobile menu', async ({ page }) => {
    await page.setViewportSize({
      width: 390,
      height: 844,
    });

    const homePage = new HomePage(page);
    const header = new HeaderComponent(page);
    const loginPage = new LoginPage(page);

    await homePage.goto();

    await expect(header.mobileMenuToggle).toBeVisible();

    await expect(header.mobileMenuToggle).toHaveAttribute('aria-expanded', 'false');

    await header.openSignIn();

    await expect(page).toHaveURL(/#\/auth\/login$/);
    await loginPage.waitForLoginLoaded();
  });
});
