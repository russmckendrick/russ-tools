import { useState } from 'react';
import { CopyButton } from '@/components/ui/copy-button';
import { Panel, Editor, Grid, Issue, Field } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
import { useCompactDiagram } from '@/lib/useCompactDiagram';
import yaml from 'js-yaml';
import { FlowDiagram } from '@/components/ui/tree-diagram';
const sample =
  'services:\n  web:\n    image: nginx\n    ports: ["8080:80"]\n    depends_on: [api]\n  api:\n    image: example/api\n    volumes: [data:/app/data]\n    networks: [default, backend]\nvolumes:\n  data: {}\nnetworks:\n  backend: {}';
function list(o) {
  return Array.isArray(o) ? o : Object.keys(o ?? {});
}
function diagram(text, selected, compact) {
  const { services } = yaml.load(text, { schema: yaml.JSON_SCHEMA }) || {};
  if (!services || Array.isArray(services) || typeof services !== 'object' || !Object.keys(services).length)
    throw Error('Provide a services mapping.');
  const names = Object.keys(services);
  const focus = names.includes(selected) || selected === '' ? selected : compact && names.length > 1 ? names[0] : '';
  const lines = ['flowchart TD'],
    nodes = new Map(),
    rows = [];
  const drawn = new Set();
  function node(type, label, visible) {
    const key = type + ' ' + label;
    if (!nodes.has(key)) {
      if (nodes.size > 120) throw Error('Choose a file with fewer than 120 nodes.');
      nodes.set(key, 'n' + nodes.size);
    }
    if (visible && !drawn.has(key)) {
      drawn.add(key);
      lines.push(nodes.get(key) + '["' + key.replace(/[^\w :./$-]/g, '_') + '"]');
    }
    return nodes.get(key);
  }
  for (const [name, s] of Object.entries(services)) {
    if (!s || typeof s !== 'object' || Array.isArray(s) ||
        (s.image != null && typeof s.image !== 'string') ||
        (s.network_mode != null && typeof s.network_mode !== 'string')) {
      throw Error('Check the service definition for ' + name + '.');
    }
    const visible = !focus || name === focus;
    const id = node('Service', name, visible);
    const deps = list(s.depends_on),
      networks = s.network_mode ? [] : list(s.networks ?? ['default']);
    const volumes = (s.volumes ?? []).map((v) =>
      typeof v === 'string' ? v.split(':')[0] : v.source || v.target,
    );
    const ports = (s.ports ?? []).map((p) =>
      typeof p === 'object' ? [p.published, p.target].filter(Boolean).join(':') : String(p),
    );
    for (const [type, values] of [
      ['Service', deps],
      ['Network', networks],
      ['Volume', volumes],
      ['Port', ports],
    ]) {
      for (const value of values) {
        const target = node(type, value, visible);
        if (visible) lines.push(id + (type === 'Service' ? ' --> ' : ' --- ') + target);
      }
    }
    rows.push([
      name,
      s.image || 'Local build',
      deps.join(', '),
      ports.join(', '),
      s.network_mode || networks.join(', '),
      volumes.join(', '),
    ]);
  }
  return { rows, names, focus, source: lines.join('\n') };
}
export default function Compose() {
  const [text, set] = useState(sample);
  const compact = useCompactDiagram();
  const [selected, select] = useState(null);
  const { value, error } = attempt(() => diagram(text, selected, compact));
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor title="Compose YAML" value={text} example={sample} onChange={set} rows={10} />
      {error ? (
        <Issue>{error}</Issue>
      ) : (
        <Panel
          title="Service map"
          emphasis
          actions={
            <CopyButton size="default" value={value.source}>
              Copy Mermaid
            </CopyButton>
          }
        >
          {value.names.length > 1 && (
            <Field
              label="Services to display"
              options={[['', 'All services'], ...value.names.map((name) => [name, name])]}
              value={value.focus}
              onChange={select}
            />
          )}
          <FlowDiagram
            source={value.source}
            label="Compose service relationships"
            caption={value.focus
              ? `Direct connections for ${value.focus}. Arrows point to dependencies. The export includes this view only.`
              : 'Arrows point to dependencies. Lines join services to their ports, networks and storage.'}
          />
          <Grid
            headers={['Service', 'Image', 'Depends on', 'Ports', 'Networks', 'Volumes']}
            rows={value.rows}
          />
        </Panel>
      )}
    </div>
  );
}
