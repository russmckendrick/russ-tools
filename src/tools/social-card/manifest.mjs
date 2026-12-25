export default {
  id: 'social-card',
  path: '/social-card',
  title: 'Open Graph Preview & Linter',
  shortDescription: 'Check Open Graph tags and preview a URL in Teams, Slack and other apps.',
  description:
    'Check Open Graph tags and preview a URL in Teams, Slack and other apps. Find missing metadata, check social images and compare link previews.',
  category: 'content',
  icon: 'social-card',
  badges: ['OpenGraph', 'Social Card Preview', 'LinkedIn', 'Discord', 'Facebook'],
  params: [],
  features: [
    'Check Open Graph tags and preview a URL in Teams, Slack and other apps.',
    'Find missing metadata, check social images and compare link previews.',
  ],
  seo: { title: 'Open Graph Preview & Linter', keywords: ['Open Graph Preview & Linter', 'Open Graph', 'Social Card Preview', 'Slack', 'Teams'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/social-card/README.md?raw'),
  island: () => import('./island.jsx'),
};
