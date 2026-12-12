import { useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { definitions } from '@/utils/azure/resource-definitions';
import { workloadGroups } from '@/data/azure/azure-workload-groups.json';

export function ResourcePicker({ selected, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const types = workloadGroups.find(g => g.id === group)?.resourceTypes;
  const search = query.toLowerCase().trim();
  const matches = !open ? [] : definitions.filter(item => (!types || types.includes(item.name)) &&
    [item.label.toLowerCase(), item.name.toLowerCase(), item.slug].some(text => text.includes(search)))
    .sort((a, b) => Number(!!search && b.slug === search) - Number(!!search && a.slug === search) || a.label.localeCompare(b.label));
  const toggle = id => onChange(selected.includes(id) ? selected.filter(type => type !== id) : [...selected, id]);
  return (
    <Dialog open={open} onOpenChange={value => { setOpen(value); setQuery(''); setGroup(''); }}>
      <DialogTrigger asChild><Button><Plus /> Add resources</Button></DialogTrigger>
      <DialogContent aria-describedby={undefined} className="max-h-[94dvh] overflow-y-auto w-[94vw] max-w-xl grid-cols-[minmax(0,1fr)]">
        <DialogTitle className="font-editorial">Choose resource types</DialogTitle>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 size-4 text-on-surface-muted" />
          <Input type="search" aria-label="Search resource types" placeholder="Type or abbreviation"
            className="pl-9" value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && matches.length && !e.nativeEvent.isComposing) {
                e.preventDefault();
                toggle(matches[0].name);
              }
            }} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Workload group" className="min-w-0 h-9 flex-1 rounded-md border border-outline-strong bg-surface-raised px-2 text-body-sm"
            value={group} onChange={e => { setGroup(e.target.value); setQuery(''); }}>
            <option value="">All groups</option>
            {workloadGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          {types && <Button variant="outline" onClick={() => onChange([...new Set([...selected, ...types])])}>Add group ({types.length})</Button>}
        </div>
        <div key={group + query} className="h-[min(42dvh,22rem)] overflow-y-auto divide-y divide-outline border-y border-outline">
          {!matches.length && <p className="py-4 text-body-sm">No matches. Try a different name or group.</p>}
          {matches.map(item => (
            <button key={item.name} type="button" aria-pressed={selected.includes(item.name)}
              onClick={() => toggle(item.name)}
              className="flex min-h-11 w-full items-center gap-3 px-2 py-2 text-left text-body-sm hover:bg-surface-inset aria-pressed:bg-primary-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
              <span className="size-4 shrink-0">{selected.includes(item.name) && <Check className="size-4" />}</span>
              <span className="flex-1 [overflow-wrap:anywhere]">{item.label}</span>
              <code className="font-mono text-data-sm text-on-surface-muted">{item.slug}</code>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span role="status" className="text-body-sm">{selected.length} selected · {matches.length} shown</span>
          <DialogClose asChild><Button>Done</Button></DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
