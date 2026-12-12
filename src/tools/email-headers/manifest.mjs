export default {
  id: 'email-headers',
  path: '/email-headers',
  title: 'Email Header Analyser',
  shortDescription: 'Trace mail hops, delivery delays and reported SPF, DKIM and DMARC results.',
  description:
    'Trace mail hops, delivery delays and reported SPF, DKIM and DMARC results. Paste the original message headers, including folded Received lines. Read from the earliest recorded hop.',
  category: 'network',
  icon: 'email-headers',
  badges: ['Received', 'SPF', 'DKIM'],
  params: [],
  features: [
    'Trace mail hops, delivery delays and reported SPF, DKIM and DMARC results.',
    'Paste the original message headers, including folded Received lines. Read from the earliest recorded hop.',
  ],
  seo: { title: 'Email Header Analyser', keywords: ['Email Header Analyser', 'Received', 'SPF', 'DKIM'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/email-headers/README.md?raw'),
  island: () => import('./island.jsx'),
};
