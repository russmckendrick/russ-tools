export default {
  id: 'azure-resource-id',
  path: '/azure-resource-id',
  title: 'Azure Resource ID Parser',
  shortDescription: 'Split nested Azure IDs and copy portal links and CLI commands.',
  description:
    'Split nested Azure IDs and copy portal links and CLI commands. Paste a subscription, resource group or resource ID beginning with a slash.',
  category: 'azure',
  icon: 'azure-resource-id',
  badges: ['ARM', 'Azure CLI', 'Resource group'],
  params: [],
  features: [
    'Split nested Azure IDs and copy portal links and CLI commands.',
    'Paste a subscription, resource group or resource ID beginning with a slash.',
  ],
  seo: {
    title: 'Azure Resource ID Parser',
    keywords: ['Azure Resource ID Parser', 'ARM', 'Azure CLI', 'Resource group'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/azure-resource-id/README.md?raw'),
  island: () => import('./island.jsx'),
};
