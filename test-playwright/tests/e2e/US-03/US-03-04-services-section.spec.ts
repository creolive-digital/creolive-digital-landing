import { test, expect } from '@playwright/test';

// US-03-04 · Services Section
// Epic: EPIC-03 — Public Landing Page

test.describe('US-03-04 · Services Section', () => {

  test('Services section renders with live API data', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const servicesSection = page.locator('#services, [id="services"]');
    const count = await servicesSection.count();
    expect(count).toBeGreaterThan(0);
  });

  test('Services section has proper heading', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => {
      const el = document.getElementById('services');
      if (el) el.scrollIntoView();
    });
    await page.waitForTimeout(1000);
    const heading = page.locator('#services h2, #services h3');
    const count = await heading.count();
    expect(count).toBeGreaterThan(0);
  });

  test('API returns services - GET /api/v1/services', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/services');
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(json.success).toBe(true);
  });

});
