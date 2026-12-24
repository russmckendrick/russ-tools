import { expect, test } from '@playwright/test';

test('a chapter link opens an illustrated list and survives history navigation', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Microsoft & Azure' }).click();
  await expect(page).toHaveURL(/#microsoft-azure$/);
  await expect(page.locator('#rt-hero .rt-illustration use')).toHaveAttribute('href', '#art-cloud');
  await expect(page.locator('#filters [aria-checked=true]')).toBeInViewport({ ratio: 0.95 });
  await expect(page.locator('#board .rt-card:visible .rt-illustration').first()).toBeVisible();
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('Tool index');
  await expect(page.locator('#board .rt-card .rt-illustration:visible')).toHaveCount(0);
  await page.goForward();
  await expect(page.locator('h1')).toHaveText('Microsoft & Azure');
});

test('pasted values stay out of the catalogue URL, typed names open tools', async ({ page }) => {
  await page.goto('/?q=subnet');
  const field = page.getByRole('searchbox');
  await expect(field).toHaveValue('subnet');
  await field.dispatchEvent('paste');
  await field.fill('dns');
  await expect(page).toHaveURL('/');
  await field.fill('example.com');
  await expect(page.locator('#rt-jump-hint a').first()).toBeVisible();
  await field.press('Escape');
  await page.locator('h1').click();
  await page.keyboard.press('/');
  await expect(field).toBeFocused();
  await field.fill('dns');
  await expect(page).toHaveURL('/?q=dns');
  await field.press('Enter');
  await expect(page).toHaveURL('/dns-lookup');
});

test('the tool bookmark shares its pressed state with the catalogue', async ({ page }) => {
  await page.goto('/base64');
  const pin = page.getByRole('button', { name: 'Pin Base64 Encoder/Decoder' });
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.rt-brand').click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#rt-mine [data-group=pinned] a')).toHaveAttribute('href', '/base64');
  await pin.click();
  await page.goto('/base64');
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
});

test('both site marks follow the page theme through overrides, reloads and system changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/email-dns-analyser');
  const toggle = page.locator('[data-theme-toggle]');
  const [outline, steel] = await page.locator('body').evaluate(body => {
    const style = getComputedStyle(body);
    return [style.color, style.backgroundColor];
  });
  const checkMarks = async (theme) => {
    await expect(page.locator('html')).toHaveClass(new RegExp(theme));
    await expect.poll(() => page.evaluate(() => document.body.getAnimations().length)).toBe(0);
    const ink = await page.locator('body').evaluate(body => getComputedStyle(body).color);
    for (const region of ['header', 'footer']) {
      const home = page.locator(region).getByRole('link', { name: 'russ.tools', exact: true });
      await expect(home.locator('.rt-lettering path').first()).toHaveCSS('fill', ink);
      const spanner = home.locator('.rt-spanner path').first();
      await expect(home.locator('.rt-mascot path[fill="var(--orange)"]')).toHaveCSS('stroke', outline);
      await expect(spanner).toHaveCSS('stroke', outline);
      await expect(spanner).toHaveCSS('fill', steel);
    }
    return ink;
  };

  const light = await checkMarks('light');
  await toggle.click();
  await toggle.click();
  const dark = await checkMarks('dark');
  expect(dark).not.toBe(light);
  await page.reload();
  expect(await checkMarks('dark')).toBe(dark);
  await toggle.click();
  expect(await checkMarks('light')).toBe(light);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await checkMarks('dark')).toBe(dark);
  await toggle.click();
  expect(await checkMarks('light')).toBe(light);
});

test('reduced motion leaves the artwork visible without an entrance or hover animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto('/');
  const hero = page.locator('#rt-hero .rt-illustration');
  await expect(hero.locator('use')).toHaveAttribute('href', '#art-index');
  await expect(page.locator('#index-cursor')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.rt-spanner').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.rt-eyes').first()).toHaveCSS('animation-name', 'none');
  const image = await hero.boundingBox();
  const title = await page.locator('h1').boundingBox();
  expect(image.x).toBeGreaterThanOrEqual(title.x + title.width - 1);
  expect(image.y).toBeLessThan(title.y + title.height);
  expect(image.y + image.height).toBeGreaterThan(title.y);
  await page.locator('.rt-brand').hover();
  for (const selector of ['.rt-mascot', '#rt-hero .rt-illustration', '.rt-section']) {
    const item = page.locator(selector).first();
    await expect(item).toHaveCSS('animation-name', 'none');
    await expect(item).toHaveCSS('opacity', '1');
  }
  await page.getByRole('link', { name: 'Microsoft & Azure' }).click();
  await expect(hero.locator('use')).toHaveAttribute('href', '#art-cloud');
  await expect(page.locator('#cloud-bird')).toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('.rt-spanner').first()).toHaveCSS('animation-name', 'rt-spanner-turn');
  await expect(page.locator('.rt-eyes').first()).toHaveCSS('animation-name', 'rt-eyes-blink');
  await expect(page.locator('#cloud-bird')).toHaveCSS('animation-name', 'rt-cloud-glide');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(hero.locator('use')).toHaveAttribute('href', '#art-cloud');
  await expect(page.locator('#cloud-bird')).toHaveCSS('animation-name', 'none');
});

test('prefix slider and selector update the same CIDR in both address families', async ({ page }) => {
  for (const [ip, prefix, bits] of [['192.168.1.130', 25, 32], ['2001:db8::', 48, 128]]) {
    await page.goto(`/subnet-calculator/${ip}/${prefix}`);
    const range = page.getByRole('slider', { name: 'Adjust prefix length' });
    await expect(range).toHaveAttribute('max', String(bits));
    await expect(range).toHaveValue(String(prefix));
    await range.press('ArrowRight');
    await expect(page.locator('#prefix-select')).toHaveText(`/${prefix + 1}`);
    await expect(page.locator('#cidr-input')).toHaveValue(`${ip}/${prefix + 1}`);
    await page.locator('#prefix-select').click();
    await page.getByRole('option', { name: `/${prefix}`, exact: true }).click();
    await expect(range).toHaveValue(String(prefix));
    await expect(page.locator('#cidr-input')).toHaveValue(`${ip}/${prefix}`);
  }
});

test('long Azure operations wrap within the phone help page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/azure-rbac/help');
  await expect(page.locator('.rt-help-article')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('IPv4 headline values fit their columns', async ({ page }) => {
  await page.goto('/subnet-calculator/192.168.123.130/25');
  const values = page.locator('dl').filter({ hasText: 'Usable hosts' }).first().locator('dd');
  await expect(values).toHaveCount(4);
  for (const width of [1280, 820, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(() => values.evaluateAll((nodes) => nodes.every((node) =>
      node.scrollWidth <= node.clientWidth && node.offsetHeight <= Math.ceil(parseFloat(getComputedStyle(node).lineHeight))
    ))).toBe(true);
  }
});

test('editor themes recolour drawings and persist independently of the mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/');
  const root = page.locator('html');
  const dialog = page.getByRole('dialog', { name: 'Themes' });
  const trigger = page.getByRole('button', { name: 'Themes', exact: true });
  await trigger.click();
  const radio = (name) => dialog.getByRole('radio', { name, exact: true });
  await expect(radio('Field Guide')).toBeChecked();
  const swatch = dialog.locator('.rt-palette-sample i').first();
  const original = await swatch.evaluate((node) => getComputedStyle(node).backgroundColor);
  const colours = new Set();
  for (const mode of ['Dark', 'Light']) {
    await radio(mode).check();
    for (const option of await dialog.locator('[name="palette"]').all()) {
      await option.check();
      await expect(root).toHaveAttribute('data-palette', await option.getAttribute('value'));
      const primary = await page.locator('.rt-palette-done').evaluate((el) => getComputedStyle(el).backgroundColor);
      await expect(page.locator('#art-index [fill="var(--print)"]').first()).toHaveCSS('fill', primary);
      await expect(page.locator('#art-cloud [fill="var(--orange)"]').first()).toHaveCSS('fill', primary);
      await expect(page.locator('#art-azure-nsg [fill="var(--print)"]').first()).toHaveCSS('fill', primary);
      colours.add(await root.evaluate((el) => getComputedStyle(el).getPropertyValue('--color-surface')));
    }
  }
  expect(colours.size).toBe(16);
  await radio('Dracula').check();
  await radio('System').check();
  await expect(swatch).toHaveCSS('background-color', original);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.goto('/azure-nsg/help');
  await expect(root).toHaveAttribute('data-palette', 'dracula');
  await expect(root).toHaveClass(/dark/);
  await expect(page.locator('.rt-illustration use')).toHaveAttribute('href', '#art-azure-nsg');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(root).toHaveClass(/light/);
  await expect(root).toHaveAttribute('data-palette', 'dracula');
});

test('themes work by keyboard in the mobile menu', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('button', { name: 'Themes', exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Field Guide' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'github');
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Themes', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
});
