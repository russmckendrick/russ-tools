export default {
  id: 'compose',
  path: '/compose',
  title: 'Docker Compose Visualiser',
  shortDescription: 'Map services, dependencies, ports, networks and storage from Compose YAML.',
  description:
    'Map services, dependencies, ports, networks and storage from Compose YAML. Paste one Compose file with a services mapping. Follow arrows from each service to its dependencies and resources.',
  category: 'developer',
  icon: 'compose',
  badges: ['Docker', 'Compose', 'YAML'],
  params: [],
  features: [
    'Map services, dependencies, ports, networks and storage from Compose YAML.',
    'Paste one Compose file with a services mapping. Follow arrows from each service to its dependencies and resources.',
  ],
  seo: {
    title: 'Docker Compose Visualiser',
    keywords: ['Docker Compose Visualiser', 'Docker', 'Compose', 'YAML'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/compose/README.md?raw'),
  island: () => import('./island.jsx'),
};
