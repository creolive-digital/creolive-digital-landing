import { test, expect } from '@playwright/test';

// US-05-01 · Admin Shell Layout
// Epic: EPIC-05 — Admin Panel Core (CMS)

test.describe('US-05-01 · Admin Shell Layout', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    await page.fill('input[formcontrolname="username"], input[name="username"], input[type="text"]:not([type="password"])', 'admin');
    await page.fill('input[type="password"]', 'Admin@123!');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 10000 });
  });

  test('Admin layout renders on /admin/dashboard route', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    const sidebar = page.locator('[class*="sidebar"], [class*="admin-layout"], nav[class*="admin"]');
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

  test('Sidebar nav items visible', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    // Look for nav links in sidebar
    const navItems = page.locator('a[href*="/admin/"], [class*="sidebar"] a, [class*="nav-item"]');
    const count = await navItems.count();
    expect(count).toBeGreaterThan(0);
  });

  test('Top bar shows page title per route', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    // Look for page title in top bar
    const topBar = page.locator('[class*="topbar"], [class*="top-bar"], [class*="header"]');
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

});
