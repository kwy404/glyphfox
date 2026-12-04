#!/usr/bin/env node
// Renders the banner SVGs written by scripts/art.mjs into the PNGs the README,
// the repository social preview and the site use (GitHub and most social
// platforms do not show SVG previews). Needs a Chromium: the one Playwright
// installs (npx playwright-core install chromium) or a local Chrome or Edge
// through CHROME_PATH.
//
//   npm run build && npm run art && npm run art:png

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const JOBS = [
  ['assets/banner-dark.svg', 'assets/banner-dark.png'],
  ['assets/banner-light.svg', 'assets/banner-light.png'],
  ['assets/social-preview.svg', 'assets/social-preview.png'],
  ['assets/og.svg', 'docs/og.png'],
];

const local = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
const browser = await chromium.launch(local ? { executablePath: local } : {});
const page = await browser.newPage();
for (const [src, out] of JOBS) {
  const svg = readFileSync(join(root, src), 'utf8');
  const [, w, h] = /width="(\d+)" height="(\d+)"/.exec(svg);
  await page.setViewportSize({ width: Number(w), height: Number(h) });
  await page.setContent(`<!doctype html><html><body style="margin:0">${svg}</body></html>`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  writeFileSync(join(root, out), await page.screenshot({ type: 'png' }));
  console.log(`${out} (${w} x ${h})`);
}
await browser.close();
