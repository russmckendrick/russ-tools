import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { CopyButton } from '@/components/ui/copy-button';
import { ToolAction } from '@/components/ui/tool-actions';
import { createToolStorage, generateShareableURL, parseConfigFromURL } from '@/core';
import { configure, preview, restore, sample } from './model';
import { NamingFields } from './NamingFields';
import { ResourcePicker } from './ResourcePicker';
import { NameResults } from './NameResults';
import { SavedNames } from './SavedNames';

export default function AzureNamingTool() {
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => restore(parseConfigFromURL(params)?.formState));
  const [storage] = useState(() => createToolStorage('azure-naming'));
  const [history, setHistory] = useState(() => {
    const entries = storage.get('history', { fallback: [], legacy: 'azure-naming-history' });
    return Array.isArray(entries) ? entries.filter(entry => entry && typeof entry === 'object') : [];
  });

  const update = change => setForm(configure(form, change));
  const rows = preview(form);
  const select = resourceType => update({ resourceType });
  const persist = entries => {
    if (!storage.set('history', entries) || storage.get('history')?.length !== entries.length) {
      toast.error('Could not write to browser storage.');
      return;
    }
    setHistory(entries);
    toast.success(entries.length > history.length ? 'Saved in this browser' : 'Saved names updated');
  };
  const save = () => {
    const group = rows.map(({ resourceType, name }) => ({ resourceType, generatedName: name }));
    persist([{ id: crypto.randomUUID(), timestamp: Date.now(), configuration: form, group }, ...history].slice(0, 10));
  };

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
      <ToolAction>
        <CopyButton size="sm" variant="outline" aria-label="Copy Configuration Share URL"
          value={() => generateShareableURL({ formState: form })} disabled={!rows.length || !form.workload}>
          Share
        </CopyButton>
      </ToolAction>
      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-headline-md">Naming pattern</h2>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setForm(sample)}>Reset</Button>
            <SavedNames history={history} load={value => setForm(restore(value))}
              remove={index => persist(history.filter((_, i) => index !== i))} />
          </div>
        </CardHeader>
        <CardContent>
          <NamingFields form={form} update={update} />
        </CardContent>
      </Card>
      <Card emphasis>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <h2 className="font-editorial text-headline-md">Resource names</h2>
          <div className="flex items-center gap-3">
            {rows.length > 0 && <Button size="sm" variant="ghost" onClick={() => select([])}>Clear all</Button>}
            <ResourcePicker selected={form.resourceType} onChange={select} />
          </div>
        </CardHeader>
        <NameResults rows={rows} form={form} save={save} remove={id => select(form.resourceType.filter(type => type !== id))} />
      </Card>
    </div>
  );
}
