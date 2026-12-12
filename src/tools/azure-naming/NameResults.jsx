import { useState } from 'react';
import { Download, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { csv, exportRows } from './model';

function download(rows) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' }));
  link.download = 'azure-resource-names.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function NameResults({ rows, form, remove, save }) {
  const [busy, setBusy] = useState(false);
  const ready = rows.filter(row => !row.error);
  const partial = ready.length !== rows.length;
  const excel = async () => {
    setBusy(true);
    try {
      const write = (await import('write-excel-file/browser')).default;
      const data = exportRows(form, rows);
      await write(data, { sheet: 'Names', columns: data[0].map(() => ({ width: 26 })) }).toFile('azure-resource-names.xlsx');
    } catch {
      toast.error('Could not export the spreadsheet. Try CSV.');
    } finally {
      setBusy(false);
    }
  };
  if (!rows.length) return <p className="p-5 text-body-md">Add a resource to preview its name.</p>;
  return (
    <>
      <ul className="divide-y divide-outline">
        {rows.map(({ rule, name, error, duplicate, resourceType }) => {
          const label = rule?.label ?? resourceType;
          return (
            <li key={resourceType} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto_auto] sm:px-5">
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h3 className="text-title-sm">{label}</h3>
                {rule && <p className="text-body-sm text-on-surface-muted">{rule.dashes ? 'Hyphens allowed' : 'No hyphens'} · {rule.min}–{rule.max} characters</p>}
              </div>
              <div className="col-span-full min-w-0 md:col-span-1">
                {name && <code className="font-mono text-data-md [overflow-wrap:anywhere]">{name}</code>}
                {error && <p className="text-body-sm text-error">{error}</p>}
                {duplicate && <p className="text-body-sm text-warning">Repeated name. Check the scope or add random characters.</p>}
              </div>
              <span className="hidden min-w-16 text-right font-mono text-data-sm text-on-surface-muted md:block">
                {rule && `${name.length} / ${rule.max}`}
              </span>
              <div className="col-start-2 row-start-1 flex items-center gap-2 md:col-start-4">
                <CopyButton value={name} disabled={Boolean(error)} label={`Copy ${label} name`} />
                <Button variant="ghost" size="icon" aria-label={`Remove ${label}`} onClick={() => remove(resourceType)}><X /></Button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline bg-surface px-4 py-3 sm:px-5">
        <p className="text-body-sm text-on-surface-muted" role="status">
          {ready.length} of {rows.length} ready. {partial ? 'Only valid names are copied or exported.' : 'Availability is not checked.'}
        </p>
        <div className="grid w-full grid-cols-2 gap-3 min-[390px]:flex min-[390px]:w-auto min-[390px]:flex-wrap min-[390px]:gap-2">
          <Button size="sm" variant="ghost" disabled={!ready.length} onClick={() => download(exportRows(form, rows))}><Download /> CSV</Button>
          <Button size="sm" variant="ghost" disabled={busy || !ready.length} onClick={excel}><Download /> Excel</Button>
          <Button size="sm" variant="outline" disabled={partial} onClick={save}><Save /> Save</Button>
          <CopyButton size="sm" variant="default" disabled={!ready.length} value={ready.map(row => row.name).join('\n')}>
            {partial ? 'Copy valid' : 'Copy all'}
          </CopyButton>
        </div>
      </div>
    </>
  );
}
