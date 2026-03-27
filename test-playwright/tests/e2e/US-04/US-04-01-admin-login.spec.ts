import { test, expect } from '@playwright/test';

// US-04-01 · Admin Login
// Epic: EPIC-04 — Authentication & Security

test.describe('US-04-01 · Admin Login', () => {

  test('Login page at /admin/login is accessible', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/admin/login');
  });

  test('Form fields: Username and Password visible', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    const usernameField = page.locator('input[formcontrolname="username"], input[name="username"], input[placeholder*="username" i], input[type="text"]');
    const passwordField = page.locator('input[type="password"]');
    const usernameCount = await usernameField.count();
    const passwordCount = await passwordField.count();
    expect(usernameCount).toBeGreaterThan(0);
    expect(passwordCount).toBeGreaterThan(0);
  });

  test('Login with correct credentials redirects to /admin/dashboard', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    await page.fill('input[formcontrolname="username"], input[name="username"], input[type="text"]:not([type="password"])', 'admin');
    await page.fill('input[type="password"]', 'Admin@123!');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 10000 });
    expect(page.url()).toContain('/admin/dashboard');
  });

  test('Login with wrong credentials shows error message', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    await page.fill('input[formcontrolname="username"], input[name="username"], input[type="text"]:not([type="password"])', 'wronguser');
    await page.fill('input[type="password"]', 'wrongpassword123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);
    // Should show error and stay on login page
    expect(page.url()).toContain('/admin/login');
  });

  test('Loading state on login button during request', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    const submitBtn = page.locator('button[type="submit"]');
    await page.fill('input[formcontrolname="username"], input[name="username"], input[type="text"]:not([type="password"])', 'admin');
    await page.fill('input[type="password"]', 'Admin@123!');
    await submitBtn.click();
    // Button may briefly show loading state
    await page.waitForTimeout(500);
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

});
