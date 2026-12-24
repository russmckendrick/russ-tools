import { PathDiagram } from '@/components/ui/path-diagram';

export default function PermissionMap({ operation, rows, labels }) {
  const paths = rows.filter((row) => row[3]).map(([name, scheme, consent, , extra]) => ({
    name: `${labels[scheme] ?? scheme} · ${name}`,
    nodes: [
      { title: operation, detail: labels[scheme] ?? scheme },
      { title: name, detail: 'Marked least', tone: 'accent' },
      {
        title: 'Admin consent',
        detail: consent == null ? 'Unknown' : consent ? 'Required' : 'Not required',
        note: extra ? 'See additional requirements' : undefined,
        tone: consent || extra ? 'warn' : undefined,
      },
    ],
  }));
  return (
    <PathDiagram
      label="Least privilege by permission type"
      picker="Permission paths to display"
      paths={paths}
      caption="Only permissions marked least appear here. Check the table for additional requirements and alternatives."
    />
  );
}
