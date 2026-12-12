export default {
  id: 'azure-naming',
  path: '/azure-naming',
  title: 'Azure Resource Naming Tool',

  // Rendered on the card, so a tool can never ship as a bare icon and a name.
  shortDescription:
    'Build Azure resource names and check each one as you type.',
  description:
    'Choose your resources, preview their names and check length and character limits before deployment.',

  // Selects the tool's hue everywhere it appears. A tool never picks a colour.
  category: 'azure',
  icon: 'tag',
  badges: [
    'CAF',
    'Bulk export',
  ],

  // Deep-link segments. The generated _redirects turns each into a 200
  // rewrite onto the prerendered page, which then reads the param.
  params: [],

  // Concrete capabilities, rendered into the page's schema.org
  // `featureList`. Migrated off toolsConfig.json, which is retiring.
  features: [
    'Cloud Adoption Framework abbreviations',
    'Bulk name generation',
    'Custom naming patterns',
    'Resource type validation',
    'Export to multiple formats',
    'Organizational conventions support',
  ],

  seo: {
    title: 'Azure Resource Naming Tool - Name Generator and Validator',
    keywords: [
      'azure naming',
      'cloud adoption framework',
      'azure resources',
      'naming conventions',
      'azure best practices',
      'resource naming',
      'azure governance',
      'bulk naming',
      'azure standards',
    ],
  },

  // Namespaced as rt:<id>:<slot>. legacyKeys are what the migration shim
  // reads from; it never deletes them (frozen contract #3).
  storageKeys: [
    'history',
  ],
  legacyKeys: [
    'azure-naming-history',
  ],

  help: () => import('../../../docs/tools/azure-naming/README.md?raw'),
  island: () => import('./island.jsx'),
};
