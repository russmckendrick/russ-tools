import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { cleanCell, fetchText, parseTables, stringifyRows } from './lib/markdown-tables.mjs';

const provider = 'https://raw.githubusercontent.com/aztfmod/terraform-provider-azurecaf/main/resourceDefinition.json';
const caf = 'https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/azure-best-practices/resource-abbreviations';
const arm = 'https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/resource-name-rules';
const output = 'src/data/azure/naming.json';
const [raw, abbreviations, restrictions] = await Promise.all([
  fetchText(provider), fetchText(caf, { Accept: 'text/markdown' }), fetchText(arm, { Accept: 'text/markdown' }),
]);

const key = text => cleanCell(text).toLowerCase().replaceAll(' ', '');
const reference = new Map();
for (const section of restrictions.split(/^## /m)) {
  const namespace = section.split(/\r?\n/, 1)[0];
  if (!namespace.startsWith('Microsoft.')) continue;
  for (const table of parseTables(section)) {
    for (const [name, scope, length, chars] of table.rows) {
      reference.set(key(`${namespace}/${name}`), { scope, length, chars });
    }
  }
}
const recommendations = new Map(parseTables(abbreviations).flatMap(table =>
  table.rows.map(([label, path, slug]) => [key(label), { path: key(path), slug: cleanCell(slug) }])));

const mappings = {
  eventhub_namespace: 'Event Hubs namespace', route_table: 'Route table',
  resource_group: 'Resource group', storage_account: 'Storage account', key_vault: 'Key vault',
  container_registry: 'Container registry', container_app: 'Container apps', kubernetes_cluster: 'AKS cluster',
  service_plan: 'App Service plan', app_service: 'Web app', linux_web_app: 'Web app', windows_web_app: 'Web app',
  function_app: 'Function app', linux_function_app: 'Function app', windows_function_app: 'Function app',
  virtual_network: 'Virtual network', subnet: 'Virtual network subnet', network_security_group: 'Network security group (NSG)',
  public_ip: 'Public IP address', log_analytics_workspace: 'Log Analytics workspace',
  linux_virtual_machine: 'Virtual machine', windows_virtual_machine: 'Virtual machine',
  linux_virtual_machine_scale_set: 'Virtual machine scale set', windows_virtual_machine_scale_set: 'Virtual machine scale set',
};

const names = new Set();
const resources = JSON.parse(raw).map(item => {
  const { name, dashes, lowercase, scope } = item;
  const id = name.replace(/^azurerm_/, '');
  const label = mappings[id];
  const known = id === 'route' ? null : recommendations.get(key(label ?? item.official?.resource));
  const match = label || (known && known.path === key(item.official?.resource_provider_namespace)) ? known : null;
  const rule = label && reference.get(match?.path);
  let min = item.min_length;
  let max = item.max_length;
  let pattern = JSON.parse(item.validation_regex);
  const slug = match?.slug ?? item.slug;
  if (label) {
    const length = id.includes('virtual_machine')
      ? rule?.length.match(id.startsWith('linux') ? /(\d+)-(\d+) \(Linux\)/ : /(\d+)-(\d+) \(Windows\)/)
      : rule?.length.match(/^(\d+)-(\d+)$/);
    if (!length || !match || !rule.chars) throw new Error(`Missing Microsoft naming rules for ${name}`);
    min = Number(length[1]);
    max = Number(length[2]);
    if (id === 'service_plan') pattern = '^[a-zA-Z0-9-]+$';
    if (id === 'container_registry') pattern = '^[a-zA-Z0-9]+$';
    if (id === 'container_app') pattern = '^[a-z][a-z0-9-]*[a-z0-9]$';
    if (id.includes('virtual_machine')) pattern = '^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$';
  }
  if (!/^\w+$/.test(name) || names.has(name) || typeof slug !== 'string' || !/^[a-z0-9]*$/.test(slug) ||
      typeof dashes !== 'boolean' || typeof lowercase !== 'boolean' ||
      !Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < min || !pattern || new RegExp(pattern).test('')) {
    throw new Error(`Unexpected naming definition for ${name}`);
  }
  names.add(name);
  return { name, slug, min, max, dashes, lowercase, scope: rule?.scope ?? scope, pattern,
    ...(match && { caf: true }),
    ...((item['invalid-double-dash'] || id === 'container_app' || rule?.chars?.includes('consecutive hyphens')) && { singleDash: true }) };
}).sort((a, b) => a.name.localeCompare(b.name));

const previous = existsSync(output) ? JSON.parse(readFileSync(output, 'utf8')).resources : [];
const lost = previous.filter(item => !names.has(item.name));
if (lost.length || resources.length < 350 || !Object.keys(mappings).every(id => names.has('azurerm_' + id))) {
  throw new Error(`Refusing incomplete catalogue. Check renamed types ${lost.map(item => item.name).join(', ')}`);
}
writeFileSync(output, stringifyRows({
  sources: [provider, caf, arm],
  licence: 'MIT (terraform-provider-azurecaf, see azurecaf-LICENSE.txt), CC-BY-4.0 (Microsoft Learn)',
  generatedAt: new Date().toISOString().slice(0, 10), resources,
}, ['resources']));
console.log(`Wrote ${resources.length} resource types`);
