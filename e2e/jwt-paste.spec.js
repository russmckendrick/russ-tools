import { Buffer } from 'node:buffer';
import { expect, test } from '@playwright/test';

// Unsigned, fabricated and deliberately unusable as a credential.
const token = [
  Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url'),
  Buffer.from('{"name":"Paste-panel test fixture"}').toString('base64url'),
  'inert',
].join('.');
const handoffKey = 'rt:jwt:handoff';

for (const activation of ['chip', 'Enter']) {
  test(`JWT paste panel decodes after ${activation} without sending the token`, async ({ page }) => {
    const requestData = [];
    page.on('request', (request) => {
      requestData.push([request.url(), request.postData() ?? '']);
    });

    await page.goto('/');
    const input = page.locator('#rt-jump-input');
    await input.fill(token);
    const chip = page.locator('#rt-jump-hint a');
    await expect(chip).toHaveAttribute('href', '/jwt');
    expect(await page.evaluate((key) => sessionStorage.getItem(key), handoffKey)).toBeNull();

    if (activation === 'chip') await chip.click();
    else await input.press('Enter');

    await expect(page).toHaveURL(/\/jwt$/);
    const decoder = page.getByPlaceholder('Paste your JWT token here...');
    await expect(decoder).toHaveValue(token);
    await expect(page.getByRole('tabpanel').locator('pre').filter({ hasText: 'Paste-panel test fixture' })).toBeVisible();
    expect(requestData.flat().every((value) => !value.includes(token))).toBe(true);
    expect(await page.evaluate((key) => sessionStorage.getItem(key), handoffKey)).toBeNull();

    await page.reload();
    await expect(decoder).toHaveValue('');
    await page.goBack();
    await expect(input).toHaveValue('');
  });
}

test('the JWT shortcut opens a clean decoder when tab storage is unavailable', async ({ page }) => {
  await page.addInitScript((key) => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new Error('Test fixture: storage blocked');
      return setItem.call(this, name, value);
    };
  }, handoffKey);
  await page.goto('/');
  await page.locator('#rt-jump-input').fill(token);
  await page.locator('#rt-jump-hint a').click();
  await expect(page).toHaveURL(/\/jwt$/);
  await expect(page.getByPlaceholder('Paste your JWT token here...')).toHaveValue('');
});
