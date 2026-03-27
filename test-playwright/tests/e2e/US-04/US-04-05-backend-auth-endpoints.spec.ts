import { test, expect } from '@playwright/test';

// US-04-05 · Backend Auth Endpoints
// Epic: EPIC-04 — Authentication & Security

test.describe('US-04-05 · Backend Auth Endpoints', () => {

  test('POST /api/v1/auth/login returns 200 with access token on correct credentials', async ({ page }) => {
    const response = await page.request.post('http://localhost:5208/api/v1/auth/login', {
      data: { username: 'admin', password: 'Admin@123!' },
      headers: { 'Content-Type': 'application/json' }
    });
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.data).toHaveProperty('accessToken');
  });

  test('POST /api/v1/auth/login returns 401 on wrong credentials', async ({ page }) => {
    const response = await page.request.post('http://localhost:5208/api/v1/auth/login', {
      data: { username: 'admin', password: 'wrongpassword123!' },
      headers: { 'Content-Type': 'application/json' }
    });
    expect(response.status()).toBe(401);
  });

});
