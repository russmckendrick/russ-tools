import { readFileSync } from 'node:fs';

export const animatedArt = ['octopus', 'index', 'network', 'developer', 'security', 'cloud',
  'content', 'bgp-explorer', 'cidr-workbench'];

export function stillArt(name) {
  return readFileSync(`public/art/${name}.svg`, 'utf8')
    .replace(/<style data-motion="">[\s\S]*?<\/style>/, '');
}
