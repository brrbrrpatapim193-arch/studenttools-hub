import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import rawConfig from '../site.config.js';
import { resolveSettings, publicUrl, absoluteUrl, toClientConfig } from '../scripts/site-settings.mjs';
import { SITE_ROUTES, GUIDE_ROUTES } from '../scripts/site-routes.mjs';
import { buildSitemap, buildRobots, buildAdsTxt, buildSeoFiles } from '../scripts/seo-files.mjs';
import { renderDocument } from '../scripts/lib/layout.mjs';
import { homePage } from '../src/pages/home/index.js';
import { privacyPage } from '../src/pages/privacy-policy/index.js';
import { contactPage } from '../src/pages/contact/index.js';
import { notFoundPage } from '../src/pages/not-found/index.js';
import { GUIDES } from '../src/content/guides.js';
import { TOOLS } from '../src/content/tools.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENV_KEYS = ['SITE_NAME', 'SITE_URL', 'BASE_PATH', 'CONTACT_EMAIL', 'CUSTOM_DOMAIN', 'ADSENSE_ENABLED', 'ADSENSE_PUBLISHER_ID', 'ADSENSE_SITE_VERIFICATION', 'ADSENSE_SLOT_HOME_TOP', 'ANALYTICS_ENABLED', 'ANALYTICS_MEASUREMENT_ID'];

function withEnv(overrides, fn) {
  const previous = {};
  for (const key of ENV_KEYS) {
    previous[key] = process.env[key];
    delete process.env[key];
  }
  Object.assign(process.env, overrides);
  try {
    return fn();
  } finally {
    for (const key of ENV_KEYS) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}

describe('Site configuration', () => {
  it('leaves owner-specific values blank and keeps ads and analytics disabled by default', () => {
    expect(rawConfig.productionUrl).toBe('');
    expect(rawConfig.contactEmail).toBe('');
    expect(rawConfig.adsense.enabled).toBe(false);
    expect(rawConfig.adsense.publisherId).toBe('');
    expect(rawConfig.analytics.enabled).toBe(false);
    expect(rawConfig.analytics.measurementId).toBe('');
  });

  it('resolves defaults with a documented placeholder origin and warning', () => {
    withEnv({}, () => {
      const settings = resolveSettings({ dev: false });
      expect(settings.basePath).toBe('/');
      expect(settings.siteUrl).toBe('https://studenttools-hub.example');
      expect(settings.warnings.join(' ')).toMatch(/productionUrl is not configured/);
      expect(settings.adsense.enabled).toBe(false);
      expect(settings.analytics.enabled).toBe(false);
      expect(absoluteUrl(settings, '/gpa-calculator/')).toBe('https://studenttools-hub.example/gpa-calculator/');
      expect(publicUrl(settings, '/gpa-calculator/')).toBe('/gpa-calculator/');
    });
  });

  it('supports environment overrides for GitHub Pages subdirectory deployment', () => {
    withEnv(
      {
        SITE_URL: 'https://example.github.io/some/path',
        BASE_PATH: 'studenttools-hub',
        CONTACT_EMAIL: 'hello@example.org',
        ADSENSE_ENABLED: 'true',
        ADSENSE_PUBLISHER_ID: 'pub-1234567890123456',
        ADSENSE_SLOT_HOME_TOP: '1112223334',
        ANALYTICS_ENABLED: 'true',
        ANALYTICS_MEASUREMENT_ID: 'G-TEST123456',
      },
      () => {
        const settings = resolveSettings({ dev: false });
        expect(settings.siteUrl).toBe('https://example.github.io');
        expect(settings.basePath).toBe('/studenttools-hub/');
        expect(settings.contactEmail).toBe('hello@example.org');
        expect(settings.adsense.enabled).toBe(true);
        expect(settings.adsense.publisherId).toBe('ca-pub-1234567890123456');
        expect(settings.adsense.slots['home-top']).toBe('1112223334');
        expect(settings.analytics.enabled).toBe(true);
        expect(settings.analytics.measurementId).toBe('G-TEST123456');
        expect(publicUrl(settings, '/gpa-calculator/')).toBe('/studenttools-hub/gpa-calculator/');
        expect(absoluteUrl(settings, '/')).toBe('https://example.github.io/studenttools-hub/');
        expect(absoluteUrl(settings, '/guides/')).toBe('https://example.github.io/studenttools-hub/guides/');
        const client = toClientConfig(settings);
        expect(client.adsense.publisherId).toBe('ca-pub-1234567890123456');
        expect(client.basePath).toBe('/studenttools-hub/');
      }
    );
  });

  it('ignores empty environment overrides so CI variables never erase site.config.js values', () => {
    withEnv(
      {
        SITE_NAME: '',
        SITE_URL: '',
        BASE_PATH: '',
        CONTACT_EMAIL: '',
        CUSTOM_DOMAIN: '',
        ADSENSE_PUBLISHER_ID: '',
        ADSENSE_SLOT_HOME_TOP: '',
        ANALYTICS_MEASUREMENT_ID: '',
      },
      () => {
        const settings = resolveSettings({ dev: false });
        expect(settings.siteName).toBe('StudentTools Hub');
        expect(settings.basePath).toBe('/');
        expect(settings.siteUrl).toBe('https://studenttools-hub.example');
        expect(settings.contactEmail).toBe('');
        expect(settings.adsense.publisherId).toBe('');
        expect(settings.adsense.slots['home-top']).toBe('');
        expect(settings.analytics.measurementId).toBe('');
      }
    );
  });

  it('warns when ads or analytics are enabled without required identifiers', () => {
    withEnv({ ADSENSE_ENABLED: 'true', ANALYTICS_ENABLED: 'true', SITE_URL: 'https://example.org' }, () => {
      const settings = resolveSettings({ dev: false });
      expect(settings.warnings.join(' ')).toMatch(/no publisherId/);
      expect(settings.warnings.join(' ')).toMatch(/no measurementId/);
    });
  });
});

describe('SEO files and subdirectory URLs', () => {
  const settings = withEnv({ SITE_URL: 'https://example.github.io', BASE_PATH: '/studenttools-hub/', ADSENSE_PUBLISHER_ID: 'ca-pub-1234567890123456' }, () =>
    resolveSettings({ dev: false })
  );

  it('includes every required indexable route in the sitemap under the base path', () => {
    const sitemap = buildSitemap(settings, '2026-12-20');
    for (const route of SITE_ROUTES) {
      expect(sitemap).toContain(`<loc>https://example.github.io/studenttools-hub${route.path === '/' ? '/' : route.path}</loc>`);
    }
    expect(sitemap).not.toContain('404');
    expect((sitemap.match(/<url>/g) || []).length).toBe(SITE_ROUTES.length);
    expect(SITE_ROUTES.map((r) => r.path)).toEqual(
      expect.arrayContaining([
        '/',
        '/gpa-calculator/',
        '/final-grade-calculator/',
        '/apa-citation-generator/',
        '/word-counter/',
        '/study-schedule-generator/',
        '/guides/',
        '/about/',
        '/contact/',
        '/privacy-policy/',
        '/terms/',
      ])
    );
    for (const guidePath of GUIDE_ROUTES) expect(SITE_ROUTES.some((r) => r.path === guidePath)).toBe(true);
  });

  it('writes robots.txt pointing to the sitemap and ads.txt with the publisher record', () => {
    const robots = buildRobots(settings);
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: https://example.github.io/studenttools-hub/sitemap.xml');
    const ads = buildAdsTxt(settings);
    expect(ads).toContain('google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0');
    expect(buildAdsTxt({ adsense: { publisherId: '' } })).toMatch(/AdSense is not configured/);
  });

  it('emits CNAME when a custom domain is configured', () => {
    const files = buildSeoFiles({ ...settings, customDomain: 'tools.example.org' });
    expect(files.CNAME).toBe('tools.example.org\n');
    expect(files['sitemap.xml']).toContain('https://example.github.io/studenttools-hub/');
  });

  it('renders base-aware links and assets for subdirectory deployments', () => {
    const html = renderDocument({ page: homePage, settings, pageModule: homePage });
    expect(html).toContain('href="/studenttools-hub/gpa-calculator/"');
    expect(html).toContain('href="/studenttools-hub/assets/favicon.svg"');
    expect(html).toContain('href="/studenttools-hub/guides/"');
    expect(html).toContain('content="https://example.github.io/studenttools-hub/assets/og-cover.png"');
    expect(html).toContain('<link rel="canonical" href="https://example.github.io/studenttools-hub/" />');
    expect(html).toContain('data-base="/studenttools-hub/"');
    expect(html).not.toContain('href="/gpa-calculator/"');
  });

  it('shows ad placeholders only in development on eligible pages and emits no empty ad slots in production when ads are disabled', () => {
    const devSettings = withEnv({ SITE_URL: 'https://example.org' }, () => resolveSettings({ dev: true }));
    const devHome = renderDocument({ page: homePage, settings: devSettings, pageModule: homePage });
    expect(devHome).toContain('data-ad-slot="home-top"');
    expect(devHome).toContain('ad-slot--placeholder');
    expect(devHome).toContain('Advertisement');
    const devPrivacy = renderDocument({ page: privacyPage, settings: devSettings, pageModule: privacyPage });
    expect(devPrivacy).not.toContain('data-ad-slot=');

    const prodDisabled = withEnv({ SITE_URL: 'https://example.org' }, () => resolveSettings({ dev: false }));
    const prodHome = renderDocument({ page: homePage, settings: prodDisabled, pageModule: homePage });
    expect(prodHome).not.toContain('data-ad-slot=');
    expect(prodHome).not.toContain('ad-slot--placeholder');

    const prodEnabled = withEnv(
      { SITE_URL: 'https://example.org', ADSENSE_ENABLED: 'true', ADSENSE_PUBLISHER_ID: 'ca-pub-1234567890123456', ADSENSE_SLOT_HOME_TOP: '1112223334' },
      () => resolveSettings({ dev: false })
    );
    const prodEnabledHome = renderDocument({ page: homePage, settings: prodEnabled, pageModule: homePage });
    expect(prodEnabledHome).toContain('data-ad-slot="home-top"');
    expect(prodEnabledHome).toContain('data-ad-slot="home-middle"');
    expect(prodEnabledHome).not.toContain('ad-slot--placeholder');
    // Slots start hidden in production and are revealed by the consent-aware script.
    expect(prodEnabledHome).toMatch(/data-ad-slot="home-top"[^>]*hidden/);
  });

  it('renders a working mailto link on the contact page only when an email is configured', () => {
    const noEmail = withEnv({ SITE_URL: 'https://example.org' }, () => resolveSettings({ dev: false }));
    const noEmailHtml = renderDocument({ page: contactPage, settings: noEmail, pageModule: contactPage });
    expect(noEmailHtml).toContain('Contact email not published yet');
    expect(noEmailHtml).not.toContain('mailto:');
    expect(noEmailHtml).not.toContain('<form');

    const withEmail = withEnv({ SITE_URL: 'https://example.org', CONTACT_EMAIL: 'help@example.org' }, () => resolveSettings({ dev: false }));
    const withEmailHtml = renderDocument({ page: contactPage, settings: withEmail, pageModule: contactPage });
    expect(withEmailHtml).toContain('mailto:help%40example.org');
    expect(withEmailHtml).toContain('help@example.org');
    expect(withEmailHtml).not.toContain('<form');
  });

  it('adds the official AdSense script tag to the head of eligible pages only when advertising is enabled', () => {
    const off = withEnv({ SITE_URL: 'https://example.org' }, () => resolveSettings({ dev: false }));
    const offHome = renderDocument({ page: homePage, settings: off, pageModule: homePage });
    expect(offHome).not.toContain('adsbygoogle.js');

    const on = withEnv(
      { SITE_URL: 'https://example.org', ADSENSE_ENABLED: 'true', ADSENSE_PUBLISHER_ID: 'ca-pub-2574383969944856' },
      () => resolveSettings({ dev: false })
    );
    const onHome = renderDocument({ page: homePage, settings: on, pageModule: homePage });
    const tag =
      '<script async id="studenttools-adsense-script" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2574383969944856" crossorigin="anonymous"></script>';
    expect(onHome.split('</head>')[0]).toContain(tag);

    // Ineligible pages (contact, legal, about, 404) never load the AdSense script.
    const onContact = renderDocument({ page: contactPage, settings: on, pageModule: contactPage });
    expect(onContact).not.toContain('adsbygoogle.js');

    // Development builds show placeholders only and never emit the AdSense script.
    const dev = withEnv(
      { ADSENSE_ENABLED: 'true', ADSENSE_PUBLISHER_ID: 'ca-pub-2574383969944856' },
      () => resolveSettings({ dev: true })
    );
    const devHome = renderDocument({ page: homePage, settings: dev, pageModule: homePage });
    expect(devHome).not.toContain('adsbygoogle.js');
  });

  it('keeps the 404 page out of search results and out of the sitemap', () => {
    const settings2 = withEnv({ SITE_URL: 'https://example.org' }, () => resolveSettings({ dev: false }));
    const html = renderDocument({ page: notFoundPage, settings: settings2, pageModule: notFoundPage });
    expect(html).toContain('<meta name="robots" content="noindex, follow" />');
    expect(html).not.toContain('rel="canonical"');
    expect(html).toContain('href="/gpa-calculator/"');
    expect(buildSitemap(settings2)).not.toContain('404');
  });
});

describe('Generated static HTML pages', () => {
  const expectedRoutes = [...SITE_ROUTES.map((route) => route.path), '/404.html'];

  function fileForRoute(route) {
    if (route === '/') return path.join(rootDir, 'index.html');
    if (route.endsWith('.html')) return path.join(rootDir, route.slice(1));
    return path.join(rootDir, route.slice(1), 'index.html');
  }

  it('generates a real HTML file for every required route plus 404', () => {
    for (const route of expectedRoutes) {
      const file = fileForRoute(route);
      expect(fs.existsSync(file), `missing ${route}`).toBe(true);
      const html = fs.readFileSync(file, 'utf8');
      expect(html.startsWith('<!doctype html>')).toBe(true);
      expect(html).toContain('<main id="main"');
    }
    expect(GUIDES).toHaveLength(5);
    expect(TOOLS).toHaveLength(5);
  });

  it('gives every page a unique title and meta description and exactly one H1', () => {
    const titles = new Set();
    const descriptions = new Set();
    for (const route of expectedRoutes) {
      const html = fs.readFileSync(fileForRoute(route), 'utf8');
      const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
      const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
      expect(title, route).toBeTruthy();
      expect(description, route).toBeTruthy();
      expect(titles.has(title), `duplicate title on ${route}`).toBe(false);
      expect(descriptions.has(description), `duplicate description on ${route}`).toBe(false);
      titles.add(title);
      descriptions.add(description);
      expect((html.match(/<h1[\s>]/g) || []).length, `H1 count on ${route}`).toBe(1);
      expect(html).not.toMatch(/undefined|\[object Object\]|\{\{[a-zA-Z]+\}\}/);
      if (route !== '/404.html') {
        expect(html, route).toContain('<link rel="canonical"');
        expect(html, route).toContain('property="og:title"');
        expect(html, route).toContain('name="twitter:card"');
        expect(html, route).toContain('application/ld+json');
      }
    }
  });

  it('renders tool pages with their workspace containers and guide content', () => {
    const toolContainers = {
      '/gpa-calculator/': 'id="gpa-app"',
      '/final-grade-calculator/': 'id="final-grade-app"',
      '/apa-citation-generator/': 'id="apa-app"',
      '/word-counter/': 'id="word-counter-app"',
      '/study-schedule-generator/': 'id="study-app"',
    };
    for (const [route, marker] of Object.entries(toolContainers)) {
      const html = fs.readFileSync(fileForRoute(route), 'utf8');
      expect(html, route).toContain(marker);
      expect(html, route).toContain('<noscript>');
      expect(html, route).toContain('Frequently asked questions');
      expect(html, route).toContain('Related tools');
    }
    const apaHtml = fs.readFileSync(fileForRoute('/apa-citation-generator/'), 'utf8');
    expect(apaHtml).toContain('id="print-bibliography"');
    expect(apaHtml).toContain('https://apastyle.apa.org/style-grammar-guidelines/references/examples');
    const studyHtml = fs.readFileSync(fileForRoute('/study-schedule-generator/'), 'utf8');
    expect(studyHtml).toContain('id="print-schedule"');
  });

  it('contains no broken internal page links', () => {
    const htmlFiles = expectedRoutes.map(fileForRoute);
    const broken = [];
    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      const basePath = html.match(/data-base="([^"]+)"/)?.[1] || '/';
      const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      for (const rawHref of hrefs) {
        if (!rawHref.startsWith('/') || rawHref.startsWith('//')) continue;
        const withoutHash = rawHref.split('#')[0].split('?')[0];
        if (!withoutHash) continue;
        // Generated pages may be built for a subdirectory base path (for example
        // during a local subdirectory build). Strip the configured base before
        // resolving the target in the source tree.
        const href = basePath !== '/' && withoutHash.startsWith(basePath) ? `/${withoutHash.slice(basePath.length)}` : withoutHash;
        if (/\.[a-z0-9]+$/i.test(href) && !href.endsWith('.html')) {
          const assetPath = href.startsWith('/src/') ? path.join(rootDir, href.slice(1)) : path.join(rootDir, 'public', href.slice(1));
          if (!fs.existsSync(assetPath)) broken.push(`${path.relative(rootDir, file)} -> ${rawHref}`);
          continue;
        }
        const target = href.endsWith('/') ? path.join(rootDir, href.slice(1), 'index.html') : path.join(rootDir, href.slice(1));
        if (!fs.existsSync(target)) broken.push(`${path.relative(rootDir, file)} -> ${rawHref}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('includes breadcrumb navigation on every inner page', () => {
    for (const route of expectedRoutes) {
      if (route === '/' || route === '/404.html') continue;
      const html = fs.readFileSync(fileForRoute(route), 'utf8');
      expect(html, route).toContain('aria-label="Breadcrumb"');
      expect(html, route).toContain('"@type":"BreadcrumbList"');
    }
  });
});
