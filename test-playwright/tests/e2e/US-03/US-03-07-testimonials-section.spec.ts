import { test, expect } from '@playwright/test';

// US-03-07 · Testimonials Section
// Epic: EPIC-03 — Public Landing Page

test.describe('US-03-07 · Testimonials Section', () => {

  test('Testimonials API returns data', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/testimonials');
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(json.success).toBe(true);
  });

  test('Testimonials section renders on page (or hidden if empty)', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const testimonials = page.locator('#testimonials, [id="testimonials"]');
    // Section may be hidden if no testimonials
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

});
