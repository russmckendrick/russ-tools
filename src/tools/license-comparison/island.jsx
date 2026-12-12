import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Panel, Controls, Toggle, Grid, Note } from '@/components/ui/workbench';
import data from '@/data/microsoft/m365-licenses.json';
const skus = [...data.skus].sort((a, b) => a.name.localeCompare(b.name));
const plans = new Map(data.servicePlans.map((p) => [p.id, p]));
export default function Comparison() {
  const [query, set] = useState(''),
    [selection, change] = useState(
      skus.filter((s) => ['ENTERPRISEPACK', 'ENTERPRISEPREMIUM'].includes(s.partNumber)),
    ),
    [diff, toggle] = useState(false),
    [picked, choose] = useState('');
  const matches = skus.filter(
    (s) =>
      !selection.includes(s) &&
      [s.name, s.partNumber, s.guid].some((v) => v.toLowerCase().includes(query.toLowerCase())),
  );
  const next = matches.find((s) => s.guid === picked) ?? matches[0];
  const ids = [...new Set(selection.flatMap((s) => s.plans))];
  const common = ids.filter((id) => selection.every((s) => s.plans.includes(id)));
  const rows = ids
    .filter((id) => !diff || !common.includes(id))
    .map((id) => [
      plans.get(id)?.friendly || plans.get(id)?.name || id,
      ...selection.map((s) => (s.plans.includes(id) ? 'Included' : '—')),
    ])
    .sort((a, b) => a[0].localeCompare(b[0]));
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Products">
        <Field label="Search by product, SKU or GUID" value={query} onChange={set} />
        <Controls>
          {next ? (
            <Field
              label="Matching product"
              value={next.guid}
              options={matches.map((s) => [s.guid, s.name + ' · ' + s.partNumber])}
              onChange={choose}
            />
          ) : (
            <Note>No more matching products.</Note>
          )}
          <Button
            disabled={!next || selection.length >= 6}
            onClick={() => {
              change([...selection, next]);
              set('');
            }}
          >
            Add product
          </Button>
        </Controls>
        <Note>Compare up to six products. Microsoft licensing reference · {data.generatedAt}</Note>
        {selection.map((s) => (
          <div className="flex items-center justify-between gap-2" key={s.guid}>
            <span>
              {s.name} · {s.partNumber}
            </span>
            <Button
              variant="ghost"
              aria-label={'Remove ' + s.name}
              onClick={() => change(selection.filter((x) => x !== s))}
            >
              Remove
            </Button>
          </div>
        ))}
      </Panel>
      {selection.length >= 2 ? (
        <Panel
          title="Service plans"
          emphasis
          actions={<Toggle label="Differences only" value={diff} onChange={toggle} />}
        >
          <Note>
            {common.length} shared plans and {ids.length - common.length} differences.
          </Note>
          <Grid headers={['Service plan', ...selection.map((s) => s.name)]} rows={rows} />
        </Panel>
      ) : (
        <Note>Add at least two products to compare their plans.</Note>
      )}
    </div>
  );
}
