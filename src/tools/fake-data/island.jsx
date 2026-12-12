import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Panel, Controls, Output, Issue } from '@/components/ui/workbench';
const pick = (list, random) => list[Math.floor(random() * list.length)];
function create(kind, seed, count) {
  let n = seed;
  const random = () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: count }, (_, i) => {
    const first = pick(['Robin', 'Sam', 'Taylor', 'Jordan', 'Jess', 'Kai', 'Morgan', 'Ari'], random);
    const last = pick(['Reed', 'Ahmed', 'Bell', 'Wu', 'Patel', 'Osei', 'Singh', 'Shaw'], random);
    const company =
      pick(['River', 'Bay', 'Stone', 'Lime', 'Oak', 'Maple'], random) +
      pick([' Labs', ' Media', ' Systems', ' Press'], random);
    const address =
      Math.ceil(random() * 250) +
      ' ' +
      pick(['Park', 'Station', 'Mill', 'Forest'], random) +
      ' Road, ' +
      pick(['Leeds', 'York', 'Bath', 'Oxford'], random);
    const id = i + 1;
    if (kind === 'Companies') return { id, company, address, domain: 'org' + id + '.example' };
    if (kind === 'Resources')
      return {
        id,
        name: pick(['vm', 'app', 'db'], random) + '-' + pick(['prod', 'test', 'dev'], random) + '-' + id,
        region: pick(['uksouth', 'eastus', 'westeurope'], random),
        resource_group: 'rg-' + Math.floor(random() * 10),
      };
    return {
      id,
      name: first + ' ' + last,
      email: (first + '.' + last + id + '@example.com').toLowerCase(),
      company,
      address,
    };
  });
}
export default function FakeData() {
  const [kind, choose] = useState('People'),
    [count, size] = useState('10'),
    [seed, change] = useState('42'),
    [format, set] = useState('JSON');
  const valid =
    Number.isInteger(+count) && count > 0 && count <= 5000 && seed !== '' && Number.isSafeInteger(+seed);
  const rows = valid ? create(kind, +seed, +count) : [];
  let value = JSON.stringify(rows, null, 2);
  if (valid && format === 'CSV')
    value = [
      Object.keys(rows[0]).join(','),
      ...rows.map((r) =>
        Object.values(r)
          .map((v) => '"' + String(v).replaceAll('"', '""') + '"')
          .join(','),
      ),
    ].join('\r\n');
  if (valid && format === 'SQL')
    value = rows
      .map(
        (r) =>
          'INSERT INTO ' +
          kind.toLowerCase() +
          ' (' +
          Object.keys(r).join(', ') +
          ') VALUES (' +
          Object.values(r)
            .map((v) => (typeof v === 'number' ? v : "'" + v.replaceAll("'", "''") + "'"))
            .join(', ') +
          ');',
      )
      .join('\n');
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Sample records">
        <Controls>
          <Field
            label="Dataset"
            value={kind}
            options={['People', 'Companies', 'Resources']}
            onChange={choose}
          />
          <Field label="Rows" type="number" value={count} onChange={size} />
          <Field label="Seed" value={seed} type="number" onChange={change} />
          <Field label="Format" value={format} options={['JSON', 'CSV', 'SQL']} onChange={set} />
          <Button onClick={() => change(String(crypto.getRandomValues(new Uint32Array(1))[0]))}>
            Regenerate
          </Button>
        </Controls>
      </Panel>
      {valid ? (
        <Output
          title={format + ' preview'}
          value={value}
          name={kind.toLowerCase() + '.' + format.toLowerCase()}
        />
      ) : (
        <Issue>Choose 1–5,000 rows and an integer seed.</Issue>
      )}
    </div>
  );
}
