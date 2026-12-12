export default {
  id: 'metadata',
  path: '/metadata',
  title: 'File Metadata Inspector',
  shortDescription: 'Inspect photo tags and PDF properties and download a cleaned copy.',
  description:
    'Inspect photo tags and PDF properties and download a cleaned copy. Open a JPEG, PNG, WebP or PDF. Review the available tags and save a separate copy.',
  category: 'security',
  icon: 'metadata',
  badges: ['EXIF', 'PDF', 'GPS'],
  params: [],
  features: [
    'Inspect photo tags and PDF properties and download a cleaned copy.',
    'Open a JPEG, PNG, WebP or PDF. Review the available tags and save a separate copy.',
  ],
  seo: { title: 'File Metadata Inspector', keywords: ['File Metadata Inspector', 'EXIF', 'PDF', 'GPS'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/metadata/README.md?raw'),
  island: () => import('./island.jsx'),
};
