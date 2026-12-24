import { useState } from 'react';
import { FlowDiagram } from './tree-diagram';
import { Field } from './workbench';
import { useCompactDiagram } from '@/lib/useCompactDiagram';

function label(value) {
  const text = String(value).replace(/[^\p{L}\p{N} :.,_/@*+·(){}–—-]/gu, '_');
  return text.length > 32 ? text.slice(0, 18) + '…' + text.slice(-11) : text;
}

function pathSource(nodes, row) {
  return nodes.map(({ title, detail, note, tone }, i) => {
    const text = [title, detail, note].filter(Boolean).map(label).join('<br/>');
    return `p${row}n${i}["${text}"]${tone ? ':::' + tone : ''}`;
  }).join(' --> ');
}

export function PathDiagram({ paths, label, caption, picker, group = 'Paths' }) {
  const compact = useCompactDiagram();
  const [selected, setSelected] = useState(0);
  if (!paths.length) return null;
  const size = compact ? 1 : 5;
  const pages = Math.ceil(paths.length / size);
  const current = Math.min(Math.floor(selected / size), pages - 1);
  const start = current * size;
  const visible = paths.slice(start, start + size);
  return (
    <>
      {pages > 1 && (
        <Field
          label={picker}
          value={current}
          onChange={(value) => setSelected(Number(value) * size)}
          options={Array.from({ length: pages }, (_, i) => [
            i,
            compact
              ? paths[i].name
              : `${group} ${i * size + 1}–${Math.min((i + 1) * size, paths.length)} of ${paths.length}`,
          ])}
        />
      )}
      <FlowDiagram
        label={label}
        source={[
          compact ? 'flowchart TD' : 'flowchart LR',
          ...visible.map(({ nodes }, i) => pathSource(nodes, i)),
        ].join('\n')}
        caption={caption}
      />
    </>
  );
}
