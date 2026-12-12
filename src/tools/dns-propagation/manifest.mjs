export default {
  id: 'dns-propagation',
  path: '/dns-propagation',
  title: 'DNS Propagation Checker',
  shortDescription: 'Compare public DNS answers and TTLs over repeated checks.',
  description:
    'Compare public DNS answers and TTLs over repeated checks. Choose a record type and run a check. Repeat it to see which answers changed since the previous check.',
  category: 'network',
  icon: 'dns-propagation',
  badges: ['DNS', 'TTL', 'Resolvers'],
  params: [],
  features: [
    'Compare public DNS answers and TTLs over repeated checks.',
    'Choose a record type and run a check. Repeat it to see which answers changed since the previous check.',
  ],
  seo: { title: 'DNS Propagation Checker', keywords: ['DNS Propagation Checker', 'DNS', 'TTL', 'Resolvers'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/dns-propagation/README.md?raw'),
  island: () => import('./island.jsx'),
};
