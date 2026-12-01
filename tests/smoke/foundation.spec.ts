import { test, expect } from '@playwright/test';

test.describe('Framework Foundation', () => {
  test('should load the Toolshop homepage', async ({ page }) => {
    const response = await page.goto('/');

    expect(response?.ok()).toBeTruthy();

    await expect(page).toHaveTitle(/Practice Software Testing/i);
  });
});
