// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { initNavigation } from '../src/components/header/nav.js';
import { initTheme, THEME_KEY } from '../src/components/theme.js';
import { initConsentAndAds, CONSENT_KEY } from '../src/components/ads.js';
import { initGpaCalculator, GPA_STORAGE_KEY } from '../src/tools/gpa-calculator/ui.js';
import { initFinalGradeCalculator } from '../src/tools/final-grade-calculator/ui.js';
import { initWordCounter, WORD_COUNTER_DRAFT_KEY } from '../src/tools/word-counter/ui.js';
import { initApaCitationGenerator, APA_BIBLIOGRAPHY_KEY } from '../src/tools/apa-citation-generator/ui.js';
import { initStudyScheduleGenerator, STUDY_SCHEDULE_KEY } from '../src/tools/study-schedule-generator/ui.js';

function headerMarkup() {
  return `
    <header class="site-header" data-header>
      <button type="button" data-theme-toggle aria-label="Switch to dark mode">Theme</button>
      <ul class="nav-list">
        <li class="nav-dropdown">
          <button type="button" class="nav-link nav-toggle" aria-expanded="false" aria-controls="menu-a">Grade Tools</button>
          <ul class="dropdown" id="menu-a"><li><a href="#gpa">GPA Calculator</a></li><li><a href="#final">Final Grade Calculator</a></li></ul>
        </li>
      </ul>
      <button type="button" data-nav-toggle aria-expanded="false" aria-label="Open menu">Menu</button>
      <nav id="mobile-nav" data-mobile-nav hidden><a href="#gpa">GPA Calculator</a><a href="#home">Home</a></nav>
    </header>`;
}

beforeEach(() => {
  document.body.innerHTML = '';
  document.head.innerHTML = '';
  document.body.removeAttribute('data-ad-page');
  document.documentElement.removeAttribute('data-theme');
  window.localStorage.clear();
  delete window.adsbygoogle;
});

describe('Navigation and theme', () => {
  it('opens and closes desktop dropdowns with mouse and keyboard', () => {
    document.body.innerHTML = headerMarkup();
    initNavigation();
    const dropdown = document.querySelector('.nav-dropdown');
    const button = dropdown.querySelector('.nav-toggle');
    button.click();
    expect(dropdown.classList.contains('is-open')).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(dropdown.classList.contains('is-open')).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(dropdown.classList.contains('is-open')).toBe(true);
    expect(document.activeElement).toBe(dropdown.querySelector('.dropdown a'));
  });

  it('toggles the mobile navigation menu and closes it with Escape', () => {
    document.body.innerHTML = headerMarkup();
    initNavigation();
    const toggle = document.querySelector('[data-nav-toggle]');
    const mobileNav = document.querySelector('[data-mobile-nav]');
    expect(mobileNav.hidden).toBe(true);
    toggle.click();
    expect(mobileNav.hidden).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Close menu');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(mobileNav.hidden).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
    // Clicking a mobile link also closes the menu.
    toggle.click();
    mobileNav.querySelector('a').click();
    expect(mobileNav.hidden).toBe(true);
  });

  it('toggles light and dark mode and stores the choice in local storage', () => {
    document.body.innerHTML = headerMarkup();
    initTheme();
    const toggle = document.querySelector('[data-theme-toggle]');
    expect(document.documentElement.dataset.theme).toBeUndefined();
    toggle.click();
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(toggle.getAttribute('aria-label')).toBe('Switch to light mode');
    toggle.click();
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(window.localStorage.getItem(THEME_KEY)).toBe('light');
  });
});

describe('Advertising placeholders in development', () => {
  it('shows subtle placeholders for eligible pages and hides them on ineligible pages', () => {
    document.body.dataset.adPage = 'home';
    document.body.innerHTML = `
      <aside class="ad-slot" data-ad-slot="home-top" hidden><div data-ad-frame hidden><div data-ad-placeholder hidden>Ad space</div></div></aside>
      <aside class="ad-slot" data-ad-slot="second" hidden><div data-ad-frame hidden><div data-ad-placeholder hidden>Ad space</div></div></aside>`;
    initConsentAndAds();
    const slots = document.querySelectorAll('[data-ad-slot]');
    expect(slots[0].hidden).toBe(false);
    expect(slots[0].classList.contains('ad-slot--placeholder')).toBe(true);
    expect(slots[0].querySelector('[data-ad-placeholder]').hidden).toBe(false);
    // No AdSense script is injected in development.
    expect(document.querySelector('script[src*="adsbygoogle"]')).toBeNull();
  });
});

describe('Consent-gated AdSense loading in production', () => {
  const publisherId = 'ca-pub-2574383969944856';
  const scriptUrl = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + publisherId;

  function adsConfig(overrides = {}) {
    return {
      basePath: '/',
      siteName: 'StudentTools Hub',
      adsense: {
        enabled: true,
        publisherId,
        requireConsent: true,
        slots: {},
        pageEligibility: {
          home: true,
          tool: true,
          guide: true,
          'guides-index': true,
          about: false,
          contact: false,
          legal: false,
          'not-found': false,
        },
        ...overrides,
      },
      analytics: { enabled: false, measurementId: '', requireConsent: true },
    };
  }

  it('loads the AdSense script for Auto ads only after consent on eligible pages', () => {
    document.body.dataset.adPage = 'home';
    document.body.innerHTML = '<aside class="ad-slot" data-ad-slot="home-top" hidden><div data-ad-frame hidden></div></aside>';
    initConsentAndAds({ config: adsConfig(), isDev: false });

    // Before a choice: banner shown, no AdSense script, manual slots stay hidden.
    expect(document.getElementById('consent-banner')).toBeTruthy();
    expect(document.querySelector('script[src*="adsbygoogle"]')).toBeNull();
    expect(document.querySelector('[data-ad-slot]').hidden).toBe(true);

    document.querySelector('[data-consent="granted"]').click();
    const script = document.getElementById('studenttools-adsense-script');
    expect(script).toBeTruthy();
    expect(script.getAttribute('src')).toBe(scriptUrl);
    expect(script.getAttribute('crossorigin')).toBe('anonymous');
    expect(document.getElementById('consent-banner')).toBeNull();
    // Auto ads needs no manual slot: the empty manual slot stays hidden.
    expect(document.querySelector('[data-ad-slot]').hidden).toBe(true);
    expect(window.localStorage.getItem(CONSENT_KEY)).toBe('granted');
  });

  it('keeps the AdSense script off when the visitor declines', () => {
    document.body.dataset.adPage = 'tool';
    initConsentAndAds({ config: adsConfig(), isDev: false });
    document.querySelector('[data-consent="denied"]').click();
    expect(document.querySelector('script[src*="adsbygoogle"]')).toBeNull();
    expect(window.localStorage.getItem(CONSENT_KEY)).toBe('denied');
  });

  it('never loads Auto ads on ineligible pages such as legal or contact pages', () => {
    document.body.dataset.adPage = 'legal';
    initConsentAndAds({ config: adsConfig(), isDev: false });
    document.querySelector('[data-consent="granted"]').click();
    expect(document.querySelector('script[src*="adsbygoogle"]')).toBeNull();
  });

  it('fills configured manual ad units in their slots instead of using Auto ads', () => {
    document.body.dataset.adPage = 'home';
    document.body.innerHTML =
      '<aside class="ad-slot" data-ad-slot="home-top" hidden><div class="ad-slot__frame" data-ad-frame hidden></div></aside>' +
      '<aside class="ad-slot" data-ad-slot="home-middle" hidden><div class="ad-slot__frame" data-ad-frame hidden></div></aside>';
    initConsentAndAds({ config: adsConfig({ slots: { 'home-top': '1112223334' } }), isDev: false });
    document.querySelector('[data-consent="granted"]').click();

    const units = document.querySelectorAll('ins.adsbygoogle');
    expect(units).toHaveLength(1);
    expect(units[0].getAttribute('data-ad-client')).toBe(publisherId);
    expect(units[0].getAttribute('data-ad-slot')).toBe('1112223334');
    expect(document.querySelector('[data-ad-slot="home-top"]').hidden).toBe(false);
    expect(document.querySelector('[data-ad-slot="home-middle"]').hidden).toBe(true);
    expect(document.querySelector('script[src*="adsbygoogle"]')).toBeTruthy();
  });

  it('reuses the AdSense script tag already present in the page head without injecting a duplicate', async () => {
    document.body.dataset.adPage = 'home';
    document.body.innerHTML = '<aside class="ad-slot" data-ad-slot="home-top" hidden><div class="ad-slot__frame" data-ad-frame hidden></div></aside>';
    const headScript = document.createElement('script');
    headScript.id = 'studenttools-adsense-script';
    headScript.async = true;
    headScript.src = scriptUrl;
    headScript.setAttribute('crossorigin', 'anonymous');
    document.head.appendChild(headScript);
    window.adsbygoogle = [];

    initConsentAndAds({ config: adsConfig({ slots: { 'home-top': '1112223334' } }), isDev: false });
    document.querySelector('[data-consent="granted"]').click();
    await Promise.resolve();
    await Promise.resolve();

    expect(document.querySelectorAll('script[src*="adsbygoogle"]')).toHaveLength(1);
    expect(document.querySelectorAll('ins.adsbygoogle')).toHaveLength(1);
    expect(window.adsbygoogle).toHaveLength(1);
  });

  it('loads Auto ads immediately when consent is not required', () => {
    document.body.dataset.adPage = 'guide';
    initConsentAndAds({ config: adsConfig({ requireConsent: false }), isDev: false });
    expect(document.getElementById('consent-banner')).toBeNull();
    expect(document.querySelector('script[src*="adsbygoogle"]')).toBeTruthy();
  });
});

describe('GPA Calculator UI', () => {
  it('loads the example (3.43), saves, resets, loads, and clears local storage', () => {
    document.body.innerHTML = '<div id="gpa-app"></div>';
    const app = initGpaCalculator();
    expect(app).toBeTruthy();
    document.querySelector('[data-action="example"]').click();
    expect(document.querySelector('[data-gpa-value]').textContent).toBe('3.43');
    expect(document.querySelector('[data-result-region]').textContent).toContain('24.00');

    document.querySelector('[data-action="save"]').click();
    expect(window.localStorage.getItem(GPA_STORAGE_KEY)).toBeTruthy();
    document.querySelector('[data-action="reset"]').click();
    expect(document.querySelector('[data-gpa-value]')).toBeNull();
    document.querySelector('[data-action="load"]').click();
    expect(document.querySelector('[data-gpa-value]').textContent).toBe('3.43');
    document.querySelector('[data-action="clear-saved"]').click();
    expect(window.localStorage.getItem(GPA_STORAGE_KEY)).toBeNull();
  });

  it('shows accessible validation errors for missing data', () => {
    document.body.innerHTML = '<div id="gpa-app"></div>';
    initGpaCalculator();
    document.querySelector('[data-action="calculate"]').click();
    const alert = document.querySelector('[data-errors] .alert--danger');
    expect(alert).toBeTruthy();
    expect(alert.textContent).toMatch(/credit hours/i);
  });
});

describe('Final Grade Calculator UI', () => {
  it('shows the example result and switches accessible tabs', () => {
    document.body.innerHTML = '<div id="final-grade-app"></div>';
    initFinalGradeCalculator();
    expect(document.querySelector('[data-result="final"] .fg-score').textContent).toBe('96.67%');
    const weightedTab = document.querySelector('#fg-tab-weighted');
    weightedTab.click();
    expect(weightedTab.getAttribute('aria-selected')).toBe('true');
    expect(document.querySelector('#fg-panel-weighted').hidden).toBe(false);
    expect(document.querySelector('#fg-panel-final').hidden).toBe(true);
    expect(document.querySelector('[data-result="weighted"]').textContent).toContain('84.15%');
    document.querySelector('#fg-tab-points').click();
    expect(document.querySelector('[data-result="points"]').textContent).toContain('170.00');
  });
});

describe('Word Counter UI', () => {
  it('updates live statistics, tracks goals, and saves/loads/deletes a draft explicitly', () => {
    document.body.innerHTML = '<div id="word-counter-app"></div>';
    initWordCounter();
    const textarea = document.querySelector('[data-wc-text]');
    textarea.value = 'Hello world. This is a test.\n\nSecond paragraph here.';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    expect(document.querySelector('[data-stat="words"]').textContent).toBe('9');
    expect(document.querySelector('[data-stat="sentences"]').textContent).toBe('3');
    expect(document.querySelector('[data-stat="paragraphs"]').textContent).toBe('2');
    // No automatic saving.
    expect(window.localStorage.getItem(WORD_COUNTER_DRAFT_KEY)).toBeNull();

    document.querySelector('[data-goal="500"]').click();
    expect(document.querySelector('[data-goal-remaining]').textContent).toContain('491 words remaining');
    expect(document.querySelector('[data-goal-bar]').getAttribute('aria-valuenow')).toBe('2');

    document.querySelector('[data-goal-input]').value = '5';
    document.querySelector('[data-goal-input]').dispatchEvent(new Event('input', { bubbles: true }));
    expect(document.querySelector('[data-goal-percent]').textContent).toBe('180%');
    expect(document.querySelector('[data-goal-remaining]').textContent).toContain('4 words over target');

    document.querySelector('[data-action="save-draft"]').click();
    expect(window.localStorage.getItem(WORD_COUNTER_DRAFT_KEY)).toBeTruthy();
    textarea.value = '';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('[data-action="load-draft"]').click();
    expect(textarea.value).toContain('Hello world.');
    expect(document.querySelector('[data-stat="words"]').textContent).toBe('9');
    document.querySelector('[data-action="delete-draft"]').click();
    expect(window.localStorage.getItem(WORD_COUNTER_DRAFT_KEY)).toBeNull();
  });
});

describe('APA Citation Generator UI', () => {
  it('generates the example, adds references, sorts them, and saves/loads the bibliography', () => {
    document.body.innerHTML = '<div id="apa-app"></div><section id="print-bibliography"></section>';
    initApaCitationGenerator();
    expect(document.querySelector('[data-reference-box]').textContent).toContain('Price, D. (2018, March 23).');
    document.querySelector('[data-action="add-to-bib"]').click();
    document.querySelector('[data-source-type="book"]').click();
    document.querySelector('[data-action="load-example"]').click();
    expect(document.querySelector('[data-reference-box]').textContent).toContain('Jackson, L. M. (2019).');
    document.querySelector('[data-action="add-to-bib"]').click();
    document.querySelector('[data-source-type="journal"]').click();
    document.querySelector('[data-action="load-example"]').click();
    document.querySelector('[data-action="add-to-bib"]').click();

    const refs = Array.from(document.querySelectorAll('.bib-item__ref')).map((el) => el.textContent);
    expect(refs).toHaveLength(3);
    expect(refs[0]).toMatch(/^Drollinger/);
    expect(refs[1]).toMatch(/^Jackson/);
    expect(refs[2]).toMatch(/^Price/);

    document.querySelector('[data-action="save-bib"]').click();
    expect(window.localStorage.getItem(APA_BIBLIOGRAPHY_KEY)).toBeTruthy();
    document.querySelector('[data-action="remove-bib"]').click();
    expect(document.querySelectorAll('.bib-item')).toHaveLength(2);
    document.querySelector('[data-action="load-bib"]').click();
    expect(document.querySelectorAll('.bib-item')).toHaveLength(3);
    document.querySelector('[data-action="clear-saved-bib"]').click();
    expect(window.localStorage.getItem(APA_BIBLIOGRAPHY_KEY)).toBeNull();
  });
});

describe('Study Schedule Generator UI', () => {
  it('generates the sample schedule, switches views, and saves/loads a schedule locally', () => {
    document.body.innerHTML = '<div id="study-app"></div><section id="print-schedule"></section>';
    initStudyScheduleGenerator();
    expect(document.querySelectorAll('.session-card').length).toBeGreaterThan(5);
    expect(document.querySelector('.schedule-head').textContent).toContain('Sample student');
    document.querySelector('[data-action="set-view"][data-view="weekly"]').click();
    expect(document.querySelectorAll('.week-group').length).toBeGreaterThan(0);
    document.querySelector('[data-action="set-view"][data-view="daily"]').click();
    expect(document.querySelectorAll('.day-group').length).toBeGreaterThan(1);

    document.querySelector('[data-action="save-schedule"]').click();
    expect(window.localStorage.getItem(STUDY_SCHEDULE_KEY)).toBeTruthy();
    document.querySelector('[data-action="clear-saved-schedule"]').click();
    expect(window.localStorage.getItem(STUDY_SCHEDULE_KEY)).toBeNull();
  });
});
