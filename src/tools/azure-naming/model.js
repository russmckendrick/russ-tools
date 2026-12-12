import environments from '../../data/environments.json';
import { getResourceDefinition } from '../../utils/azure/resource-definitions.js';
import { previewName, randomCharacters } from '../../utils/azure/rules.js';
import { resolveRegion, shortNames } from '../../utils/azure/region-parser.js';

export const sample = {
  workload: 'shop', environment: 'development', region: 'uksouth', instance: '001',
  customPrefix: '', customSuffix: '', randomLength: 0,
  resourceType: ['azurerm_resource_group', 'azurerm_storage_account', 'azurerm_key_vault'],
};

export function restore(value) {
  if (!value || !Array.isArray(value.resourceType)) return sample;
  const text = field => typeof value[field] === 'string' ? value[field] : '';
  const resourceType = [...new Set(value.resourceType.filter(id => typeof id === 'string')
    .map(id => getResourceDefinition(id)?.name ?? id))];
  const randomLength = ['number', 'string'].includes(typeof value.randomLength) && /^[0-5]$/.test(value.randomLength) ? Number(value.randomLength) : 0;
  const randoms = Object.create(null);
  if (randomLength) {
    for (const id of resourceType) {
      const saved = value.randoms?.[id];
      randoms[id] = typeof saved === 'string' && /^[a-z0-9]{5}$/.test(saved) ? saved : randomCharacters();
    }
  }
  return {
    resourceType, workload: text('workload'), instance: text('instance'),
    customPrefix: text('customPrefix'), customSuffix: text('customSuffix'),
    environment: value.environment === 'omit' || Object.hasOwn(environments, text('environment')) ? value.environment : '',
    region: value.region === 'omit' ? 'omit' : resolveRegion(text('region'))?.name ?? '',
    randomLength, randoms: { ...randoms },
  };
}

export function configure(form, change) {
  const next = { ...form, ...change };
  if (next.randomLength) return restore(next);
  return next;
}

export function preview(form) {
  const rows = form.resourceType.map(resourceType =>
    previewName({ ...form, resourceType, random: form.randoms?.[resourceType] }, shortNames));
  const seen = new Set();
  for (const row of rows) {
    if (row.error) continue;
    if (seen.has(row.name)) row.duplicate = true;
    seen.add(row.name);
  }
  return rows;
}

export function exportRows(form, rows) {
  const fields = [
    ['Workload', form.workload], ['Environment', environments[form.environment]?.displayName],
    ['Region', resolveRegion(form.region)?.displayName], ['Instance', form.instance],
    ['Custom prefix', form.customPrefix], ['Custom suffix', form.customSuffix], ['Random characters', form.randomLength],
  ].filter(([, value]) => value);
  return [
    ['Generated name', 'Resource type', ...fields.map(([key]) => key)],
    ...rows.filter(row => !row.error).map(row => [row.name, row.rule.label, ...fields.map(([, value]) => value)]),
  ];
}

export function csv(rows) {
  return rows.map(row => row.map(cell => {
    const text = String(cell).replaceAll('"', '""').replace(/^(?=[=+@\-\t\r])/, "'");
    return `"${text}"`;
  }).join(',')).join('\r\n');
}
