import { takeToolHandoff } from '@/lib/toolHandoff';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Panel, Rows, Issue, Note } from '@/components/ui/workbench';
import data from '@/data/mac-vendors.json';
export default function Mac() {
  const [input, set] = useState(() => takeToolHandoff('mac-lookup') ?? '');
  const hex = input
    .trim()
    .replace(/[:.\s-]/g, '')
    .toUpperCase();
  const valid = /^(?:[A-F0-9]{6}|[A-F0-9]{12})$/.test(hex);
  const first = parseInt(hex.slice(0, 2), 16),
    pairs = hex.match(/../g) || [];
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel
        title="Network interface"
        actions={
          <Button variant="secondary" onClick={() => set('28:6F:B9:12:34:56')}>
            Load example
          </Button>
        }
      >
        <Field label="MAC address or prefix" value={input} placeholder="28:6F:B9:12:34:56" onChange={set} />
        <Note>
          <a className="text-primary-text underline" href={data.source} target="_blank" rel="noreferrer">
            {data.credit}
          </a>{' '}
          · {data.generatedAt}
        </Note>
      </Panel>
      {valid ? (
        <Panel
          title={first & 2 ? 'Locally assigned' : data.rows[hex.slice(0, 6)] || 'No MA-L registration found'}
          emphasis
        >
          <Rows
            items={[
              ['Prefix', hex.slice(0, 6)],
              ['Assignment', first & 2 ? 'Local' : 'Universal'],
              ['Traffic', first & 1 ? 'Group / multicast' : 'Individual / unicast'],
              ['Colon', pairs.join(':')],
              ['Hyphen', pairs.join('-')],
              [
                'Cisco',
                hex
                  .match(/.{1,4}/g)
                  .join('.')
                  .toLowerCase(),
              ],
              ['Compact', hex],
            ]}
          />
        </Panel>
      ) : (
        input && <Issue>Enter six or twelve hexadecimal digits.</Issue>
      )}
    </div>
  );
}
