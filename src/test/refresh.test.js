import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import { learnTitle, sizeArticles } from '../../scripts/lib/learn-toc.mjs';
import { cleanCell, fetchText, parseHtmlTables } from '../../scripts/lib/markdown-tables.mjs';
import { snapshot, reconcile, failureMessage } from '../../scripts/lib/refresh-files.mjs';

function clock() {
  let time = 0;
  return { now: () => time, wait: vi.fn(async (ms) => { time += ms; }) };
}

it('retries a throttled fetch, honouring retry-after', async () => {
  const request = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '3' } }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response('# ok'));
  const { now, wait } = clock();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await expect(fetchText('https://retry.test/a', {}, { request, wait, now })).resolves.toBe('# ok');
  expect(wait.mock.calls).toEqual([[3000], [60000]]);
});

it('holds every request to a throttled host until its pause ends', async () => {
  const { now, wait } = clock();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const throttled = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 429 }))
    .mockResolvedValueOnce(new Response('first'));
  await fetchText('https://pause.test/a', {}, { request: throttled, wait, now });
  const later = vi.fn().mockResolvedValue(new Response('second'));
  await fetchText('https://pause.test/b', {}, { request: later, wait, now: () => now() - 10000 });
  expect(wait.mock.calls).toEqual([[30000], [10000]]);
});

it('gives up after four retries', async () => {
  const { now, wait } = clock();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const request = vi.fn().mockResolvedValue(new Response(null, { status: 429 }));
  await expect(fetchText('https://busy.test/a', {}, { request, wait, now })).rejects.toThrow(/^429 /);
  expect(request).toHaveBeenCalledTimes(5);
});

it('fails at once on a 404, which a retry cannot fix', async () => {
  const request = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
  await expect(fetchText('https://example.test/gone', {}, { request, wait: vi.fn() })).rejects.toThrow(/^404 .*gone$/);
  expect(request).toHaveBeenCalledTimes(1);
});

it('lists the sizes series articles from a Learn table of contents', () => {
  const toc = { items: [{ children: [
    { href: 'sizes/overview' },
    { href: 'sizes/overview#general-purpose', children: [
      { href: 'sizes/general-purpose/b-family', children: [{ href: 'sizes/general-purpose/bsv2-series' }] },
      { href: 'sizes/general-purpose/av2-series' },
    ] },
    { href: 'sizes/lifecycle/retired-sizes' },
    { href: 'sizes/high-performance-compute/hpc/setup' },
    { href: 'linux/quick-create-cli' },
  ] }] };
  expect(sizeArticles(toc)).toEqual([
    { category: 'general-purpose', id: 'av2-series' },
    { category: 'general-purpose', id: 'b-family' },
    { category: 'general-purpose', id: 'bsv2-series' },
  ]);
});

it('keeps the line breaks inside a rendered Learn table cell', () => {
  const html = '<p>x</p><table><thead><tr><th>Value</th><th>Explanation</th></tr></thead>'
    + '<tbody><tr><td>*Subfamily</td><td>such as: <br> B = memory bandwidth <br>C = confidential</td></tr></tbody></table>';
  const [table] = parseHtmlTables(html);
  expect(table.header).toEqual(['Value', 'Explanation']);
  expect(table.rows[0][1].split(/<br\s*\/?>/i).map(cleanCell)).toEqual(['such as:', 'B = memory bandwidth', 'C = confidential']);
});

it('reads Learn markdown as a reader would', () => {
  expect(cleanCell('Standard\\_A1\\_v2')).toBe('Standard_A1_v2');
  expect(learnTitle('Av2 sizes series - Azure Virtual Machines', 'Azure Virtual Machines')).toBe('Av2 sizes series');
  expect(learnTitle('Av2 sizes series', 'Azure Virtual Machines')).toBe('Av2 sizes series');
});

it('restores pending changes on failure and ignores timestamp-only rewrites', () => {
  const root = mkdtempSync(join(tmpdir(), 'refresh-'));
  try {
    const file = join(root, 'example.json');
    const original = '{"generatedAt":"yesterday","values":[1]}';
    writeFileSync(file, original);
    const before = snapshot(root);
    writeFileSync(file, '{"generatedAt":"today","values":[1]}');
    expect(reconcile(before, snapshot(root), true)).toEqual([]);
    expect(readFileSync(file, 'utf8')).toBe(original);
    writeFileSync(file, '{"values":[]}');
    writeFileSync(join(root, 'partial.json'), '{}');
    expect(reconcile(before, snapshot(root), false)).toEqual([]);
    expect(snapshot(root)).toEqual(before);
  } finally {
    rmSync(root, { recursive: true });
  }
});

it('reports the cause instead of the last Node stack line', () => {
  expect(failureMessage(['Error: 403 rate limit exceeded', '  at fetch', 'Node.js v22.23.5'])).toBe('Error: 403 rate limit exceeded');
});
