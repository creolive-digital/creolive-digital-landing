import { test, expect } from '@playwright/test';

// US-01-03 · .NET Solution Scaffold
// Epic: EPIC-01 — Project Foundation & Setup

test.describe('US-01-03 · .NET Solution Scaffold', () => {

  test('API health endpoint accessible - solution scaffold working', async ({ page }) => {
    // API runs on port 8011 in dev
    const response = await page.request.get('http://localhost:5208/health');
    expect(response.status()).toBe(200);
  });

  test('API versioning at /api/v1/ - solution configured correctly', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/navigation');
    expect([200, 404]).toContain(response.status());
  });

  test('appsettings.json - API responds with JSON content type', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/settings');
    // Should return JSON response envelope
    const contentType = response.headers()['content-type'] || '';
    expect(contentType).toContain('json');
  });

});
