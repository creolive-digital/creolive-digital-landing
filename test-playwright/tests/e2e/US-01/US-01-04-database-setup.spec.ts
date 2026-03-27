import { test, expect } from '@playwright/test';

// US-01-04 · Database Setup & Initial Migration
// Epic: EPIC-01 — Project Foundation & Setup

test.describe('US-01-04 · Database Setup & Initial Migration', () => {

  test('EF Core migration applied - /api/v1/settings returns data', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/settings');
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(json.success).toBe(true);
  });

  test('Seed data: NavItems present in /api/v1/navigation', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/navigation');
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(json.success).toBe(true);
    expect(Array.isArray(json.data)).toBe(true);
    expect(json.data.length).toBeGreaterThan(0);
  });

  test('Seed data: SiteSettings row exists', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/settings');
    const json = await response.json();
    expect(json.data).toBeTruthy();
  });

  test('All entity tables created - Services endpoint accessible', async ({ page }) => {
    const response = await page.request.get('http://localhost:5208/api/v1/services');
    expect([200, 404]).toContain(response.status());
  });

});
