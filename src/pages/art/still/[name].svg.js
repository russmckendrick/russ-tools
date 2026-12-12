import { animatedArt, stillArt } from '../../../shell/artwork.mjs';

export function getStaticPaths() {
  return animatedArt.map((name) => ({ params: { name } }));
}

export function GET({ params }) {
  return new Response(stillArt(params.name), { headers: { 'Content-Type': 'image/svg+xml' } });
}
