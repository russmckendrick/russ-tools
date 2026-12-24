import { PathDiagram } from '@/components/ui/path-diagram';

export default function DeliveryMap({ hops }) {
  const paths = hops.map(([number, from, by, at, delay]) => {
    const name = `Hop ${number} · ${by}`;
    const detail = number === 1 ? 'First receipt' : delay === '—' ? 'Unknown delay' : delay;
    return {
      name,
      nodes: [
        { title: from, detail: 'From' },
        { title: 'Hop ' + number, detail, tone: delay.startsWith('-') ? 'warn' : 'accent' },
        { title: by, detail: at === 'Unknown' ? 'Unknown time' : at.slice(11, 19) + ' UTC' },
      ],
    };
  });
  return (
    <PathDiagram
      label="Reported mail delivery hops"
      picker="Delivery hops to display"
      group="Hops"
      paths={paths}
      caption="Each path is one Received header. Delays compare consecutive timestamps. Negative values can indicate clock skew."
    />
  );
}
