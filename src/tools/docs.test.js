import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { readmeMark, toolTable } from '../../scripts/generate-docs.mjs';
import { extractHelpMarkdown, helpHeadings } from '../lib/helpMarkdown.js';

/**
 * The tool inventory in the READMEs, pinned to the registry.
 *
 * Hand-maintained lists are why the docs simultaneously claimed 11, 14 and 15
 * tools, and why they advertised the Network Designer for a month after it
 * was retired. The tables are generated now; this is what stops a tool being
 * added — or removed — without regenerating them.
 */

const TARGETS = [
  ['README.md', 'docs/'],
  ['docs/README.md', ''],
];

/** @param {string} file */
const tableIn = (file) => {
  const src = readFileSync(file, 'utf8');
  const start = src.indexOf('<!-- TOOLS:START -->');
  const end = src.indexOf('<!-- TOOLS:END -->');
  expect(start, `${file}: TOOLS:START marker`).toBeGreaterThan(-1);
  expect(end, `${file}: TOOLS:END marker`).toBeGreaterThan(start);
  return src.slice(start + '<!-- TOOLS:START -->'.length, end).trim();
};

describe('generated tool tables', () => {
  for (const [file, prefix] of TARGETS) {
    it(`${file} matches the registry`, () => {
      expect(tableIn(file)).toBe(toolTable(prefix).trim());
    });
  }

  it('uses the production mascot and wordmark in both READMEs', () => {
    expect(readFileSync('docs/assets/russ-tools.svg', 'utf8')).toBe(readmeMark());
    for (const [file, prefix] of TARGETS) {
      expect(readFileSync(file, 'utf8')).toContain(`src="${prefix}assets/russ-tools.svg"`);
    }
  });

  it('links each doc relative to the file it is written in', () => {
    // The two tables differ only by link prefix, and getting that wrong
    // yields links that 404 on GitHub while looking right in review.
    expect(tableIn('README.md')).toContain('](docs/tools/');
    expect(tableIn('docs/README.md')).toContain('](tools/');
    expect(tableIn('docs/README.md')).not.toContain('](docs/tools/');
  });
});

describe('help blocks', () => {
  /**
   * The help page renders CommonMark, without the GFM extension, so a pipe
   * table in a help block reaches the reader as a paragraph of pipes. Two
   * tools shipped one before anyone opened their help page. Use a list, or
   * put the table below `help:end`, where GitHub renders it.
   */
  const docs = readdirSync('docs/tools', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => `docs/tools/${entry.name}/README.md`);

  it.each(docs)('%s has a numbered start and a consistent section order', (file) => {
    const help = extractHelpMarkdown(readFileSync(file, 'utf8'));
    const ids = helpHeadings(help).map(({ id }) => id);
    expect(help).toMatch(/^## Quick start\s+1\. /);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids[1] === 'visual-guide' ? ids[2] : ids[1]).toBe('try-an-example');
    expect(ids.at(-2)).toContain('privacy');
    expect(ids.at(-1)).toBe('troubleshooting');
  });

  it.each(docs)('%s has no table the help page cannot draw', (file) => {
    const help = extractHelpMarkdown(readFileSync(file, 'utf8'));
    const rows = help.split('\n').filter((line) => /^\s*\|.*\|\s*$/.test(line));
    expect(rows, `pipe-table rows in the help block of ${file}`).toEqual([]);
  });
});
