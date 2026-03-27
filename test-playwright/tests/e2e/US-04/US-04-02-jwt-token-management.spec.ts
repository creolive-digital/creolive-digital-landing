import { test, expect } from '@playwright/test';

// US-04-02 · JWT Token Management
// Epic: EPIC-04 — Authentication & Security

test.describe('US-04-02 · JWT Token Management', () => {

  test('API calls to admin endpoints include Authorization header after login', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    await page.fill('input[formcontrolname="username"], input[name="username"], input[type="text"]:not([type="password"])', 'admin');
    await page.fill('input[type="password"]', 'Admin@123!');

    let hasAuthHeader = false;
    page.on('request', req => {
      if (req.url().includes('/api/v1/admin/') && req.headers()['authorization']) {
        hasAuthHeader = true;
      }
    });

    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(2000);
    // After successful login, API calls should include auth header
    expect(hasAuthHeader).toBe(true);
  });

  test('Unauthenticated access to admin API returns 401', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/admin/dashboard');
    expect(response.status()).toBe(401);
  });

});
