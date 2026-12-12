import { expect, it } from 'vitest';
import { analyse } from './analysis';

const rule = {
  name: 'Web',
  direction: 'Inbound',
  protocol: 'Tcp',
  priority: 100,
  access: 'Allow',
  sourceAddressPrefix: '192.0.2.0/24',
  sourcePortRange: '*',
  destinationAddressPrefix: '*',
  destinationPortRange: '80-90',
};

function findings(overrides) {
  const later = { ...rule, priority: 200, name: 'Next', ...overrides };
  const properties = { securityRules: [later, { name: rule.name, properties: rule }] };
  return analyse(JSON.stringify({ properties }))[1].issues;
}

it('orders nested and flat rules and distinguishes duplicate, covered and partial matches', () => {
  expect(findings({})).toEqual(['Duplicate of Web']);
  expect(findings({ sourceAddressPrefix: '192.0.2.30', access: 'Deny' })).toEqual(['Shadowed by Web']);
  expect(findings({ destinationPortRanges: ['90', '443'] })).toEqual(['Overlaps Web']);
  expect(findings({ priority: 100 })).toEqual(['Priority conflict with Next']);
});

it('keeps unrelated traffic separate', () => {
  expect(findings({ direction: 'Outbound' })).toEqual([]);
  expect(findings({ protocol: 'Udp' })).toEqual([]);
  expect(findings({ destinationPortRange: '91' })).toEqual([]);
  expect(findings({ sourceAddressPrefixes: ['198.51.100.0/24'] })).toEqual([]);
  expect(findings({ sourceApplicationSecurityGroups: [{ id: 'group' }] })).toEqual([]);
  expect(() => findings({ destinationPortRange: '65536' })).toThrow(/Invalid port/);
});
