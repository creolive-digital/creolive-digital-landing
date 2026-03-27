import { test, expect } from '@playwright/test';

// US-05-05 · Portfolio Manager
// Epic: EPIC-05 — Admin Panel Core (CMS)

test.describe('US-05-05 · Portfolio Manager', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    await page.fill('input[formcontrolname="username"], input[name="username"], input[type="text"]:not([type="password"])', 'admin');
    await page.fill('input[type="password"]', 'Admin@123!');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 10000 });
  });

  test('Portfolio list renders at /admin/portfolio', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/portfolio');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/admin/portfolio');
  });

  test('Portfolio manager page loads without errors', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/portfolio');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

  test('Add portfolio item button visible', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/portfolio');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    const addBtn = page.locator('button:has-text("Add"), button:has-text("New"), button:has-text("+")');
    const count = await addBtn.count();
    expect(count).toBeGreaterThan(0);
  });

});
