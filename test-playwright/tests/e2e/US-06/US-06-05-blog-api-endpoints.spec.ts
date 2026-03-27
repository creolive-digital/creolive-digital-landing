import { test, expect } from '@playwright/test';

// US-06-05 · Blog API Endpoints (Backend)
// Epic: EPIC-06 — Blog Module

test.describe('US-06-05 · Blog API Endpoints (Backend)', () => {

  test('GET /api/v1/blog returns published posts without auth', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/blog');
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(json.success).toBe(true);
    expect(Array.isArray(json.data)).toBe(true);
  });

  test('GET /api/v1/blog/tags returns unique tags without auth', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/blog/tags');
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(json.success).toBe(true);
  });

  test('Admin blog endpoints return 401 without JWT', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/admin/blog');
    expect(response.status()).toBe(401);
  });

});
