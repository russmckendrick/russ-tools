import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { TOOLS } from '../tools/registry.mjs';
import { animatedArt, stillArt } from './artwork.mjs';
import { categoryGroupId } from './categories.mjs';

const chapters = new Set(TOOLS.map(({ category }) => categoryGroupId(category)));
const artwork = ['index', 'pins', 'matches', 'octopus', 'wordmark',
  ...Array.from(chapters, (id) => id === 'microsoft-azure' ? 'cloud' : id),
  ...TOOLS.map(({ id }) => id)];

describe('Field Guide illustrations', () => {
  it.each(artwork)('%s has scalable, self-contained art for both themes', (name) => {
    const svg = readFileSync(`public/art/${name}.svg`, 'utf8');
    expect(svg).toMatch(/<svg [^>]*viewBox="0 0 \d+ \d+"/);
    expect(svg).toMatch(/prefers-color-scheme:\s*dark/);
    expect(svg).not.toMatch(/<(script|foreignObject|image)\b|href="(?!#)|url\((?!#)/i);
  });

  it.each(animatedArt)('%s has finite motion and a static frame', (name) => {
    const svg = readFileSync(`public/art/${name}.svg`, 'utf8');
    expect(svg).toMatch(/@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{\s*@keyframes/);
    const still = stillArt(name);
    expect(still).not.toMatch(/@keyframes|animation/);
    expect(still).toContain('prefers-color-scheme:dark');
    expect(still.split('</style>').at(-1).trim()).toBe(svg.split('</style>').at(-1).trim());
    expect(svg).not.toContain('infinite');
  });

  it.skipIf(!existsSync('dist/index.html'))('publishes the same art on the index, tool and Help', () => {
    const index = readFileSync('dist/index.html', 'utf8');
    for (const { id, path } of TOOLS) {
      const src = `href="#art-${id}"`;
      expect(index, id).toContain(src);
      expect(index, id).toContain(`<symbol id="art-${id}"`);
      for (const route of [path, `${path}/help`]) {
        const html = readFileSync(`dist${route}.html`, 'utf8');
        expect(html, route).toContain(src);
        expect(html, route).toContain(`<symbol id="art-${id}"`);
      }
    }
  });
});
