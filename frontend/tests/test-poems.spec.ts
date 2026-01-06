import { test, expect } from '@playwright/test';

test.describe('Poems Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/poems');
    await page.waitForLoadState('networkidle');
  });

  test('should load poems page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/诗词唐诗/);
  });

  test('should display poems page title', async ({ page }) => {
    await expect(page.locator('h2:has-text("诗库浏览")').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display filter dropdowns', async ({ page }) => {
    await expect(page.locator('.ant-select').first()).toBeVisible({ timeout: 10000 });
  });

  test('should search poems by keyword', async ({ page }) => {
    const searchInput = page.locator('.ant-input-search input').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
  });

  test('should display poem cards', async ({ page }) => {
    await expect(page.locator('.poem-card').first()).toBeVisible({ timeout: 15000 });
  });

  test('should navigate to poem detail when clicking a poem', async ({ page }) => {
    const poemCard = page.locator('.poem-card').first();
    await poemCard.click();
    await page.waitForURL(/\/poems\//);
  });

  test('should display poem content in detail page', async ({ page }) => {
    await page.goto('/poems/春晓');
    await page.waitForLoadState('networkidle');
    // Verify poem title
    await expect(page.locator('h1:has-text("春晓")').first()).toBeVisible({ timeout: 10000 });
    // Verify poem content
    await expect(page.locator('text=春眠不觉晓').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display poem author information', async ({ page }) => {
    await page.goto('/poems/春晓');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=孟浩然').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display poem background and appreciation', async ({ page }) => {
    await page.goto('/poems/春晓');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=创作背景').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=诗文赏析').first()).toBeVisible({ timeout: 10000 });
  });
});
