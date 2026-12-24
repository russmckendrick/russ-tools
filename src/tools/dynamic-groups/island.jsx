import MembershipMap from './MembershipMap';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Panel, Controls, Editor, Output, Grid, Issue, Note } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
const fields = {
  user: [
    'department',
    'displayName',
    'userPrincipalName',
    'country',
    'city',
    'companyName',
    'jobTitle',
    'mail',
    'userType',
  ],
  device: [
    'deviceOSType',
    'deviceOSVersion',
    'displayName',
    'deviceManufacturer',
    'deviceModel',
    'deviceTrustType',
  ],
};
const operators = {
  eq: 'equals',
  ne: 'does not equal',
  startsWith: 'starts with',
  endsWith: 'ends with',
  contains: 'contains',
};
const blank = (type) => ({
  key: fields[type][0],
  op: 'eq',
  text: type === 'user' ? 'Engineering' : 'Windows',
});
function sample(type) {
  return JSON.stringify(
    [
      { displayName: 'Alpha', [fields[type][0]]: blank(type).text },
      { displayName: 'Beta', [fields[type][0]]: type === 'user' ? 'Finance' : 'Android' },
    ],
    null,
    2,
  );
}
function test(row, { key, op, text }) {
  const actual = String(row[key] ?? '').toLowerCase(),
    expected = text.toLowerCase();
  if (op === 'eq') return actual === expected;
  if (op === 'ne') return actual !== expected;
  return actual[op === 'contains' ? 'includes' : op](expected);
}
export default function Membership() {
  const [type, choose] = useState('user'),
    [clauses, change] = useState([blank('user')]),
    [join, setJoin] = useState('and'),
    [input, set] = useState(sample('user'));
  const valid = clauses.every((c) => c.text && !/["\\\r\n]/.test(c.text));
  const expression = clauses
    .map((c) => '(' + type + '.' + c.key + ' -' + c.op + ' "' + c.text + '")')
    .join(' -' + join + ' ');
  const { value, error } = attempt(() =>
    JSON.parse(input).map((row, i) => ({
      row,
      name: String(row.displayName || i + 1),
      result: clauses[join === 'and' ? 'every' : 'some']((c) => test(row, c)) ? 'Matches' : 'Excluded',
    })),
  );
  function update(i, field, v) {
    change(clauses.map((c, j) => (j === i ? { ...c, [field]: v } : c)));
  }
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Membership conditions">
        <Controls>
          <Field
            label="Directory object"
            value={type}
            options={['user', 'device']}
            onChange={(v) => {
              choose(v);
              change([blank(v)]);
              set(sample(v));
            }}
          />
          <Field
            label="Match"
            value={join}
            options={[
              ['and', 'All conditions'],
              ['or', 'Any condition'],
            ]}
            onChange={setJoin}
          />
        </Controls>
        {clauses.map(({ key, op, text }, i) => (
          <Controls key={i}>
            <Field
              label="Property"
              options={fields[type]}
              value={key}
              onChange={(v) => update(i, 'key', v)}
            />
            <Field
              label="Comparison"
              options={Object.entries(operators)}
              value={op}
              onChange={(v) => update(i, 'op', v)}
            />
            <Field label="Value" value={text} onChange={(v) => update(i, 'text', v)} />
            <Button
              variant="outline"
              disabled={clauses.length === 1}
              onClick={() => change(clauses.filter((_, j) => j !== i))}
            >
              Remove
            </Button>
          </Controls>
        ))}
        <Controls>
          <Button onClick={() => change([...clauses, { ...blank(type), text: '' }])}>Add condition</Button>
        </Controls>
      </Panel>
      {valid ? (
        <Output title="Membership rule" value={expression}>
          <Note>
            Include a {type} when{' '}
            {clauses.map((c) => c.key + ' ' + operators[c.op] + ' ' + c.text).join(' ' + join + ' ')}.
          </Note>
        </Output>
      ) : (
        <Issue>Supply values without double quotes or backslashes.</Issue>
      )}
      <Editor title="Test objects (JSON array)" value={input} onChange={set} example={sample(type)}>
        {error ? (
          <Issue>Enter a JSON array of directory objects.</Issue>
        ) : (
          valid && (
            <>
              <MembershipMap objects={value} clauses={clauses} join={join} operators={operators} test={test} />
              <Grid headers={['Object', 'Local preview']} rows={value.map(({ name, result }) => [name, result])} />
            </>
          )
        )}
      </Editor>
    </div>
  );
}
