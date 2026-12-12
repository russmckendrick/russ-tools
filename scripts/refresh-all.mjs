#!/usr/bin/env node

/**
 * Run every `refresh:*` script in package.json, one after another.
 *
 * The weekly workflow (.github/workflows/refresh-data.yml) runs this, and it
 * can be run by hand (`pnpm refresh:all`). The list is read from package.json
 * so a new refresh script is picked up without editing anything here.
 *
 * One upstream page being down must not cost the other datasets their
 * refresh, so a failing script is recorded, whatever it wrote under
 * `src/data` is put back, and the run carries on. The exit code is 0 unless
 * `--strict` is passed; the report says what failed either way.
 *
 * Writes a Markdown report to `refresh-report.md` in the directory named by
 * `RUNNER_TEMP` (or the OS temp directory), and to the GitHub step summary
 * when there is one.
 */

import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { snapshot, reconcile, failureMessage } from './lib/refresh-files.mjs';

const strict = process.argv.includes('--strict');

const scripts = Object.keys(JSON.parse(readFileSync('package.json', 'utf8')).scripts)
  .filter((name) => name.startsWith('refresh:') && name !== 'refresh:all')
  .sort();

const results = [];

for (const name of scripts) {
  const before = snapshot();
  const started = Date.now();
  let run;
  for (let attempt = 0; attempt < 3; attempt++) {
    run = spawnSync('pnpm', ['-s', name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    if (run.status === 0 || attempt === 2 || !/(?:Error: |HTTP |returned )(?:429|5\d\d)|fetch failed|ETIMEDOUT|ECONNRESET/.test(run.stderr)) break;
    reconcile(before, snapshot(), false);
    console.warn(`Retrying ${name} after a transient error`);
    await delay(2000 * (attempt + 1));
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  const ok = run.status === 0;
  const touched = reconcile(before, snapshot(), ok);

  const output = `${run.stdout ?? ''}${run.stderr ?? ''}`.trim().split('\n');
  results.push({
    name,
    ok,
    seconds,
    changed: touched,
    last: run.error?.message ?? failureMessage(output),
  });
  console.log(`${ok ? 'ok    ' : 'FAILED'} ${name} (${seconds}s)${ok && touched.length ? `: ${touched.length} file(s) changed` : ''}`);
  if (!ok) console.log(output.slice(-15).join('\n'));
}

const failed = results.filter((result) => !result.ok);
const report = [
  '| Script | Result | Files changed | Time |',
  '|---|---|---|---|',
  ...results.map(
    (result) =>
      `| \`${result.name}\` | ${result.ok ? 'ok' : '**failed**'} | ${
        result.changed.length ? result.changed.map((path) => `\`${path}\``).join('<br>') : '—'
      } | ${result.seconds}s |`
  ),
  '',
  ...(failed.length
    ? [
        'Failed scripts left their data as it was. Reported errors follow.',
        '',
        ...failed.map((result) => `- \`${result.name}\`: ${result.last}`),
        '',
      ]
    : []),
].join('\n');

writeFileSync(join(process.env.RUNNER_TEMP ?? tmpdir(), 'refresh-report.md'), report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Data refresh\n\n${report}\n`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `failed=${failed.length}\n`);

process.exit(strict && failed.length ? 1 : 0);
