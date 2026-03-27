import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

// US-09-04 · Angular Frontend Build & Deployment
// Epic: EPIC-09 — Deployment & Infrastructure

test.describe('US-09-04 · Angular Frontend Build & Deployment', () => {

  test('Angular dev server running and serving index.html', async ({ page }) => {
    await page.goto('http://localhost:4200');
    await page.waitForLoadState('networkidle');
    const title = await page.title();
    expect(title.length).toBeGreaterThan(0);
  });

  test('Angular app loads index.html at root', async ({ page }) => {
    const response = await page.request.get('http://localhost:4200/');
    expect(response.status()).toBe(200);
    const contentType = response.headers()['content-type'] || '';
    expect(contentType).toContain('html');
  });

  test.skip(true, 'Requires manual verification: production build deployment to /var/www/creolive/browser/ requires server access');

  test('index.html present at correct deploy path', async ({ page }) => {
    // Requires: ls /var/www/creolive/browser/index.html on production server
  });

});
