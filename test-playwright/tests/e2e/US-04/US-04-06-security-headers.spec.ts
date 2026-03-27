import { test, expect } from '@playwright/test';

// US-04-06 · Security Headers & API Hardening
// Epic: EPIC-04 — Authentication & Security

test.describe('US-04-06 · Security Headers & API Hardening', () => {

  test('X-Content-Type-Options: nosniff header present', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/settings');
    const headers = response.headers();
    const xContentType = headers['x-content-type-options'];
    expect(xContentType).toBe('nosniff');
  });

  test('X-Frame-Options: DENY header present', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/settings');
    const headers = response.headers();
    const xFrameOptions = headers['x-frame-options'];
    expect(xFrameOptions?.toLowerCase()).toContain('deny');
  });

});
