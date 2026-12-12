import { useState } from 'react';
import { Field, Controls, Editor, Output, Issue, Note } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
import { JSONPath } from 'jsonpath-plus';
import jmespath from 'jmespath';
const examples = { JSONPath: '$.items[*].name', JMESPath: 'items[?active].name' };
export default function Query() {
  const [source, set] = useState(
      '{\n  "items": [\n    {"name": "east", "active": true},\n    {"name": "west", "active": false}\n  ]\n}',
    ),
    [lang, choose] = useState('JSONPath'),
    [path, edit] = useState(examples.JSONPath);
  const { value, error } = attempt(() => {
    const json = JSON.parse(source);
    if (!path.trim()) throw Error('Enter a query.');
    return lang === 'JSONPath' ? JSONPath({ json, path, eval: false }) : jmespath.search(json, path);
  });
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor title="JSON document" value={source} onChange={set}>
        <Controls>
          <Field
            label="Language"
            value={lang}
            options={Object.keys(examples)}
            onChange={(k) => {
              choose(k);
              edit(examples[k]);
            }}
          />
          <Field label="Expression" value={path} onChange={edit} />
        </Controls>
        <Note>
          {lang === 'JSONPath'
            ? 'Script expressions are disabled. Use a wildcard to select all entries.'
            : 'Use the expression as the value of Azure CLI --query.'}
        </Note>
      </Editor>
      {error ? (
        <Issue>{error}</Issue>
      ) : (
        <Output title="Query result" value={JSON.stringify(value, null, 2) ?? 'No matches'} />
      )}
    </div>
  );
}
