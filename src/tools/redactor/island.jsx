import { useState } from 'react';
import { Controls, Toggle, Editor, Output, Grid, Note } from '@/components/ui/workbench';
import { patterns, redact } from './lib/redact';
export default function Redactor() {
  const [source, set] = useState(''),
    [selected, choose] = useState(Object.keys(patterns));
  const { text, counts } = redact(source, selected);
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor
        title="Private text"
        value={source}
        onChange={set}
        example={'sam@example.com from 192.0.2.8\npassword="sample only"\n192.0.2.8 signed out'}
      >
        <Controls>
          {Object.keys(patterns).map((label) => (
            <Toggle
              key={label}
              label={label}
              value={selected.includes(label)}
              onChange={(v) => choose(v ? [...selected, label] : selected.filter((x) => x !== label))}
            />
          ))}
        </Controls>
      </Editor>
      {source && (
        <Output title="Review before copying" value={text}>
          <Note>
            Check every line. These patterns can miss secrets, especially names, custom tokens and multiline
            values. Your input stays in this tab.
          </Note>
          {counts.length ? (
            <Grid headers={['Type', 'Matches', 'Distinct values']} rows={counts} />
          ) : (
            <p className="text-warning">No matches. The original text is unchanged.</p>
          )}
        </Output>
      )}
    </div>
  );
}
