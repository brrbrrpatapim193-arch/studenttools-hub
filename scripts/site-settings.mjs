/**
 * Resolve owner settings from site.config.js plus optional environment
 * overrides. Used by the static page generator, Vite config, and build checks.
 */
import rawConfig from '../site.config.js';

const PLACEHOLDER_ORIGIN = 'https://studenttools-hub.example';
const DEV_ORIGIN = 'http://localhost:5173';

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/** Prefer a non-empty environment value, otherwise fall back to site.config.js. */
function pick(envValue, configValue) {
  return cleanString(envValue) !== '' ? envValue : configValue;
}

function normalizeBasePath(value) {
  let base = cleanString(value);
  if (!base) return '/';
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base.replace(/\/{2,}/g, '/');
}

function normalizeOrigin(value) {
  const raw = cleanString(value);
  if (!raw) return '';
  try {
    const parsed = new URL(raw.includes('://') ? raw : `https://${raw}`);
    return parsed.origin;
  } catch {
    return '';
  }
}

function normalizePublisherId(value) {
  const raw = cleanString(value);
  if (!raw) return '';
  if (raw.startsWith('ca-pub-')) return raw;
  if (raw.startsWith('pub-')) return `ca-${raw}`;
  return raw;
}

/**
 * @param {{ dev?: boolean, warn?: boolean }} options
 */
export function resolveSettings(options = {}) {
  const env = typeof process !== 'undefined' ? process.env : {};
  const dev = Boolean(options.dev);
  const warnings = [];

  const siteName = cleanString(pick(env.SITE_NAME, rawConfig.siteName)) || 'StudentTools Hub';
  const basePath = normalizeBasePath(pick(env.BASE_PATH, rawConfig.basePath));

  const envOrigin = normalizeOrigin(env.SITE_URL);
  const configOrigin = normalizeOrigin(rawConfig.productionUrl);
  let siteUrl = envOrigin || configOrigin;

  if (!siteUrl) {
    siteUrl = dev ? DEV_ORIGIN : PLACEHOLDER_ORIGIN;
    if (!dev) {
      warnings.push(
        'productionUrl is not configured. Canonical URLs, sitemap.xml, and robots.txt use the reserved placeholder ' +
          `${PLACEHOLDER_ORIGIN}. Set productionUrl in site.config.js or SITE_URL in CI before publishing.`
      );
    }
  }

  const contactEmail = cleanString(pick(env.CONTACT_EMAIL, rawConfig.contactEmail));
  const customDomain = cleanString(pick(env.CUSTOM_DOMAIN, rawConfig.customDomain)).replace(/^https?:\/\//i, '').replace(/\/.*$/, '');

  const adsenseRaw = rawConfig.adsense || {};
  const envAdsEnabled = cleanString(env.ADSENSE_ENABLED).toLowerCase();
  const adsEnabled =
    envAdsEnabled === 'true' || envAdsEnabled === '1'
      ? true
      : envAdsEnabled === 'false' || envAdsEnabled === '0'
        ? false
        : Boolean(adsenseRaw.enabled);
  const publisherId = normalizePublisherId(pick(env.ADSENSE_PUBLISHER_ID, adsenseRaw.publisherId));
  const siteVerification = cleanString(pick(env.ADSENSE_SITE_VERIFICATION, adsenseRaw.siteVerification));
  const slots = { ...(adsenseRaw.slots || {}) };
  for (const [key, value] of Object.entries(env)) {
    if (key.startsWith('ADSENSE_SLOT_') && cleanString(value) !== '') {
      const slotKey = key.slice('ADSENSE_SLOT_'.length).toLowerCase().replace(/_/g, '-');
      slots[slotKey] = cleanString(value);
    }
  }

  const analyticsRaw = rawConfig.analytics || {};
  const envAnalyticsEnabled = cleanString(env.ANALYTICS_ENABLED).toLowerCase();
  const analyticsEnabled =
    envAnalyticsEnabled === 'true' || envAnalyticsEnabled === '1'
      ? true
      : envAnalyticsEnabled === 'false' || envAnalyticsEnabled === '0'
        ? false
        : Boolean(analyticsRaw.enabled);
  const measurementId = cleanString(pick(env.ANALYTICS_MEASUREMENT_ID, analyticsRaw.measurementId));

  const settings = {
    dev,
    siteName,
    siteTagline: cleanString(rawConfig.siteTagline),
    siteDescription: cleanString(rawConfig.siteDescription),
    siteUrl,
    basePath,
    contactEmail,
    customDomain,
    adsense: {
      enabled: adsEnabled,
      publisherId,
      siteVerification,
      requireConsent: adsenseRaw.requireConsent !== false,
      slots: Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, cleanString(v)])),
      pageEligibility: { ...(adsenseRaw.pageEligibility || {}) },
    },
    analytics: {
      enabled: analyticsEnabled,
      measurementId,
      requireConsent: analyticsRaw.requireConsent !== false,
    },
    warnings,
  };

  if (adsEnabled && !publisherId) {
    warnings.push('AdSense is enabled but no publisherId is configured; ad slots stay hidden.');
  }
  if (analyticsEnabled && !measurementId) {
    warnings.push('Analytics is enabled but no measurementId is configured; analytics stays off.');
  }

  if (options.warn) {
    for (const warning of warnings) console.warn(`[StudentTools Hub] ${warning}`);
  }

  return settings;
}

/** Public settings embedded into the browser bundle (no secrets are present). */
export function toClientConfig(settings) {
  return {
    siteName: settings.siteName,
    basePath: settings.basePath,
    siteUrl: settings.siteUrl,
    adsense: {
      enabled: settings.adsense.enabled,
      publisherId: settings.adsense.publisherId,
      requireConsent: settings.adsense.requireConsent,
      slots: settings.adsense.slots,
      pageEligibility: settings.adsense.pageEligibility,
    },
    analytics: {
      enabled: settings.analytics.enabled,
      measurementId: settings.analytics.measurementId,
      requireConsent: settings.analytics.requireConsent,
    },
  };
}

/** Build an absolute URL from a route path (e.g. "/gpa-calculator/"). */
export function absoluteUrl(settings, routePath = '/') {
  const path = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return `${settings.siteUrl}${settings.basePath}${path.slice(1)}`;
}

/** Build a base-aware root-relative URL for links and public assets. */
export function publicUrl(settings, routePath = '/') {
  const path = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return `${settings.basePath}${path.slice(1)}`;
}

export { PLACEHOLDER_ORIGIN, DEV_ORIGIN };
