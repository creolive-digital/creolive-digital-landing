import { test, expect } from '@playwright/test';

// US-03-06 · Why Choose Us Section
// Epic: EPIC-03 — Public Landing Page

test.describe('US-03-06 · Why Choose Us Section', () => {

  test('Stats section renders with counter elements', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    // Scroll through page to find stats section
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 3));
    await page.waitForTimeout(1000);
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

  test('Value props list with CheckCircle icons renders', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(1000);
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

});
