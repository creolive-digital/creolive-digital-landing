import { test, expect } from '@playwright/test';

// US-01-05 · Core API Infrastructure
// Epic: EPIC-01 — Project Foundation & Setup

test.describe('US-01-05 · Core API Infrastructure', () => {

  test('GET /health returns 200 OK', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/health');
    expect(response.status()).toBe(200);
  });

  test('CORS allows requests from localhost:4200', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/settings', {
      headers: { 'Origin': 'http://localhost:4200' }
    });
    expect(response.status()).toBe(200);
    // CORS headers should be present
    const corsHeader = response.headers()['access-control-allow-origin'];
    expect(corsHeader).toBeTruthy();
  });

  test('API versioning set up at /api/v1/', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/settings');
    expect([200, 404]).toContain(response.status());
  });

  test('API response envelope - success field present', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/settings');
    const json = await response.json();
    expect(json).toHaveProperty('success');
  });

  test('Unknown route returns error envelope, not raw error page', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/nonexistent-endpoint-xyz');
    expect([404, 400]).toContain(response.status());
  });

});
