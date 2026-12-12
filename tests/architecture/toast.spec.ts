import { test, expect } from '../../fixtures/base.fixture';

test.describe('ToastComponent architecture validation', () => {
  test('should locate the shared toast container', async ({ homePage, toast }) => {
    await homePage.goto();

    await expect(toast.root).toBeAttached();
    await expect(toast.alerts).toHaveCount(0);
  });

  test('should observe a notification after adding a product', async ({
    homePage,
    productDetailsPage,
    toast,
  }) => {
    const productName = 'Combination Pliers';

    await homePage.goto();
    await homePage.selectProduct(productName);
    await productDetailsPage.waitForProductLoaded(productName);

    await toast.waitForAllToastsToDisappear();

    await Promise.all([expect(toast.alerts).toHaveCount(1), productDetailsPage.addToCart()]);

    await expect(toast.alerts).toBeVisible();
  });
});
