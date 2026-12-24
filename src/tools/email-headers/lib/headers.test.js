import { expect, it } from 'vitest';
import { inspectHeaders } from './headers';
it('unfolds headers, uses UTC deltas and ignores fields in the body', () => {
  const result = inspectHeaders([
    'Received: from relay by receiver; Sun, 01 Mar 2026 10:00:10 +0100',
    'Received: from sender by relay;', ' Sun, 01 Mar 2026 09:00:00 +0000',
    'Authentication-Results: receiver; spf=pass;', ' dkim=fail; dmarc=fail',
    '', 'Received: from unrelated by host',
  ].join('\r\n'));
  expect(result.hops).toHaveLength(2);
  expect(result.hops[0][2]).toBe('relay');
  expect(result.hops[1][2]).toBe('receiver');
  expect(result.hops[1][4]).toBe('10 s');
  expect(result.auth).toContainEqual(['receiver', 'DKIM', 'fail']);
});
