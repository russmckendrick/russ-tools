import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import { fetchComputeTree } from '../../scripts/lib/github-tree.mjs';
import { snapshot, reconcile, failureMessage } from '../../scripts/lib/refresh-files.mjs';

it('sends credentials only to GitHub and honours retry-after', async () => {
  const request = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 403, headers: { 'Retry-After': '3' } }))
    .mockResolvedValueOnce(Response.json({ tree: [] }));
  const wait = vi.fn();
  await expect(fetchComputeTree(request, wait, 'example')).resolves.toEqual({ tree: [] });
  expect(wait).toHaveBeenCalledWith(3000);
  expect(request).toHaveBeenCalledWith(expect.stringMatching(/^https:\/\/api\.github\.com\//), expect.objectContaining({
    redirect: 'error', headers: expect.objectContaining({ Authorization: 'Bearer example' }),
  }));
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
