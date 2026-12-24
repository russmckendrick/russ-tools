import { useId } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './card';
import { Input } from './input';
import { Textarea } from './textarea';
import { ValueList, ValueRow } from './value-list';
import { Button } from './button';
import { CopyButton } from './copy-button';
import { downloadFile } from '@/core/download';

export function Panel({ title, actions, children, emphasis = false }) {
  return (
    <Card emphasis={emphasis}>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle>{title}</CardTitle>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 [overflow-wrap:anywhere]">{children}</CardContent>
    </Card>
  );
}

export function Controls({ children }) {
  return <div className="flex min-w-0 flex-wrap items-end gap-3">{children}</div>;
}

export function Field({ label, value, onChange, onFile, options, rows, ...rest }) {
  const id = useId();
  const props = {
    id,
    value,
    onChange: onFile
      ? (e) => onFile(e.target.files[0])
      : onChange
        ? (e) => onChange(e.target.value)
        : undefined,
    ...rest,
  };
  return (
    <div className={'grid min-w-0 grid-cols-1 gap-1.5 ' + (rows ? 'w-full' : 'flex-1 basis-44')}>
      <label className="text-body-md" htmlFor={id}>
        {label}
      </label>
      {options ? (
        <select {...props} className="rt-field h-9 w-full min-w-0 truncate px-2 text-body-md">
          {options.map((o) => {
            const [v, t] = Array.isArray(o) ? o : [o, o];
            return (
              <option key={v} value={v}>
                {t}
              </option>
            );
          })}
        </select>
      ) : rows ? (
        <Textarea rows={rows} spellCheck={false} {...props} />
      ) : (
        <Input autoComplete="off" spellCheck={false} {...props} />
      )}
    </div>
  );
}

export function Toggle({ label, value, onChange }) {
  return (
    <label className="flex min-h-10 items-center gap-2 text-body-md">
      <input
        className="size-4 accent-primary-text"
        type="checkbox"
        checked={value}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

export function Editor({ title, example, value, onChange, children, rows = 7, placeholder, actions }) {
  return (
    <Panel
      title={title}
      actions={
        <>
          {actions}
          {example && (
            <Button variant="secondary" onClick={() => onChange(example)}>
              Load example
            </Button>
          )}
          <Button variant="ghost" disabled={!value} onClick={() => onChange('')}>
            Clear
          </Button>
        </>
      }
    >
      <Textarea
        aria-label={title}
        value={value}
        rows={rows}
        spellCheck={false}
        autoComplete="off"
        placeholder={placeholder || example?.slice(0, 180)}
        onChange={(e) => onChange(e.target.value)}
      />
      {children}
    </Panel>
  );
}

export function Save({ name, data, type, children = 'Download' }) {
  return (
    <Button variant="secondary" onClick={() => downloadFile(data, name, type)}>
      {children}
    </Button>
  );
}

export function Output({ title = 'Result', value, name, children }) {
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  return (
    <Panel
      emphasis
      title={title}
      actions={
        text && (
          <>
            {name && <Save name={name} data={text} />}
            <CopyButton size="default" variant="outline" value={text}>
              Copy
            </CopyButton>
          </>
        )
      }
    >
      {children}
      <Textarea
        aria-label={title}
        readOnly
        rows={Math.min(16, Math.max(3, text?.split('\n').length || 0))}
        value={text ?? ''}
      />
    </Panel>
  );
}

export function Rows({ items }) {
  return (
    <ValueList>
      {items.map(([key, value, note], i) => (
        <ValueRow
          key={i}
          label={key}
          value={String(value ?? '—')}
          copyValue={value == null ? undefined : String(value)}
          note={note}
        />
      ))}
    </ValueList>
  );
}

export function Grid({ headers, rows }) {
  return (
    <div className="max-h-[34rem] overflow-auto">
      <table className="w-full text-left text-body-md">
        <thead className="sticky top-0 bg-surface">
          <tr>
            {headers.map((h, i) => (
              <th key={i} scope="col" className="whitespace-nowrap border-b border-rule p-2">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td
                  key={j}
                  className="min-w-24 border-b border-outline p-2 align-top [overflow-wrap:anywhere]"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Issue({ children }) {
  return children ? (
    <p role="alert" className="text-body-md text-error [overflow-wrap:anywhere]">
      {children}
    </p>
  ) : null;
}
export function Note({ children }) {
  return <p className="text-body-md text-on-surface-muted">{children}</p>;
}
