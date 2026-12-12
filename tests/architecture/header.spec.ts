import { test, expect } from '../../fixtures/base.fixture';

test.describe('HeaderComponent architecture validation', () => {
  test('should navigate to sign in', async ({ page, homePage, header, loginPage }) => {
    await homePage.goto();
    await header.openSignIn();

    await expect(page).toHaveURL(/#\/auth\/login$/);
    await loginPage.waitForLoginLoaded();
  });

  test('should display cart quantity and open cart', async ({
    homePage,
    productDetailsPage,
    header,
    cartPage,
  }) => {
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

  test('should navigate using the mobile menu', async ({ page, homePage, header, loginPage }) => {
    await page.setViewportSize({
      width: 390,
      height: 844,
    });

    await homePage.goto();

    await expect(header.mobileMenuToggle).toBeVisible();

    await expect(header.mobileMenuToggle).toHaveAttribute('aria-expanded', 'false');

    await header.openSignIn();

    await expect(page).toHaveURL(/#\/auth\/login$/);
    await loginPage.waitForLoginLoaded();
  });
});
