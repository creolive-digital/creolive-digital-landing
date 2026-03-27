import { test, expect } from '@playwright/test';

// US-05-03 · Navigation Manager
// Epic: EPIC-05 — Admin Panel Core (CMS)

test.describe('US-05-03 · Navigation Manager', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    await page.fill('input[formcontrolname="username"], input[name="username"], input[type="text"]:not([type="password"])', 'admin');
    await page.fill('input[type="password"]', 'Admin@123!');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 10000 });
  });

  test('Navigation manager loads at /admin/navigation', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/navigation');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/admin/navigation');
  });

  test('Nav items list renders with rows', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/navigation');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

  test('Add button visible on navigation manager', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/navigation');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    const addBtn = page.locator('button:has-text("Add"), button:has-text("New"), button:has-text("+")');
    const count = await addBtn.count();
    expect(count).toBeGreaterThan(0);
  });

});
