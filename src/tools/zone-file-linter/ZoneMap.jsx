import { PathDiagram } from '@/components/ui/path-diagram';
import { Panel } from '@/components/ui/workbench';
import { recordTarget } from './lib/zone';

export default function ZoneMap({ records }) {
  const addresses = new Map();
  for (const { name, type, data } of records) {
    if (type !== 'A' && type !== 'AAAA') continue;
    if (!addresses.has(name)) addresses.set(name, []);
    addresses.get(name).push(data);
  }
  const paths = [];
  for (const record of records) {
    const target = recordTarget(record);
    if (!target) continue;
    const { name, type } = record;
    const detail = type === 'MX' ? 'MX · preference ' + record.data.split(' ')[0] : type;
    const nodes = [
      { title: name, detail, tone: 'accent' },
      { title: target, detail: target === '.' ? 'Root' : 'Target' },
    ];
    const ips = addresses.get(target);
    if (ips) {
      nodes.push({ title: ips[0], detail: ips.length > 1 ? `Plus ${ips.length - 1} more` : 'Address' });
    }
    paths.push({ name: `${type} · ${name} → ${target}`, nodes });
  }
  if (!paths.length) return null;
  return (
    <Panel title="Record targets">
      <PathDiagram
        label="DNS names and their targets"
        picker="Records to display"
        group="Records"
        paths={paths}
        caption="Each path follows one name reference. Addresses appear only for direct A or AAAA records in this file."
      />
    </Panel>
  );
}
