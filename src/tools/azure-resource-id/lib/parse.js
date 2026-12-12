export function parseId(input) {
  const id = input.trim().replace(/\/$/, '');
  const parts = id.slice(1).split('/');
  if (!id.startsWith('/') || parts.some((x) => !x || x === '.' || x === '..' || /[?#\\\r\n]/.test(x)))
    throw Error('Use an absolute Azure resource ID without a query or fragment.');
  const rows = [];
  function take(key, label) {
    if (parts[0]?.toLowerCase() !== key) return null;
    parts.shift();
    const v = parts.shift();
    if (!v) throw Error('Missing ' + label.toLowerCase() + '.');
    rows.push([label, v]);
    return v;
  }
  const sub = take('subscriptions', 'Subscription');
  if (sub && !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(sub))
    throw Error('Check the subscription GUID.');
  const group = sub && take('resourcegroups', 'Resource group');
  let provider;
  while (parts.length) {
    provider = take('providers', 'Provider');
    if (!provider || parts.length < 2) throw Error('Expected /providers/namespace/type/name.');
    let path = provider;
    do {
      const type = parts.shift(),
        name = parts.shift();
      if (!name) throw Error('Missing resource name after ' + type + '.');
      path += '/' + type;
      rows.push(['Resource type', path], ['Name', name]);
    } while (parts.length && parts[0].toLowerCase() !== 'providers');
  }
  const quote = (s) => "'" + s.replaceAll("'", "'\\''") + "'";
  const cli = provider
    ? 'az resource show --ids ' + quote(id)
    : group
      ? 'az group show --name ' + quote(group) + ' --subscription ' + quote(sub)
      : 'az account show --subscription ' + quote(sub);
  const url =
    'https://portal.azure.com/#resource' + id.split('/').map(encodeURIComponent).join('/') + '/overview';
  return { rows, cli, url };
}
