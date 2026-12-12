import { takeToolHandoff } from '@/lib/toolHandoff';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { Field, Panel, Controls, Editor, Grid, Note } from '@/components/ui/workbench';
const directives = {
  'default-src': 'Fallback for resource requests without a more specific source list.',
  'script-src': 'Controls script sources and script execution.',
  'style-src': 'Controls stylesheet sources and inline styling.',
  'img-src': 'Specifies where the page may load images.',
  'connect-src': 'Restricts connections made by scripts, including fetch and WebSocket.',
  'font-src': 'Limits the sources of web fonts.',
  'object-src': 'Restricts embedded objects and plug-in content.',
  'media-src': 'Controls where audio and video may load from.',
  'frame-src': 'Controls which pages this page can embed in frames.',
  'frame-ancestors': 'Controls which parents can embed this page.',
  'base-uri': 'Limits the base URL used to resolve relative links.',
  'form-action': 'Restricts the destinations for form submissions.',
  'worker-src': 'Specifies the permitted sources of worker scripts.',
  'upgrade-insecure-requests': 'Requests HTTPS upgrades for insecure resources.',
};
const sample = "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
function inspect([key, ...values], i, entries) {
  const notes = [];
  if (entries.findIndex((e) => e[0] === key) < i) notes.push('Duplicate directive ignored');
  if (values.includes("'none'") && values.length > 1) notes.push('Use none on its own');
  if (values.some((v) => ['*', 'https:', 'http:'].includes(v))) notes.push('Broad source list');
  if (values.includes("'unsafe-inline'")) notes.push('Inline content allowed unless overridden');
  if (values.includes("'unsafe-eval'")) notes.push('Dynamic code evaluation allowed');
  if (values.some((v) => v.startsWith('http:'))) notes.push('Insecure origin');
  return [
    key,
    Object.hasOwn(directives, key) ? directives[key] : 'Outside this review',
    values.join(' '),
    notes.join('. ') || '—',
  ];
}
export default function CSP() {
  const [text, set] = useState(() => takeToolHandoff('csp') ?? sample),
    [key, choose] = useState('script-src'),
    [value, edit] = useState("'self'");
  const policy = text.replace(/^content-security-policy:\s*/i, '').trim();
  const entries = policy
    .split(';')
    .filter((s) => s.trim())
    .map((s) => {
      const [k, ...v] = s.trim().split(/\s+/);
      return [k.toLowerCase(), ...v];
    });
  const absent = ['default-src', 'base-uri', 'object-src', 'frame-ancestors'].filter(
    (d) => !entries.some(([name]) => name === d),
  );
  function add() {
    set(
      [...entries.filter(([name]) => name !== key).map((v) => v.join(' ')), (key + ' ' + value).trim()].join(
        '; ',
      ),
    );
  }
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor title="Content Security Policy" example={sample} value={text} onChange={set} rows={4}>
        <Controls>
          <Field
            label="Directive"
            options={Object.keys(directives)}
            value={key}
            onChange={(k) => {
              choose(k);
              edit(
                entries
                  .find((e) => e[0] === k)
                  ?.slice(1)
                  .join(' ') ?? (k === 'upgrade-insecure-requests' ? '' : "'self'"),
              );
            }}
          />
          <Field label="Sources" value={value} onChange={edit} />
          <Button disabled={value.includes(';')} onClick={add}>
            Set directive
          </Button>
        </Controls>
        <Note>{directives[key]}</Note>
      </Editor>
      {policy && (
        <Panel
          title="Policy review"
          actions={
            <CopyButton size="default" value={'Content-Security-Policy: ' + policy.replace(/\s+/g, ' ')}>
              Copy header
            </CopyButton>
          }
        >
          <Grid headers={['Directive', 'Purpose', 'Sources', 'Findings']} rows={entries.map(inspect)} />
          {absent.length > 0 && <Note>Consider setting {absent.join(', ')} explicitly.</Note>}
          <Note>
            Checks cover common patterns only. Test with Content-Security-Policy-Report-Only before enforcing
            changes.
          </Note>
        </Panel>
      )}
    </div>
  );
}
