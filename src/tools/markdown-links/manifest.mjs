export default {
  id: 'markdown-links',
  path: '/markdown-links',
  title: 'Markdown Link Checker',
  shortDescription: 'Find broken anchors, duplicate headings and missing image descriptions.',
  description:
    'Find broken anchors, duplicate headings and missing image descriptions. Paste a complete document. Compare fragment links with the generated heading IDs.',
  category: 'content',
  icon: 'markdown-links',
  badges: ['Markdown', 'Anchors', 'Alt text'],
  params: [],
  features: [
    'Find broken anchors, duplicate headings and missing image descriptions.',
    'Paste a complete document. Compare fragment links with the generated heading IDs.',
  ],
  seo: {
    title: 'Markdown Link Checker',
    keywords: ['Markdown Link Checker', 'Markdown', 'Anchors', 'Alt text'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/markdown-links/README.md?raw'),
  island: () => import('./island.jsx'),
};
