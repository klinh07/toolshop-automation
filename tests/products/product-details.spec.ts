import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { ProductDetailsPage } from '../../pages/ProductDetailsPage';

test('should display product details', async ({ page }) => {
  const homePage = new HomePage(page);
  const productDetailsPage = new ProductDetailsPage(page);

  await homePage.goto();
  await homePage.selectProduct('Combination Pliers');

  await productDetailsPage.waitForProductLoaded('Combination Pliers');

  await expect(productDetailsPage.productName).toBeVisible();
  await expect(productDetailsPage.productDescription).toBeVisible();
  await expect(productDetailsPage.unitPrice).toBeVisible();
  await expect(productDetailsPage.quantityInput).toBeVisible();
  await expect(productDetailsPage.addToCartButton).toBeEnabled();
});
