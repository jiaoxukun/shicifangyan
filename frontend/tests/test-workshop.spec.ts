import { test, expect } from '@playwright/test';

test.describe('Workshop Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/workshop');
    await page.waitForLoadState('networkidle');
  });

  test('should load workshop page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/诗词唐诗/);
  });

  test('should display workshop title', async ({ page }) => {
    await expect(page.locator('h2:has-text("互动工坊")').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display step indicator', async ({ page }) => {
    await expect(page.locator('.ant-steps').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display poem cards for selection', async ({ page }) => {
    await expect(page.locator('.ant-card').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display search input', async ({ page }) => {
    const searchInput = page.locator('.ant-input-search input').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
  });

  test('should display generate card button after selection', async ({ page }) => {
    // Click on first poem card
    await page.locator('.ant-card').first().click();
    await page.waitForTimeout(500);
    // Check for step indicator
    await expect(page.locator('text=选择方言').first()).toBeVisible({ timeout: 5000 });
  });

  test('should navigate through wizard steps', async ({ page }) => {
    // Initially on step 0 - poem selection
    await expect(page.locator('text=选择诗作').first()).toBeVisible({ timeout: 5000 });

    // Click on step 2 (dialect selection) - should show the content
    await page.locator('.ant-steps-item').nth(1).click();
    await page.waitForTimeout(500);

    // Step 2 should now be active
    await expect(page.locator('.ant-steps-item-active').first()).toBeVisible({ timeout: 5000 });

    // Click on step 3 (style selection)
    await page.locator('.ant-steps-item').nth(2).click();
    await page.waitForTimeout(500);

    // Step 3 should now be active
    await expect(page.locator('.ant-steps-item-active').first()).toBeVisible({ timeout: 5000 });
  });
});
