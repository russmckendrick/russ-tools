import { useState } from 'react';
import { CopyButton } from '@/components/ui/copy-button';
import { Field, Panel, Controls, Toggle, Issue, Note } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
import yaml from 'js-yaml';
import TOML from '@ltd/j-toml';
function build({ title, date, tags, draft }, format) {
  const data = {
    title,
    date,
    tags: tags
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean),
    draft,
  };
  if (format === 'JSON') return JSON.stringify(data, null, 2);
  if (format === 'TOML') return '+++\n' + TOML.stringify(data, { newline: '\n' }).trim() + '\n+++';
  return '---\n' + yaml.dump(data) + '---';
}
export default function FrontMatter() {
  const [fields, set] = useState({
      title: 'Field notes',
      date: new Date().toISOString().slice(0, 10),
      tags: 'azure, notes',
      draft: true,
    }),
    [format, choose] = useState('YAML'),
    [manual, edit] = useState(null);
  const text = manual ?? build(fields, format);
  function update(key, v) {
    set({ ...fields, [key]: v });
    edit(null);
  }
  const { error } = attempt(() => {
    const raw = text.trim().replace(/^(\+\+\+|---)\r?\n([\s\S]*)\r?\n\1$/, '$2');
    const parsed = format === 'YAML' ? yaml.load(raw) : format === 'TOML' ? TOML.parse(raw) : JSON.parse(raw);
    if (!parsed || typeof parsed.title !== 'string' || !parsed.title.trim()) throw Error('Provide a title.');
    if (parsed.tags !== undefined && !Array.isArray(parsed.tags)) throw Error('Tags must be a list.');
    if (parsed.date !== undefined && isNaN(Date.parse(parsed.date))) throw Error('Check the date.');
  });
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Post details">
        <Controls>
          <Field label="Title" value={fields.title} onChange={(v) => update('title', v)} />
          <Field label="Date" type="date" value={fields.date} onChange={(v) => update('date', v)} />
          <Field label="Tags, comma separated" value={fields.tags} onChange={(v) => update('tags', v)} />
          <Toggle label="Draft" value={fields.draft} onChange={(v) => update('draft', v)} />
          <Field
            label="Format"
            options={['YAML', 'TOML', 'JSON']}
            value={format}
            onChange={(v) => {
              choose(v);
              edit(null);
            }}
          />
        </Controls>
        <Note>Changing these fields rebuilds the block and replaces manual edits.</Note>
      </Panel>
      <Panel
        emphasis
        title="Front matter"
        actions={
          <CopyButton value={text} size="default">
            Copy
          </CopyButton>
        }
      >
        <Field label={'Editable ' + format} value={text} onChange={edit} rows={10} />
        {error ? <Issue>{error}</Issue> : <p className="text-success">Valid {format} with a title</p>}
      </Panel>
    </div>
  );
}
