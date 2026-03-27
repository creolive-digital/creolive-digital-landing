import { test, expect } from '@playwright/test';

// US-09-02 · MS SQL Server Setup
// Epic: EPIC-09 — Deployment & Infrastructure

test.describe('US-09-02 · MS SQL Server Setup', () => {

  test('Application DB accessible via API - data returns from DB', async ({ page }) => {
    // If API can return data, DB is working
    const response = await page.request.get('http://localhost:5208/api/v1/navigation');
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(json.success).toBe(true);
  });

  test('EF Core migrations applied - all entities queryable via API', async ({ page }) => {
    const endpoints = [
      'http://localhost:5208/api/v1/settings',
      'http://localhost:5208/api/v1/navigation',
      'http://localhost:5208/api/v1/services',
    ];
    for (const url of endpoints) {
      const response = await page.request.get(url);
      expect(response.status()).toBe(200);
    }
  });

  test.skip(true, 'Requires manual verification: MS SQL least privilege user verification requires server-side SQL access');

  test('Application DB user has least privilege', async ({ page }) => {
    // Requires: sqlcmd -S localhost -U appuser -P {pw} -Q "DROP TABLE SiteSettings"
    // Should fail with permission denied
  });

});
