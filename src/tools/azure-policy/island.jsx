import { useState } from 'react';
import { Field, Panel, Controls, Output, Rows, Grid, Issue, Note } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
import data from '@/data/azure-policies.json';
const entries = Object.entries(data.rows).sort((a, b) => a[1].name.localeCompare(b[1].name));
const categories = [
  'All',
  ...new Set(
    entries
      .map(([, p]) => p.category)
      .filter(Boolean)
      .sort(),
  ),
];
function Assignment({ id, policy }) {
  const params = Object.entries(policy.parameters);
  const [input, set] = useState(
    JSON.stringify(
      Object.fromEntries(params.map(([key, p]) => [key, { value: p.defaultValue ?? null }])),
      null,
      2,
    ),
  );
  const { value, error } = attempt(() => {
    const parameters = JSON.parse(input);
    if (!parameters || Array.isArray(parameters) || typeof parameters !== 'object')
      throw Error('Use a JSON object for assignment parameters.');
    for (const [name, p] of params) {
      const v = parameters[name]?.value;
      if (v == null) throw Error('Supply a value for ' + name + '.');
      if (
        p.allowedValues &&
        !(Array.isArray(v) ? v : [v]).every((item) =>
          p.allowedValues.some((a) => JSON.stringify(a) === JSON.stringify(item)),
        )
      )
        throw Error('Choose an allowed value for ' + name + '.');
    }
    return {
      $schema: 'https://schema.management.azure.com/schemas/2018-05-01/subscriptionDeploymentTemplate.json#',
      contentVersion: '1.0.0.0',
      resources: [
        {
          type: 'Microsoft.Authorization/policyAssignments',
          apiVersion: '2024-04-01',
          name: "[uniqueString(subscription().id, '" + id + "')]",
          properties: {
            displayName: policy.name.slice(0, 128),
            policyDefinitionId: id,
            parameters,
            enforcementMode: 'DoNotEnforce',
          },
        },
      ],
    };
  });
  return (
    <>
      <Panel title={policy.name} emphasis>
        <Note>{policy.description}</Note>
        <Rows
          items={[
            ['Definition ID', id],
            ['Category', policy.category],
            ['Effect', policy.effect || 'See included policies'],
          ]}
        />
        {policy.policies && (
          <details>
            <summary>Included policies ({policy.policies.length})</summary>
            <Grid
              headers={['Policy', 'Effect']}
              rows={policy.policies.map((k) => [data.rows[k]?.name ?? k, data.rows[k]?.effect ?? '—'])}
            />
          </details>
        )}
        {params.length > 0 && (
          <>
            <Grid
              headers={['Parameter', 'Type', 'Allowed values']}
              rows={params.map(([k, p]) => [k, p.type, p.allowedValues?.join(', ') || '—'])}
            />
            <Field label="Assignment parameters" value={input} onChange={set} rows={8} />
          </>
        )}
        <Note>
          Subscription template starts with enforcement disabled. Review scope, identity and remediation
          requirements before deploying.
        </Note>
      </Panel>
      {error ? (
        <Issue>{error}</Issue>
      ) : (
        <Output title="ARM assignment template" name="assignment.json" value={value} />
      )}
    </>
  );
}
export default function Policies() {
  const [query, set] = useState(''),
    [type, change] = useState('All'),
    [category, filter] = useState('All'),
    [selected, choose] = useState('');
  const matches = entries.filter(
    ([id, p]) =>
      (category === 'All' || category === p.category) &&
      (type === 'All' || (type === 'Initiatives') === !!p.policies) &&
      (id + ' ' + p.name + ' ' + p.description).toLowerCase().includes(query.toLowerCase().trim()),
  );
  const options = matches.slice(0, 250);
  const current = options.find(([id]) => id === selected) ?? options[0];
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Built-in definitions">
        <Controls>
          <Field label="Search" placeholder="Allowed locations" value={query} onChange={set} />
          <Field label="Type" options={['All', 'Policies', 'Initiatives']} value={type} onChange={change} />
          <Field label="Category" options={categories} value={category} onChange={filter} />
        </Controls>
        {current && (
          <Field
            label="Definition"
            options={options.map(([id, p]) => [id, p.name])}
            value={current[0]}
            onChange={choose}
          />
        )}
        <Note>
          Showing {options.length} of {matches.length} matches. Refine your search to narrow the list.{' '}
          <a
            className="text-primary-text underline"
            href="/notices/azure-policies.txt"
            target="_blank"
            rel="noreferrer"
          >
            {data.credit}
          </a>{' '}
          · {data.generatedAt}
        </Note>
      </Panel>
      {current && <Assignment key={current[0]} id={current[0]} policy={current[1]} />}
    </div>
  );
}
