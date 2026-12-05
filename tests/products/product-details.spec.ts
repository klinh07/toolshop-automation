import { test, expect } from '@playwright/test';
import { ProductDetailsPage } from '../../pages/ProductDetailsPage';

test('should display product details', async ({ page }) => {
  const productDetailsPage = new ProductDetailsPage(page);

  await page.goto('/');

  await page
    .getByRole('heading', {
      name: 'Combination Pliers',
      exact: true,
    })
    .click();

  await productDetailsPage.waitForProductLoaded('Combination Pliers');

  await expect(productDetailsPage.productName).toBeVisible();
  await expect(productDetailsPage.productDescription).toBeVisible();
  await expect(productDetailsPage.unitPrice).toBeVisible();
  await expect(productDetailsPage.quantityInput).toBeVisible();
  await expect(productDetailsPage.addToCartButton).toBeEnabled();
});
