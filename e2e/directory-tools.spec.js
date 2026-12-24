import { Buffer } from 'node:buffer';
import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { readFileSync } from 'node:fs';

const examples = {
  'azure-nsg': 'Shadowed by Web',
  'azure-resource-id': 'Microsoft.Network/virtualNetworks/subnets',
  'email-headers': '4 s',
  'mac-lookup': '28-6F-B9-12-34-56',
  'markdown-links': 'Missing heading',
  'cookie-inspector': 'Requires Secure',
  'env-editor': 'Last value wins',
  redactor: 'Distinct values',
  'text-toolbox': 'Reading time',
};

const checks = {
  ...examples,
  'azure-policy': 'Assignment parameters',
  'graph-permissions': 'User.Read',
  'license-comparison': 'shared plans',
  'dynamic-groups': 'Excluded',
  'json-query': 'Query result',
  'diagram-playground': 'Drawing',
  'markdown-editor': 'Document outline',
  'front-matter': 'Valid YAML',
  'qr-code': 'Scan to check',
  'image-optimiser': 'Optimised image',
  metadata: 'Original properties',
  'social-card': 'LinkedIn',
  'fake-data': 'JSON preview',
  compose: 'Service map',
  csp: 'Controls which parents can embed this page.',
  bandwidth: 'Transfer time',
  semver: 'Matches',
  'dns-propagation': 'Answers agree',
};

for (const [id, expected] of Object.entries(checks)) {
  test(id + ' works on a phone and a desktop', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 320, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
    if (id === 'dns-propagation')
      await page.route(/https:\/\/(1\.1\.1\.1|dns\.google)\//, (route) =>
        route.fulfill({ json: { Status: 0, Answer: [{ data: '192.0.2.9', TTL: 120, type: 1 }] } }),
      );
    await page.goto('/' + id);
    const island = page.locator('.rt-island');
    await expect(island.locator('.rt-field').first()).toBeVisible();
    if (id in examples) await island.getByText('Load example', { exact: true }).click();
    if (id === 'dns-propagation') await island.getByText('Check DNS').click();
    if (id === 'azure-policy') await island.getByLabel('Search', { exact: true }).fill('Allowed locations');
    if (id === 'metadata' || id === 'image-optimiser')
      await island.locator('input[type=file]').setInputFiles('public/og/default.png');
    await expect(island).toContainText(expected);
    if ([
      'diagram-playground', 'compose', 'dns-propagation', 'graph-permissions', 'dynamic-groups',
      'bandwidth', 'license-comparison', 'azure-resource-id', 'email-headers',
    ].includes(id))
      await expect(island.locator('.rt-diagram-scroll > svg')).toBeVisible();
    if (id === 'redactor')
      await expect(island.locator('textarea[readonly]')).toHaveValue(
        'USER_001 from IP_001\npassword=SECRET_001\nIP_001 signed out',
      );
    if (id === 'json-query') {
      await island.getByLabel('Language').selectOption('JMESPath');
      await expect(island.locator('textarea[readonly]')).toHaveValue('[\n  "east"\n]');
    }
    if (id === 'front-matter') {
      await island.getByLabel('Format').selectOption('TOML');
      await expect(island).toContainText('Valid TOML');
    }
    if (id === 'markdown-editor') {
      await island
        .getByLabel('Markdown', { exact: true })
        .fill('# Sample\n\n![photo](https://example.org/a.jpg)\n\n<script>alert(1)</script>');
      await expect(island.locator('article')).toContainText('Sample');
      await expect(island.locator('article img, article script')).toHaveCount(0);
    }
    if (id === 'qr-code' || id === 'diagram-playground') {
      for (const type of ['SVG', 'PNG']) {
        const [download] = await Promise.all([
          page.waitForEvent('download'),
          island.getByText('Save ' + type).click(),
        ]);
        const bytes = readFileSync(await download.path());
        if (type === 'SVG') expect(bytes.toString()).toContain('<svg');
        else expect(bytes.subarray(1, 4).toString()).toBe('PNG');
      }
    }
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: width === 320 ? 'dark' : 'light' });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      await expect(island.locator('.rt-field').first()).toHaveCSS('border-top-width', '1px');
    }
    expect(errors).toEqual([]);
  });
}

test('PDF copy drops document properties and preserves pages', async ({ page }) => {
  const doc = await PDFDocument.create();
  doc.addPage();
  doc.setAuthor('Test author');
  await page.goto('/metadata');
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'test.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) });
  await expect(page.locator('.rt-island')).toContainText('Test author');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByText('Save cleaned copy').click(),
  ]);
  const copy = await PDFDocument.load(readFileSync(await download.path()), { updateMetadata: false });
  expect(copy.getPageCount()).toBe(1);
  expect(copy.getAuthor()).toBeUndefined();
});

for (const [id, input] of [
  ['cookie-inspector', 'Set-Cookie: sample=private-value; Secure'],
  ['mac-lookup', '28:6F:B9:12:34:56'],
  ['csp', "Content-Security-Policy: default-src 'self'"],
  ['azure-resource-id', '/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/notes'],
]) {
  test(id + ' receives a directory value once without putting it in a URL', async ({ page }) => {
    await page.goto('/');
    const search = page.getByRole('searchbox');
    await search.fill(input);
    await expect(page.locator('#rt-jump-hint a')).toHaveAttribute('href', '/' + id);
    await search.press('Enter');
    await expect(page.locator('.rt-island .rt-field').first()).toHaveValue(input);
    expect(new URL(page.url()).pathname).toBe('/' + id);
    expect(new URL(page.url()).search).toBe('');
    await page.reload();
    await expect(page.locator('.rt-island .rt-field').first()).toBeVisible();
    await expect(page.locator('.rt-island .rt-field').first()).not.toHaveValue(input);
  });
}
