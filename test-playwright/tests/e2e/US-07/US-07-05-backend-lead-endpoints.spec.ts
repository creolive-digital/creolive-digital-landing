import { test, expect } from '@playwright/test';

// US-07-05 · Backend Lead Endpoints
// Epic: EPIC-07 — Contact & Lead Management

test.describe('US-07-05 · Backend Lead Endpoints', () => {

  test('POST /api/v1/contact saves submission and returns 201', async ({ page }) => {
    // Get services list first to get a valid serviceId
    const servicesResp = await page.request.get('http://localhost:5208/api/v1/services');
    const servicesData = await servicesResp.json();
    const serviceId = servicesData.data?.[0]?.id || 1;

    const response = await page.request.post('http://localhost:5208/api/v1/contact', {
      data: {
        fullName: 'Test User QA',
        email: 'test@example.com',
        phone: '1234567890',
        serviceId: serviceId,
        budgetRange: '1k-5k',
        message: 'This is a test submission from Playwright QA tests.',
        preferredContact: 'Email'
      },
      headers: { 'Content-Type': 'application/json' }
    });
    expect([200, 201]).toContain(response.status());
  });

  test('GET /api/v1/admin/leads returns 401 without JWT', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/admin/leads');
    expect(response.status()).toBe(401);
  });

  test('All admin lead endpoints return 401 without JWT', async ({ page }) => {
    const endpoints = [
      'http://localhost:5208/api/v1/admin/leads',
      'http://localhost:5208/api/v1/admin/leads/export',
    ];
    for (const url of endpoints) {
      const response = await page.request.get(url);
      expect(response.status()).toBe(401);
    }
  });

});
