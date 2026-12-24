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
  const picker = page.getByLabel('Originated prefix to display');
  await picker.selectOption('1');
  await expect(tree.locator('.pele-node')).toHaveCount(2);
  await expect(tree).toContainText('2001:db8:2::/48');
  await picker.selectOption('all');
  await expect(tree.locator('.pele-node.muted')).toContainText('+2 more');
});

test('NSG maps separate directions, page large exports and follow the selected rule on phones', async ({ page }) => {
  await page.goto('/azure-nsg');
  const input = page.getByLabel('Exported NSG JSON');
  const inbound = page.getByRole('figure', { name: 'Inbound traffic by priority' });
  await expect(input).toHaveValue('');
  await expect(inbound.locator('svg')).toContainText('Shadowed by Web');
  await page.getByRole('button', { name: 'Load example' }).click();
  const [web] = JSON.parse(await input.inputValue());
  const rules = Array.from({ length: 6 }, (_, i) => ({
    ...web, priority: 100 + i, name: 'Web-' + i, destinationPortRange: String(443 + i),
  }));
  rules.push({ ...web, direction: 'Outbound', name: 'External', access: 'Deny' });
  await input.fill(JSON.stringify(rules.reverse()));
  await expect(inbound.locator('.pele-node')).toHaveCount(15);
  await expect(page.getByRole('figure', { name: 'Outbound traffic by priority' })).toContainText('Deny Tcp');
  const picker = page.getByLabel('Inbound rules to display');
  await picker.selectOption('1');
  await expect(inbound.locator('svg')).toContainText('Web-5');
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(picker).toHaveValue('5');
  await picker.selectOption('2');
  await expect(inbound.locator('svg')).toContainText('Port 445');
  await expect(inbound.locator('.pele-node')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await input.fill('{');
  await expect(inbound).toHaveCount(0);
  await expect(page.locator('.rt-island [role=alert]')).toBeVisible();
});

test('resource and delivery paths reflect pasted data and clear invalid results', async ({ page }) => {
  await page.goto('/azure-resource-id');
  const graph = page.locator('.rt-diagram-scroll > svg');
  await expect(graph).toContainText('virtualNetworks');
  const id = page.getByLabel('Resource ID', { exact: true });
  await id.fill('/providers/Example/parents/one/children/two');
  await expect(graph.locator('.pele-node.accent')).toContainText('two');
  await id.fill('/providers/Example/parents');
  await expect(graph).toHaveCount(0);

  await page.goto('/email-headers');
  await page.getByLabel('Raw email headers').fill([
    'Received: from host by end; Mon, 01 Jun 2026 10:00:00 +0000',
    'Received: from start by relay; Mon, 01 Jun 2026 10:00:04 +0000',
  ].join('\n'));
  await expect(graph.locator('.pele-node.warn')).toContainText('-4 s');
  await expect(graph).toContainText('host');
  await expect(graph).toContainText('relay');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByLabel('Delivery hops to display').selectOption('1');
  await expect(graph).toContainText('host');
  await expect(graph).not.toContainText('relay');
});

test('zone targets resolve from the pasted file and membership paths follow the inspected object', async ({ page }) => {
  await page.goto('/zone-file-linter');
  await page.getByRole('button', { name: 'Load example' }).click();
  const graph = page.locator('.rt-diagram-scroll > svg');
  await expect(graph).toContainText('mail.example.com.');
  await expect(graph).toContainText('192.0.2.25');
  await page.getByLabel('BIND zone source').fill('$ORIGIN example.com.\nwww IN A 192.0.2.1');
  await expect(graph).toHaveCount(0);

  await page.goto('/dynamic-groups');
  await expect(graph).toContainText('Pass');
  await page.getByLabel('Inspect test object').selectOption('1');
  await expect(graph).toContainText('Finance');
  await expect(graph).toContainText('Fail');
  await page.getByLabel('Value', { exact: true }).fill('Finance');
  await expect(graph).toContainText('Pass');
  await expect(page.locator('.rt-diagram figcaption')).toContainText('Beta · Matches');
});

test('transfer bars compare seconds and product bars respect the plan filter', async ({ page }) => {
  await page.goto('/bandwidth');
  const graph = page.locator('.rt-diagram-scroll > svg');
  await page.getByLabel('File size').fill('1');
  await page.getByLabel('Efficiency (%)').fill('100');
  await expect(graph).toContainText('80 s');
  await expect(page.locator('.rt-diagram figcaption')).toContainText('820 seconds to spare');
  await page.getByLabel('Target duration (minutes)').fill('1');
  await expect(page.locator('.rt-diagram figcaption')).toContainText('20 seconds over target');
  await page.getByLabel('Link speed').fill('0');
  await expect(graph).toHaveCount(0);

  await page.goto('/license-comparison');
  await expect(graph.locator('.pele-task')).toHaveCount(2);
  await page.getByLabel('Differences only').check();
  await expect(page.locator('.rt-diagram figcaption')).toContainText('after removing');
  await page.getByRole('button', { name: /^Remove / }).first().click();
  await expect(graph).toHaveCount(0);
});

test('resolver paths track each response independently of TTL changes', async ({ page }) => {
  let repeat = false;
  await page.route(/https:\/\/(1\.1\.1\.1|dns\.google)\//, (route) => {
    const changed = repeat && route.request().url().includes('dns.google');
    return route.fulfill({
      json: { Status: 0, Answer: [{ type: 1, data: changed ? '192.0.2.2' : '192.0.2.1', TTL: repeat ? 50 : 60 }] },
    });
  });
  await page.goto('/dns-propagation');
  await page.getByRole('button', { name: 'Check DNS' }).click();
  const graph = page.locator('.rt-diagram-scroll > svg');
  await expect(graph).toContainText('192.0.2.1');
  repeat = true;
  await page.getByRole('button', { name: 'Check again' }).click();
  await expect(graph.locator('.pele-node.warn')).toContainText('Changed');
  await expect(graph).toContainText('Unchanged');
  await page.getByLabel('DNS name').fill('another.example');
  await expect(graph).toHaveCount(0);
});

test('a wide service map pans locally and can focus on one service', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/compose');
  const picker = page.getByLabel('Services to display');
  await expect(picker).toHaveValue('web');
  await picker.selectOption('');
  const panel = page.locator('.rt-diagram-scroll');
  await expect(panel).toContainText('Volume data');
  const left = page.getByRole('button', { name: 'Scroll diagram left' });
  const right = page.getByRole('button', { name: 'Scroll diagram right' });
  await expect(right).toBeEnabled();
  const before = await panel.evaluate((el) => el.scrollLeft);
  await right.click();
  await expect.poll(() => panel.evaluate((el) => el.scrollLeft)).toBeGreaterThan(before);
  await left.focus();
  await left.press('Enter');
  await expect.poll(() => panel.evaluate((el) => el.scrollLeft)).toBeLessThanOrEqual(before + 1);
  await picker.selectOption('api');
  await expect(panel).not.toContainText('Service web');
  await expect(page.locator('.rt-island table')).toContainText('web');
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(right).toHaveCount(0);
});

test('subnet actions still divide and merge from the keyboard', async ({ page }) => {
  await page.goto('/subnet-calculator/10.0.0.0/24');
  const root = page.getByRole('button', { name: 'Divide 10.0.0.0/24 in two', exact: true });
  await root.press('Enter');
  await expect(page.getByRole('button', { name: 'Divide 10.0.0.128/25 in two' })).toBeVisible();
  await page.getByRole('button', { name: 'Merge the halves of 10.0.0.0/24' }).press('Space');
  await expect(root).toBeVisible();
});

test('DNS overview switches record type without repeating requests', async ({ page }) => {
  let requests = 0;
  await page.route(/https:\/\/(1\.1\.1\.1|dns\.google)\//, (route) => {
    requests++;
    return route.fulfill({ json: { Status: 0, Answer: [] } });
  });
  await page.goto('/dns-lookup');
  await page.locator('#domain').fill('example.com');
  await page.locator('#record-type').click();
  await page.getByRole('option', { name: /Overview/ }).click();
  await page.locator('#dns-provider').click();
  await page.getByRole('option', { name: /Compare Google/ }).click();
  await page.getByRole('button', { name: 'Lookup DNS' }).click();
  const picker = page.getByLabel('Record type to display');
  await expect(picker).toBeVisible();
  const before = requests;
  await picker.selectOption('MX');
  await expect(page.locator('.rt-diagram figcaption')).toContainText('MX · 2 resolver responses');
  await expect(page.locator('.rt-diagram-scroll')).toContainText('MX example.com');
  expect(requests).toBe(before);
});
