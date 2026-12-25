import { TargetRefused, assertPublicUrl, isPublicAddress } from './public-host.js';

const DOH_URL = 'https://cloudflare-dns.com/dns-query';
const MAX_REDIRECTS = 5;
const REDIRECT_STATUS = new Set([301, 302, 303, 307, 308]);
const FAILURE_MESSAGES = {
  timeout: 'The site did not answer within eight seconds',
  unreachable: 'The site could not be reached',
  dns_not_found: 'That hostname does not resolve',
  dns_unavailable: 'The hostname could not be resolved, so it was not fetched',
  too_many_redirects: `The site redirected more than ${MAX_REDIRECTS} times`,
  bad_redirect: 'The site redirected without a usable Location header',
};

export class LookupFailure extends Error {
  constructor(code, message = FAILURE_MESSAGES[code]) {
    super(message);
    this.name = 'LookupFailure';
    this.code = code;
  }
}

async function resolveAddresses(hostname, type, signal) {
  const response = await fetch(`${DOH_URL}?name=${encodeURIComponent(hostname)}&type=${type}`, {
    headers: { Accept: 'application/dns-json' },
    signal,
  });
  if (!response.ok) throw new Error(`DNS ${type} lookup returned ${response.status}`);

  const body = await response.json();
  if (body.Status !== 0 && body.Status !== 3) throw new Error(`DNS ${type} lookup status ${body.Status}`);

  const wanted = type === 'A' ? 1 : 28;
  return (body.Answer ?? []).filter((record) => record.type === wanted).map((record) => String(record.data));
}

async function assertResolvesPublicly(hostname, signal) {
  let addresses;
  try {
    const [v4, v6] = await Promise.all([
      resolveAddresses(hostname, 'A', signal),
      resolveAddresses(hostname, 'AAAA', signal),
    ]);
    addresses = [...v4, ...v6];
  } catch {
    if (signal.aborted) throw new LookupFailure('timeout');
    throw new LookupFailure('dns_unavailable');
  }

  if (addresses.length === 0) throw new LookupFailure('dns_not_found');
  if (!addresses.every(isPublicAddress)) {
    throw new TargetRefused('blocked_address', 'That hostname resolves to a loopback, private or link-local address');
  }
}

function hopLocation(response, url) {
  const location = response.headers.get('location');
  if (!location) throw new LookupFailure('bad_redirect');
  try {
    return new URL(location, url);
  } catch {
    throw new LookupFailure('bad_redirect');
  }
}

export async function follow(start, signal, chain, fetchHop) {
  let url = start;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    await assertResolvesPublicly(url.hostname.replace(/\.$/, ''), signal);
    const { response, method } = await fetchHop(url, signal);
    const entry = { url: url.href, status: response.status, method };
    chain.push(entry);

    if (!REDIRECT_STATUS.has(response.status)) return { url, response, method };

    await response.body?.cancel().catch(() => {});
    const next = hopLocation(response, url);
    next.hash = '';
    entry.location = next.href;

    try {
      assertPublicUrl(next);
    } catch (error) {
      if (error instanceof TargetRefused) error.message = `The site redirects to a target that is not checked. ${error.message}`;
      throw error;
    }

    url = next;
  }

  throw new LookupFailure('too_many_redirects');
}
