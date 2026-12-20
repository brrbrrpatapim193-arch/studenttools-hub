#!/usr/bin/env node
/**
 * Optional browser smoke test for the production build.
 * Starts `vite preview`, drives the five tools in headless Chrome/Chromium,
 * and shuts the server down. Requires `npm run build` first.
 *
 * Set CHROME_PATH to choose a browser executable. On machines without a
 * supported browser, the script exits with a skip message instead of failing.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distIndex = path.join(rootDir, 'dist', 'index.html');
if (!fs.existsSync(distIndex)) {
  console.error('dist/index.html not found. Run `npm run build` before `npm run test:e2e`.');
  process.exit(1);
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  return candidates.find((candidate) => fs.existsSync(candidate)) || null;
}

const executablePath = findBrowser();
if (!executablePath) {
  console.log('[e2e] No Chrome or Chromium executable found. Skipping browser smoke test (set CHROME_PATH to run it).');
  process.exit(0);
}

let chromium;
try {
  ({ chromium } = await import('playwright-core'));
} catch {
  console.log('[e2e] playwright-core is not installed. Run `npm install` first. Skipping browser smoke test.');
  process.exit(0);
}

const port = Number(process.env.E2E_PORT || 4179);
const base = (process.env.E2E_BASE_URL || `http://127.0.0.1:${port}`).replace(/\/$/, '');
const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');

function startPreview() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
      cwd: rootDir,
      env: { ...process.env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const timer = setTimeout(() => reject(new Error(`Preview server did not start in time.\n${output}`)), 15000);
    const onData = (chunk) => {
      output += chunk.toString();
      if (/Local:|http:\/\//i.test(output)) {
        clearTimeout(timer);
        resolve(child);
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('exit', (code) => {
      if (code && code !== 0) {
        clearTimeout(timer);
        reject(new Error(`Preview server exited with code ${code}.\n${output}`));
      }
    });
  });
}

async function waitForServer(url) {
  for (let i = 0; i < 40; i += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Keep polling briefly while the preview server binds its port.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Preview server at ${url} did not respond.`);
}

const server = await startPreview();
let browser;
let failed = false;
try {
  await waitForServer(`${base}/`);
  browser = await chromium.launch({ executablePath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  page.on('dialog', (dialog) => dialog.accept());
  const log = (name) => console.log(`OK ${name}`);

  // Home: search, theme, navigation
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('h1').count(), 1);
  await page.fill('[data-tool-search-input]', 'apa');
  assert.equal(await page.locator('[data-tool-search-list] li').count(), 1);
  assert.match(await page.locator('[data-tools-count]').textContent(), /Showing 1 of 5/);
  await page.locator('[data-tool-search-input]').press('Enter');
  await page.waitForURL('**/apa-citation-generator/');
  log('home search finds and opens the APA Citation Generator');

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.click('[data-theme-toggle]');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  await page.click('[data-theme-toggle]');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme || 'light'), 'light');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('[data-nav-toggle]');
  assert.equal(await page.locator('[data-mobile-nav]').isVisible(), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('[data-mobile-nav]').isVisible(), false);
  await page.setViewportSize({ width: 1440, height: 1000 });
  log('theme toggle and mobile navigation');

  // GPA Calculator
  await page.goto(`${base}/gpa-calculator/`, { waitUntil: 'networkidle' });
  await page.click('[data-action="example"]');
  assert.equal(await page.locator('[data-gpa-value]').textContent(), '3.43');
  await page.click('[data-mode="cumulative"]');
  await page.fill('[data-field="previousGpa"]', '3.2');
  await page.fill('[data-field="previousCredits"]', '60');
  assert.match(await page.locator('.cumulative-card__value').textContent(), /^3\.22$/);
  await page.click('[data-action="save"]');
  await page.click('[data-action="reset"]');
  await page.click('[data-action="load"]');
  assert.equal(await page.locator('[data-gpa-value]').textContent(), '3.43');
  await page.click('[data-action="clear-saved"]');
  assert.equal(await page.evaluate(() => localStorage.getItem('studenttools-hub:gpa-calculator:v1')), null);
  log('GPA calculator example, cumulative GPA, save/load/clear');

  // Final Grade Calculator
  await page.goto(`${base}/final-grade-calculator/`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('[data-result="final"] .fg-score').textContent(), '96.67%');
  assert.match(await page.locator('[data-result="final"]').textContent(), /13\.33%/);
  await page.fill('#fg-desired', '95');
  assert.match(await page.locator('[data-result="final"] .fg-score').textContent(), /130\.00%/);
  await page.click('#fg-tab-weighted');
  assert.match(await page.locator('[data-result="weighted"]').textContent(), /84\.15%/);
  assert.match(await page.locator('[data-result="weighted"]').textContent(), /86\.57%/);
  await page.click('#fg-tab-points');
  assert.match(await page.locator('[data-result="points"] .fg-score').textContent(), /170\.00 pts/);
  log('final exam, weighted assignment, and points-based calculators');

  // APA Citation Generator
  await page.goto(`${base}/apa-citation-generator/`, { waitUntil: 'networkidle' });
  assert.match(await page.locator('[data-reference-box]').textContent(), /Price, D\. \(2018, March 23\)\./);
  await page.click('[data-action="add-to-bib"]');
  await page.click('[data-source-type="book"]');
  await page.click('[data-action="load-example"]');
  assert.match(await page.locator('[data-reference-box]').textContent(), /Jackson, L\. M\. \(2019\)\./);
  await page.click('[data-action="add-to-bib"]');
  await page.click('[data-source-type="journal"]');
  await page.click('[data-action="load-example"]');
  assert.match(await page.locator('[data-reference-box]').textContent(), /161\u2013180\. https:\/\/doi\.org\/10\.1002\/mar\.20105/);
  await page.click('[data-action="add-to-bib"]');
  assert.match(await page.locator('[data-bib-count]').textContent(), /3 references/);
  const bibRefs = await page.locator('.bib-item__ref').allTextContents();
  assert.match(bibRefs[0], /^Drollinger/);
  assert.match(bibRefs[1], /^Jackson/);
  assert.match(bibRefs[2], /^Price/);
  await page.locator('.bib-item').first().locator('[data-action="edit-bib"]').click();
  await page.fill('#apa-year', '2007');
  await page.click('[data-action="add-to-bib"]');
  assert.match(await page.locator('.bib-item__ref').first().textContent(), /\(2007\)\./);
  await page.click('[data-action="save-bib"]');
  await page.click('[data-action="clear-bib"]');
  await page.click('[data-action="load-bib"]');
  assert.match(await page.locator('[data-bib-count]').textContent(), /3 references/);
  await page.click('[data-action="clear-saved-bib"]');
  log('APA generator: examples, in-text citations, bibliography sort/edit/save/load');

  // Word Counter
  await page.goto(`${base}/word-counter/`, { waitUntil: 'networkidle' });
  await page.fill('[data-wc-text]', 'Hello world. This is a test.\n\nSecond paragraph here.');
  assert.equal(await page.locator('[data-stat="words"]').textContent(), '9');
  assert.equal(await page.locator('[data-stat="sentences"]').textContent(), '3');
  assert.equal(await page.locator('[data-stat="paragraphs"]').textContent(), '2');
  await page.click('[data-goal="500"]');
  assert.match(await page.locator('[data-goal-remaining]').textContent(), /491 words remaining/);
  await page.fill('[data-wc-text]', '  Hello    world  \n\n\n\nSecond   line.  ');
  await page.click('[data-action="clean"]');
  assert.equal(await page.locator('[data-wc-text]').inputValue(), 'Hello world\n\nSecond line.');
  await page.click('[data-action="save-draft"]');
  await page.click('[data-action="clear"]');
  await page.click('[data-action="load-draft"]');
  assert.equal(await page.locator('[data-wc-text]').inputValue(), 'Hello world\n\nSecond line.');
  await page.click('[data-action="delete-draft"]');
  const [txtDownload] = await Promise.all([page.waitForEvent('download'), page.click('[data-action="download"]')]);
  assert.equal(txtDownload.suggestedFilename(), 'word-counter-text.txt');
  log('word counter: live stats, goal, clean text, explicit draft, TXT download');

  // Study Schedule Generator
  await page.goto(`${base}/study-schedule-generator/`, { waitUntil: 'networkidle' });
  const sessionCount = await page.locator('.session-card').count();
  assert.ok(sessionCount > 5);
  assert.match(await page.locator('.schedule-head').textContent(), /Sample student/);
  await page.click('[data-action="set-view"][data-view="weekly"]');
  assert.ok((await page.locator('.week-group').count()) > 0);
  await page.click('[data-action="set-view"][data-view="daily"]');
  await page.locator('.session-card [data-action="toggle-session"]').first().check();
  assert.match(await page.locator('.schedule-progress-card__top').textContent(), /1 of 21 sessions complete/);
  await page.click('[data-action="add-session"]');
  await page.locator('[data-session-form] button[type="submit"]').click();
  assert.match(await page.locator('[data-dialog-errors]').textContent(), /overlaps with/);
  const biologyDeadline = await page.locator('.subject-row').nth(1).locator('[data-subject-field="deadline"]').inputValue();
  const [y, m, d] = biologyDeadline.split('-').map(Number);
  const freeDay = new Date(y, m - 1, d - 1);
  const freeDate = `${freeDay.getFullYear()}-${String(freeDay.getMonth() + 1).padStart(2, '0')}-${String(freeDay.getDate()).padStart(2, '0')}`;
  await page.selectOption('#sd-subject', { index: 1 });
  await page.fill('#sd-date', freeDate);
  await page.fill('#sd-start', '09:00');
  await page.fill('#sd-duration', '30');
  await page.locator('[data-session-form] button[type="submit"]').click();
  await page.waitForTimeout(150);
  assert.equal(await page.locator('.session-card').count(), sessionCount + 1);
  await page.locator('.session-card').filter({ hasText: '9:00 AM \u2013 9:30 AM' }).first().locator('[data-action="edit-session"]').click();
  await page.fill('#sd-duration', '40');
  await page.locator('[data-session-form] button[type="submit"]').click();
  await page.waitForTimeout(150);
  assert.equal(await page.locator('.session-card').filter({ hasText: '9:00 AM \u2013 9:40 AM' }).count(), 1);
  await page.locator('.session-card').filter({ hasText: '9:00 AM \u2013 9:40 AM' }).first().locator('[data-action="remove-session"]').click();
  await page.waitForTimeout(150);
  assert.equal(await page.locator('.session-card').count(), sessionCount);
  const [icsDownload] = await Promise.all([page.waitForEvent('download'), page.click('[data-action="download-ics"]')]);
  assert.equal(icsDownload.suggestedFilename(), 'study-schedule.ics');
  const ics = fs.readFileSync(await icsDownload.path(), 'utf8');
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /BEGIN:VEVENT/);
  await page.click('[data-action="save-schedule"]');
  await page.reload({ waitUntil: 'networkidle' });
  await page.click('[data-action="load-schedule"]');
  assert.match(await page.locator('.schedule-progress-card__top').textContent(), /1 of 21 sessions complete/);
  await page.click('[data-action="clear-saved-schedule"]');
  assert.equal(await page.evaluate(() => localStorage.getItem('studenttools-hub:study-schedule:v1')), null);
  log('study schedule: sample, views, completion, overlap validation, edit/remove, ICS, save/load');

  // Contact and 404
  await page.goto(`${base}/contact/`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('form').count(), 0);
  await page.goto(`${base}/404.html`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('h1').textContent(), 'Page not found');
  log('contact page has no fake form and 404 page renders');

  assert.deepEqual(errors, [], `Browser errors: ${errors.join('; ')}`);
  console.log('All browser smoke checks passed.');
} catch (error) {
  failed = true;
  console.error('E2E smoke test failed:', error);
} finally {
  if (browser) await browser.close().catch(() => {});
  server.kill();
}
process.exit(failed ? 1 : 0);
