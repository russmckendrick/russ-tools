export default {
  id: 'diagram-playground',
  path: '/diagram-playground',
  title: 'Diagram Playground',
  shortDescription: 'Draw flowcharts and sequence diagrams from Mermaid syntax.',
  description:
    'Draw flowcharts and sequence diagrams from Mermaid syntax. Edit a sample and use the preview to check connections. Save SVG for scalable diagrams or PNG for slides.',
  category: 'content',
  icon: 'diagram-playground',
  badges: ['Mermaid', 'SVG', 'PNG'],
  params: [],
  features: [
    'Draw flowcharts and sequence diagrams from Mermaid syntax.',
    'Edit a sample and use the preview to check connections. Save SVG for scalable diagrams or PNG for slides.',
  ],
  seo: { title: 'Diagram Playground', keywords: ['Diagram Playground', 'Mermaid', 'SVG', 'PNG'] },
  storageKeys: [],
  legacyKeys: [],
  help: () => import('../../../docs/tools/diagram-playground/README.md?raw'),
  island: () => import('./island.jsx'),
};
