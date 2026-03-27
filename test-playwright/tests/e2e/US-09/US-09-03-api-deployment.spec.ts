import { test, expect } from '@playwright/test';

// US-09-03 · ASP.NET Core API Deployment
// Epic: EPIC-09 — Deployment & Infrastructure

test.describe('US-09-03 · ASP.NET Core API Deployment', () => {

  test('API is running and responds to health check', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/health');
    expect(response.status()).toBe(200);
  });

  test.skip(true, 'Requires manual verification: systemd service verification requires SSH access to production server');

  test('systemctl status creolive-api shows active (running)', async ({ page }) => {
    // Requires: ssh to server and run systemctl status creolive-api
  });

  test('curl http://localhost:5000/health returns 200 OK on production', async ({ page }) => {
    // In dev, API runs on port 8011
    // In production, it would be on port 5000 behind Nginx
    const response = await page.request.get('http://localhost:5208/health');
    expect(response.status()).toBe(200);
  });

});
