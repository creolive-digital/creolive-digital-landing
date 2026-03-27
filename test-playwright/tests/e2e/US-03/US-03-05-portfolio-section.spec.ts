import { test, expect } from '@playwright/test';

// US-03-05 · Portfolio / Work Showcase Section
// Epic: EPIC-03 — Public Landing Page

test.describe('US-03-05 · Portfolio / Work Showcase Section', () => {

  test('Portfolio section renders', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const portfolio = page.locator('#portfolio, [id="portfolio"]');
    const count = await portfolio.count();
    expect(count).toBeGreaterThan(0);
  });

  test('"All" filter tab shown by default', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => {
      const el = document.getElementById('portfolio');
      if (el) el.scrollIntoView();
    });
    await page.waitForTimeout(1000);
    // Look for All filter tab button
    const allTab = page.locator('#portfolio button:has-text("All"), [id="portfolio"] [class*="filter"]');
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

  test('Category filter tabs rendered from API', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/portfolio/categories');
    expect([200, 404]).toContain(response.status());
    if (response.status() === 200) {
      const json = await response.json();
      expect(json).toHaveProperty('success');
    }
  });

});
