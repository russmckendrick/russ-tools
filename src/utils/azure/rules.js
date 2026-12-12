import environments from '../../data/environments.json';
import { RESOURCE_DEFINITIONS, getResourceDefinition } from './resource-definitions.js';

export const RESOURCE_TYPES = RESOURCE_DEFINITIONS;

export function validateResourceName(name, resourceType) {
  const rule = getResourceDefinition(resourceType);
  if (!rule) return { valid: false, error: 'Unknown resource type. Choose a replacement.' };
  if (name.length > rule.max) {
    const extra = name.length - rule.max;
    return { valid: false, error: `Shorten by ${extra} character${extra === 1 ? '' : 's'} (maximum ${rule.max}).` };
  }
  if (name.length < rule.min) return { valid: false, error: `Use at least ${rule.min} characters.` };
  if (rule.singleDash && name.includes('--')) return { valid: false, error: 'Consecutive hyphens are not allowed.' };
  if (!rule.pattern.test(name)) {
    return { valid: false, error: `Check the spelling. Use ${rule.lowercase ? 'lowercase ' : ''}letters and numbers${rule.dashes ? ', with hyphens between words' : ' without separators'}.` };
  }
  return { valid: true };
}

export function randomCharacters() {
  return crypto.randomUUID().replaceAll('-', '').slice(0, 5);
}

export function previewName(params, shortNames = {}) {
  const { resourceType, workload, region, environment, instance = '', customPrefix = '', customSuffix = '', randomLength = 0 } = params;
  const rule = getResourceDefinition(resourceType);
  const row = { resourceType, rule, name: '' };
  if (!rule) {
    const error = /(?:azurerm_role_assignment|^ra$)/.test(resourceType)
      ? 'Role assignments require a GUID. Use the UUID generator.'
      : 'Unknown resource type. Remove it or choose a replacement.';
    return { ...row, error };
  }
  if (!workload?.trim()) return { ...row, error: 'Enter a workload.' };
  if (!environment || !region) return { ...row, error: 'Choose an environment and region.' };
  if (!/^\d{0,5}$/.test(instance)) return { ...row, error: 'Use up to five digits for the instance.' };
  if (![workload, customPrefix, customSuffix].every(part => !part || /^[a-z0-9 _-]+$/i.test(part) && /[a-z0-9]/i.test(part))) {
    return { ...row, error: 'Use letters or numbers with optional spaces, hyphens and underscores.' };
  }
  const separator = rule.dashes ? '-' : '';
  const clean = part => part.toLowerCase().trim().replace(/[ _]+/g, separator).replace(/-/g, separator);
  const extra = randomLength ? (params.random ?? randomCharacters()).slice(0, randomLength) : '';
  const parts = [customPrefix, rule.slug, workload,
    environment === 'omit' ? '' : environments[environment]?.abbreviation ?? environment,
    region === 'omit' ? '' : shortNames[region] ?? region, instance, extra, customSuffix];
  const name = parts.filter(Boolean).map(clean).join(separator);
  const { error } = validateResourceName(name, rule.name);
  return { ...row, name, error };
}

export function generateResourceName(params, shortNames) {
  const result = previewName(params, shortNames);
  if (result.error) throw new Error(result.error);
  return result.name;
}
