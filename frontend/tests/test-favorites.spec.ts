import { test, expect } from '@playwright/test';

test.describe('Favorites Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/favorites');
    await page.waitForLoadState('networkidle');
  });

  test('should load favorites page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/收藏|诗词唐诗/);
  });

  test('should display favorites title', async ({ page }) => {
    await expect(page.locator('text=我的收藏').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display empty state when no favorites', async ({ page }) => {
    await expect(page.locator('text=暂无收藏的诗作').first()).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to poems page from empty state', async ({ page }) => {
    const browseButton = page.locator('button:has-text("去诗库浏览")');
    if (await browseButton.isVisible()) {
      await browseButton.click();
      await page.waitForURL(/\/poems/);
    }
  });
});
