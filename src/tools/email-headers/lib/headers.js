export function inspectHeaders(text) {
  const lines = text
    .trim()
    .split(/\r?\n\r?\n/)[0]
    .replace(/\r?\n[ \t]+/g, ' ')
    .split(/\r?\n/);
  const fields = (name) =>
    lines.filter((l) => l.toLowerCase().startsWith(name + ':')).map((l) => l.slice(name.length + 1).trim());
  const hops = fields('received')
    .reverse()
    .map((value) => {
      const time = value.slice(value.lastIndexOf(';') + 1);
      return {
        from: value.match(/\bfrom\s+([^\s;]+)/i)?.[1] || 'Unknown',
        by: value.match(/\bby\s+([^\s;]+)/i)?.[1] || 'Unknown',
        at: Date.parse(time),
      };
    });
  const auth = fields('authentication-results').flatMap((line) =>
    Array.from(line.matchAll(/\b(spf|dkim|dmarc)\s*=\s*([\w-]+)/gi), (m) => [
      line.split(';')[0],
      m[1].toUpperCase(),
      m[2],
    ]),
  );
  for (const line of fields('received-spf')) auth.push(['Received-SPF', 'SPF', line.split(/\s/)[0]]);
  const summary = ['from', 'to', 'subject', 'date', 'message-id'].flatMap((k) =>
    fields(k).map((v) => [k, v]),
  );
  return {
    summary,
    auth,
    hops: hops.map(({ from, by, at }, i) => {
      const delta = (at - hops[i - 1]?.at) / 1000;
      return [
        i + 1,
        from,
        by,
        isNaN(at) ? 'Unknown' : new Date(at).toISOString(),
        Number.isFinite(delta) ? delta + ' s' : '—',
      ];
    }),
  };
}
