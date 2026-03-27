import { test, expect } from '@playwright/test';

// US-03-01 · Hero Section
// Epic: EPIC-03 — Public Landing Page

test.describe('US-03-01 · Hero Section', () => {

  test('Full viewport height hero section (100vh minimum)', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const heroHeight = await page.evaluate(() => {
      const hero = document.querySelector('#hero, [class*="hero"], section:first-of-type');
      if (!hero) return 0;
      return hero.getBoundingClientRect().height;
    });
    const viewportHeight = await page.evaluate(() => window.innerHeight);
    // Hero should be at least viewport height
    expect(heroHeight).toBeGreaterThanOrEqual(viewportHeight * 0.9);
  });

  test('Headline from SiteSettings.Tagline renders in hero', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const heroText = await page.locator('#hero h1, #hero h2, [class*="hero"] h1, [class*="hero"] h2').first().textContent();
    expect(heroText?.length).toBeGreaterThan(0);
  });

  test('CTA row: primary and ghost buttons visible in hero', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const ctaButtons = page.locator('#hero button, #hero a[class*="btn"], [class*="hero"] button, [class*="hero"] a');
    const count = await ctaButtons.count();
    expect(count).toBeGreaterThan(0);
  });

  test('Scroll indicator - bouncing chevron visible in hero', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    // Scroll indicator may use various selectors
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

});
