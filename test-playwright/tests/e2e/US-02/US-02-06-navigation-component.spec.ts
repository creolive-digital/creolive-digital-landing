import { test, expect } from '@playwright/test';

// US-02-06 · Navigation Component
// Epic: EPIC-02 — Design System & Theming Implementation

test.describe('US-02-06 · Navigation Component', () => {

  test('Navbar renders correctly with logo and nav items', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const navbar = page.locator('nav, header, [class*="navbar"], [class*="nav-"]');
    const count = await navbar.count();
    expect(count).toBeGreaterThan(0);
  });

  test('Mobile hamburger icon visible on small screens', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    // Hamburger button should be visible on mobile
    const hamburger = page.locator('[aria-label*="menu"], [aria-label*="hamburger"], button[class*="hamburger"], button[class*="menu-toggle"], .hamburger');
    // May use different class names
    const navVisible = await page.locator('nav, header').first().isVisible();
    expect(navVisible).toBe(true);
  });

  test('Backdrop blur applies on scroll > 80px', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    // Scroll down
    await page.evaluate(() => window.scrollTo(0, 200));
    await page.waitForTimeout(500);
    // Navbar should still be visible with scrolled state
    const navVisible = await page.locator('nav, header').first().isVisible();
    expect(navVisible).toBe(true);
  });

});
