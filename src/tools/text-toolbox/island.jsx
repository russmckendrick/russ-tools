import { useState } from 'react';
import { StatStrip, Stat } from '@/components/ui/stat-strip';
import { Field, Controls, Toggle, Editor, Output } from '@/components/ui/workbench';
const sample = '  Cedar  \nOak\n\nOak\nMaple';
export default function TextToolbox() {
  const [text, set] = useState(''),
    [mode, change] = useState('Original'),
    [sort, order] = useState('As entered'),
    [find, search] = useState(''),
    [to, replace] = useState(''),
    [flags, toggle] = useState([]);
  const pieces = find ? text.split(find) : [text];
  const tooLarge = pieces.length * to.length > 10000000 && pieces.length > 1;
  let result = tooLarge ? text : pieces.join(to);
  if (mode === 'Uppercase') result = result.toUpperCase();
  if (mode === 'Lowercase') result = result.toLowerCase();
  if (mode === 'Title case')
    result = result.toLowerCase().replace(/(^|[^\p{L}\p{N}])\p{L}/gu, (m) => m.toUpperCase());
  let lines = result.split(/\r?\n/);
  if (flags.includes('Trim lines')) lines = lines.map((s) => s.trim());
  if (flags.includes('Remove blanks')) lines = lines.filter((s) => s.trim());
  if (flags.includes('Remove duplicates')) lines = [...new Set(lines)];
  if (sort !== 'As entered')
    lines.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }) * (sort === 'Descending' ? -1 : 1));
  result = lines.join('\n');
  const words = result.match(/\S+/g)?.length || 0;
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor title="Source text" example={sample} value={text} onChange={set}>
        <Controls>
          <Field
            label="Case"
            value={mode}
            onChange={change}
            options={['Original', 'Uppercase', 'Lowercase', 'Title case']}
          />
          <Field
            label="Line order"
            value={sort}
            onChange={order}
            options={['As entered', 'Ascending', 'Descending']}
          />
          <Field label="Find" value={find} onChange={search} />
          <Field label="Replace with" value={to} onChange={replace} />
        </Controls>
        <Controls>
          {['Trim lines', 'Remove blanks', 'Remove duplicates'].map((k) => (
            <Toggle
              key={k}
              label={k}
              value={flags.includes(k)}
              onChange={(v) => toggle(v ? [...flags, k] : flags.filter((f) => f !== k))}
            />
          ))}
        </Controls>
      </Editor>
      {tooLarge ? (
        <p role="alert" className="text-error">
          Shorten the replacement to keep the result under 10 million characters.
        </p>
      ) : (
        <Output title="Edited text" name="text.txt" value={result}>
          <StatStrip compact>
            <Stat label="Words" value={words} />
            <Stat label="Characters" value={[...result].length} />
            <Stat label="Lines" value={result ? lines.length : 0} />
            <Stat label="Reading time" value={Math.ceil(words / 200) + ' min'} />
          </StatStrip>
        </Output>
      )}
    </div>
  );
}
