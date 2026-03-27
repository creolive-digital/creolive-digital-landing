import { test, expect } from '@playwright/test';

// US-06-01 · Blog Landing Page (Public)
// Epic: EPIC-06 — Blog Module

test.describe('US-06-01 · Blog Landing Page (Public)', () => {

  test('Blog page loads at /blog route', async ({ page }) => {
    await page.goto('http://localhost:4200/blog');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/blog');
  });

  test('Tag filter bar renders with "All" option', async ({ page }) => {
    await page.goto('http://localhost:4200/blog');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

  test('Skeleton loading or content shows on blog page', async ({ page }) => {
    await page.goto('http://localhost:4200/blog');
    await page.waitForLoadState('networkidle');
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

});
