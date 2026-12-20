import { absoluteUrl, publicUrl } from './site-settings.mjs';
import { SITE_ROUTES } from './site-routes.mjs';

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildSitemap(settings, lastmod = todayIso()) {
  const urls = SITE_ROUTES.map((route) => {
    const loc = absoluteUrl(settings, route.path);
    return [
      '  <url>',
      `    <loc>${escapeXml(loc)}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${route.changefreq}</changefreq>`,
      `    <priority>${route.priority}</priority>`,
      '  </url>',
    ].join('\n');
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildRobots(settings) {
  const sitemap = absoluteUrl(settings, '/sitemap.xml');
  return `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`;
}

/**
 * ads.txt must live at the domain root. For GitHub project sites
 * (username.github.io/repo/) this file is emitted at the published site root,
 * which is only the domain root when a custom domain or user site is used.
 * The README explains how to publish it at the domain root.
 */
export function buildAdsTxt(settings) {
  const publisherId = settings.adsense.publisherId || '';
  const pub = publisherId.replace(/^ca-/, '');
  if (!pub) {
    return (
      '# StudentTools Hub — ads.txt\n' +
      '# AdSense is not configured. When you enable AdSense, set adsense.publisherId\n' +
      '# in site.config.js and rebuild to generate the official ads.txt record here.\n' +
      '# For GitHub project sites, also publish this file at your domain root.\n'
    );
  }
  return `# StudentTools Hub — ads.txt\ngoogle.com, ${pub}, DIRECT, f08c47fec0942fa0\n`;
}

export function buildSeoFiles(settings, lastmod) {
  const files = {
    'sitemap.xml': buildSitemap(settings, lastmod),
    'robots.txt': buildRobots(settings),
    'ads.txt': buildAdsTxt(settings),
  };
  if (settings.customDomain) {
    files.CNAME = `${settings.customDomain}\n`;
  }
  return files;
}

export { escapeXml, publicUrl };
