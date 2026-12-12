export default {
  id: 'bandwidth',
  path: '/bandwidth',
  title: 'Bandwidth Calculator',
  shortDescription: 'Estimate transfer times, required speed and monthly data usage.',
  description:
    'Estimate transfer times, required speed and monthly data usage. Set the file size and link rate. Change efficiency to allow for overhead and enter a target duration.',
  category: 'network',
  icon: 'bandwidth',
  badges: ['Mbps', 'GiB', 'Throughput'],
  params: [],
  features: [
    'Estimate transfer times, required speed and monthly data usage.',
    'Set the file size and link rate. Change efficiency to allow for overhead and enter a target duration.',
  ],
  seo: { title: 'Bandwidth Calculator', keywords: ['Bandwidth Calculator', 'Mbps', 'GiB', 'Throughput'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/bandwidth/README.md?raw'),
  island: () => import('./island.jsx'),
};
