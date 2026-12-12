export default {
  id: 'cookie-inspector',
  path: '/cookie-inspector',
  title: 'Cookie Inspector',
  shortDescription: 'Read Set-Cookie attributes, scope, expiry and browser restrictions.',
  description:
    'Read Set-Cookie attributes, scope, expiry and browser restrictions. Paste one Set-Cookie header per line. Values are hidden in the report.',
  category: 'security',
  icon: 'cookie-inspector',
  badges: ['Cookies', 'SameSite', 'Expiry'],
  params: [],
  features: [
    'Read Set-Cookie attributes, scope, expiry and browser restrictions.',
    'Paste one Set-Cookie header per line. Values are hidden in the report.',
  ],
  seo: { title: 'Cookie Inspector', keywords: ['Cookie Inspector', 'Cookies', 'SameSite', 'Expiry'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/cookie-inspector/README.md?raw'),
  island: () => import('./island.jsx'),
};
