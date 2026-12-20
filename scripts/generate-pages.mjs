#!/usr/bin/env node
/**
 * Static page generator. Renders every route to real HTML files at the project
 * root so Vite can process them as a multi-page build and GitHub Pages can
 * serve each tool at its own indexable URL.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveSettings } from './site-settings.mjs';
import { renderDocument } from './lib/layout.mjs';
import { GUIDES } from '../src/content/guides.js';
import { homePage } from '../src/pages/home/index.js';
import { gpaPage } from '../src/pages/gpa-calculator/index.js';
import { finalGradePage } from '../src/pages/final-grade-calculator/index.js';
import { apaPage } from '../src/pages/apa-citation-generator/index.js';
import { wordCounterPage } from '../src/pages/word-counter/index.js';
import { studySchedulePage } from '../src/pages/study-schedule-generator/index.js';
import { guidesIndexPage, createGuidePage } from '../src/pages/guides/index.js';
import { aboutPage } from '../src/pages/about/index.js';
import { contactPage } from '../src/pages/contact/index.js';
import { privacyPage } from '../src/pages/privacy-policy/index.js';
import { termsPage } from '../src/pages/terms/index.js';
import { notFoundPage } from '../src/pages/not-found/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dev = process.argv.includes('--dev');

const settings = resolveSettings({ dev, warn: !dev });

const pages = [
  homePage,
  gpaPage,
  finalGradePage,
  apaPage,
  wordCounterPage,
  studySchedulePage,
  guidesIndexPage,
  ...GUIDES.map((guide) => createGuidePage(guide)),
  aboutPage,
  contactPage,
  privacyPage,
  termsPage,
  notFoundPage,
];

function outputPathFor(routePath) {
  if (routePath === '/') return path.join(rootDir, 'index.html');
  if (routePath.endsWith('.html')) return path.join(rootDir, routePath.replace(/^\//, ''));
  return path.join(rootDir, routePath.replace(/^\//, ''), 'index.html');
}

const seen = new Set();
let written = 0;

for (const page of pages) {
  if (seen.has(page.path)) throw new Error(`Duplicate page path: ${page.path}`);
  seen.add(page.path);

  const html = renderDocument({ page, settings, pageModule: page });
  const target = outputPathFor(page.path);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html, 'utf8');
  written += 1;
}

console.log(`[generate-pages] Wrote ${written} HTML pages for ${settings.siteName}`);
console.log(`[generate-pages] Base path: ${settings.basePath} | Site URL: ${settings.siteUrl}${dev ? ' (dev)' : ''}`);
if (!dev) {
  console.log(`[generate-pages] Advertising: ${settings.adsense.enabled && settings.adsense.publisherId ? 'enabled' : 'disabled'} | Analytics: ${settings.analytics.enabled && settings.analytics.measurementId ? 'enabled' : 'disabled'}`);
}
