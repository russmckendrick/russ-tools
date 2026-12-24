import { register } from 'pele/core';
import gantt from 'pele/diagrams/gantt';
import { FlowDiagram } from './tree-diagram';

register(gantt);

export function ComparisonBars({ bars, label, caption }) {
  const max = Math.max(...bars.map((bar) => bar.value));
  if (!Number.isFinite(max) || max <= 0) return null;
  const lines = ['gantt', '  dateFormat x', '  axisFormat %Q'];
  for (const [i, { name, value, accent }] of bars.entries()) {
    if (value <= 0) continue;
    const text = name.replace(/[^\p{L}\p{N} .,_/·+()-]/gu, ' ');
    const length = Math.max(1, Math.round((value / max) * 100000));
    lines.push(`  ${text} :${accent ? 'crit, ' : ''}b${i}, 0, ${length}`);
  }
  return <FlowDiagram label={label} caption={caption} source={lines.join('\n')} />;
}
