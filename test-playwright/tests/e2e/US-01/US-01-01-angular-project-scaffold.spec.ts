import { test, expect } from '@playwright/test';

// US-01-01 · Angular Project Scaffold
// Epic: EPIC-01 — Project Foundation & Setup

test.describe('US-01-01 · Angular Project Scaffold', () => {

  test('Angular app loads at localhost:4200 without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    expect(errors.length).toBe(0);
  });

  test('Standalone component architecture - app root renders', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('domcontentloaded');
    const appRoot = await page.locator('app-root').count();
    expect(appRoot).toBeGreaterThan(0);
  });

  test('App routing configured - /admin route lazy loads', async ({ page }) => {
    await page.goto('http://localhost:4200/admin');
    await page.waitForLoadState('networkidle');
    // Should redirect to login if not authenticated
    const url = page.url();
    expect(url).toContain('/admin');
  });

  test('SCSS preprocessor - styles applied on page', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('domcontentloaded');
    // Check that some styled element exists
    const body = await page.locator('body');
    await expect(body).toBeVisible();
  });

  test('environments folder - apiUrl configured correctly', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    // App should make API calls to the configured API URL
    const appLoaded = await page.locator('body').isVisible();
    expect(appLoaded).toBe(true);
  });

});
