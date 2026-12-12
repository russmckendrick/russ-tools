function interval(value, port) {
  if (value === '*') return [-Infinity, Infinity];
  if (port) {
    if (!/^\d+(-\d+)?$/.test(value)) throw Error('Invalid port range ' + value);
    const [a, b = a] = value.split('-').map(Number);
    if (a > b || b > 65535) throw Error('Invalid port range ' + value);
    return [a, b];
  }
  if (!/^\d+(\.\d+){3}(\/\d+)?$/.test(value)) return value.toLowerCase();
  const [ip, prefix = '32'] = value.split('/');
  const bytes = ip.split('.').map(Number);
  if (bytes.some((n) => n > 255) || +prefix > 32) throw Error('Invalid IPv4 prefix ' + value);
  const size = 2 ** (32 - prefix);
  const start = Math.floor(bytes.reduce((n, b) => n * 256 + b, 0) / size) * size;
  return [start, start + size - 1];
}
function dimension(rule, key) {
  const groups =
    key.endsWith('AddressPrefix') && rule[key.replace('AddressPrefix', 'ApplicationSecurityGroups')];
  const many = rule[key + (key.endsWith('Prefix') ? 'es' : 's')];
  const values = groups?.length ? groups.map((g) => g.id) : many?.length ? many : [rule[key]];
  if (values.some((v) => v == null || v === '')) throw Error('Missing ' + key + ' in ' + rule.name);
  return values.map(String);
}
function relation(a, b, contains) {
  if (typeof a === 'string' || typeof b === 'string')
    return a === b || a[0] === -Infinity || (!contains && b[0] === -Infinity);
  return contains ? a[0] <= b[0] && a[1] >= b[1] : a[0] <= b[1] && b[0] <= a[1];
}
function compare(a, b, contains) {
  return a.every((left, i) =>
    b[i][contains ? 'every' : 'some']((right) => left.some((v) => relation(v, right, contains))),
  );
}
function normalize(rule) {
  const r = { ...rule, ...rule.properties };
  if (
    typeof r.name !== 'string' ||
    !r.name ||
    typeof r.access !== 'string' ||
    !/^(allow|deny)$/i.test(r.access) ||
    typeof r.direction !== 'string' ||
    !/^(Inbound|Outbound)$/i.test(r.direction) ||
    typeof r.protocol !== 'string' ||
    !Number.isInteger(r.priority)
  )
    throw Error('Each rule needs a name, direction, protocol, access and numeric priority.');
  const values = [
    'sourceAddressPrefix',
    'sourcePortRange',
    'destinationAddressPrefix',
    'destinationPortRange',
    'protocol',
  ].map((k) => dimension(r, k));
  const dimensions = values.map((list, i) => list.map((v) => interval(v, i === 1 || i === 3)));
  return { ...r, dimensions, values: values.map((v) => v.join(', ')) };
}
export function analyse(input) {
  const obj = JSON.parse(input);
  const root = obj.properties ?? obj;
  const entries = Array.isArray(root)
    ? root
    : [...(root.securityRules ?? []), ...(root.defaultSecurityRules ?? [])];
  if (!entries.length || entries.length > 1200)
    throw Error('Supply an NSG or an array of up to 1,200 rules.');
  const rules = entries.map(normalize).sort((a, b) => a.priority - b.priority);
  return rules.map((r, i) => {
    const issues = [];
    for (const prior of rules.slice(0, i)) {
      if (prior.direction.toLowerCase() !== r.direction.toLowerCase()) continue;
      if (prior.priority === r.priority) {
        issues.push('Priority conflict with ' + prior.name);
        continue;
      }
      if (compare(prior.dimensions, r.dimensions, true)) {
        const exact = compare(r.dimensions, prior.dimensions, true) && r.access === prior.access;
        issues.push((exact ? 'Duplicate of ' : 'Shadowed by ') + prior.name);
      } else if (compare(prior.dimensions, r.dimensions, false)) issues.push('Overlaps ' + prior.name);
      if (issues.length >= 5) {
        issues.push('Further checks omitted');
        break;
      }
    }
    return { ...r, issues };
  });
}
