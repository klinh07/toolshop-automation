import { test, expect } from '../../fixtures/base.fixture';

test.describe('HomePage architecture validation', () => {
  test('should display the default product listing', async ({ homePage }) => {
    await homePage.goto();

    await expect(homePage.productCards).toHaveCount(9);
    await expect(homePage.searchInput).toBeVisible();
    await expect(homePage.sortSelect).toBeVisible();
    await expect(homePage.filterPanel).toBeVisible();
  });

  test('should search for pliers', async ({ page, homePage }) => {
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
