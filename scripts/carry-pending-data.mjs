import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { sameDataset } from './lib/refresh-files.mjs';

const [base, previous] = process.argv.slice(2);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
const changed = ref => git('diff', '--name-only', '-z', base, ref, '--', 'src/data').split('\0').filter(Boolean);
const updatedOnMain = new Set(changed('HEAD'));

for (const file of changed(previous)) {
  if (updatedOnMain.has(file) || !/^src\/data\/(azure|microsoft)\/[\w-]+\.json$/.test(file)) continue;
  if (!git('ls-tree', '--name-only', previous, '--', file).trim()) continue;
  const pending = git('show', `${previous}:${file}`);
  if (existsSync(file) && sameDataset(readFileSync(file), pending)) continue;
  writeFileSync(file, pending);
  console.log(`Kept pending data for ${file}`);
}
