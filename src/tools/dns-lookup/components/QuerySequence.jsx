import React, { useState } from 'react';
import { Field } from '@/components/ui/workbench';
import { register } from 'pele/core';
import sequence from 'pele/diagrams/sequence';
import { FlowDiagram } from '@/components/ui/tree-diagram';

register(sequence);

/** Mermaid sequence text ends a message at a newline and reads `;` as one. */
const text = (value) => String(value).replace(/[;#\n]/g, ' ').trim();

const RCODE = { 0: 'NOERROR', 2: 'SERVFAIL', 3: 'NXDOMAIN', 5: 'REFUSED' };

/**
 * The lookup as the conversation it was: this browser asking each resolver,
 * and what each one said back — the response code, how many records, and
 * whether the resolver vouched for the answer with the AD flag.
 *
 * With two resolvers it is the comparison at a glance: two questions, two
 * answers, side by side in time.
 *
 * @param {object} props
 * @param {object[]} props.queries the v2 result's `queries`
 * @param {string} props.domain
 */
export default function QuerySequence({ queries, domain }) {
  const [selected, select] = useState('');
  if (!queries?.length) return null;
  const types = [...new Set(queries.map((query) => query.queryType ?? 'A'))];
  const type = types.includes(selected) ? selected : types[0];
  const visible = queries.filter((query) => (query.queryType ?? 'A') === type);

  const lines = ['sequenceDiagram', '  participant B as This browser'];
  visible.forEach((query, i) => {
    lines.push(`  participant R${i} as ${text(query.providerLabel ?? query.provider ?? 'Resolver')}`);
  });
  visible.forEach((query, i) => {
    const count = query.Answer?.length ?? 0;
    const code = RCODE[query.Status] ?? `RCODE ${query.Status ?? '?'}`;
    lines.push(`  B->>R${i}: ${text(query.queryType ?? 'A')} ${text(domain)}?`);
    lines.push(
      `  R${i}-->>B: ${code}, ${count} record${count === 1 ? '' : 's'}${query.AD ? ', validated' : ''}`
    );
  });

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      {types.length > 1 && (
        <Field label="Record type to display" value={type} options={types} onChange={select} />
      )}
      <FlowDiagram
        source={lines.join('\n')}
        label={`The DNS queries sent for ${domain} and the answers returned`}
        caption={`${type} · ${visible.length} resolver ${visible.length === 1 ? 'response' : 'responses'}. Dashed arrows show replies. A validated reply has the AD flag set.`}
      />
    </div>
  );
}
