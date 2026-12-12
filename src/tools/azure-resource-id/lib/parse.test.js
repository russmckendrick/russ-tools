import { expect, it } from 'vitest';
import { parseId } from './parse';

const scope = '/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/demo';
it('keeps parent names and restarts the type path at extension providers', () => {
  const {rows, url, cli} = parseId(scope + '/providers/Example/parents/p/children/c/providers/Extra/locks/l');
  expect(rows).toContainEqual(['Resource type', 'Example/parents/children']);
  expect(rows).toContainEqual(['Resource type', 'Extra/locks']);
  expect(cli).toMatch(/^az resource show --ids/);
  expect(url).toMatch(/^https:\/\/portal.azure.com\/#resource/);
  expect(parseId(scope).cli).toContain('az group show');
});
it('rejects incomplete IDs', () => {
  expect(() => parseId(scope + '/providers/Example/parents')).toThrow();
  expect(() => parseId('/subscriptions/not-a-guid')).toThrow();
});
