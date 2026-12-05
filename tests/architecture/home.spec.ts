import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';

test.describe('HomePage architecture validation', () => {
  test('should display the default product listing', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.goto();

    await expect(homePage.productCards).toHaveCount(9);
    await expect(homePage.searchInput).toBeVisible();
    await expect(homePage.sortSelect).toBeVisible();
    await expect(homePage.filterPanel).toBeVisible();
  });

  test('should search for pliers', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.goto();
    await expect(homePage.productCards).toHaveCount(9);

    const responsePromise = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        url.pathname.endsWith('/products/search') &&
        url.searchParams.get('q') === 'pliers' &&
        response.request().method() === 'GET'
      );
    });

    await homePage.searchProduct('pliers');

    const response = await responsePromise;
    expect(response.ok()).toBeTruthy();

    await expect(homePage.searchCompleted).toBeVisible();
    await expect(homePage.searchTerm).toHaveText('pliers');
    await expect(homePage.productCards).toHaveCount(4);
  });
});
