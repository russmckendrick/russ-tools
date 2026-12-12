export default {
  id: 'csp',
  path: '/csp',
  title: 'CSP Builder & Analyser',
  shortDescription: 'Build a Content Security Policy and review its source lists.',
  description:
    'Build a Content Security Policy and review its source lists. Paste a policy or edit its directives and add source expressions. Copy the header for testing.',
  category: 'security',
  icon: 'csp',
  badges: ['CSP', 'Headers', 'Directives'],
  params: [],
  features: [
    'Build a Content Security Policy and review its source lists.',
    'Paste a policy or edit its directives and add source expressions. Copy the header for testing.',
  ],
  seo: {
    title: 'CSP Builder & Analyser',
    keywords: ['CSP Builder & Analyser', 'CSP', 'Headers', 'Directives'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/csp/README.md?raw'),
  island: () => import('./island.jsx'),
};
