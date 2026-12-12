export default {
  id: 'json-query',
  path: '/json-query',
  title: 'JSONPath & JMESPath Playground',
  shortDescription: 'Query JSON with JSONPath or try JMESPath expressions for Azure CLI.',
  description:
    'Query JSON with JSONPath or try JMESPath expressions for Azure CLI. Paste JSON and select a language. Edit the expression to see the result update.',
  category: 'developer',
  icon: 'json-query',
  badges: ['JSONPath', 'JMESPath', 'Azure CLI'],
  params: [],
  features: [
    'Query JSON with JSONPath or try JMESPath expressions for Azure CLI.',
    'Paste JSON and select a language. Edit the expression to see the result update.',
  ],
  seo: {
    title: 'JSONPath & JMESPath Playground',
    keywords: ['JSONPath & JMESPath Playground', 'JSONPath', 'JMESPath', 'Azure CLI'],
  },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/json-query/README.md?raw'),
  island: () => import('./island.jsx'),
};
