import process from 'node:process';
import { expect, test } from '@playwright/test';

test('inspects a public page and compares the cards at phone and desktop widths', async ({ page }) => {
  await page.route('**/api/social?*', route => route.fulfill({ json: {
    finalUrl: 'https://example.com/',
    tags: [['og:title', 'Example headline'], ['twitter:title', 'Alternate headline'],
      ['og:image', 'https://example.com/' + 'a'.repeat(200)]],
    images: { ['https://example.com/' + 'a'.repeat(200)]: {
      bytes: 68, data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXxkAAAAASUVORK5CYII=',
    } },
  } }));
  await page.goto('/social-card');
  await page.getByLabel('Public URL').fill('example.com');
  await page.getByRole('button', { name: 'Check URL' }).click();
  await expect(page.getByText('Example headline', { exact: true }).filter({ visible: true })).toHaveCount(5);
  await expect(page.getByText('Alternate headline', { exact: true }).filter({ visible: true })).toBeVisible();
  await expect(page.getByText('1 × 1 px', { exact: false })).toBeVisible();
  await expect(page.getByText('68 bytes · Within 5 MB')).toBeVisible();
  await expect(page.getByText('68 bytes · Under 5 MB · Archived guidance')).toBeVisible();
  await page.getByText('Extracted tags', { exact: false }).click();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(page.getByRole('heading', { name: 'Microsoft Teams' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Slack' })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByText('Edit example text', { exact: false })).toBeVisible();
});

test('live lookup of russ.tools', async ({ request }) => {
  test.skip(!process.env.SOCIAL_LIVE);
  const response = await request.get('/api/social?url=https%3A%2F%2Fruss.tools%2F');
  const result = await response.json();
  expect(result.error).toBeUndefined();
  expect(result.tags.some(([key]) => key === 'og:title')).toBe(true);
  expect(Object.values(result.images).some(image => image.data)).toBe(true);
});
