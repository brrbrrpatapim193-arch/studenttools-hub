/**
 * Optional advertising and analytics loader with a first-party consent gate.
 *
 * - Development builds show subtle placeholders for eligible ad slots and never
 *   load AdSense or analytics.
 * - Production builds hide empty placeholders when advertising is disabled.
 * - When AdSense is enabled, only the official AdSense script and <ins> markup
 *   are used. Ads are hidden until consent is granted (when requireConsent is on).
 * - Manual placements: when `adsense.slots` has ad unit IDs, each configured
 *   slot is filled after consent.
 * - Auto ads: when no manual slot IDs are configured, the standard AdSense
 *   script is loaded after consent on eligible pages and AdSense places ads.
 */
import { siteConfig } from '../config.js';

export const CONSENT_KEY = 'studenttools-hub:consent';

const AD_SCRIPT_ID = 'studenttools-adsense-script';
const ANALYTICS_SCRIPT_ID = 'studenttools-analytics-script';

function readConsent() {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

function writeConsent(value) {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // If storage is blocked, consent lasts for this page view only.
  }
}

function hideAllSlots() {
  document.querySelectorAll('[data-ad-slot]').forEach((slot) => {
    slot.hidden = true;
    slot.setAttribute('aria-hidden', 'true');
  });
}

function getEligibleSlots(config) {
  const pageType = document.body?.dataset.adPage || '';
  const eligiblePages = config.adsense.pageEligibility || {};
  const slots = Array.from(document.querySelectorAll('[data-ad-slot]'));
  if (eligiblePages[pageType] === false) {
    slots.forEach((slot) => {
      slot.hidden = true;
    });
    return [];
  }
  return slots.filter((slot) => {
    const key = slot.dataset.adSlot;
    const hasSlotId = Boolean(config.adsense.slots && config.adsense.slots[key]);
    if (!hasSlotId) {
      slot.hidden = true;
      return false;
    }
    return true;
  });
}

function showPlaceholders(config) {
  const pageType = document.body?.dataset.adPage || '';
  const eligible = config.adsense.pageEligibility?.[pageType] !== false;
  document.querySelectorAll('[data-ad-slot]').forEach((slot) => {
    if (!eligible) {
      slot.hidden = true;
      return;
    }
    slot.hidden = false;
    slot.classList.add('ad-slot--placeholder');
    const placeholder = slot.querySelector('[data-ad-placeholder]');
    if (placeholder) placeholder.hidden = false;
    const frame = slot.querySelector('[data-ad-frame]');
    if (frame) frame.hidden = false;
  });
}

function loadScriptOnce(id, src, attributes = {}) {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(id);
    if (existing) {
      if (existing.dataset.loaded === 'true') resolve();
      else {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Script failed to load')), { once: true });
      }
      return;
    }
    const script = document.createElement('script');
    script.id = id;
    script.async = true;
    script.src = src;
    Object.entries(attributes).forEach(([name, value]) => script.setAttribute(name, value));
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true';
      resolve();
    });
    script.addEventListener('error', () => reject(new Error('Script failed to load')), { once: true });
    document.head.appendChild(script);
  });
}

function adsenseScriptUrl(config) {
  return `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(config.adsense.publisherId)}`;
}

function loadAdsenseScript(config) {
  // Production builds include the AdSense script tag in the page head on
  // eligible pages; reuse it when present and only inject it when missing.
  const existing = document.getElementById(AD_SCRIPT_ID);
  if (existing) {
    if (window.adsbygoogle) return Promise.resolve();
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Script failed to load')), { once: true });
      window.setTimeout(() => {
        if (window.adsbygoogle) resolve();
        else reject(new Error('Script did not load'));
      }, 4000);
    });
  }
  return loadScriptOnce(AD_SCRIPT_ID, adsenseScriptUrl(config), { crossorigin: 'anonymous' });
}

function hasManualSlotIds(config) {
  return Object.values(config.adsense.slots || {}).some((id) => String(id || '').trim() !== '');
}

function mountAutoAds(config) {
  const pageType = document.body?.dataset.adPage || '';
  if (config.adsense.pageEligibility?.[pageType] === false) return;
  // Auto ads: the AdSense script places ads itself; nothing is pushed manually.
  loadAdsenseScript(config).catch(() => {});
}

function mountAdSlots(config) {
  const eligible = getEligibleSlots(config);
  const pending = [];

  eligible.forEach((slot) => {
    slot.hidden = false;
    slot.classList.remove('ad-slot--placeholder');
    slot.removeAttribute('aria-hidden');
    const placeholder = slot.querySelector('[data-ad-placeholder]');
    if (placeholder) placeholder.hidden = true;
    const frame = slot.querySelector('[data-ad-frame]');
    if (!frame) return;
    frame.hidden = false;
    frame.replaceChildren();

    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.dataset.adClient = config.adsense.publisherId;
    ins.dataset.adSlot = config.adsense.slots[slot.dataset.adSlot];
    ins.dataset.adFormat = 'auto';
    ins.dataset.fullWidthResponsive = 'true';
    frame.appendChild(ins);
    pending.push(ins);
  });

  if (pending.length === 0) return 0;

  loadAdsenseScript(config)
    .then(() => {
      window.adsbygoogle = window.adsbygoogle || [];
      pending.forEach(() => {
        try {
          window.adsbygoogle.push({});
        } catch {
          // AdSense can reject a push if the slot was removed; nothing else to do.
        }
      });
    })
    .catch(() => {
      // Never show an empty ad frame if the AdSense script cannot load.
      eligible.forEach((slot) => {
        slot.hidden = true;
      });
    });
  return pending.length;
}

function loadAnalytics(config) {
  if (document.getElementById(ANALYTICS_SCRIPT_ID)) return;
  const id = encodeURIComponent(config.analytics.measurementId);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', config.analytics.measurementId, { anonymize_ip: true });
  loadScriptOnce(ANALYTICS_SCRIPT_ID, `https://www.googletagmanager.com/gtag/js?id=${id}`).catch(() => {});
}

function bannerCopy(config) {
  const ads = Boolean(config.adsense.enabled && config.adsense.publisherId);
  const analytics = Boolean(config.analytics.enabled && config.analytics.measurementId);
  if (ads && analytics) {
    return {
      title: 'Advertising and analytics choices',
      text: 'We use Google AdSense to show ads and Google Analytics to understand how the site is used. Your tool inputs and saved work are never sent. You can change this choice at any time.',
      allow: 'Allow ads and analytics',
      decline: 'Continue without optional cookies',
    };
  }
  if (analytics) {
    return {
      title: 'Analytics choice',
      text: 'We use Google Analytics to understand how the site is used. Your tool inputs and saved work are never sent. You can change this choice at any time.',
      allow: 'Allow analytics',
      decline: 'Continue without analytics',
    };
  }
  return {
    title: 'Advertising cookies',
    text: 'We use Google AdSense to show ads that support free tools. Your tool inputs and saved work are never sent to advertisers. You can change this choice at any time.',
    allow: 'Allow ads',
    decline: 'Continue without ads',
  };
}

function removeBanner() {
  const existing = document.getElementById('consent-banner');
  if (existing) existing.remove();
}

function showConsentBanner(config, onDecision) {
  removeBanner();
  const copy = bannerCopy(config);
  const banner = document.createElement('section');
  banner.id = 'consent-banner';
  banner.className = 'consent-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', copy.title);

  const privacyUrl = `${config.basePath || '/'}privacy-policy/`;
  banner.innerHTML = `
    <div class="consent-banner__body">
      <p class="consent-banner__title">${copy.title}</p>
      <p class="consent-banner__text">${copy.text} <a href="${privacyUrl}">Privacy Policy</a></p>
    </div>
    <div class="consent-banner__actions">
      <button type="button" class="btn btn--secondary btn--sm" data-consent="denied">${copy.decline}</button>
      <button type="button" class="btn btn--primary btn--sm" data-consent="granted">${copy.allow}</button>
    </div>
  `;
  banner.addEventListener('click', (event) => {
    const button = event.target.closest('[data-consent]');
    if (!button) return;
    const choice = button.dataset.consent === 'granted' ? 'granted' : 'denied';
    writeConsent(choice);
    removeBanner();
    onDecision(choice);
  });
  document.body.appendChild(banner);
  const firstButton = banner.querySelector('[data-consent="denied"]');
  if (firstButton) firstButton.focus({ preventScroll: true });
}

export function initConsentAndAds(options = {}) {
  const config = options.config || siteConfig;
  const isDev = options.isDev !== undefined ? Boolean(options.isDev) : Boolean(import.meta.env?.DEV);
  const adsConfigured = Boolean(config.adsense.enabled && config.adsense.publisherId);
  const analyticsConfigured = Boolean(config.analytics.enabled && config.analytics.measurementId);
  const manageButton = document.querySelector('[data-consent-manage]');

  if (isDev) {
    showPlaceholders(config);
    return;
  }

  if (!adsConfigured && !analyticsConfigured) {
    hideAllSlots();
    if (manageButton) manageButton.hidden = true;
    return;
  }

  // Remove ad slots that have no slot ID or sit on an ineligible page.
  getEligibleSlots(config);
  if (manageButton) manageButton.hidden = false;

  const requireConsent =
    (adsConfigured && config.adsense.requireConsent) || (analyticsConfigured && config.analytics.requireConsent);

  const applyChoice = (choice) => {
    if (choice === 'granted') {
      if (adsConfigured) {
        const mounted = mountAdSlots(config);
        // With no manual ad unit IDs configured, use AdSense Auto ads on
        // eligible pages by loading the standard AdSense script.
        if (mounted === 0 && !hasManualSlotIds(config)) mountAutoAds(config);
      }
      if (analyticsConfigured) loadAnalytics(config);
    } else {
      hideAllSlots();
    }
  };

  if (!requireConsent) {
    if (manageButton) manageButton.hidden = true;
    applyChoice('granted');
    return;
  }

  const saved = readConsent();
  if (saved) {
    applyChoice(saved);
  } else {
    hideAllSlots();
    showConsentBanner(config, applyChoice);
  }

  if (manageButton) {
    manageButton.addEventListener('click', () => {
      hideAllSlots();
      showConsentBanner(config, applyChoice);
    });
  }
}
