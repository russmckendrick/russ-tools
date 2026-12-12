import { useState } from 'react';
import { Field, Controls, Editor, Output, Issue, Note } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
import { formats, convert } from './lib/convert';
const examples = [
  'APP_NAME="Field notes"\nPORT=8080\nPORT=3000',
  '{"APP_NAME":"Field notes","PORT":3000}',
  'APP_NAME: Field notes\nPORT: 3000',
  "export APP_NAME='Field notes'",
  "$env:APP_NAME = 'Field notes'",
];
export default function Environment() {
  const [text, set] = useState(''),
    [source, select] = useState('.env'),
    [target, choose] = useState('JSON'),
    [required, check] = useState('');
  const { value, error } = attempt(() => convert(text, source, target, required));
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor
        title="Environment variables"
        value={text}
        onChange={set}
        example={examples[formats.indexOf(source)]}
      >
        <Controls>
          <Field label="Input format" options={formats} value={source} onChange={select} />
          <Field label="Output format" options={formats} value={target} onChange={choose} />
          <Field label="Required keys" placeholder="APP_NAME, PORT" value={required} onChange={check} />
        </Controls>
        <Note>
          Use flat key and value assignments. Expressions are treated as text. Review any secrets before
          copying.
        </Note>
      </Editor>
      {text &&
        (error ? (
          <Issue>{error}</Issue>
        ) : (
          <Output title={target} value={value.result}>
            <Issue>
              {value.duplicates.length
                ? 'Last value wins for duplicate keys ' + value.duplicates.join(', ')
                : ''}
            </Issue>
            <Issue>{value.missing.length ? 'Missing keys ' + value.missing.join(', ') : ''}</Issue>
          </Output>
        ))}
    </div>
  );
}
