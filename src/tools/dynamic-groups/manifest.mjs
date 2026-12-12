export default {
  id: 'dynamic-groups',
  path: '/dynamic-groups',
  title: 'Entra Dynamic Group Builder',
  shortDescription: 'Build user or device membership rules and try sample directory objects.',
  description:
    'Build user or device membership rules and try sample directory objects. Choose users or devices, add conditions and paste sample objects as a JSON array.',
  category: 'microsoft',
  icon: 'dynamic-groups',
  badges: ['Entra', 'Groups', 'Membership'],
  params: [],
  features: [
    'Build user or device membership rules and try sample directory objects.',
    'Choose users or devices, add conditions and paste sample objects as a JSON array.',
  ],
  seo: {
    title: 'Entra Dynamic Group Builder',
    keywords: ['Entra Dynamic Group Builder', 'Entra', 'Groups', 'Membership'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/dynamic-groups/README.md?raw'),
  island: () => import('./island.jsx'),
};
