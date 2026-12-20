/**
 * Build-time configuration exposed to browser code through Vite's `define`.
 * Falls back to a safe, ads-disabled configuration in unit tests.
 */
const FALLBACK_CONFIG = {
  siteName: 'StudentTools Hub',
  basePath: '/',
  siteUrl: 'http://localhost:5173',
  adsense: {
    enabled: false,
    publisherId: '',
    requireConsent: true,
    slots: {},
    pageEligibility: {},
  },
  analytics: { enabled: false, measurementId: '', requireConsent: true },
};

export function getSiteConfig() {
  try {
    // eslint-disable-next-line no-undef
    if (typeof __SITE_CONFIG__ !== 'undefined') return __SITE_CONFIG__;
  } catch {
    // Ignore and use the fallback below.
  }
  return FALLBACK_CONFIG;
}

export const siteConfig = getSiteConfig();
