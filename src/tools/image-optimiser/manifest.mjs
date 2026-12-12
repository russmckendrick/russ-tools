export default {
  id: 'image-optimiser',
  path: '/image-optimiser',
  title: 'Image Optimiser',
  shortDescription: 'Resize, compress and convert images between PNG, JPEG and WebP.',
  description:
    'Resize, compress and convert images between PNG, JPEG and WebP. Choose an image and set a maximum width. Adjust quality for lossy output and compare byte sizes.',
  category: 'content',
  icon: 'image-optimiser',
  badges: ['Resize', 'WebP', 'Compress'],
  params: [],
  features: [
    'Resize, compress and convert images between PNG, JPEG and WebP.',
    'Choose an image and set a maximum width. Adjust quality for lossy output and compare byte sizes.',
  ],
  seo: { title: 'Image Optimiser', keywords: ['Image Optimiser', 'Resize', 'WebP', 'Compress'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/image-optimiser/README.md?raw'),
  island: () => import('./island.jsx'),
};
