import { test, expect } from '@playwright/test';
import { compressConfig } from '../src/core/sharelink.js';

test('edits, exports and saves the same live names with legacy shares', async ({ page }) => {
  const formState = { resourceType: ['kv|azurerm_key_vault', 'st|azurerm_storage_account'],
    workload: 'shop', environment: 'production', region: 'uk-south', instance: '001' };
  await page.goto('/azure-naming?config=' + compressConfig({ formState }));
  await expect(page.getByText('kv-shop-prod-uks-001')).toBeVisible();
  await page.getByLabel('Workload', { exact: true }).fill('Pay--Now');
  await expect(page.getByText(/Consecutive hyphens/)).toBeVisible();
  await expect(page.getByText('stpaynowproduks001')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  await page.locator('#workload').fill('billing');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'Reset' }).click();
  await page.getByRole('button', { name: 'Saved (1)' }).click();
  await page.getByRole('button', { name: 'Load', exact: true }).click();
  await expect(page.getByText('kv-billing-prod-uks-001')).toBeVisible();
  for (const [label, ext] of [['CSV', 'csv'], ['Excel', 'xlsx']]) {
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: label, exact: true }).click();
    expect((await download).suggestedFilename()).toBe('azure-resource-names.' + ext);
  }
});

test('keyboard selection and group additions fit on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/azure-naming');
  await page.getByRole('button', { name: 'Clear all' }).click();
  await page.getByRole('button', { name: 'Add resources' }).click();
  const input = page.getByRole('searchbox', { name: 'Search resource types' });
  await input.fill('function app');
  await input.press('Enter');
  await page.getByLabel('Workload group').selectOption('storage');
  await page.getByRole('button', { name: /Add group/ }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText('func-shop-dev-uks-001')).toBeVisible();
  await expect(page.getByText('blob-shop-dev-uks-001')).toBeVisible();
  await page.locator('#region').selectOption('austriaeast');
  await expect(page.getByText('blob-shop-dev-ate-001')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
