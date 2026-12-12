export default {
  id: 'graph-permissions',
  path: '/graph-permissions',
  title: 'Microsoft Graph Permission Explorer',
  shortDescription: 'Find permissions and consent details for a Graph operation.',
  description:
    'Find permissions and consent details for a Graph operation. Search by endpoint or method, choose an operation and compare permission types.',
  category: 'microsoft',
  icon: 'graph-permissions',
  badges: ['Graph', 'Consent', 'Delegated'],
  params: [],
  features: [
    'Find permissions and consent details for a Graph operation.',
    'Search by endpoint or method, choose an operation and compare permission types.',
  ],
  seo: {
    title: 'Microsoft Graph Permission Explorer',
    keywords: ['Microsoft Graph Permission Explorer', 'Graph', 'Consent', 'Delegated'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/graph-permissions/README.md?raw'),
  island: () => import('./island.jsx'),
};
