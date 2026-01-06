import { test, expect } from '@playwright/test';

test.describe('About Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about');
    await page.waitForLoadState('networkidle');
  });

  test('should load about page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/关于|诗词唐诗/);
  });

  test('should display about title', async ({ page }) => {
    await expect(page.locator('text=关于诗词唐诗').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display project description', async ({ page }) => {
    await expect(page.locator('text=连接千年诗韵与地方乡音').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display core features section', async ({ page }) => {
    await expect(page.locator('text=核心功能').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display dialect reading feature', async ({ page }) => {
    await expect(page.locator('text=方言吟诵').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display poetry collection feature', async ({ page }) => {
    await expect(page.locator('text=诗词典藏').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display AI generation feature', async ({ page }) => {
    await expect(page.locator('text=AI生成').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display interactive sharing feature', async ({ page }) => {
    await expect(page.locator('text=互动分享').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display supported dialects', async ({ page }) => {
    await expect(page.locator('text=支持的方言').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=普通话').first()).toBeVisible();
    await expect(page.locator('text=粤语').first()).toBeVisible();
    await expect(page.locator('text=吴语').first()).toBeVisible();
    await expect(page.locator('text=闽南语').first()).toBeVisible();
    await expect(page.locator('text=四川话').first()).toBeVisible();
  });

  test('should display tech stack section', async ({ page }) => {
    await expect(page.locator('text=技术支持').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=React').first()).toBeVisible();
    await expect(page.locator('text=TypeScript').first()).toBeVisible();
    await expect(page.locator('text=Ant Design').first()).toBeVisible();
  });

  test('should display contact information', async ({ page }) => {
    await expect(page.locator('text=联系我们').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display project timeline', async ({ page }) => {
    await expect(page.locator('text=项目历程').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=2024年12月').first()).toBeVisible();
  });

  test('should display copyright information', async ({ page }) => {
    await expect(page.locator('text=诗词唐诗').first()).toBeVisible({ timeout: 10000 });
  });
});
