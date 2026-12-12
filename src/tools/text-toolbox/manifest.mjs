export default {
  id: 'text-toolbox',
  path: '/text-toolbox',
  title: 'Text Toolbox',
  shortDescription: 'Clean up lines, replace text, change case and count words.',
  description:
    'Clean up lines, replace text, change case and count words. Paste a list and choose a case or sort order. Combine the switches to tidy each line.',
  category: 'content',
  icon: 'text-toolbox',
  badges: ['Sort', 'Replace', 'Reading time'],
  params: [],
  features: [
    'Clean up lines, replace text, change case and count words.',
    'Paste a list and choose a case or sort order. Combine the switches to tidy each line.',
  ],
  seo: { title: 'Text Toolbox', keywords: ['Text Toolbox', 'Sort', 'Replace', 'Reading time'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/text-toolbox/README.md?raw'),
  island: () => import('./island.jsx'),
};
