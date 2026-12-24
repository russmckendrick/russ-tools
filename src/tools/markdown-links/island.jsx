import { useState } from 'react';
import { Panel, Editor, Grid, Issue, Note } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
import { inspectMarkdown, exampleMarkdown } from '@/lib/markdownDocument';
const sample = exampleMarkdown + '\n\n## Checklist\n\n[More](#missing)\n\n![](photo.png)';
export default function MarkdownLinks() {
  const [text, set] = useState('');
  const { value, error } = attempt(() => inspectMarkdown(text));
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor
        title="Markdown document"
        example={sample}
        value={text}
        onChange={set}
        placeholder="Paste Markdown to check links, images and heading anchors"
      />
      {error ? (
        <Issue>{error}</Issue>
      ) : (
        text && (
          <Panel
            title={value.issues.length ? value.issues.length + (value.issues.length === 1 ? ' finding' : ' findings') : 'No local issues found'}
            emphasis
          >
            <Note>{value.links.length} links and images checked. External destinations are not fetched.</Note>
            {value.issues.length > 0 && <Grid headers={['Finding', 'Reference']} rows={value.issues} />}
            <Grid headers={['Heading', 'Anchor']} rows={value.headings.map(([h, id]) => [h, '#' + id])} />
          </Panel>
        )
      )}
    </div>
  );
}
