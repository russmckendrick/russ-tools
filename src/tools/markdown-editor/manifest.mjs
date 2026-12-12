export default {
  id: 'markdown-editor',
  path: '/markdown-editor',
  title: 'Markdown Editor',
  shortDescription: 'Preview GitHub-flavoured Markdown and export clean HTML.',
  description:
    'Preview GitHub-flavoured Markdown and export clean HTML. Write headings, lists or tables and open the outline to check the structure.',
  category: 'content',
  icon: 'markdown-editor',
  badges: ['Markdown', 'HTML', 'GFM'],
  params: [],
  features: [
    'Preview GitHub-flavoured Markdown and export clean HTML.',
    'Write headings, lists or tables and open the outline to check the structure.',
  ],
  seo: { title: 'Markdown Editor', keywords: ['Markdown Editor', 'Markdown', 'HTML', 'GFM'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/markdown-editor/README.md?raw'),
  island: () => import('./island.jsx'),
};
