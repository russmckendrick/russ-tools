export default {
  id: 'mac-lookup',
  path: '/mac-lookup',
  title: 'MAC Address Lookup',
  shortDescription: 'Identify an IEEE prefix, check address flags and copy standard formats.',
  description:
    'Identify an IEEE prefix, check address flags and copy standard formats. Enter a six-digit vendor prefix or a full MAC address with optional separators.',
  category: 'network',
  icon: 'mac-lookup',
  badges: ['OUI', 'MAC', 'IEEE'],
  params: [],
  features: [
    'Identify an IEEE prefix, check address flags and copy standard formats.',
    'Enter a six-digit vendor prefix or a full MAC address with optional separators.',
  ],
  seo: { title: 'MAC Address Lookup', keywords: ['MAC Address Lookup', 'OUI', 'MAC', 'IEEE'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/mac-lookup/README.md?raw'),
  island: () => import('./island.jsx'),
};
