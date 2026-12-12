import { expect, test } from '@playwright/test';

const styles = (locator) => locator.evaluate(element => {
  const style = getComputedStyle(element);
  return {
    background: style.backgroundColor,
    border: style.borderColor,
    radius: style.borderRadius,
    caret: style.caretColor,
    outline: style.outlineColor,
    font: style.fontFamily,
    size: style.fontSize,
    line: style.lineHeight,
    padding: style.padding,
  };
});

for (const colorScheme of ['light', 'dark']) {
  test(`paired editors align and keep a visible focus outline in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/base64');
    const input = page.getByRole('textbox', { name: 'Input' });
    const output = page.getByRole('textbox', { name: 'Output' });
    const select = page.getByRole('combobox', { name: 'Encoding Type' });
    await expect(input).toBeEditable();
    await expect(output).toHaveAttribute('readonly');
    await page.evaluate(() => document.fonts.ready);

    const heading = page.getByRole('heading', { name: 'Input', exact: true });
    expect((await styles(heading)).font).toBe((await styles(page.locator('h1'))).font);
    const editable = await styles(input);
    expect((await styles(select)).background).toBe(editable.background);
    expect((await styles(output)).background).not.toBe(editable.background);
    expect((await styles(output)).radius).toBe(editable.radius);
    const checkAlignment = async () => {
      const left = await input.boundingBox();
      const right = await output.boundingBox();
      expect(left.y).toBe(right.y);
      expect(left.height).toBe(right.height);
    };
    await checkAlignment();
    await input.focus();
    await page.keyboard.press('Tab');
    await expect(output).toBeFocused();
    await expect(output).toHaveCSS('outline-style', 'solid');
    await expect(output).toHaveCSS('outline-width', '2px');
    expect((await styles(output)).outline).toBe(editable.caret);
    await input.fill('Field Guide');
    await page.getByRole('button', { name: 'Encode', exact: true }).click();
    await expect(output).toHaveValue('RmllbGQgR3VpZGU=');
    await checkAlignment();
  });
}

test.describe('touch controls', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 700 } });

  test('native and custom selects match the neighbouring input', async ({ page }) => {
    for (const [path, field, picker] of [
      ['/azure-naming', 'Workload', 'Environment'],
      ['/subnet-calculator', 'IPv4 or IPv6 address', 'Prefix'],
    ]) {
      await page.goto(path);
      const input = page.getByRole('textbox', { name: field });
      const select = page.getByRole('combobox', { name: picker, exact: true });
      const { background, border, radius } = await styles(input);
      expect(await styles(select)).toMatchObject({ background, border, radius, size: '16px' });
      expect((await input.boundingBox()).height).toBe((await select.boundingBox()).height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  });

  test('the syntax layer and editable text use the same metrics', async ({ page }) => {
    await page.goto('/data-converter');
    const input = page.getByRole('textbox', { name: 'Input data' });
    await input.fill('{"title":"A long value that wraps across several lines in the editor"}');
    const code = page.locator('.code-highlight').first();
    await expect(code).toBeVisible();
    const { font, size, line, padding } = await styles(input);
    expect(size).toBe('16px');
    expect(await styles(code)).toMatchObject({ font, size, line, padding });
    expect(await styles(code.locator('code'))).toMatchObject({ font, size, line });
    await expect(input.locator('..')).toHaveCSS('outline-width', '2px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});
