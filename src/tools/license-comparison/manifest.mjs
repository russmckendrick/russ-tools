export default {
  id: 'license-comparison',
  path: '/license-comparison',
  title: 'Microsoft 365 Licence Comparison',
  shortDescription: 'Compare shared and exclusive service plans across Microsoft 365 SKUs.',
  description:
    'Compare shared and exclusive service plans across Microsoft 365 SKUs. Find products by name, part number or GUID and add them to the comparison. Filter to differences to narrow the table.',
  category: 'microsoft',
  icon: 'license-comparison',
  badges: ['SKU', 'Licensing', 'Plans'],
  params: [],
  features: [
    'Compare shared and exclusive service plans across Microsoft 365 SKUs.',
    'Find products by name, part number or GUID and add them to the comparison. Filter to differences to narrow the table.',
  ],
  seo: {
    title: 'Microsoft 365 Licence Comparison',
    keywords: ['Microsoft 365 Licence Comparison', 'SKU', 'Licensing', 'Plans'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/license-comparison/README.md?raw'),
  island: () => import('./island.jsx'),
};
