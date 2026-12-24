import ResolverMap from './ResolverMap';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Panel, Controls, Grid, Issue, Note } from '@/components/ui/workbench';
import { canonicalDnsAnswers, dnsRcodeName, dnsTypeName, queryDns } from '@/core/dns';

async function resolve(provider, name, type) {
  try {
    const r = await queryDns(name, type, { provider, dnssec: false, cache: 'no-store' });
    const records = (r.Answer || []).map((a) => [dnsTypeName(a.type) + ' ' + a.data, a.TTL]);
    return {
      provider: r.providerLabel,
      records,
      status: dnsRcodeName(r.Status),
      key: JSON.stringify([r.Status, canonicalDnsAnswers(r)]),
    };
  } catch {
    return { provider, status: 'Request failed', records: [] };
  }
}
export default function Propagation() {
  const [name, set] = useState('example.com'),
    [type, choose] = useState('A'),
    [checks, record] = useState([]),
    [busy, wait] = useState(false);
  const valid = /^(?=.{1,253}\.?$)(?:[\w-]{1,63}\.)+[\w-]{1,63}\.?$/.test(name);
  async function run() {
    wait(true);
    const data = await Promise.all([
      resolve('google', name, type),
      resolve('cloudflare', name, type),
    ]);
    record((prev) => [{ data, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 10));
    wait(false);
  }
  const latest = checks[0]?.data;
  return (
    <div className="grid grid-cols-1 gap-7">
      <Panel title="Resolver check">
        <Controls>
          <Field
            label="DNS name"
            value={name}
            disabled={busy}
            onChange={(v) => {
              set(v.trim());
              record([]);
            }}
          />
          <Field
            label="Record type"
            options={['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'SOA', 'CAA', 'SRV']}
            value={type}
            disabled={busy}
            onChange={(v) => {
              choose(v);
              record([]);
            }}
          />
          <Button disabled={!valid || busy} onClick={run}>
            {busy ? 'Checking…' : latest ? 'Check again' : 'Check DNS'}
          </Button>
        </Controls>
        <Note>
          Each check sends the name and type to Google and Cloudflare. Responses can vary by location. TTLs
          are excluded from comparisons.
        </Note>
        {!valid && <Issue>Enter a fully qualified DNS name.</Issue>}
      </Panel>
      {latest && (
        <Panel
          title={
            latest.some((r) => !r.key)
              ? 'Incomplete comparison'
              : latest[0].key === latest[1].key
                ? 'Answers agree'
                : 'Answers differ'
          }
        >
          <ResolverMap checks={checks} name={name} type={type} />
          <Grid
            headers={['Time', 'Resolver', 'Status', 'Answer', 'TTL (s)', 'Change']}
            rows={checks.flatMap(({ time, data }, i) =>
              data.flatMap(({ provider, status, records, key }, j) => {
                const prev = checks[i + 1]?.data[j].key;
                return (records.length ? records : [['—', '—']]).map(([a, t]) => [
                  time,
                  provider,
                  status,
                  a,
                  t,
                  !prev || !key ? '—' : key === prev ? 'Unchanged' : 'Changed',
                ]);
              }),
            )}
          />
        </Panel>
      )}
    </div>
  );
}
