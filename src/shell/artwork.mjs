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
