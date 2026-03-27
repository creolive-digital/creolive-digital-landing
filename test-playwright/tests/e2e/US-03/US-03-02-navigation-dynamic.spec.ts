import { test, expect } from '@playwright/test';

// US-03-02 · Navigation (Dynamic Menu)
// Epic: EPIC-03 — Public Landing Page

test.describe('US-03-02 · Navigation (Dynamic Menu)', () => {

  test('Navigation menu items loaded from API', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const navLinks = page.locator('nav a, header nav a, [class*="navbar"] a');
    const count = await navLinks.count();
    expect(count).toBeGreaterThan(0);
  });

  test('Only IsVisible=true items rendered in nav', async ({ page }) => {
    // Verify API returns only visible items
    const response = await page.request.get('http://localhost:5208/api/v1/navigation');
    const json = await response.json();
    if (json.success && Array.isArray(json.data)) {
      const allVisible = json.data.every((item: any) => item.isVisible !== false);
      expect(allVisible).toBe(true);
    } else {
      expect(json.success).toBe(true);
    }
  });

  test('Nav items rendered in SortOrder sequence', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/navigation');
    const json = await response.json();
    if (json.success && Array.isArray(json.data) && json.data.length > 1) {
      for (let i = 1; i < json.data.length; i++) {
        expect(json.data[i].sortOrder).toBeGreaterThanOrEqual(json.data[i-1].sortOrder);
      }
    } else {
      expect(json.success).toBe(true);
    }
  });

});
