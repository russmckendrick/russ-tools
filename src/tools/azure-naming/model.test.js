import { describe, expect, it } from 'vitest';
import { compressConfig, decompressConfig } from '../../core/sharelink.js';
import { workloadGroups } from '../../data/azure/azure-workload-groups.json';
import catalogue from '../../data/azure/regions.json';
import { definitions, getResourceDefinition } from '../../utils/azure/resource-definitions.js';
import { regions, resolveRegion } from '../../utils/azure/region-parser.js';
import { validateResourceName } from '../../utils/azure/rules.js';
import { configure, csv, exportRows, preview, restore, sample } from './model.js';

describe('Azure naming', () => {
  it('keeps every provider identity even when abbreviations collide', () => {
    for (const item of definitions) {
      expect(getResourceDefinition(`${item.slug}|${item.name}`)).toBe(item);
    }
    for (const group of workloadGroups) {
      expect(group.resourceTypes.length).toBeGreaterThan(0);
      for (const id of group.resourceTypes) expect(getResourceDefinition(id)?.name).toBe(id);
    }
    expect(getResourceDefinition('azurerm_dns_a_record')).toBeTruthy();
  });

  it('includes every public region and retains old slugs and sovereign clouds', () => {
    expect(regions.filter(r => !r.legacy).map(r => r.name)).toEqual(catalogue.regions.map(r => r.name));
    expect(resolveRegion('uk-south')).toMatchObject({ name: 'uksouth', code: 'uks' });
    expect(resolveRegion('cn-east')?.code).toBe('cne');
    expect(resolveRegion('austriaeast')?.code).toBe('ate');
    expect(new Set(regions.map(r => r.code)).size).toBe(regions.length);
  });

  it('uses the original provider identity in old links and maps renamed types', () => {
    const form = restore({ ...sample, workload: 'payments', region: 'uk-south', environment: 'production',
      resourceType: ['vmss|azurerm_linux_virtual_machine_scale_set', 'vmss|azurerm_windows_virtual_machine_scale_set',
        'plan|azurerm_app_service_plan', 'fa|azurerm_function_app'] });
    const rows = preview(form);
    expect(rows[0]).toMatchObject({ name: 'vmss-payments-prod-uks-001', error: undefined });
    expect(rows[1].error).toContain('maximum 15');
    expect(rows[2].name).toBe('asp-payments-prod-uks-001');
    expect(rows[3].name).toBe('func-payments-prod-uks-001');
    expect(exportRows(form, rows).slice(1).map(row => row[0])).toEqual([rows[0].name, rows[2].name, rows[3].name]);
  });

  it('normalises storage names, enforces service constraints and keeps valid siblings', () => {
    const rows = preview({ ...sample, workload: 'My--Shop' });
    expect(rows[1].name).toBe('stmyshopdevuks001');
    expect(rows[2].error).toMatch(/consecutive/i);
    expect(validateResourceName('abcd', 'azurerm_container_registry').valid).toBe(false);
    expect(validateResourceName('a'.repeat(51), 'azurerm_container_registry').valid).toBe(false);
    expect(validateResourceName('a'.repeat(50), 'azurerm_container_registry').valid).toBe(true);
    const storage = workloadGroups.find(group => group.id === 'storage');
    expect(preview({ ...sample, resourceType: storage.resourceTypes }).filter(row => row.error)).toEqual([]);
  });

  it('retains requested components or reports a length problem, even on the shortest types', () => {
    const rows = preview({ ...sample, resourceType: definitions.map(d => d.name), customPrefix: 'org', customSuffix: 'blue' });
    for (const row of rows) expect(row.name.replaceAll('-', '')).toContain('shopdevuks001blue');
    expect(preview({ ...sample, resourceType: ['aks_node_pool_windows'], workload: 'web', instance: '',
      region: 'omit', environment: 'omit' })[0]).toMatchObject({ name: 'npwweb', error: undefined });
  });

  it('keeps random components stable across edits, saves and shares', () => {
    const form = configure(sample, { randomLength: 4 });
    const copy = restore(decompressConfig(compressConfig(form)));
    expect(preview(copy).map(r => r.name)).toEqual(preview(form).map(r => r.name));
    const changed = configure(form, { workload: 'store' });
    expect(changed.randoms).toEqual(form.randoms);
    expect(csv(exportRows(changed, preview(changed)))).toContain('rg-store-dev-uks-001-');
    expect(csv([['a"b', '-5']])).toBe('"a""b","\'-5"');
  });
});
