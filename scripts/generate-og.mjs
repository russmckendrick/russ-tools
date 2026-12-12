#!/usr/bin/env node

import { readFileSync, mkdirSync } from 'node:fs';
import { stillArt } from '../src/shell/artwork.mjs';
import { chromium } from '@playwright/test';
import { loadManifests } from '../src/tools/loadManifests.mjs';
import { categoryLabel } from '../src/shell/categories.mjs';
import { SITE_NAME, SITE_DESCRIPTION } from '../src/shell/site.mjs';

const WIDTH = 1200;
const HEIGHT = 630;
const OUT_DIR = 'public/og';

const tokens = readFileSync('src/styles/tokens.generated.css', 'utf8');

/** @param {string} name a custom property name, without the leading `--` */
const token = (name) => {
  const found = tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8});`))?.[1];
  if (!found) throw new Error(`token not found in tokens.generated.css: --${name}`);
  return found;
};

const sansData = readFileSync(
  'node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2'
).toString('base64');
const monoData = readFileSync(
  'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2'
).toString('base64');

const image = (name) =>
  `data:image/svg+xml;base64,${Buffer.from(stillArt(name)).toString('base64')}`;
const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function cardHtml({ name, title, sub, category, path }) {
  return `<!doctype html>
<meta charset="utf-8">
<style>
  @font-face { font-family: Plex; src: url(data:font/woff2;base64,${sansData}); font-weight: 100 700; }
  @font-face { font-family: Mono; src: url(data:font/woff2;base64,${monoData}); }
  * { margin: 0; box-sizing: border-box; }
  body {
    height: 100vh; padding: 36px 64px;
    display: grid; grid-template-rows: auto 1fr auto;
    background: ${token('color-surface-light')}; color: ${token('color-on-surface-light')};
  }
  header, main { display: flex; align-items: center; gap: 12px; }
  header { padding-bottom: 22px; border-bottom: 2px solid; }
  main { justify-content: space-between; gap: 32px; }
  main img { width: 410px; }
  h1 { font: 74px/1 Georgia, serif; letter-spacing: -.05em; text-wrap: balance; }
  p { font: 26px/1.35 Plex, sans-serif; margin-top: 20px; }
  footer { padding-top: 18px; border-top: 1px solid; font: 21px Mono, monospace; }
  span { margin-left: auto; color: ${token('color-primary-text-light')}; font: 26px Plex, sans-serif; }
</style>
<header>
  <img height="80" src="${image('octopus')}">
  <img width="248" src="${image('wordmark')}">
  <span>${category ? escapeHtml(categoryLabel(category)) : ''}</span>
</header>
<main>
  <div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(sub)}</p></div>
  <img src="${image(name === 'default' ? 'index' : name)}">
</main>
<footer>${SITE_NAME}${escapeHtml(path)}</footer>`;
}

const tools = await loadManifests();
const cards = [
  {
    name: 'default',
    title: 'Tool index',
    sub: SITE_DESCRIPTION.split('. ')[0] + '.',
    category: null,
    path: '',
  },
  ...tools.map((tool) => ({
    name: tool.id,
    title: tool.title,
    sub: tool.shortDescription,
    category: tool.category,
    path: tool.path,
  })),
];

mkdirSync(OUT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, reducedMotion: 'reduce' });

for (const card of cards) {
  await page.setContent(cardHtml(card), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const fits = await page.evaluate(() => {
    const heading = document.querySelector('h1');
    const content = heading.parentElement;
    while (content.offsetHeight > 350 || content.offsetWidth > 630) {
      const size = parseFloat(getComputedStyle(heading).fontSize);
      if (size <= 46) return false;
      heading.style.fontSize = `${size - 2}px`;
    }
    return document.body.scrollHeight <= innerHeight;
  });
  if (!fits) throw new Error(`Oversized social card: ${card.name}`);
  await page.screenshot({ path: `${OUT_DIR}/${card.name}.png` });
}

await browser.close();
console.log(`✅ ${OUT_DIR}/ — ${cards.length} cards at ${WIDTH}×${HEIGHT}`);
