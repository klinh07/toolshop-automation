import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { ProductDetailsPage } from '../../pages/ProductDetailsPage';
import { ToastComponent } from '../../components/ToastComponent';

test.describe('ToastComponent architecture validation', () => {
  test('should locate the shared toast container', async ({ page }) => {
    const homePage = new HomePage(page);
    const toast = new ToastComponent(page);

    await homePage.goto();

    await expect(toast.root).toBeAttached();
    await expect(toast.alerts).toHaveCount(0);
  });

  test('should observe a notification after adding a product', async ({ page }) => {
    const homePage = new HomePage(page);
    const productDetailsPage = new ProductDetailsPage(page);
    const toast = new ToastComponent(page);

    const productName = 'Combination Pliers';

    await homePage.goto();
    await homePage.selectProduct(productName);
    await productDetailsPage.waitForProductLoaded(productName);

    await toast.waitForAllToastsToDisappear();

    await Promise.all([expect(toast.alerts).toHaveCount(1), productDetailsPage.addToCart()]);

    await expect(toast.alerts).toBeVisible();
  });
});
