export default {
  id: 'front-matter',
  path: '/front-matter',
  title: 'Front Matter Builder',
  shortDescription: 'Create and validate YAML, TOML or JSON for static site posts.',
  description:
    'Create and validate YAML, TOML or JSON for static site posts. Set a title, date and tags. Edit the generated block to add project-specific fields.',
  category: 'content',
  icon: 'front-matter',
  badges: ['Hugo', 'Astro', 'Jekyll'],
  params: [],
  features: [
    'Create and validate YAML, TOML or JSON for static site posts.',
    'Set a title, date and tags. Edit the generated block to add project-specific fields.',
  ],
  seo: { title: 'Front Matter Builder', keywords: ['Front Matter Builder', 'Hugo', 'Astro', 'Jekyll'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/front-matter/README.md?raw'),
  island: () => import('./island.jsx'),
};
