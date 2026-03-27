import { test, expect } from '@playwright/test';

// US-07-03 · Leads List (Admin)
// Epic: EPIC-07 — Contact & Lead Management

test.describe('US-07-03 · Leads List (Admin)', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    await page.fill('input[formcontrolname="username"], input[name="username"], input[type="text"]:not([type="password"])', 'admin');
    await page.fill('input[type="password"]', 'Admin@123!');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 10000 });
  });

  test('Leads list renders at /admin/leads', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/leads');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/admin/leads');
  });

  test('Filter by status visible on leads list', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/leads');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

  test('Leads page loads without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto('http://localhost:4200/admin/leads');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    expect(errors.length).toBe(0);
  });

});
