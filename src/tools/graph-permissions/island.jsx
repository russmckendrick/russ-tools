import PermissionMap from './PermissionMap';
import { useState } from 'react';
import { Field, Panel, Controls, Grid, Note } from '@/components/ui/workbench';
import data from '@/data/graph-operations.json';
const operations = Object.keys(data.rows).sort();
const labels = {
  DelegatedWork: 'Delegated · work or school',
  DelegatedPersonal: 'Delegated · personal',
  Application: 'Application',
};
export default function GraphPermissions() {
  const [query, set] = useState(''),
    [key, choose] = useState('GET /me'),
    [method, filter] = useState('All');
  const matches = operations.filter(
    (k) =>
      (method === 'All' || k.startsWith(method + ' ')) &&
      k.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const current = matches.includes(key) ? key : matches[0];
  const options = matches.slice(0, 250);
  if (current && !options.includes(current)) options.unshift(current);
  const rows = [...(data.rows[current] ?? [])].sort(
    (a, b) => Number(b[3]) - Number(a[3]) || a[1].localeCompare(b[1]),
  );
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Graph operation">
        <Controls>
          <Field label="Search endpoints" placeholder="/users/{id}/messages" value={query} onChange={set} />
          <Field
            label="HTTP method"
            options={['All', ...new Set(operations.map((k) => k.split(' ')[0]))]}
            value={method}
            onChange={filter}
          />
        </Controls>
        {current && <Field label="Operation" options={options} value={current} onChange={choose} />}
        <Note>
          {matches.length} matches. {matches.length > 250 ? 'Refine the search to see more operations. ' : ''}
          <a
            className="text-primary-text underline"
            href="/notices/graph-operations.txt"
            target="_blank"
            rel="noreferrer"
          >
            {data.credit}
          </a>{' '}
          · {data.generatedAt}
        </Note>
      </Panel>
      {current && (
        <Panel title={current} emphasis>
          <Note>
            Least privilege markers come from the published mapping. Check tenant consent policy before requesting access.
          </Note>
          <PermissionMap operation={current} rows={rows} labels={labels} />
          <Grid
            headers={['Permission', 'Type', 'Admin consent', 'Least privilege', 'Also requires']}
            rows={rows.map(([name, scheme, consent, least, extra]) => [
              name,
              labels[scheme] || scheme,
              consent == null ? 'Unknown' : consent ? 'Required' : 'No',
              least ? 'Marked least' : '—',
              extra || '—',
            ])}
          />
        </Panel>
      )}
    </div>
  );
}
