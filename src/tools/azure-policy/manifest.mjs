export default {
  id: 'azure-policy',
  path: '/azure-policy',
  title: 'Azure Policy Explorer',
  shortDescription: 'Search built-in policies and initiatives and prepare assignment templates.',
  description:
    'Search built-in policies and initiatives and prepare assignment templates. Filter by name or category. Select a definition and edit parameter values before copying the template.',
  category: 'azure',
  icon: 'azure-policy',
  badges: ['ARM', 'Initiatives', 'Effects'],
  params: [],
  features: [
    'Search built-in policies and initiatives and prepare assignment templates.',
    'Filter by name or category. Select a definition and edit parameter values before copying the template.',
  ],
  seo: {
    title: 'Azure Policy Explorer',
    keywords: ['Azure Policy Explorer', 'ARM', 'Initiatives', 'Effects'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/azure-policy/README.md?raw'),
  island: () => import('./island.jsx'),
};
