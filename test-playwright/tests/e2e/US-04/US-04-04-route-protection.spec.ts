import { test, expect } from '@playwright/test';

// US-04-04 · Route Protection (AuthGuard)
// Epic: EPIC-04 — Authentication & Security

test.describe('US-04-04 · Route Protection (AuthGuard)', () => {

  test('Direct navigation to /admin/dashboard without auth redirects to login', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/dashboard');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/admin/login');
  });

  test('Direct navigation to /admin/services without auth redirects to login', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/services');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/admin/login');
  });

  test('Already-authenticated user visiting /admin/login redirected to dashboard', async ({ page }) => {
    // First login
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    await page.fill('input[formcontrolname="username"], input[name="username"], input[type="text"]:not([type="password"])', 'admin');
    await page.fill('input[type="password"]', 'Admin@123!');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 10000 });

    // Now try to visit login page again
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    // Should redirect to dashboard
    expect(page.url()).toContain('/admin/dashboard');
  });

});
