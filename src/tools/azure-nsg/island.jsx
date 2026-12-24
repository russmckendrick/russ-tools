import { useState, useMemo } from 'react';
import { Panel, Editor, Grid, Issue, Note } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
import { analyse } from './lib/analysis';
import TrafficMap from './TrafficMap';

const example = JSON.stringify(
  [100, 200, 300].map((priority, i) => ({
    name: ['Web', 'Web copy', 'Specific'][i],
    priority,
    access: i === 2 ? 'Deny' : 'Allow',
    protocol: 'Tcp',
    direction: 'Inbound',
    sourceAddressPrefix: i === 2 ? '192.0.2.10' : '192.0.2.0/24',
    destinationAddressPrefix: '*',
    sourcePortRange: '*',
    destinationPortRange: '443',
  })),
  null,
  2,
);
const preview = analyse(example);

function endpoint(address, port) {
  return (
    <span className="font-mono text-data-md">
      <span className="whitespace-nowrap">{address === '*' ? 'Any address' : address}</span>
      <br />
      {port === '*' ? 'Any port' : 'Port ' + port}
    </span>
  );
}

export default function NSG() {
  const [text, set] = useState('');
  const { value, error } = useMemo(() => attempt(() => analyse(text)), [text]);
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor
        title="Exported NSG JSON"
        value={text}
        onChange={set}
        example={example}
        rows={5}
        placeholder="Paste an NSG object or rule array"
      >
        <Note>
          IPv4 and port ranges are compared in priority order. Tags,
          application groups and IPv6 use exact names or wildcards. Only pairwise overlaps are checked.
        </Note>
      </Editor>
      {!text ? (
        <Panel title="Example inbound traffic">
          <TrafficMap rules={preview} direction="Inbound" />
          <Note>Load the example to see why the earlier Web rule shadows the deny rule.</Note>
        </Panel>
      ) : error ? (
        <Issue>{error}</Issue>
      ) : (
        ['Inbound', 'Outbound'].map((dir) => {
          const rules = value.filter((r) => r.direction.toLowerCase() === dir.toLowerCase());
          return rules.length ? (
            <Panel key={dir} title={dir + ' · ' + rules.length} emphasis>
              <TrafficMap rules={rules} direction={dir} />
              <Grid
                headers={['Priority', 'Rule', 'Source', 'Destination', 'Protocol', 'Action', 'Findings']}
                rows={rules.map(({ name, values: v, priority, access, issues }) => [
                  <span key={priority} className="font-mono text-data-md text-primary-text">
                    {priority}
                  </span>,
                  name,
                  endpoint(v[0], v[1]),
                  endpoint(v[2], v[3]),
                  v[4],
                  <span key="action" className={access.toLowerCase() === 'allow' ? 'text-success' : 'text-error'}>
                    {access}
                  </span>,
                  issues.join('. ') || '—',
                ])}
              />
            </Panel>
          ) : null;
        })
      )}
    </div>
  );
}
