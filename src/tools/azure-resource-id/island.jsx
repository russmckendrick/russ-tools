import ResourcePath from './ResourcePath';
import { takeToolHandoff } from '@/lib/toolHandoff';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel, Editor, Rows, Issue } from '@/components/ui/workbench';
import { attempt } from '@/lib/toolFiles';
import { parseId } from './lib/parse';
const sample =
  '/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/demo/providers/Microsoft.Network/virtualNetworks/hub/subnets/apps';
export default function ResourceId() {
  const [text, set] = useState(() => takeToolHandoff('azure-resource-id') ?? '');
  const { value, error } = attempt(() => parseId(text));
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor
        title="Resource ID"
        value={text}
        onChange={set}
        example={sample}
        rows={3}
        placeholder="Paste a resource ID starting with /subscriptions/ or /providers/"
      />
      {!text && (
        <Panel title="Example resource hierarchy">
          <ResourcePath rows={parseId(sample).rows} />
        </Panel>
      )}
      {text &&
        (error ? (
          <Issue>{error}</Issue>
        ) : (
          <Panel
            title="Azure resource"
            emphasis
            actions={
              <Button asChild>
                <a href={value.url} target="_blank" rel="noreferrer">
                  Open in Azure
                </a>
              </Button>
            }
          >
            <ResourcePath rows={value.rows} />
            <Rows items={[...value.rows, ['Portal link', value.url], ['Azure CLI (Bash)', value.cli]]} />
          </Panel>
        ))}
    </div>
  );
}
