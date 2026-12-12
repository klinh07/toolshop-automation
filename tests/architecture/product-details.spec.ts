import { test, expect } from '../../fixtures/base.fixture';

test('should display product details', async ({ homePage, productDetailsPage }) => {
  await homePage.goto();
  await homePage.selectProduct('Combination Pliers');

  await productDetailsPage.waitForProductLoaded('Combination Pliers');

  await expect(productDetailsPage.productName).toBeVisible();
  await expect(productDetailsPage.productDescription).toBeVisible();
  await expect(productDetailsPage.unitPrice).toBeVisible();
  await expect(productDetailsPage.quantityInput).toBeVisible();
  await expect(productDetailsPage.addToCartButton).toBeEnabled();
});
