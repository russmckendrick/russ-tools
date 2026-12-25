import { parse } from 'parse5';
import { json, lookupHandler } from '../../functions-lib/http.js';
import { follow, LookupFailure } from '../../functions-lib/public-fetch.js';
import { parseTarget, TargetRefused } from '../../functions-lib/public-host.js';

const agent = 'russ.tools-social/1.0 (+https://russ.tools/social-card)';
const headers = { 'Cache-Control': 'no-store' };
const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

async function get(url, signal) {
  const response = await fetch(url.href, {
    redirect: 'manual',
    headers: { 'User-Agent': agent, Accept: 'text/html, image/*' },
    signal,
  });
  return { response, method: 'GET' };
}

async function read(url, signal, image = false) {
  const result = await follow(parseTarget(url), signal, [], get);
  const { response } = result;
  const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  const reader = response.body?.getReader();
  try {
    if (!response.ok) throw new LookupFailure('status', `The server returned HTTP ${response.status}.`);
    if (image ? !imageTypes.includes(type) : !['text/html', 'application/xhtml+xml'].includes(type)) {
      throw new LookupFailure('type', image ? 'Unsupported image format.' : 'The URL must return an HTML page.');
    }
    const bytes = new Uint8Array(image ? 5 * 1024 * 1024 : 256 * 1024);
    let length = 0;
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      const remaining = bytes.length - length;
      bytes.set(value.subarray(0, remaining), length);
      length += Math.min(remaining, value.length);
      if (value.length > remaining) {
        if (image) throw new LookupFailure('size', 'Our preview service skips images over 5 MiB. The app may still show this image.');
        break;
      }
    }
    if (!length) throw new LookupFailure('empty', 'Empty response.');
    return { url: result.url.href, type, bytes: bytes.subarray(0, length) };
  } finally {
    await reader?.cancel().catch(() => {});
  }
}

function metadata(bytes) {
  const document = parse(new TextDecoder().decode(bytes));
  const html = document.childNodes.find(node => node.tagName === 'html');
  const head = html.childNodes.find(node => node.tagName === 'head');
  const tags = [];
  for (const node of head.childNodes) {
    if (!node.attrs) continue;
    const attrs = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
    const key = (attrs.property || attrs.name || '').trim().toLowerCase();
    if (node.tagName === 'title') tags.push(['title', node.childNodes.map(child => child.value).join('')]);
    if (node.tagName === 'link' && attrs.rel?.toLowerCase().split(/\s+/).includes('canonical')) {
      tags.push(['canonical', attrs.href]);
    }
    if (node.tagName === 'meta' && /^(description$|og:|twitter:)/.test(key)) tags.push([key, attrs.content]);
    if (tags.length >= 100) break;
  }
  return tags.map(([key, value]) => [key, (value || '').trim().slice(0, 2048)]);
}

function message(error, signal) {
  if (signal.aborted) return 'The lookup timed out.';
  return error instanceof TargetRefused || error instanceof LookupFailure ? error.message : 'Could not fetch this URL.';
}

async function thumbnail(src, signal) {
  try {
    const { bytes, type } = await read(src, signal, true);
    const parts = [];
    for (let i = 0; i < bytes.length; i += 12288) {
      parts.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 12288))));
    }
    return { bytes: bytes.length, data: `data:${type};base64,${parts.join('')}` };
  } catch (error) {
    return { error: message(error, signal), code: error.code };
  }
}

export const onRequest = lookupHandler(async ({ request, url }) => {
  if (!url.searchParams.get('url')) return json({ error: 'URL parameter is required' }, { status: 400, headers });
  if (request.headers.get('User-Agent') === agent) return json({ error: 'Recursive lookup.' }, { status: 400, headers });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const page = await read(url.searchParams.get('url'), controller.signal);
    const tags = metadata(page.bytes);
    const first = (...keys) => tags.find(([key, value]) => keys.includes(key) && value)?.[1];
    const sources = new Set([first('og:image', 'og:image:url'), first('twitter:image', 'twitter:image:src')]);
    const images = {};
    await Promise.all([...sources].filter(Boolean).map(async src => {
      if (/^https?:\/\//i.test(src)) images[src] = await thumbnail(src, controller.signal);
    }));
    return json({ finalUrl: page.url, tags, images }, { headers });
  } catch (error) {
    return json({ error: message(error, controller.signal) }, { headers });
  } finally {
    clearTimeout(timer);
  }
});
