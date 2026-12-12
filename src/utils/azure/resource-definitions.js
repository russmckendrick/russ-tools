import catalogue from '../../data/azure/naming.json';
import legacy from './legacy-slugs.json';

const aliases = {
  azurerm_app_service_plan: 'azurerm_service_plan',
  azurerm_lb_backend_pool: 'azurerm_lb_backend_address_pool',
};

const acronyms = new Set(['aks', 'sql', 'api', 'ip', 'dns', 'vm', 'iot', 'id', 'vpn', 'lb', 'cdn', 'http', 'ssh']);

export function displayName(name) {
  if (name === 'azurerm_service_plan') return 'App Service plan';
  return name.replace(/^azurerm_/, '').split('_').map(word =>
    acronyms.has(word) ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
}

export const definitions = catalogue.resources.map(item => ({
  ...item,
  label: displayName(item.name),
  type: item.slug,
  minLength: item.min,
  maxLength: item.max,
  format: item.dashes ? '[workload]-[environment]-[region]' : '[workload][environment][region]',
  pattern: new RegExp(item.pattern),
}));

const byName = new Map(definitions.map(def => [def.name, def]));
const bySlug = new Map(definitions.filter(def => def.slug).map(def => [def.slug, def]));
export const RESOURCE_DEFINITIONS = Object.fromEntries([...bySlug, ...byName]);

export function getResourceDefinition(value) {
  if (typeof value !== 'string') return null;
  const [key, provider] = value.trim().split('|');
  const id = provider?.startsWith('azurerm_') || byName.has(provider) ? provider.trim() : key;
  return byName.get(id) ?? byName.get(aliases[id]) ?? bySlug.get(id) ?? byName.get(aliases[legacy[id]] ?? legacy[id]) ?? null;
}
