import { icon, logoMark } from '../../src/utilities/icons.js';
import { TOOLS, TOOL_BY_ID } from '../../src/content/tools.js';
import { GUIDES } from '../../src/content/guides.js';
import { absoluteUrl, publicUrl } from '../site-settings.mjs';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeAttr(value) {
  return escapeHtml(value);
}

const NAV_GROUPS = [
  {
    key: 'grades',
    label: 'Grade Tools',
    items: [
      { tool: 'gpa' },
      { tool: 'final-grade' },
      { label: 'How to Calculate GPA', desc: 'Step-by-step guide', path: '/guides/how-to-calculate-gpa/', icon: 'book-open' },
    ],
  },
  {
    key: 'writing',
    label: 'Writing Tools',
    items: [
      { tool: 'apa' },
      { tool: 'word-counter' },
      { label: 'APA Citation Basics', desc: 'APA 7 guide with examples', path: '/guides/apa-citation-basics/', icon: 'book-open' },
    ],
  },
  {
    key: 'study',
    label: 'Study Tools',
    items: [
      { tool: 'study-schedule' },
      { label: 'Weekly Study Schedule Guide', desc: 'Build a plan you can follow', path: '/guides/weekly-study-schedule/', icon: 'book-open' },
    ],
  },
];

function dropdownItemHtml(item, ctx, page) {
  if (item.tool) {
    const tool = TOOL_BY_ID[item.tool];
    const current = page.key === tool.id ? ' aria-current="page"' : '';
    return `<li><a href="${ctx.url(tool.path)}"${current}><span class="dropdown__icon">${icon(tool.icon)}</span><span class="dropdown__text"><strong>${escapeHtml(tool.name)}</strong><span>${escapeHtml(tool.description)}</span></span></a></li>`;
  }
  const current = page.path === item.path ? ' aria-current="page"' : '';
  return `<li><a href="${ctx.url(item.path)}"${current}><span class="dropdown__icon">${icon(item.icon)}</span><span class="dropdown__text"><strong>${escapeHtml(item.label)}</strong><span>${escapeHtml(item.desc)}</span></span></a></li>`;
}

export function renderHeader(ctx, page) {
  const active = page.activeNav || '';
  const current = (key) => (active === key ? ' aria-current="page"' : '');
  const groupActive = (group) => {
    if (active !== group.key) return '';
    const isCurrentChild = group.items.some((item) => (item.tool && item.tool === page.key) || item.path === page.path);
    return isCurrentChild ? '' : ' is-active';
  };

  const desktopNav = NAV_GROUPS.map(
    (group) => `
      <li class="nav-dropdown">
        <button type="button" class="nav-link nav-toggle${groupActive(group)}" aria-expanded="false" aria-controls="nav-menu-${group.key}">
          ${escapeHtml(group.label)} ${icon('chevron-down')}
        </button>
        <ul class="dropdown" id="nav-menu-${group.key}">
          ${group.items.map((item) => dropdownItemHtml(item, ctx, page)).join('')}
        </ul>
      </li>`
  ).join('');

  const mobileGroups = [
    { heading: null, links: [{ label: 'Home', path: '/', icon: 'graduation-cap', active: active === 'home' }] },
    ...NAV_GROUPS.map((group) => ({
      heading: group.label,
      links: group.items.map((item) =>
        item.tool
          ? { label: TOOL_BY_ID[item.tool].name, path: TOOL_BY_ID[item.tool].path, icon: TOOL_BY_ID[item.tool].icon, active: page.key === item.tool }
          : { label: item.label, path: item.path, icon: item.icon, active: page.path === item.path }
      ),
    })),
    {
      heading: 'Explore',
      links: [
        { label: 'Guides', path: '/guides/', icon: 'book-open', active: active === 'guides' },
        { label: 'About', path: '/about/', icon: 'info', active: active === 'about' },
        { label: 'Contact', path: '/contact/', icon: 'mail', active: page.key === 'contact' },
      ],
    },
  ];

  const mobileNav = mobileGroups
    .map(
      (group) => `
        <div class="mobile-nav__group">
          ${group.heading ? `<p class="mobile-nav__heading">${escapeHtml(group.heading)}</p>` : ''}
          <ul class="mobile-nav__links">
            ${group.links
              .map(
                (link) =>
                  `<li><a href="${ctx.url(link.path)}"${link.active ? ' aria-current="page"' : ''}>${escapeHtml(link.label)} ${icon('chevron-right')}</a></li>`
              )
              .join('')}
          </ul>
        </div>`
    )
    .join('');

  return `
  <header class="site-header" data-header>
    <div class="container header__inner">
      <a class="brand" href="${ctx.url('/')}">
        ${logoMark()}
        <span class="brand__name">StudentTools <span>Hub</span></span>
      </a>
      <nav class="primary-nav" aria-label="Primary navigation">
        <ul class="nav-list">
          <li><a class="nav-link" href="${ctx.url('/')}"${current('home')}>Home</a></li>
          ${desktopNav}
          <li><a class="nav-link" href="${ctx.url('/guides/')}"${current('guides')}>Guides</a></li>
          <li><a class="nav-link" href="${ctx.url('/about/')}"${current('about')}>About</a></li>
        </ul>
      </nav>
      <div class="header__actions">
        <button type="button" class="icon-btn theme-toggle" data-theme-toggle aria-label="Switch to dark mode" title="Switch to dark mode" aria-pressed="false">
          <span class="theme-icon--sun">${icon('sun')}</span>
          <span class="theme-icon--moon">${icon('moon')}</span>
        </button>
        <a class="btn btn--primary btn--sm header__cta" href="${ctx.url('/')}#tools">Browse Tools</a>
        <button type="button" class="icon-btn nav-burger" data-nav-toggle aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">
          <span class="burger-icon--open">${icon('menu')}</span>
          <span class="burger-icon--close">${icon('close')}</span>
        </button>
      </div>
    </div>
    <nav class="mobile-nav" id="mobile-nav" data-mobile-nav aria-label="Mobile navigation" hidden>
      ${mobileNav}
      <a class="btn btn--primary btn--block mobile-nav__cta" href="${ctx.url('/')}#tools">Browse All Tools</a>
    </nav>
  </header>`;
}

export function renderFooter(ctx) {
  const year = new Date().getFullYear();
  const toolLinks = TOOLS.map((tool) => `<li><a href="${ctx.url(tool.path)}">${escapeHtml(tool.name)}</a></li>`).join('');
  const guideLinks = GUIDES.slice(0, 4)
    .map((guide) => `<li><a href="${ctx.url(guide.path)}">${escapeHtml(guide.cardTitle.split(':')[0])}</a></li>`)
    .join('');
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer__top">
        <div class="footer__brand">
          <a class="brand" href="${ctx.url('/')}">
            ${logoMark()}
            <span class="brand__name">StudentTools <span>Hub</span></span>
          </a>
          <p class="footer__desc">Free, private, browser-based tools that help students calculate grades, format citations, count words, and plan study time — without an account.</p>
          <div class="footer__badges">
            <span class="footer__badge">${icon('check')} 100% free</span>
            <span class="footer__badge">${icon('shield')} Private by design</span>
            <span class="footer__badge">${icon('lock')} No sign-up</span>
          </div>
        </div>
        <div>
          <p class="footer__heading">Tools</p>
          <ul class="footer__links">${toolLinks}</ul>
        </div>
        <div>
          <p class="footer__heading">Resources</p>
          <ul class="footer__links">
            <li><a href="${ctx.url('/guides/')}">All study guides</a></li>
            ${guideLinks}
            <li><a href="${ctx.url('/about/')}">About</a></li>
            <li><a href="${ctx.url('/contact/')}">Contact</a></li>
          </ul>
        </div>
        <div>
          <p class="footer__heading">Legal</p>
          <ul class="footer__links">
            <li><a href="${ctx.url('/privacy-policy/')}">Privacy Policy</a></li>
            <li><a href="${ctx.url('/terms/')}">Terms of Use</a></li>
            <li><button type="button" class="footer__consent" data-consent-manage hidden>Ad consent settings</button></li>
          </ul>
        </div>
      </div>
      <div class="footer__bottom">
        <p>© ${year} ${escapeHtml(ctx.settings.siteName)}. Free educational tools for students.</p>
        <p>Not affiliated with the American Psychological Association or any college or university.</p>
      </div>
    </div>
  </footer>`;
}

export function renderBreadcrumbs(ctx, items = []) {
  if (!items.length) return '';
  const list = items
    .map((item, index) => {
      const isLast = index === items.length - 1;
      if (isLast || !item.path) return `<li><span aria-current="page">${escapeHtml(item.name)}</span></li>`;
      return `<li><a href="${ctx.url(item.path)}">${escapeHtml(item.name)}</a></li>`;
    })
    .join('');
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><div class="container"><ol>${list}</ol></div></nav>`;
}

export function breadcrumbSchema(ctx, items = []) {
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: ctx.absolute(item.path) } : {}),
    })),
  };
}

export function renderAdSlot(ctx, key, layout = 'inline', options = {}) {
  const { page } = ctx;
  const settings = ctx.settings;
  const eligible = settings.adsense.pageEligibility?.[page.pageType] !== false;
  if (!eligible) return '';
  const adsConfigured = Boolean(settings.adsense.enabled && settings.adsense.publisherId);
  // In production with advertising disabled, emit no empty ad containers at all.
  if (!settings.dev && !adsConfigured) return '';

  const isDev = Boolean(settings.dev);
  const className = options.className ? ` ${options.className}` : '';
  const placeholderLabels = {
    leaderboard: 'Responsive leaderboard',
    inline: 'In-article responsive unit',
    sidebar: 'Desktop sidebar unit',
    'article-bottom': 'End-of-article responsive unit',
  };
  const label = placeholderLabels[layout] || 'Responsive ad unit';
  return `
  <aside class="ad-slot ad-slot--${escapeAttr(layout)}${isDev ? ' ad-slot--placeholder' : ''}${className}" data-ad-slot="${escapeAttr(key)}" data-ad-layout="${escapeAttr(layout)}" aria-label="Advertisement"${isDev ? '' : ' hidden'}>
    <div class="ad-slot__inner">
      <span class="ad-slot__label">Advertisement</span>
      <div class="ad-slot__frame" data-ad-frame${isDev ? '' : ' hidden'}>
        <div class="ad-slot__placeholder" data-ad-placeholder${isDev ? '' : ' hidden'}><strong>Ad space · ${escapeHtml(label)}</strong><span>Planned placement: ${escapeHtml(key)}</span></div>
      </div>
    </div>
  </aside>`;
}

export function renderToolCard(ctx, tool, options = {}) {
  const heading = options.headingLevel === 2 ? 'h2' : 'h3';
  return `
  <article class="tool-card tool-card--${escapeAttr(tool.color)}" data-search="${escapeAttr(tool.search)}" data-title="${escapeAttr(tool.name)}" data-category="${escapeAttr(tool.category)}" data-href="${ctx.url(tool.path)}">
    <div class="tool-card__top">
      <span class="tool-icon tool-icon--${escapeAttr(tool.color)}">${icon(tool.icon)}</span>
      <span class="badge badge--${tool.color === 'amber' ? 'amber' : tool.color === 'violet' ? 'violet' : tool.color}">${escapeHtml(tool.category)}</span>
    </div>
    <${heading} class="tool-card__title">${escapeHtml(tool.name)}</${heading}>
    <p class="tool-card__desc">${escapeHtml(tool.cardDescription || tool.description)}</p>
    <ul class="tool-card__features">
      ${tool.features.map((feature) => `<li>${icon('check')} ${escapeHtml(feature)}</li>`).join('')}
    </ul>
    <div class="tool-card__footer">
      <a class="btn btn--card" href="${ctx.url(tool.path)}">${escapeHtml(tool.cta)} ${icon('arrow-right')}</a>
    </div>
  </article>`;
}

export function renderGuideCard(ctx, guide, options = {}) {
  const heading = options.headingLevel === 2 ? 'h2' : 'h3';
  return `
  <article class="guide-card">
    <div class="guide-card__art guide-card__art--${escapeAttr(guide.artColor || 'blue')}">
      <span class="guide-card__icon">${icon(guide.icon || 'book-open')}</span>
      <span class="guide-card__art-label">${escapeHtml(guide.category)}</span>
    </div>
    <div class="guide-card__body">
      <div class="guide-card__meta"><span class="badge badge--outline">${escapeHtml(guide.category)}</span><span>${escapeHtml(guide.readTime)}</span></div>
      <${heading}><a href="${ctx.url(guide.path)}">${escapeHtml(guide.cardTitle)}</a></${heading}>
      <p class="guide-card__excerpt">${escapeHtml(guide.excerpt)}</p>
      <div class="guide-card__foot"><a class="link-arrow" href="${ctx.url(guide.path)}">Read guide ${icon('arrow-right')}</a></div>
    </div>
  </article>`;
}

export function renderFaq(items, idPrefix = 'faq') {
  return `<div class="faq-list">${items
    .map(
      (item, index) => `
      <details class="faq-item" ${index === 0 ? 'open' : ''}>
        <summary>${escapeHtml(item.q)} ${icon('chevron-down')}</summary>
        <div class="faq-answer">${item.html || `<p>${escapeHtml(item.a)}</p>`}</div>
      </details>`
    )
    .join('')}</div>`;
}

export function faqSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a || String(item.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      },
    })),
  };
}

export function renderRelatedTools(ctx, currentToolId, options = {}) {
  const limit = options.limit || 3;
  const others = TOOLS.filter((tool) => tool.id !== currentToolId);
  const current = TOOL_BY_ID[currentToolId];
  const sorted = [...others].sort((a, b) => {
    const aSame = current && a.categoryKey === current.categoryKey ? 1 : 0;
    const bSame = current && b.categoryKey === current.categoryKey ? 1 : 0;
    return bSame - aSame;
  });
  return `<div class="related-grid">${sorted
    .slice(0, limit)
    .map(
      (tool) => `
      <a class="related-card" href="${ctx.url(tool.path)}">
        <span class="related-card__icon">${icon(tool.icon)}</span>
        <strong>${escapeHtml(tool.name)}</strong>
        <span>${escapeHtml(tool.description)}</span>
      </a>`
    )
    .join('')}</div>`;
}

function renderHead(ctx, page, schemaList) {
  const settings = ctx.settings;
  const canonical = absoluteUrl(settings, page.path);
  const isNotFound = page.pageType === 'not-found';
  const ogImage = `${settings.siteUrl}${settings.basePath}assets/og-cover.png`;
  const ogType = page.ogType || 'website';
  const favicon = ctx.asset('favicon.svg');
  const appleIcon = ctx.asset('apple-touch-icon.png');

  const jsonLd = schemaList
    .filter(Boolean)
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`)
    .join('\n    ');

  const adsenseMeta = settings.adsense.siteVerification
    ? `<meta name="google-adsense-account" content="${escapeAttr(settings.adsense.siteVerification)}" />`
    : '';
  const adsConfigured = Boolean(settings.adsense.enabled && settings.adsense.publisherId);
  const adsEligible = settings.adsense.pageEligibility?.[page.pageType] !== false;
  // Official AdSense code snippet (site verification + Auto ads) on eligible
  // pages in production builds. Dev builds keep placeholders only.
  const adsenseScript =
    !settings.dev && adsConfigured && adsEligible
      ? `<script async id="studenttools-adsense-script" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${escapeAttr(settings.adsense.publisherId)}" crossorigin="anonymous"></script>`
      : '';

  return `
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeAttr(page.metaDescription)}" />
    <meta name="robots" content="${isNotFound ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />
    <meta name="theme-color" content="#2563eb" />
    <meta name="color-scheme" content="light dark" />
    <meta name="author" content="${escapeAttr(settings.siteName)}" />
    ${isNotFound ? '' : `<link rel="canonical" href="${escapeAttr(canonical)}" />`}
    <link rel="icon" type="image/svg+xml" href="${escapeAttr(favicon)}" />
    <link rel="apple-touch-icon" href="${escapeAttr(appleIcon)}" />
    ${adsenseMeta}
    ${adsenseScript}
    <meta property="og:type" content="${escapeAttr(ogType)}" />
    <meta property="og:site_name" content="${escapeAttr(settings.siteName)}" />
    <meta property="og:title" content="${escapeAttr(page.ogTitle || page.title)}" />
    <meta property="og:description" content="${escapeAttr(page.metaDescription)}" />
    ${isNotFound ? '' : `<meta property="og:url" content="${escapeAttr(canonical)}" />`}
    <meta property="og:image" content="${escapeAttr(ogImage)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="StudentTools Hub — free student tools for grades, writing, and study planning" />
    <meta property="og:locale" content="en_US" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(page.ogTitle || page.title)}" />
    <meta name="twitter:description" content="${escapeAttr(page.metaDescription)}" />
    <meta name="twitter:image" content="${escapeAttr(ogImage)}" />
    <script>(function(){try{var t=localStorage.getItem('studenttools-hub:theme');if(t==='dark'){document.documentElement.dataset.theme='dark';}}catch(e){}})();</script>
    <link rel="stylesheet" href="/src/styles/main.css" />
    ${jsonLd}
  </head>`;
}

export function renderDocument({ page, settings, pageModule }) {
  const url = (path = '/') => publicUrl(settings, path);
  const absolute = (path = '/') => absoluteUrl(settings, path);
  const asset = (file) => `${settings.basePath}assets/${String(file).replace(/^\/+/, '')}`;

  const ctx = {
    settings,
    page,
    url,
    absolute,
    asset,
    icon,
    adSlot: (key, layout = 'inline', options = {}) => renderAdSlot(ctx, key, layout, options),
    toolCard: (tool, options = {}) => renderToolCard(ctx, tool, options),
    guideCard: (guide, options = {}) => renderGuideCard(ctx, guide, options),
    breadcrumbs: (items) => renderBreadcrumbs(ctx, items),
    faq: (items, prefix) => renderFaq(items, prefix),
    relatedTools: (currentToolId, options = {}) => renderRelatedTools(ctx, currentToolId, options),
  };

  const pageContent = pageModule.render(ctx);
  const html = typeof pageContent === 'string' ? pageContent : pageContent.html;
  const extraSchema = [
    ...(typeof pageModule.schema === 'function' ? pageModule.schema(ctx) : []),
    ...(typeof pageContent === 'object' && Array.isArray(pageContent.schema) ? pageContent.schema : []),
  ];
  const crumbSchema = breadcrumbSchema(ctx, page.breadcrumbs || []);
  const schemaList = [crumbSchema, ...extraSchema];

  const bodyAttrs = [
    `data-page="${escapeAttr(page.key)}"`,
    `data-ad-page="${escapeAttr(page.pageType)}"`,
    `data-base="${escapeAttr(settings.basePath)}"`,
  ].join(' ');

  const printSections = (page.printSections || [])
    .map((id) => `<section id="${escapeAttr(id)}" class="print-only" aria-label="Printable content"></section>`)
    .join('\n');

  return `<!doctype html>
<html lang="en">
  ${renderHead(ctx, page, schemaList)}
  <body ${bodyAttrs}>
    <a class="skip-link" href="#main">Skip to main content</a>
    ${renderHeader(ctx, page)}
    <main id="main" tabindex="-1">
${html}
    </main>
    ${renderFooter(ctx)}
    ${printSections}
    <script type="module" src="/src/entries/${escapeAttr(page.entry)}.js"></script>
  </body>
</html>
`;
}
