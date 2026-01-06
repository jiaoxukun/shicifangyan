import { test, expect } from '@playwright/test';

test.describe('My Cards Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/my-cards');
    await page.waitForLoadState('networkidle');
  });

  test('should load my-cards page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/卡片|诗词唐诗/);
  });

  test('should display my cards title', async ({ page }) => {
    await expect(page.locator('text=我的卡片').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display empty state when no cards', async ({ page }) => {
    await expect(page.locator('text=暂无生成的卡片').first()).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to workshop from empty state', async ({ page }) => {
    const workshopLink = page.locator('a:has-text("去互动工坊生成卡片")');
    if (await workshopLink.isVisible()) {
      await workshopLink.click();
      await page.waitForURL(/\/workshop/);
    }
  });
});
