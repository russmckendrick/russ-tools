export default {
  id: 'env-editor',
  path: '/env-editor',
  title: 'Environment File Editor',
  shortDescription: 'Convert environment variables and identify duplicate or missing keys.',
  description:
    'Convert environment variables and identify duplicate or missing keys. Choose the input and output formats. Paste a reference key list to check for missing variables.',
  category: 'developer',
  icon: 'env-editor',
  badges: ['dotenv', 'PowerShell', 'YAML'],
  params: [],
  features: [
    'Convert environment variables and identify duplicate or missing keys.',
    'Choose the input and output formats. Paste a reference key list to check for missing variables.',
  ],
  seo: {
    title: 'Environment File Editor',
    keywords: ['Environment File Editor', 'dotenv', 'PowerShell', 'YAML'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/env-editor/README.md?raw'),
  island: () => import('./island.jsx'),
};
