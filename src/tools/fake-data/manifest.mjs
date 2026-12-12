export default {
  id: 'fake-data',
  path: '/fake-data',
  title: 'Fake Data Generator',
  shortDescription: 'Generate synthetic people, businesses and cloud data as JSON, CSV or SQL.',
  description:
    'Generate synthetic people, businesses and cloud data as JSON, CSV or SQL. Pick a dataset and row count. Change the seed for another repeatable sample.',
  category: 'content',
  icon: 'fake-data',
  badges: ['Fixtures', 'CSV', 'SQL'],
  params: [],
  features: [
    'Generate synthetic people, businesses and cloud data as JSON, CSV or SQL.',
    'Pick a dataset and row count. Change the seed for another repeatable sample.',
  ],
  seo: { title: 'Fake Data Generator', keywords: ['Fake Data Generator', 'Fixtures', 'CSV', 'SQL'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/fake-data/README.md?raw'),
  island: () => import('./island.jsx'),
};
