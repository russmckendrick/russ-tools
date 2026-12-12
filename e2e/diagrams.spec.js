import { expect, test } from '@playwright/test';

test.use({ colorScheme: 'light', reducedMotion: 'reduce' });

const pageColour = (page, property) =>
  page.locator('body').evaluate((body, key) => getComputedStyle(body)[key], property);

const insideBar = (label) => label.evaluate((text) => {
  const bar = text.parentElement.querySelector('rect').getBoundingClientRect();
  const box = text.getBoundingClientRect();
  return box.left >= bar.left && box.right <= bar.right;
});

test('CIDR ranges use paper in light mode and retain label contrast on a theme change', async ({ page }) => {
  await page.goto('/cidr-workbench');
  const charts = page.locator('.rt-diagram');
  await expect(charts).toHaveCount(2);
  const light = await pageColour(page, 'backgroundColor');
  for (const chart of await charts.all()) {
    await expect(chart).toHaveCSS('background-color', light);
    expect(await insideBar(chart.locator('.pele-crit .pele-label'))).toBe(true);
    await expect(chart.locator('.pele-task:not(.pele-crit) .pele-label').first())
      .toHaveCSS('fill', await pageColour(page, 'color'));
  }

  const toggle = page.locator('[data-theme-toggle]');
  await toggle.click();
  await toggle.click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(charts.first()).not.toHaveCSS('background-color', light);
  const dark = await charts.first().evaluate((chart) => getComputedStyle(chart).backgroundColor);
  await expect(page.locator('body')).toHaveCSS('background-color', dark);
  const foreground = await pageColour(page, 'color');
  await expect(charts.first().locator('.pele-crit .pele-label')).not.toHaveCSS('fill', foreground);

  await page.getByLabel('Primary CIDR set').fill('192.0.2.0/30\n192.0.2.255/32');
  const outside = charts.first().locator('.pele-crit .pele-label');
  await expect(outside).toHaveCount(2);
  for (const label of await outside.all()) {
    expect(await insideBar(label)).toBe(false);
    await expect(label).toHaveCSS('fill', foreground);
  }
  await toggle.click();
  await expect(charts.first()).toHaveCSS('background-color', light);
  await expect(page.locator('body')).toHaveCSS('background-color', light);
  await expect(outside.first()).toHaveCSS('fill', await pageColour(page, 'color'));
});

test('BGP tree nodes, edges and captions repaint in place and wide trees scroll locally', async ({ page }) => {
  const data = {
    'as-overview': { holder: 'Example Networks' },
    'announced-prefixes': {
      prefixes: Array.from({ length: 8 }, (_, i) => ({ prefix: `2001:db8:${i + 1}::/48` })),
    },
    'routing-status': {},
  };
  await page.route('https://stat.ripe.net/data/**', (route) => {
    const endpoint = new URL(route.request().url()).pathname.split('/')[2];
    return route.fulfill({ json: { status: 'ok', data: data[endpoint] } });
  });
  await page.goto('/bgp-explorer/AS64496');
  const tree = page.locator('.rt-diagram');
  await expect(tree.locator('figcaption')).toHaveText('8 originated prefixes.');
  const colours = () => tree.evaluate((figure) => [
    getComputedStyle(figure).backgroundColor,
    getComputedStyle(figure.querySelector('.pele-node.accent rect')).fill,
    getComputedStyle(figure.querySelector('.pele-edge path')).stroke,
    getComputedStyle(figure.querySelector('.pele-edge-label text')).fill,
    getComputedStyle(figure.querySelector('figcaption')).color,
  ]);
  const light = await colours();
  expect(light[0]).toEqual(await pageColour(page, 'backgroundColor'));
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(tree).not.toHaveCSS('background-color', light[0]);
  const dark = await colours();
  await expect(page.locator('body')).toHaveCSS('background-color', dark[0]);
  dark.forEach((value, index) => expect(value).not.toEqual(light[index]));

  await page.setViewportSize({ width: 375, height: 740 });
  await expect(tree.locator('.rt-diagram-scroll')).toHaveAttribute('tabindex', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
