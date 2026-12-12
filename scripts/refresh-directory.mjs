import { readFileSync, writeFileSync } from 'node:fs';
import { unzipSync, strFromU8 } from 'fflate';

function vendors(bytes) {
  const rows = {};
  for (const line of strFromU8(bytes).split(/\r?\n/)) {
    const match = line.match(/^MA-L,([A-F0-9]{6}),(?:"((?:[^"]|"")*)"|([^,]*)),/);
    if (match) rows[match[1]] = (match[2] ?? match[3]).replaceAll('""', '"').trim();
  }
  return rows;
}

function graph(bytes) {
  const { permissions } = JSON.parse(strFromU8(bytes));
  const rows = {};
  for (const [name, permission] of Object.entries(permissions)) {
    for (const { paths, schemeKeys, methods } of permission.pathSets ?? []) {
      for (const [path, info] of Object.entries(paths)) {
        const least = info.match(/least=([^;]+)/)?.[1].split(',') ?? [];
        const requires = info.match(/AlsoRequires=([^;]+)/)?.[1];
        for (const method of methods) {
          const operation = method + ' ' + path;
          const scopes = (rows[operation] ??= []);
          for (const scheme of schemeKeys) {
            const record = [
              name,
              scheme,
              permission.schemes[scheme]?.requiresAdminConsent ?? null,
              least.includes(scheme),
            ];
            if (requires) record.push(requires);
            scopes.push(record);
          }
        }
      }
    }
  }
  return rows;
}

function policies(bytes) {
  const rows = {};
  const archive = unzipSync(bytes, {
    filter: (f) => /\/built-in-policies\/policy(?:Set)?Definitions\/[^/]+\/[^/]+\.json$/i.test(f.name),
  });
  for (const file of Object.values(archive)) {
    const { properties: p, id } = JSON.parse(strFromU8(file).replace(/^\uFEFF/, ''));
    if (!id || !p?.displayName) continue;
    const parameters = Object.fromEntries(
      Object.entries(p.parameters ?? {}).map(([key, { type, defaultValue, allowedValues }]) => [
        key,
        { type, defaultValue, allowedValues },
      ]),
    );
    rows[id] = {
      name: p.displayName,
      description: p.description,
      category: p.metadata?.category,
      parameters,
      effect: p.policyRule?.then?.effect,
      policies: p.policyDefinitions?.map((d) => d.policyDefinitionId),
    };
  }
  return rows;
}

const sources = {
  'mac-vendors': [
    'https://standards-oui.ieee.org/oui/oui.csv',
    vendors,
    30000,
    'IEEE Registration Authority, MA-L',
  ],
  'graph-operations': [
    'https://raw.githubusercontent.com/microsoftgraph/microsoft-graph-devx-content/master/permissions/new/permissions.json',
    graph,
    1000,
    'Microsoft Graph DevX content, MIT',
  ],
  'azure-policies': [
    'https://codeload.github.com/Azure/azure-policy/zip/refs/heads/master',
    policies,
    1000,
    'Microsoft Azure Policy, MIT',
  ],
};
const [, , key, local] = process.argv;
const [source, parse, minimum, credit] = sources[key];
async function download() {
  const response = await fetch(source, { signal: AbortSignal.timeout(90000) });
  if (!response.ok) throw Error('HTTP ' + response.status);
  return new Uint8Array(await response.arrayBuffer());
}
const rows = parse(local ? readFileSync(local) : await download());
const count = Object.keys(rows).length;
if (count < minimum) throw Error('Refusing to write incomplete ' + key);
const generatedAt = new Date().toISOString().slice(0, 10);
writeFileSync('src/data/' + key + '.json', JSON.stringify({ source, credit, generatedAt, rows }) + '\n');
console.log(key, count);
