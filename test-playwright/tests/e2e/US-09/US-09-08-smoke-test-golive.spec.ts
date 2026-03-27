import { test, expect } from '@playwright/test';

// US-09-08 · Smoke Test & Go-Live Checklist
// Epic: EPIC-09 — Deployment & Infrastructure

test.describe('US-09-08 · Smoke Test & Go-Live Checklist', () => {

  test('Homepage loads at development URL', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toBe('http://localhost:4200/');
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

  test('Admin login works with correct credentials', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/login');
    await page.waitForLoadState('networkidle');
    await page.fill('input[formcontrolname="username"], input[name="username"], input[type="text"]:not([type="password"])', 'admin');
    await page.fill('input[type="password"]', 'Admin@123!');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 10000 });
    expect(page.url()).toContain('/admin/dashboard');
  });

  test('/admin/* without login redirects to /admin/login', async ({ page }) => {
    await page.goto('http://localhost:4200/admin/dashboard');
    await page.waitForURL(/\/admin\/login/, { timeout: 5000 });
    expect(page.url()).toContain('/admin/login');
  });

  test.skip(true, 'Requires manual verification: SSL padlock and production URL checks require access to live production environment');

  test('SSL padlock shows green in production', async ({ page }) => {
    // Requires: real browser check on https://creolive.digital
  });

});
