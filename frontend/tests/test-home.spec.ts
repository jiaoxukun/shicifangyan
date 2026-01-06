import { test, expect } from '@playwright/test';

test.describe('Home Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('should load home page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/诗词唐诗/);
  });

  test('should display navigation menu with correct items', async ({ page }) => {
    await expect(page.locator('text=首页').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=诗库').first()).toBeVisible();
    await expect(page.locator('text=互动工坊').first()).toBeVisible();
    await expect(page.locator('text=研究工具').first()).toBeVisible();
    await expect(page.locator('text=关于').first()).toBeVisible();
  });

  test('should display logo', async ({ page }) => {
    await expect(page.locator('text=诗词唐诗').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display search input', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="搜索"]').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to poems page when clicking poems menu', async ({ page }) => {
    await page.click('text=诗库');
    await page.waitForURL(/\/poems/);
    await expect(page).toHaveURL(/\/poems/);
  });

  test('should navigate to workshop page when clicking workshop menu', async ({ page }) => {
    await page.click('text=互动工坊');
    await page.waitForURL(/\/workshop/);
    await expect(page).toHaveURL(/\/workshop/);
  });

  test('should navigate to research page when clicking research menu', async ({ page }) => {
    await page.click('text=研究工具');
    await page.waitForURL(/\/research/);
    await expect(page).toHaveURL(/\/research/);
  });

  test('should navigate to about page when clicking about menu', async ({ page }) => {
    await page.click('text=关于');
    await page.waitForURL(/\/about/);
    await expect(page).toHaveURL(/\/about/);
  });

  test('should navigate back to home when clicking logo', async ({ page }) => {
    await page.click('text=诗库');
    await page.waitForURL(/\/poems/);
    await page.click('text=诗词唐诗');
    await page.waitForURL('/');
    await expect(page).toHaveURL('/');
  });

  test('should display footer with copyright', async ({ page }) => {
    await expect(page.locator('footer')).toContainText('诗词唐诗');
  });

  test('should display login button when not authenticated', async ({ page }) => {
    await expect(page.locator('text=登录 / 注册').first()).toBeVisible({ timeout: 10000 });
  });
});
