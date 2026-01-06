import { test, expect } from '@playwright/test';

test.describe('Research Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/research');
    await page.waitForLoadState('networkidle');
  });

  test('should load research page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/研究工具|诗词唐诗/);
  });

  test('should display research title', async ({ page }) => {
    await expect(page.locator('text=研究工具').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display statistics cards', async ({ page }) => {
    await expect(page.locator('text=收录诗作').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=方言种类').first()).toBeVisible();
  });

  test('should display vocabulary statistics table', async ({ page }) => {
    await expect(page.locator('text=词汇使用统计').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display poem type distribution', async ({ page }) => {
    await expect(page.locator('text=诗歌类型分布').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display data export section', async ({ page }) => {
    await expect(page.locator('text=数据导出').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display hot search terms', async ({ page }) => {
    await expect(page.locator('text=热门搜索词').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=春晓').first()).toBeVisible();
  });
});
