import yaml from 'js-yaml';
export const formats = ['.env', 'JSON', 'YAML', 'Shell', 'PowerShell'];
const quote = (s) => "'" + s.replaceAll("'", "'\\''") + "'";
const powershell = (s) => "'" + s.replaceAll("'", "''") + "'";
function unquote(s) {
  if (s.startsWith('"')) return JSON.parse(s);
  if (s.startsWith("'") && s.endsWith("'"))
    return s.slice(1, -1).replaceAll("'\\''", "'").replaceAll("''", "'");
  return s.replace(/\s+#.*$/, '').trim();
}
export function convert(text, source, target, required) {
  const pairs = new Map(),
    duplicates = new Set();
  function insert(k, v) {
    if (!/^[A-Za-z_]\w*$/.test(k)) throw Error('Invalid variable name ' + k);
    if (v == null || typeof v === 'object' || /[\r\n]/.test(String(v)))
      throw Error('Use single-line scalar values for ' + k);
    if (pairs.has(k)) duplicates.add(k);
    pairs.set(k, String(v));
  }
  if (['YAML', 'JSON'].includes(source)) {
    const doc = source === 'JSON' ? JSON.parse(text) : yaml.load(text, { schema: yaml.JSON_SCHEMA });
    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw Error('Enter a flat mapping.');
    for (const [k, v] of Object.entries(doc)) insert(k, v);
    if (source === 'JSON') {
      const seen = new Set();
      for (const [, name] of text.matchAll(/(?:^|[{,])\s*("(?:[^"\\]|\\.)*")\s*:/g)) {
        const key = JSON.parse(name);
        if (seen.has(key)) duplicates.add(key);
        seen.add(key);
      }
    }
  } else
    for (const [i, line] of text.split(/\r?\n/).entries()) {
      if (!line.trim() || line.trim().startsWith('#')) continue;
      const match = line.trim().match(/^(?:export\s+|\$env:)?([a-z_]\w*)\s*=\s*(.*)$/i);
      if (!match) throw Error('Check assignment on line ' + (i + 1));
      insert(match[1], unquote(match[2]));
    }
  const data = Object.fromEntries(pairs);
  const missing = required.split(/[,\s]+/).filter((k) => k && !pairs.has(k));
  let result;
  if (target === 'JSON') result = JSON.stringify(data, null, 2);
  else if (target === 'YAML') result = yaml.dump(data);
  else
    result = Array.from(pairs, ([k, v]) =>
      target === 'PowerShell'
        ? '$env:' + k + ' = ' + powershell(v)
        : target === 'Shell'
          ? 'export ' + k + '=' + quote(v)
          : k + '=' + JSON.stringify(v),
    ).join('\n');
  return { result, missing, duplicates: [...duplicates] };
}
