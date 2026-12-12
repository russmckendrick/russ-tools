import { Dices } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HelpHint } from '@/components/ui/help-hint';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import environments from '@/data/environments.json';
import { regions } from '@/utils/azure/region-parser';

const selectStyle = 'w-full min-w-0 h-10 px-2 rounded-md border border-outline-strong bg-surface-raised text-body-md focus-visible:outline-2 focus-visible:outline-ring';

function Field({ title, name, note, children }) {
  return (
    <div className="min-w-0 space-y-2">
      <div className="flex min-h-4 items-center gap-2">
        <Label htmlFor={name}>{title}</Label>
        {note && <HelpHint label={`About ${title}`} content={note} />}
      </div>
      {children}
    </div>
  );
}

export function NamingFields({ form, update }) {
  const bind = name => ({
    id: name, name, value: form[name], onChange: event => update({ [name]: event.target.value }),
  });
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1.25fr_0.65fr]">
        <Field title="Workload" name="workload" note="Use letters and numbers. Spaces and underscores become hyphens where supported.">
          <Input className="h-10" {...bind('workload')} placeholder="e.g. shop" autoComplete="off" />
        </Field>
        <Field title="Environment" name="environment">
          <select className={selectStyle} {...bind('environment')}>
            {!form.environment && <option value="">Choose environment</option>}
            <option value="omit">Omit environment</option>
            {Object.entries(environments).map(([key, env]) => (
              <option key={key} value={key}>{env.displayName} · {env.abbreviation}</option>
            ))}
          </select>
        </Field>
        <Field title="Region" name="region" note="Short codes are a local convention. Azure uses the programmatic region name.">
          <select className={selectStyle} {...bind('region')}>
            {!form.region && <option value="">Choose region</option>}
            <option value="omit">Omit region</option>
            {[false, true].map(other => (
              <optgroup key={String(other)} label={other ? 'Other and legacy regions' : 'Azure public cloud'}>
                {regions.filter(r => Boolean(r.legacy) === other).map(r => (
                  <option key={r.name} value={r.name}>{r.displayName} · {r.code}{r.preview ? ' (preview)' : ''}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field title="Instance" name="instance" note="Optional. Use up to five digits, including leading zeroes.">
          <Input className="h-10" {...bind('instance')} inputMode="numeric" placeholder="Optional" maxLength={5} />
        </Field>
      </div>
      <details open={Boolean(form.customPrefix || form.customSuffix || form.randomLength)}>
        <summary className="w-fit cursor-pointer text-body-sm text-primary-text">Prefix, suffix and random characters</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field title="Prefix" name="customPrefix"><Input {...bind('customPrefix')} placeholder="e.g. team" /></Field>
          <Field title="Suffix" name="customSuffix"><Input {...bind('customSuffix')} placeholder="e.g. blue" /></Field>
          <Field title="Random characters" name="randomLength">
            <div className="flex gap-2">
              <select id="randomLength" value={form.randomLength} className={selectStyle}
                onChange={e => update({ randomLength: Number(e.target.value), randoms: {} })}>
                {[0, 1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n || 'None'}</option>)}
              </select>
              <Button variant="outline" disabled={!form.randomLength} onClick={() => update({ randoms: {} })}>
                <Dices /> Shuffle
              </Button>
            </div>
          </Field>
        </div>
      </details>
    </div>
  );
}
