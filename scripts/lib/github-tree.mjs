import { setTimeout as delay } from 'node:timers/promises';

export async function fetchComputeTree(request = fetch, wait = delay, token = process.env.GITHUB_TOKEN) {
  const url = 'https://api.github.com/repos/MicrosoftDocs/azure-compute-docs/git/trees/main?recursive=1';
  const headers = { Accept: 'application/vnd.github+json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  for (let attempt = 0; ; attempt++) {
    const response = await request(url, { headers, redirect: 'error', signal: AbortSignal.timeout(30000) });
    if (response.ok) return response.json();
    const { status } = response;
    const retry = Number(response.headers.get('retry-after'));
    const reset = Number(response.headers.get('x-ratelimit-reset')) - Date.now() / 1000;
    const seconds = retry || (status === 403 && reset > 0 ? Math.ceil(reset) : 2 ** (attempt + 1));
    const reason = `GitHub tree request failed (${status} ${response.statusText})`;
    if (attempt >= 2 || seconds > 60 || (status !== 403 && status !== 429 && status < 500)) {
      throw new Error(`${reason} for ${url}`);
    }
    console.warn(`${reason}, retrying in ${seconds}s`);
    await wait(seconds * 1000);
  }
}
