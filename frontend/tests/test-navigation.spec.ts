import { test, expect } from '@playwright/test';

test.describe('Navigation Tests', () => {
  test('should navigate through all main pages', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Navigate to poems
    await page.click('text=诗库');
    await page.waitForURL(/\/poems/);
    await expect(page).toHaveURL(/\/poems/);

    // Navigate to workshop
    await page.click('text=互动工坊');
    await page.waitForURL(/\/workshop/);
    await expect(page).toHaveURL(/\/workshop/);

    // Navigate to research
    await page.click('text=研究工具');
    await page.waitForURL(/\/research/);
    await expect(page).toHaveURL(/\/research/);

    // Navigate to about
    await page.click('text=关于');
    await page.waitForURL(/\/about/);
    await expect(page).toHaveURL(/\/about/);

    // Navigate back to home
    await page.click('text=诗词唐诗');
    await page.waitForURL('/');
    await expect(page).toHaveURL('/');
  });

  test('should navigate using browser back button', async ({ page }) => {
    await page.goto('/poems');
    await page.waitForURL(/\/poems/);

    await page.goto('/workshop');
    await page.waitForURL(/\/workshop/);

    await page.goto('/research');
    await page.waitForURL(/\/research/);

    await page.goBack();
    await page.waitForURL(/\/workshop/);

    await page.goBack();
    await page.waitForURL(/\/poems/);
  });

  test('should navigate to specific poem by URL', async ({ page }) => {
    await page.goto('/poems/春晓');
    await page.waitForLoadState('networkidle');
    // Verify the poem page loaded by checking for poem title
    await expect(page.locator('h1:has-text("春晓")').first()).toBeVisible({ timeout: 10000 });
    // Verify poem content is displayed
    await expect(page.locator('text=春眠不觉晓').first()).toBeVisible({ timeout: 10000 });
  });

  test('should display correct page titles', async ({ page }) => {
    // All pages have the same base title, check that each page loads successfully
    const pages = ['/', '/poems', '/workshop', '/research', '/about'];

    for (const path of pages) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveTitle(/诗词唐诗/);
    }
  });
});
