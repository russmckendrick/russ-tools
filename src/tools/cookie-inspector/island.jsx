import { takeToolHandoff } from '@/lib/toolHandoff';
import { useState } from 'react';
import { Panel, Editor, Grid, Note } from '@/components/ui/workbench';
const sample =
  'Set-Cookie: session=example; Path=/; Secure; HttpOnly; SameSite=Lax\nSet-Cookie: settings=example; Max-Age=3600; SameSite=None';
function parse(line) {
  const [pair, ...attrs] = line
    .replace(/^set-cookie:\s*/i, '')
    .split(';')
    .map((s) => s.trim());
  const name = pair.split('=')[0];
  if (!pair.includes('=') || !name) return ['Invalid header', '—', '—', '—', '—', '—', 'Expected name=value'];
  const flags = new Map(
    attrs.map((s) => {
      const [key, ...v] = s.split('=');
      return [key.toLowerCase(), v.join('=')];
    }),
  );
  const secure = flags.has('secure'),
    http = flags.has('httponly'),
    site = flags.get('samesite'),
    age = flags.get('max-age');
  const issues = [];
  if (
    !secure &&
    (site?.toLowerCase() === 'none' || flags.has('partitioned') || /^__(Secure|Host)-/.test(name))
  )
    issues.push('Requires Secure');
  if (name.startsWith('__Host-') && (flags.has('domain') || flags.get('path') !== '/'))
    issues.push('Host prefix needs Path=/ and no Domain');
  if (site && !/^(lax|strict|none)$/i.test(site)) issues.push('Unrecognised SameSite');
  const expires = flags.get('expires');
  if (age !== undefined && !/^-?\d+$/.test(age)) issues.push('Invalid Max-Age');
  if (expires && isNaN(Date.parse(expires))) issues.push('Invalid Expires');
  return [
    name,
    flags.get('domain') || 'Host only',
    flags.get('path') || 'Default path',
    age !== undefined && /^-?\d+$/.test(age)
      ? +age <= 0
        ? 'Delete'
        : age + ' seconds'
      : expires || 'Session',
    [secure && 'Secure', http && 'HttpOnly', flags.has('partitioned') && 'Partitioned']
      .filter(Boolean)
      .join(', ') || 'None',
    site || 'Browser default',
    issues.join('. ') || '—',
  ];
}
export default function Cookies() {
  const [text, set] = useState(() => takeToolHandoff('cookie-inspector') ?? '');
  return (
    <div className="grid grid-cols-1 gap-7">
      <Editor title="Set-Cookie headers" value={text} onChange={set} example={sample}>
        <Note>
          One per line. Cookie values stay out of the report. Secure limits transport to HTTPS and HttpOnly
          restricts script access. SameSite controls cross-site requests.
        </Note>
      </Editor>
      {text && (
        <Panel title="Cookie attributes">
          <Grid
            headers={['Name', 'Domain', 'Path', 'Lifetime', 'Flags', 'SameSite', 'Findings']}
            rows={text.split(/\r?\n/).filter(Boolean).map(parse)}
          />
        </Panel>
      )}
    </div>
  );
}
