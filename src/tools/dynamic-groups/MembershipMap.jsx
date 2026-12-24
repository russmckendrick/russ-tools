import { useState } from 'react';
import { PathDiagram } from '@/components/ui/path-diagram';
import { Field } from '@/components/ui/workbench';

export default function MembershipMap({ objects, clauses, join, operators, test }) {
  const [index, setIndex] = useState(0);
  if (!objects.length) return null;
  const current = Math.min(index, objects.length - 1);
  const { row, name, result } = objects[current];
  const paths = clauses.map((clause, i) => {
    const { key, op, text } = clause;
    const matches = test(row, clause);
    return {
      name: `${i + 1} · ${key} ${operators[op]} ${text}`,
      nodes: [
        { title: key, detail: row[key] == null ? 'Missing' : String(row[key]) || 'Empty' },
        { title: operators[op], detail: text, tone: 'accent' },
        { title: 'Condition ' + (i + 1), detail: matches ? 'Pass' : 'Fail', tone: matches ? 'ok' : 'bad' },
      ],
    };
  });
  return (
    <>
      <Field
        label="Inspect test object"
        options={objects.map((object, i) => [i, `${i + 1} · ${object.name}`])}
        value={current}
        onChange={(value) => setIndex(Number(value))}
      />
      <PathDiagram
        label="Membership condition results"
        picker="Conditions to display"
        group="Conditions"
        paths={paths}
        caption={`${name} · ${result}. ${join === 'and' ? 'All conditions must pass.' : 'One passing condition is enough.'}`}
      />
    </>
  );
}
