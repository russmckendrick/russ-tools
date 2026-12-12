import { useState } from 'react';
import { History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export function SavedNames({ history, load, remove }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);
  return (
    <Dialog open={open} onOpenChange={value => { setOpen(value); setConfirm(null); }}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm"><History /> Saved ({history.length})</Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="w-[94vw] max-h-[90dvh] overflow-y-auto grid-cols-[minmax(0,1fr)]">
        <DialogTitle className="font-editorial">Saved names</DialogTitle>
        {!history.length && <p className="text-body-sm">Save a set of names to keep it in this browser.</p>}
        {history.map((entry, i) => {
          const names = Array.isArray(entry.group) ? entry.group.map(row => row.generatedName) : [entry.generatedName];
          return (
            <div key={entry.id ?? i} className="space-y-2 border-t border-outline pt-3">
              <p className="text-body-sm [overflow-wrap:anywhere]">{entry.configuration?.workload} · {new Date(entry.timestamp).toLocaleString()}</p>
              <pre className="max-h-36 overflow-y-auto whitespace-pre-wrap font-mono text-data-sm [overflow-wrap:anywhere]">{names.join('\n')}</pre>
              <div className="flex flex-wrap gap-2">
                {confirm === i ? (
                  <>
                    <Button size="sm" variant="destructive" onClick={() => { remove(i); setConfirm(null); }}>Confirm deletion</Button>
                    <Button size="sm" variant="outline" onClick={() => setConfirm(null)}>Cancel</Button>
                  </>
                ) : (
                  <>
                    <Button size="sm" disabled={!entry.configuration} onClick={() => { load(entry.configuration); setOpen(false); }}>Load</Button>
                    <CopyButton size="sm" variant="outline" value={names.join('\n')}>Copy</CopyButton>
                    <Button size="sm" variant="ghost" onClick={() => setConfirm(i)}>Delete</Button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </DialogContent>
    </Dialog>
  );
}
