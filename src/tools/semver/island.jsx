import { useState } from 'react';
import { Field, Panel, Controls, Rows, Issue, Note } from '@/components/ui/workbench';
import semver from 'semver';
export default function Semver() {
  const [a, setA] = useState('1.4.2'),
    [b, setB] = useState('2.0.0'),
    [range, setRange] = useState('^1.2.3');
  const expanded = semver.validRange(range);
  const valid = semver.valid(a) && semver.valid(b) && expanded;
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Versions and range">
        <Controls>
          <Field label="Current version" value={a} onChange={setA} />
          <Field label="Compare with" value={b} onChange={setB} />
          <Field label="Dependency range" value={range} onChange={setRange} />
        </Controls>
      </Panel>
      {valid ? (
        <Panel title={a + [' precedes ', ' equals ', ' follows '][semver.compare(a, b) + 1] + b} emphasis>
          <Note>
            Spaces join conditions that must all hold. A double bar separates alternatives. A caret allows
            compatible releases and a tilde usually allows patch updates.
          </Note>
          <Rows
            items={[
              ['Expanded range', expanded],
              ...[a, b].map((v) => [v, semver.satisfies(v, range) ? 'Matches' : 'Outside range']),
              ...['patch', 'minor', 'major', 'prerelease'].map((type) => [
                'Next ' + type,
                semver.inc(a, type),
              ]),
            ]}
          />
        </Panel>
      ) : (
        <Issue>Enter two complete versions such as 1.2.3 and a valid npm range.</Issue>
      )}
    </div>
  );
}
