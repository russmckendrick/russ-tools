export default {
  id: 'azure-nsg',
  path: '/azure-nsg',
  title: 'Azure NSG Rule Analyser',
  shortDescription: 'Review exported security rules for overlaps, duplicates and shadowing.',
  description:
    'Review exported security rules for overlaps, duplicates and shadowing. Paste an NSG object or rule array. Compare earlier and later rules in each direction.',
  category: 'azure',
  icon: 'azure-nsg',
  badges: ['NSG', 'Priority', 'CIDR'],
  params: [],
  features: [
    'Review exported security rules for overlaps, duplicates and shadowing.',
    'Paste an NSG object or rule array. Compare earlier and later rules in each direction.',
  ],
  seo: { title: 'Azure NSG Rule Analyser', keywords: ['Azure NSG Rule Analyser', 'NSG', 'Priority', 'CIDR'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/azure-nsg/README.md?raw'),
  island: () => import('./island.jsx'),
};
