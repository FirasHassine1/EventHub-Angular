import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';

mkdirSync('screenshots', { recursive: true });

test('initial display, filtering, empty state and favorite toggle', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page).toHaveURL(/\/events$/);
  await expect(page.locator('app-event-card')).toHaveCount(6);
  await expect(page.getByRole('link', { name: 'Events', exact: true })).toHaveClass(/active/);
  await expect.poll(() => page.locator('app-event-card img').evaluateAll(images => images.every(img => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await page.screenshot({ path: 'screenshots/01-catalog.png', fullPage: true });
  await page.getByLabel('Category').selectOption('Workshop');
  await expect(page.locator('app-event-card')).toHaveCount(2);
  await page.getByLabel('Search events').fill('no-matching-event');
  await expect(page.getByText('No events available')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('app-event-card')).toHaveCount(6);
  const card = page.locator('app-event-card').first();
  await card.getByRole('button', { name: /Add to favorites/ }).click();
  await expect(card.getByRole('button', { name: /Remove from favorites/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole("button", { name: "♥ Favorites (1)", exact: true })).toBeVisible();
  await page.getByRole('button', { name: '♥ Favorites (1)', exact: true }).click();
  await expect(page.locator('app-event-card')).toHaveCount(1);
  await card.getByRole('button', { name: /Remove from favorites/ }).click();
  await expect(page.getByText('No events available')).toBeVisible();
  await expect(page.getByRole('button', { name: '♥ Favorites (0)', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('details, direct routes, invalid IDs, active menu and 404', async ({ page }) => {
  await page.goto('/events');
  await page.locator('app-event-card').first().getByRole('button', { name: /Add to favorites/ }).click();
  await page.locator('app-event-card').first().getByRole('link', { name: /View details/ }).click();
  await expect(page).toHaveURL(/\/events\/1$/);
  await expect(page.getByRole('heading', { name: 'TypeScript Workshop' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Events', exact: true })).toHaveClass(/active/);
  await page.screenshot({ path: 'screenshots/02-details.png', fullPage: true });
  await page.getByRole('link', { name: 'Back to events' }).click();
  await expect(page.locator('app-event-card').first().getByRole('button', { name: /Remove from favorites/ })).toBeVisible();
  await page.goto('/events/4');
  await expect(page.getByRole('heading', { name: 'Campus Football Cup' })).toBeVisible();
  await page.goto('/events/999');
  await expect(page.getByRole('heading', { name: 'Event not found' })).toBeVisible();
  await page.goto('/events/invalid');
  await expect(page.getByRole('heading', { name: 'Event not found' })).toBeVisible();
  await page.goto('/unknown-route');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('about lazy loading and navigation', async ({ page }, testInfo) => {
  const initialScripts = new Set<string>();
  const deferredScripts = new Set<string>();
  let navigating = false;
  page.on('request', request => {
    if (request.resourceType() === 'script') (navigating ? deferredScripts : initialScripts).add(request.url());
  });
  await page.goto('/events');
  await expect(page.locator('app-event-card')).toHaveCount(6);
  await page.waitForLoadState('networkidle');
  navigating = true;
  await page.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'About EventHub' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'About', exact: true })).toHaveClass(/active/);
  const newScripts = [...deferredScripts].filter(url => !initialScripts.has(url));
  expect(newScripts.length, 'Expected a deferred JavaScript request on first About navigation').toBeGreaterThan(0);
  await testInfo.attach('deferred-scripts', { body: JSON.stringify(newScripts, null, 2), contentType: 'application/json' });
  console.log('Deferred script requests:', newScripts);
  await page.screenshot({ path: 'screenshots/03-about.png', fullPage: true });
});

test('mobile catalog fits the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/events');
  await expect(page.locator('app-event-card')).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'screenshots/04-mobile.png', fullPage: true });
});
