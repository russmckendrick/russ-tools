import { readFileSync } from 'node:fs';

export const animatedArt = ['octopus', 'index', 'network', 'developer', 'security', 'cloud',
  'content', 'bgp-explorer', 'cidr-workbench'];

const artwork = (name) => readFileSync(`public/art/${name}.svg`, 'utf8');

export function stillArt(name) {
  return artwork(name).replace(/<style data-motion="">[\s\S]*?<\/style>/, '');
}

export function markDrawing(name, { still = false } = {}) {
  const svg = still ? stillArt(name) : artwork(name);
  const drawing = svg.match(/<\/style>([\s\S]+)<\/svg>/)?.[1];
  if (!drawing) throw new Error(`Expected a drawing after the palette in ${name}.svg`);
  return drawing;
}

export function drawingSymbol(name) {
  const drawing = markDrawing(name)
    .replaceAll('id="', `id="${name}-`)
    .replaceAll('url(#', `url(#${name}-`)
    .replaceAll('href="#', `href="#${name}-`)
    .replace(/<style data-motion="">([\s\S]*?)<\/style>/, (_, css) => {
      const scoped = css
        .replace(/^(\s+)#/gm, `$1#${name}-`)
        .replace(/^(\s+)\./gm, `$1#art-${name} .`)
        .replace(/(@keyframes |animation:\s*|, (?=[a-z-]+ \d))/g, `$1rt-${name}-`);
      return `<style>${scoped}</style>`;
    });
  const size = name === 'index' ? '400 252' : '200 136';
  return `<symbol id="art-${name}" viewBox="0 0 ${size}">${drawing}</symbol>`;
}
