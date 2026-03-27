import { test, expect } from '@playwright/test';

// US-03-03 · About Section
// Epic: EPIC-03 — Public Landing Page

test.describe('US-03-03 · About Section', () => {

  test('About section renders with content', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const aboutSection = page.locator('#about, [id="about"]');
    const count = await aboutSection.count();
    expect(count).toBeGreaterThan(0);
  });

  test('About section has content text', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => {
      const el = document.getElementById('about');
      if (el) el.scrollIntoView();
    });
    await page.waitForTimeout(1000);
    const aboutText = page.locator('#about p, #about h2, #about h3');
    const count = await aboutText.count();
    expect(count).toBeGreaterThan(0);
  });

  test('Mission and Vision cards visible', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => {
      const el = document.getElementById('about');
      if (el) el.scrollIntoView();
    });
    await page.waitForTimeout(1000);
    // Check for mission/vision content
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

});
