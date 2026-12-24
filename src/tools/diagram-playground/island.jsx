import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Panel, Editor, Issue, Note } from '@/components/ui/workbench';
import { downloadFile } from '@/core/download';
import { register } from 'pele/core';
import sequence from 'pele/diagrams/sequence';
import { FlowDiagram } from '@/components/ui/tree-diagram';
import DOMPurify from 'dompurify';
import { raster } from '@/lib/raster';
register(sequence);
const flow = 'flowchart TD\n  A[Draft] --> B{Approved?}\n  B -->|Yes| C[Publish]\n  B -->|No| A';
const conversation = 'sequenceDiagram\n  Client->>Server: Request\n  Server-->>Client: Response';
function clean(svg) {
  return DOMPurify.sanitize(svg, {
    USE_PROFILES: { svg: true },
    FORBID_TAGS: ['style', 'image', 'use', 'a', 'foreignObject', 'animate', 'set'],
    FORBID_ATTR: ['href', 'xlink:href'],
  });
}
export default function Playground() {
  const [source, set] = useState(flow),
    [error, fail] = useState(''),
    host = useRef(null);
  const valid =
    /^\s*(flowchart|graph|sequenceDiagram)\b/.test(source) &&
    !/(?:%%|:::|<(?!-)|url\s*\(|\b(?:style|click|classDef|linkStyle|class)\s)/i.test(source) &&
    source.length <= 8000;
  useEffect(() => {
    fail(
      valid && !host.current?.querySelector('svg')
        ? 'Cannot draw this syntax. Check the labels and arrows.'
        : '',
    );
  }, [source, valid]);
  async function download(png) {
    try {
      const svg = host.current.querySelector('svg');
      const copy = svg.cloneNode(true);
      const style = getComputedStyle(svg);
      for (const key of [
        'bg',
        'fg',
        'muted',
        'line',
        'surface',
        'surface-alt',
        'border',
        'accent',
        'font',
        'radius',
        'bold-weight',
      ]) {
        const name = '--pele-' + key;
        copy.style.setProperty(name, style.getPropertyValue(name));
      }
      copy.style.backgroundColor = style.getPropertyValue('--pele-bg');
      copy.style.height = copy.getAttribute('height') + 'px';
      const blob = new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' });
      if (png) downloadFile((await raster(blob)).blob, 'diagram.png');
      else downloadFile(blob, 'diagram.svg');
    } catch {
      fail('Export failed. Try a smaller drawing.');
    }
  }
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor
        title="Mermaid source"
        value={source}
        onChange={set}
        actions={
          <>
            <Button variant="secondary" onClick={() => set(flow)}>
              Flowchart
            </Button>
            <Button variant="secondary" onClick={() => set(conversation)}>
              Sequence
            </Button>
          </>
        }
      >
        <Note>
          Use a flowchart or sequence diagram up to 8,000 characters. Leave out styles, links, HTML and
          directives.
        </Note>
      </Editor>
      <Panel
        title="Drawing"
        emphasis
        actions={
          valid && (
            <>
              <Button variant="secondary" onClick={() => download(false)}>
                Save SVG
              </Button>
              <Button onClick={() => download(true)}>Save PNG</Button>
            </>
          )
        }
      >
        <Issue>{valid ? error : 'Choose an example above or check the source format.'}</Issue>
        <div ref={host}>
          {valid && (
            <FlowDiagram
              source={source}
              sanitize={clean}
              label="Diagram preview"
              caption={/^\s*sequenceDiagram/.test(source)
                ? 'Sequence diagram · Read messages from top to bottom.'
                : 'Flowchart · Follow the connectors between nodes.'}
            />
          )}
        </div>
      </Panel>
    </div>
  );
}
