export default {
  id: 'redactor',
  path: '/redactor',
  title: 'Sensitive Data Redactor',
  shortDescription: 'Mask repeated secrets and personal details in logs before sharing.',
  description:
    'Mask repeated secrets and personal details in logs before sharing. Paste a log and select the types to mask. Review every line of the preview before copying.',
  category: 'security',
  icon: 'redactor',
  badges: ['Redact', 'Logs', 'Privacy'],
  params: [],
  features: [
    'Mask repeated secrets and personal details in logs before sharing.',
    'Paste a log and select the types to mask. Review every line of the preview before copying.',
  ],
  seo: {
    title: 'Sensitive Data Redactor',
    keywords: ['Sensitive Data Redactor', 'Redact', 'Logs', 'Privacy'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/redactor/README.md?raw'),
  island: () => import('./island.jsx'),
};
