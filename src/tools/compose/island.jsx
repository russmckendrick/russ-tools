import { useState } from 'react';
import { CopyButton } from '@/components/ui/copy-button';
import { Panel, Editor, Grid, Issue } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
import yaml from 'js-yaml';
import { FlowDiagram } from '@/components/ui/tree-diagram';
const sample =
  'services:\n  web:\n    image: nginx\n    ports: ["8080:80"]\n    depends_on: [api]\n  api:\n    image: example/api\n    volumes: [data:/app/data]\n    networks: [default, backend]\nvolumes:\n  data: {}\nnetworks:\n  backend: {}';
function list(o) {
  return Array.isArray(o) ? o : Object.keys(o ?? {});
}
function diagram(text) {
  const { services } = yaml.load(text, { schema: yaml.JSON_SCHEMA }) || {};
  if (!services || Array.isArray(services) || typeof services !== 'object' || !Object.keys(services).length)
    throw Error('Provide a services mapping.');
  const lines = ['flowchart TD'],
    nodes = new Map(),
    rows = [];
  function node(type, label) {
    const key = type + ' ' + label;
    if (!nodes.has(key)) {
      if (nodes.size > 120) throw Error('Choose a file with fewer than 120 nodes.');
      nodes.set(key, 'n' + nodes.size);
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
    const id = node('Service', name);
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
      for (const value of values)
        lines.push(id + (type === 'Service' ? ' --> ' : ' --- ') + node(type, value));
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
  return { rows, source: lines.join('\n') };
}
export default function Compose() {
  const [text, set] = useState(sample);
  const { value, error } = attempt(() => diagram(text));
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor title="Compose YAML" value={text} example={sample} onChange={set} rows={10} />
      {error ? (
        <Issue>{error}</Issue>
      ) : (
        <Panel
          title="Service map"
          actions={
            <CopyButton size="default" value={value.source}>
              Copy Mermaid
            </CopyButton>
          }
        >
          <FlowDiagram
            source={value.source}
            label="Compose service relationships"
            caption="Arrows show dependencies. Lines join services to their ports, networks and storage."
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
