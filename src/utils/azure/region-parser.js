import catalogue from '../../data/azure/regions.json';
import codes from '../../data/azure/region-codes.json';

const additions = {
  austriaeast: 'ate', belgiumcentral: 'bec', chilecentral: 'clc', denmarkeast: 'dke',
  indiasouthcentral: 'insc', indonesiacentral: 'idc', malaysiawest: 'myw', mexicocentral: 'mxc',
  saudiarabiaeast: 'sae', southeastasia3: 'sea3', spaincentral: 'esc', taiwannorth: 'twn',
};

const publicNames = new Set(catalogue.regions.map(region => region.name));
const other = Object.entries(codes)
  .filter(([name]) => !publicNames.has(name))
  .map(([name, { displayName }]) => ({ name, displayName, legacy: true }));

export const regions = [...catalogue.regions, ...other].map(region => ({
  ...region,
  code: codes[region.name]?.code ?? additions[region.name] ?? region.name,
  geo: codes[region.name]?.geo,
}));

export const shortNames = Object.fromEntries(regions.map(region => [region.name, region.code]));

export function resolveRegion(value) {
  return regions.find(region => region.name === value || codes[region.name]?.legacy === value);
}
