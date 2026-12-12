import { useState } from 'react';
import { CopyButton } from '@/components/ui/copy-button';
import { Panel, Editor, Issue, Save } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
import { inspectMarkdown, renderMarkdown, exampleMarkdown } from '@/lib/markdownDocument';
export default function Markdown() {
  const [text, set] = useState(exampleMarkdown);
  const { value, error } = attempt(() => ({ ...renderMarkdown(text), ...inspectMarkdown(text) }));
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor
        title="Markdown"
        value={text}
        example={exampleMarkdown}
        onChange={set}
        rows={10}
        actions={
          <Save name="notes.md" data={text}>
            Save Markdown
          </Save>
        }
      />
      {error ? (
        <Issue>{error}</Issue>
      ) : (
        <Panel
          title="Live preview"
          emphasis
          actions={
            <>
              <CopyButton size="default" value={value.html}>
                Copy HTML
              </CopyButton>
              <Save
                name="notes.html"
                type="text/html"
                data={'<!doctype html><meta charset="utf-8">' + value.html}
              >
                Save HTML
              </Save>
            </>
          }
        >
          <details>
            <summary className="cursor-pointer text-primary-text">
              Document outline ({value.headings.length})
            </summary>
            {value.headings.map(([title, id, depth]) => (
              <p key={id} style={{ paddingLeft: (depth - 1) * 12 }}>
                {title}
              </p>
            ))}
          </details>
          <article
            className="rt-help-article overflow-auto [&_h1]:font-editorial [&_h1]:text-headline-lg [&_td]:border [&_th]:border [&_td]:p-2 [&_th]:p-2"
            dangerouslySetInnerHTML={{ __html: value.preview }}
          />
        </Panel>
      )}
    </div>
  );
}
