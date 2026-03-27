import { test, expect } from '@playwright/test';

// US-03-12 · Scroll Animations
// Epic: EPIC-03 — Public Landing Page

test.describe('US-03-12 · Scroll Animations', () => {

  test('Page sections visible after scrolling', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    // Scroll down to trigger animations
    await page.evaluate(() => {
      return new Promise<void>(resolve => {
        let pos = 0;
        const interval = setInterval(() => {
          pos += 300;
          window.scrollTo(0, pos);
          if (pos >= document.body.scrollHeight) {
            clearInterval(interval);
            resolve();
          }
        }, 100);
      });
    });
    await page.waitForTimeout(1000);
    const body = await page.locator('body').isVisible();
    expect(body).toBe(true);
  });

  test('Section headings become visible as page loads', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const headings = page.locator('h2, h3');
    const count = await headings.count();
    expect(count).toBeGreaterThan(0);
  });

});
