#!/usr/bin/env node
/**
 * Post-build verification for the static production output in dist/.
 * Works for root deployments and GitHub Pages subdirectory deployments:
 *   BASE_PATH=/studenttools-hub/ SITE_URL=https://user.github.io npm run verify
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveSettings, absoluteUrl } from './site-settings.mjs';
import { SITE_ROUTES } from './site-routes.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
function argValue(name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}

const distDir = path.resolve(rootDir, argValue('--dir', 'dist'));
const settings = resolveSettings({ dev: false });
const errors = [];
const warnings = [];
const check = (condition, message) => {
  if (!condition) errors.push(message);
};

function read(file) {
  return fs.readFileSync(path.join(distDir, file), 'utf8');
}

function distFileForRoute(route) {
  if (route === '/') return 'index.html';
  if (route.endsWith('.html')) return route.slice(1);
  return `${route.slice(1)}index.html`;
}

if (!fs.existsSync(distDir)) {
  console.error(`[verify] Build directory not found: ${distDir}. Run npm run build first.`);
  process.exit(1);
}

// 1. Required files
const requiredFiles = [
  'index.html',
  '404.html',
  'sitemap.xml',
  'robots.txt',
  'ads.txt',
  '.nojekyll',
  'assets/favicon.svg',
  'assets/apple-touch-icon.png',
  'assets/og-cover.png',
  ...SITE_ROUTES.map((route) => distFileForRoute(route.path)),
];
if (settings.customDomain) requiredFiles.push('CNAME');
for (const file of requiredFiles) {
  check(fs.existsSync(path.join(distDir, file)), `Missing required output file: ${file}`);
}

const pageRoutes = [...SITE_ROUTES.map((route) => route.path), '/404.html'];
const htmlByRoute = new Map();
for (const route of pageRoutes) {
  const file = distFileForRoute(route);
  if (fs.existsSync(path.join(distDir, file))) htmlByRoute.set(route, read(file));
}

// 2. Page-level checks
const titles = new Map();
const descriptions = new Map();
for (const [route, html] of htmlByRoute.entries()) {
  const label = route;
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  check(Boolean(title), `${label}: missing title`);
  check(Boolean(description), `${label}: missing meta description`);
  if (title) {
    check(!titles.has(title), `${label}: duplicate title with ${titles.get(title)}`);
    titles.set(title, label);
  }
  if (description) {
    check(!descriptions.has(description), `${label}: duplicate meta description with ${descriptions.get(description)}`);
    descriptions.set(description, label);
  }
  check((html.match(/<h1[\s>]/g) || []).length === 1, `${label}: expected exactly one H1`);
  check(html.includes('data-base="' + settings.basePath + '"'), `${label}: missing base path on body`);
  check(html.includes('class="skip-link"'), `${label}: missing skip link`);
  check(html.includes('aria-label="Primary navigation"'), `${label}: missing primary navigation`);
  check(html.includes('class="site-footer"'), `${label}: missing footer`);
  check(!/undefined|\[object Object\]|\{\{[a-zA-Z]+\}\}/.test(html), `${label}: contains unrendered template values`);

  const expectedCanonical = absoluteUrl(settings, route);
  if (route === '/404.html') {
    check(!html.includes('rel="canonical"'), '404.html: must not declare a canonical URL');
    check(html.includes('content="noindex, follow"'), '404.html: must be noindex');
  } else {
    check(html.includes(`<link rel="canonical" href="${expectedCanonical}" />`), `${label}: canonical URL mismatch (expected ${expectedCanonical})`);
    check(html.includes('property="og:title"'), `${label}: missing Open Graph title`);
    check(html.includes('property="og:image"'), `${label}: missing Open Graph image`);
    check(html.includes('name="twitter:card"'), `${label}: missing Twitter card`);
    check(html.includes('application/ld+json'), `${label}: missing JSON-LD`);
  }

  // JSON-LD must be valid JSON.
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(match[1]);
    } catch {
      errors.push(`${label}: invalid JSON-LD block`);
    }
  }

  // Internal links and assets must resolve inside dist and respect the base path.
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (!ref.startsWith('/') || ref.startsWith('//')) continue;
    check(ref.startsWith(settings.basePath), `${label}: root-relative URL bypasses base path: ${ref}`);
    const clean = ref.split('#')[0].split('?')[0];
    const relative = clean.slice(settings.basePath.length);
    if (!relative) {
      check(fs.existsSync(path.join(distDir, 'index.html')), `${label}: base path does not resolve to index.html`);
      continue;
    }
    let target;
    if (relative.endsWith('/')) target = path.join(distDir, relative, 'index.html');
    else target = path.join(distDir, relative);
    check(fs.existsSync(target), `${label}: broken internal reference ${ref}`);
  }

  // Ad slots follow configuration and page eligibility.
  const slotMatches = [...html.matchAll(/data-ad-slot="([^"]+)"/g)].map((m) => m[1]);
  const pageType = html.match(/data-ad-page="([^"]+)"/)?.[1] || '';
  const eligible = settings.adsense.pageEligibility?.[pageType] !== false;
  const adsActive = settings.adsense.enabled && settings.adsense.publisherId;
  const headHtml = html.split('</head>')[0] || '';
  if (!eligible) {
    check(slotMatches.length === 0, `${label}: ineligible page contains ad slots`);
    check(!html.includes('adsbygoogle.js'), `${label}: ineligible page must not load the AdSense script`);
  }
  if (!adsActive) {
    check(slotMatches.length === 0, `${label}: ad slots present while advertising is disabled`);
    check(!html.includes('ad-slot--placeholder'), `${label}: placeholder ad markup present in production with ads disabled`);
    check(!html.includes('adsbygoogle.js'), `${label}: AdSense script present while advertising is disabled`);
  } else if (eligible) {
    check(slotMatches.length > 0, `${label}: eligible page has no ad slots while advertising is enabled`);
    const adsenseTag = `<script async id="studenttools-adsense-script" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(settings.adsense.publisherId)}" crossorigin="anonymous"></script>`;
    check(headHtml.includes(adsenseTag), `${label}: missing the AdSense script tag in the page head`);
    const configured = slotMatches.filter((key) => Boolean(settings.adsense.slots[key]));
    if (configured.length === 0) {
      warnings.push(`${label}: advertising is enabled but no manual slot ID is configured for this page; manual slots stay hidden and AdSense Auto ads handles eligible pages.`);
    }
    const unconfigured = slotMatches.filter((key) => !settings.adsense.slots[key]);
    if (unconfigured.length > 0) {
      warnings.push(`${label}: slot(s) without a configured ID stay hidden: ${unconfigured.join(', ')}`);
    }
    check(!html.includes('ad-slot--placeholder'), `${label}: development placeholder class present in production`);
  }
}

// 3. Tool pages include their page-specific JS entry and required containers.
const toolExpectations = {
  '/gpa-calculator/': 'id="gpa-app"',
  '/final-grade-calculator/': 'id="final-grade-app"',
  '/apa-citation-generator/': 'id="apa-app"',
  '/word-counter/': 'id="word-counter-app"',
  '/study-schedule-generator/': 'id="study-app"',
};
for (const [route, marker] of Object.entries(toolExpectations)) {
  const html = htmlByRoute.get(route) || '';
  check(html.includes(marker), `${route}: missing tool container ${marker}`);
  check(html.includes('<noscript>'), `${route}: missing noscript fallback`);
  check(/type="module"[^>]+src="[^"]*assets\/[^"]+\.js"/.test(html), `${route}: missing hashed module script`);
}
check((htmlByRoute.get('/apa-citation-generator/') || '').includes('id="print-bibliography"'), 'APA page: missing print section');
check((htmlByRoute.get('/study-schedule-generator/') || '').includes('id="print-schedule"'), 'Study page: missing print section');

// 4. Sitemap and robots.txt
if (fs.existsSync(path.join(distDir, 'sitemap.xml'))) {
  const sitemap = read('sitemap.xml');
  for (const route of SITE_ROUTES) {
    const loc = absoluteUrl(settings, route.path);
    check(sitemap.includes(`<loc>${loc}</loc>`), `sitemap.xml: missing ${loc}`);
  }
  check(!sitemap.includes('404'), 'sitemap.xml: must not contain the 404 page');
  const urlCount = (sitemap.match(/<url>/g) || []).length;
  check(urlCount === SITE_ROUTES.length, `sitemap.xml: expected ${SITE_ROUTES.length} URLs, found ${urlCount}`);
  for (const loc of [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])) {
    check(loc.startsWith(`${settings.siteUrl}${settings.basePath}`), `sitemap.xml: URL outside configured base: ${loc}`);
  }
}
if (fs.existsSync(path.join(distDir, 'robots.txt'))) {
  const robots = read('robots.txt');
  check(robots.includes(`Sitemap: ${absoluteUrl(settings, '/sitemap.xml')}`), 'robots.txt: sitemap URL mismatch');
  check(robots.includes('User-agent: *'), 'robots.txt: missing User-agent');
}
if (fs.existsSync(path.join(distDir, 'ads.txt'))) {
  const ads = read('ads.txt');
  if (settings.adsense.publisherId) {
    const pub = settings.adsense.publisherId.replace(/^ca-/, '');
    check(ads.includes(`google.com, ${pub}, DIRECT, f08c47fec0942fa0`), 'ads.txt: missing official Google record for configured publisher');
  } else {
    check(ads.startsWith('# StudentTools Hub'), 'ads.txt: missing explanatory placeholder comment');
  }
}
if (settings.customDomain && fs.existsSync(path.join(distDir, 'CNAME'))) {
  check(read('CNAME').trim() === settings.customDomain, 'CNAME: does not match configured custom domain');
}

// 5. Report
if (settings.siteUrl === 'https://studenttools-hub.example') {
  warnings.push('SITE_URL/productionUrl is still the placeholder origin. Set it before publishing so canonical URLs and the sitemap point to your real domain.');
}
if (settings.adsense.enabled && !settings.adsense.publisherId) warnings.push('Advertising is enabled but no publisher ID is configured.');
if (settings.analytics.enabled && !settings.analytics.measurementId) warnings.push('Analytics is enabled but no measurement ID is configured.');

console.log(`[verify] Directory: ${path.relative(rootDir, distDir) || '.'}`);
console.log(`[verify] Base path: ${settings.basePath}`);
console.log(`[verify] Site URL: ${settings.siteUrl}`);
console.log(`[verify] Pages checked: ${htmlByRoute.size}`);
console.log(`[verify] Advertising: ${settings.adsense.enabled && settings.adsense.publisherId ? 'enabled' : 'disabled'} | Analytics: ${settings.analytics.enabled && settings.analytics.measurementId ? 'enabled' : 'disabled'}`);
for (const warning of warnings) console.warn(`[verify] WARNING: ${warning}`);
if (errors.length > 0) {
  console.error(`[verify] FAILED with ${errors.length} issue${errors.length === 1 ? '' : 's'}:`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log('[verify] All checks passed.');
