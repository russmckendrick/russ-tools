import { readFileSync, readdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

export function snapshot(root = 'src/data') {
  return new Map(readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => {
      const path = join(entry.parentPath, entry.name);
      return [path, readFileSync(path)];
    }));
}

function content(bytes) {
  const value = JSON.parse(bytes);
  delete value.generatedAt;
  delete value.fetched;
  return value;
}

export function sameDataset(old, next) {
  return isDeepStrictEqual(content(old), content(next));
}

export function reconcile(before, after, ok) {
  const changed = [];
  for (const path of new Set([...before.keys(), ...after.keys()])) {
    const old = before.get(path);
    const next = after.get(path);
    if (next && old?.equals(next)) continue;
    if (!ok || (old && next && path.endsWith('.json') && sameDataset(old, next))) {
      if (old) writeFileSync(path, old);
      else unlinkSync(path);
    } else {
      changed.push(path);
    }
  }
  return changed;
}

export function failureMessage(lines) {
  const messages = lines.map(line => line.trim()).filter(line =>
    line && !/^(?:at |Node\.js v|\$ |\[?ELIFECYCLE|\^+$|file:\/\/)/.test(line));
  return messages.find(line => /^(?:\w*Error:|Refusing to write)/.test(line)) ?? messages.at(-1) ?? 'Process failed';
}
