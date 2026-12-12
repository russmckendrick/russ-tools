export default {
  id: 'semver',
  path: '/semver',
  title: 'SemVer Calculator',
  shortDescription: 'Compare versions, explain ranges and calculate the next release.',
  description:
    'Compare versions, explain ranges and calculate the next release. Enter two versions and a dependency range. Try a caret or tilde range to compare its boundaries.',
  category: 'developer',
  icon: 'semver',
  badges: ['SemVer', 'Versions', 'Ranges'],
  params: [],
  features: [
    'Compare versions, explain ranges and calculate the next release.',
    'Enter two versions and a dependency range. Try a caret or tilde range to compare its boundaries.',
  ],
  seo: { title: 'SemVer Calculator', keywords: ['SemVer Calculator', 'SemVer', 'Versions', 'Ranges'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/semver/README.md?raw'),
  island: () => import('./island.jsx'),
};
