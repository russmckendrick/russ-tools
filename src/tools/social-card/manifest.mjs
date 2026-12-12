export default {
  id: 'social-card',
  path: '/social-card',
  title: 'Social Card Preview',
  shortDescription: 'Try a headline, description and local image in social link previews.',
  description:
    'Try a headline, description and local image in social link previews. Enter a domain, title and description and choose an image to check its crop.',
  category: 'content',
  icon: 'social-card',
  badges: ['Open Graph', 'Social', 'Preview'],
  params: [],
  features: [
    'Try a headline, description and local image in social link previews.',
    'Enter a domain, title and description and choose an image to check its crop.',
  ],
  seo: { title: 'Social Card Preview', keywords: ['Social Card Preview', 'Open Graph', 'Social', 'Preview'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/social-card/README.md?raw'),
  island: () => import('./island.jsx'),
};
