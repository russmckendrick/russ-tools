import { useState } from 'react';
import { useCompactDiagram } from '@/lib/useCompactDiagram';
import { TreeDiagram } from './tree-diagram';
import { Field } from './workbench';

export function BranchDiagram({ root, picker, parent, overview = false, ...props }) {
  const compact = useCompactDiagram();
  const [selected, setSelected] = useState(overview ? 'all' : '0');
  const children = (root.children ?? []).filter((child) => !child.summaryOnly);
  const showPicker = compact && children.length > 1;
  const index = selected === 'all' ? -1 : Math.min(Number(selected), children.length - 1);
  const branch = showPicker && index >= 0 ? { ...root, children: [children[index]] } : root;
  const tree = parent ? { ...parent, children: [branch] } : branch;
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      {showPicker && (
        <Field
          label={picker}
          value={index < 0 ? 'all' : index}
          onChange={setSelected}
          options={[
            ['all', 'All branches'],
            ...children.map((child, i) => [i, [child.label, child.sub].filter(Boolean).join(' · ')]),
          ]}
        />
      )}
      <TreeDiagram root={tree} {...props} />
    </div>
  );
}
