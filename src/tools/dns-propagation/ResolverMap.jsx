import { PathDiagram } from '@/components/ui/path-diagram';

export default function ResolverMap({ checks, name, type }) {
  const paths = checks[0].data.map(({ provider, records, status, key }, i) => {
    const previous = checks[1]?.data[i].key;
    const change = key && previous ? (key === previous ? 'Unchanged' : 'Changed') : undefined;
    return {
      name: provider,
      nodes: [
        { title: name, detail: type },
        { title: provider, detail: status, tone: key ? 'accent' : 'warn' },
        {
          title: records[0]?.[0] ?? (key ? 'No records' : 'No response'),
          detail: records.length > 1 ? `Plus ${records.length - 1} more` : undefined,
          note: change,
          tone: change === 'Changed' ? 'warn' : undefined,
        },
      ],
    };
  });
  return (
    <PathDiagram
      label="Latest answers by resolver"
      picker="Resolver to display"
      paths={paths}
      caption="The first record from each response is shown. Change indicators compare the full answer with the previous check at that resolver."
    />
  );
}
