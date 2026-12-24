import { PathDiagram } from '@/components/ui/path-diagram';

export default function ResourcePath({ rows }) {
  const nodes = [];
  let type;
  for (const [key, value] of rows) {
    if (key === 'Resource type') {
      type = value.split('/').at(-1);
    } else {
      nodes.push({ title: key === 'Name' ? type : key, detail: value });
    }
  }
  if (nodes.length < 2) return null;
  nodes.at(-1).tone = 'accent';
  const visible = nodes.length > 6
    ? [nodes[0], { title: `${nodes.length - 5} intermediate levels`, tone: 'muted' }, ...nodes.slice(-4)]
    : nodes;
  return (
    <PathDiagram
      label="Azure resource hierarchy"
      paths={[{ nodes: visible }]}
      caption={`Target · ${nodes.at(-1).detail}`}
    />
  );
}
