import { test, expect } from '@playwright/test';

test.describe('Profile Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
  });

  test('should load profile page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/诗词唐诗/);
  });

  test('should display login prompt when not authenticated', async ({ page }) => {
    await expect(page.locator('text=登录后享受更多功能').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display login button', async ({ page }) => {
    const loginButton = page.locator('button:has-text("立即登录")');
    await expect(loginButton).toBeVisible({ timeout: 10000 });
  });

  test('should open login modal when clicking login button', async ({ page }) => {
    await page.click('button:has-text("立即登录")');
    await expect(page.locator('text=登录 / 注册').first()).toBeVisible({ timeout: 5000 });
  });

  test('should display email input in login modal', async ({ page }) => {
    await page.click('button:has-text("立即登录")');
    await expect(page.locator('input[placeholder*="邮箱"]').first()).toBeVisible({ timeout: 5000 });
  });

  test('should display password input in login modal', async ({ page }) => {
    await page.click('button:has-text("立即登录")');
    await expect(page.locator('input[type="password"]').first()).toBeVisible({ timeout: 5000 });
  });
});
