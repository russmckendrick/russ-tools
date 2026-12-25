import { afterEach, expect, it, vi } from 'vitest';
import { onRequest } from '../../../functions/api/social.js';
import { analyse } from '../../tools/social-card/analyse.js';
import { call, sameOriginRequest, startsWith, stubUpstream } from './harness.js';

afterEach(() => vi.unstubAllGlobals());

const lookup = () => call(onRequest, sameOriginRequest('/api/social?url=example.com'));
const dns = [startsWith('https://cloudflare-dns.com/'), url => ({
  Status: 0,
  Answer: [{ type: 1, data: url.includes('private.example.com') ? '10.0.0.1' : '93.184.215.14' }],
})];
const page = html => [startsWith('https://example.com/'), () => new Response(html, { headers: { 'content-type': 'text/html' } })];

it('reads only head metadata and keeps X overrides and repeated image tags', async () => {
  stubUpstream([dns, page(`<title>Fallback</title><meta name="description" content="Summary">
    <meta content="A &amp; B" property="OG:title"><meta property="og:type" content="website">
    <meta property="og:url" content="https://example.com/">
    <meta property="og:image" content="https://cdn.example.com/a">
    <meta property="og:image" content="https://cdn.example.com/b">
    <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="For X">
    <body><meta property="og:title" content="Ignored">`),
    [startsWith('https://cdn.example.com/a'), new Response('abc', { headers: { 'content-type': 'image/png' } })]]);
  const { body } = await lookup();
  const { base, x, issues } = analyse(body);
  expect(base).toMatchObject({ title: 'A & B', description: 'Summary', image: 'data:image/png;base64,YWJj' });
  expect(x).toMatchObject({ title: 'For X', large: true, image: base.image });
  expect(issues.every(([, level]) => level === 'Tip')).toBe(true);
  expect(body.tags.filter(([key]) => key === 'og:image')).toHaveLength(2);
});

it('reports missing, duplicated and invalid values while previewing fallbacks', async () => {
  stubUpstream([dns, page('<title>Hello</title><meta property="og:type" content="website">'.repeat(2) +
    '<meta property="og:image" content="/photo.png">')]);
  const { base, issues } = analyse((await lookup()).body);
  expect(base.title).toBe('Hello');
  expect(issues.map(([key, level]) => [key, level])).toEqual(expect.arrayContaining([
    ['og:title', 'Missing'], ['og:image', 'Invalid'], ['og:type', 'Duplicate'],
  ]));
});

it('refuses private image targets and image redirects without losing the page', async () => {
  const { calls } = stubUpstream([dns, page(`<meta property="og:image" content="https://private.example.com/a">
    <meta name="twitter:image" content="https://cdn.example.com/a">`),
    [startsWith('https://cdn.example.com/'), Response.redirect('http://localhost/')]]);
  const { body } = await lookup();
  expect(Object.values(body.images).every(image => image.error)).toBe(true);
  expect(calls.some(({ url }) => /^https?:\/\/(localhost|private)/.test(url))).toBe(false);
});

it('stops on a private page redirect', async () => {
  stubUpstream([dns, [startsWith('https://example.com/'), Response.redirect('https://private.example.com/')]]);
  expect((await lookup()).body.error).toMatch(/private/);
});

it('checks dimensions and alt text against the selected image only', () => {
  const image = 'https://example.com/first.png';
  const { issues, base } = analyse({
    finalUrl: 'https://example.com/',
    tags: [['og:image', image], ['og:image:width', '500'], ['og:image', 'https://example.com/second.png'],
      ['og:image:height', '250'], ['og:image:alt', 'Second image']],
    images: { [image]: { width: 1200, height: 630 } },
  });
  expect(base.alt).toBeUndefined();
  expect(issues.filter(([, level]) => level === 'Mismatch').map(([key]) => key)).toEqual(['og:image:width']);
});

it('distinguishes our image download limit from a site failure', async () => {
  const src = 'https://cdn.example.com/large.png';
  stubUpstream([dns, page(`<meta property="og:image" content="${src}">`),
    [startsWith(src), new Response(new Uint8Array(5 * 1024 * 1024 + 1), { headers: { 'content-type': 'image/png' } })]]);
  const { body } = await lookup();
  expect(body.images[src].code).toBe('size');
  expect(analyse(body).issues).toContainEqual(['og:image', 'Preview limit', expect.stringContaining('Our preview service')]);
});

it('accepts exactly 5 MiB and reports original bytes before encoding', async () => {
  const src = 'https://cdn.example.com/large.png';
  const bytes = new Uint8Array(5 * 1024 * 1024);
  bytes[bytes.length - 1] = 123;
  stubUpstream([dns, page(`<meta property="og:image" content="${src}">`),
    [startsWith(src), new Response(bytes, { headers: { 'content-type': 'image/png' } })]]);
  const { body } = await lookup();
  expect(body.images[src].bytes).toBe(bytes.length);
  expect(body.images[src].data.endsWith('AHs=')).toBe(true);
});

it.each([
  [4_999_999, false, false],
  [5_000_000, false, true],
  [5_000_001, true, true],
])('checks platform boundaries at %i bytes', (bytes, linkedIn, x) => {
  const src = 'https://example.com/card';
  const { issues } = analyse({ finalUrl: src, tags: [['og:image', src]], images: { [src]: { bytes } } });
  expect(issues.some(([key]) => key === 'LinkedIn')).toBe(linkedIn);
  expect(issues.some(([key]) => key === 'X')).toBe(x);
});

it('checks X against its own image when the Open Graph image exceeds the service cap', () => {
  const og = 'https://example.com/og';
  const x = 'https://example.com/x';
  const { issues } = analyse({
    finalUrl: og, tags: [['og:image', og], ['twitter:image', x]],
    images: { [og]: { code: 'size', error: 'Skipped' }, [x]: { bytes: 100 } },
  });
  expect(issues.some(([key]) => key === 'LinkedIn')).toBe(true);
  expect(issues.some(([key]) => key === 'X')).toBe(false);
});
