export default {
  id: 'qr-code',
  path: '/qr-code',
  title: 'QR Code Generator',
  shortDescription: 'Make downloadable QR codes for text, URLs, Wi-Fi, contacts or email.',
  description:
    'Make downloadable QR codes for text, URLs, Wi-Fi, contacts or email. Select a payload, fill the fields and scan the preview before downloading a file.',
  category: 'content',
  icon: 'qr-code',
  badges: ['QR', 'Wi-Fi', 'vCard'],
  params: [],
  features: [
    'Make downloadable QR codes for text, URLs, Wi-Fi, contacts or email.',
    'Select a payload, fill the fields and scan the preview before downloading a file.',
  ],
  seo: { title: 'QR Code Generator', keywords: ['QR Code Generator', 'QR', 'Wi-Fi', 'vCard'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/qr-code/README.md?raw'),
  island: () => import('./island.jsx'),
};
