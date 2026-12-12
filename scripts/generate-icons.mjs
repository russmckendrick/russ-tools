#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'node:fs';
import { stillArt } from '../src/shell/artwork.mjs';
import { chromium } from '@playwright/test';

const tokens = readFileSync('src/styles/tokens.generated.css', 'utf8');

/** @param {string} name a custom property name, without the leading `--` */
const token = (name) => {
  const found = tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8});`))?.[1];
  if (!found) throw new Error(`token not found in tokens.generated.css: --${name}`);
  return found;
};

const paper = token('color-surface-light');
const mark = stillArt('octopus').match(/<\/style>([\s\S]+)<\/svg>/)?.[1];
if (!mark) throw new Error('Expected an octopus drawing after the SVG style block');

function iconSvg(size, { opaque = false } = {}) {
  const background = opaque ? `<rect width="100%" height="100%" fill="${paper}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${background}
  <g transform="translate(${size / 2 - 61} ${size / 2 - 50.5})"
    style="--steel:${paper};--paper:${paper};--edge:${token('color-on-surface-light')};--orange:${token('color-primary-light')}">${mark}</g>
</svg>\n`;
}

const favicon = iconSvg(128);
const bleed = iconSvg(190, { opaque: true });

writeFileSync('public/assets/logo.svg', favicon);

const browser = await chromium.launch();
const page = await browser.newPage();

/** @param {string} svg @param {number} size */
const raster = async (svg, size) => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`
  );
  return page.screenshot({ omitBackground: true });
};

for (const [file, size] of [
  ['public/apple-touch-icon.png', 180],
  ['public/android-chrome-192x192.png', 192],
  ['public/android-chrome-512x512.png', 512],
]) {
  writeFileSync(file, await raster(bleed, size));
}

const ICO_SIZES = [16, 32, 48];
const images = [];
for (const size of ICO_SIZES) images.push(await raster(favicon, size));
await browser.close();

const header = Buffer.alloc(6);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);
let offset = 6 + 16 * images.length;
const entries = images.map((png, i) => {
  const entry = Buffer.alloc(16);
  entry.writeUInt8(ICO_SIZES[i], 0);
  entry.writeUInt8(ICO_SIZES[i], 1);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += png.length;
  return entry;
});
writeFileSync('public/favicon.ico', Buffer.concat([header, ...entries, ...images]));

console.log('✅ public/assets/logo.svg, favicon.ico (16/32/48), apple-touch-icon.png, android-chrome-192/512');
