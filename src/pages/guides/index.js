import { GUIDES } from '../../content/guides.js';
import { TOOL_BY_ID } from '../../content/tools.js';
import { icon } from '../../utilities/icons.js';
import { faqSchema, renderGuideCard } from '../../../scripts/lib/layout.mjs';

const CATEGORY_ORDER = [
  { key: 'grades', title: 'Grade guides', description: 'Understand GPA calculations, grading scales, and final exam targets.' },
  { key: 'writing', title: 'Academic writing guides', description: 'Format APA citations and plan essays around word limits.' },
  { key: 'study', title: 'Study planning guides', description: 'Build a weekly routine that balances deadlines and real life.' },
];

export function renderGuidesIndexPage(ctx) {
  const groups = CATEGORY_ORDER.map((category) => ({
    ...category,
    guides: GUIDES.filter((guide) => guide.categoryKey === category.key),
  })).filter((group) => group.guides.length > 0);

  return `
    <section class="page-hero">
      ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Guides' }])}
      <div class="container page-hero__inner">
        <p class="eyebrow">Student Guides</p>
        <h1>Guides for Better Grades, Stronger Writing, and Calmer Studying</h1>
        <p class="page-hero__lead">Clear, original explanations of the formulas, citation rules, and planning methods behind every StudentTools Hub calculator. Each guide includes worked examples and practical tips you can use today.</p>
        <div class="page-hero__meta">
          <span class="badge badge--blue">${icon('book-open')} ${GUIDES.length} in-depth guides</span>
          <span class="badge badge--teal">${icon('check-circle')} Original explanations</span>
          <span class="badge badge--outline">${icon('clock')} Short, practical reads</span>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        ${groups
          .map(
            (group, index) => `
            <div class="guide-group">
              <div class="guide-group__head">
                <h2>${group.title}</h2>
                <p>${group.description}</p>
              </div>
              <div class="guide-grid">
                ${group.guides.map((guide) => renderGuideCard(ctx, guide)).join('')}
              </div>
            </div>
            ${index === 0 ? ctx.adSlot('guides-index', 'leaderboard') : ''}`
          )
          .join('')}
      </div>
    </section>`;
}

export const guidesIndexPage = {
  path: '/guides/',
  key: 'guides',
  pageType: 'guides-index',
  entry: 'content',
  activeNav: 'guides',
  title: 'Student Guides — GPA, Final Grades, APA Citations, Essays & Study Planning | StudentTools Hub',
  metaDescription:
    'Free student guides on calculating GPA, finding the final exam grade you need, APA 7 citations, essay word counts, and building a weekly study schedule.',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Guides' }],
  render: renderGuidesIndexPage,
  schema(ctx) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Student Guides',
        url: ctx.absolute('/guides/'),
        description: 'Original student guides for grades, academic writing, and study planning.',
        hasPart: GUIDES.map((guide) => ({
          '@type': 'Article',
          headline: guide.title,
          url: ctx.absolute(guide.path),
          description: guide.description,
        })),
      },
    ];
  },
};

function renderGuideSections(ctx, guide) {
  return guide.sections
    .map((section, index) => {
      const ad = index === 2 && guide.sections.length > 3 ? ctx.adSlot('guide-inline', 'inline') : '';
      return `
        <section class="guide-section" aria-labelledby="${section.id}">
          <h2 id="${section.id}">${section.title}</h2>
          ${section.html}
        </section>
        ${ad}`;
    })
    .join('');
}

export function createGuidePage(guide) {
  const tool = TOOL_BY_ID[guide.toolId];
  const otherGuides = GUIDES.filter((item) => item.slug !== guide.slug);

  return {
    path: guide.path,
    key: `guide-${guide.slug}`,
    pageType: 'guide',
    entry: 'content',
    activeNav: 'guides',
    ogType: 'article',
    title: `${guide.title} | StudentTools Hub`,
    metaDescription: guide.description,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Guides', path: '/guides/' }, { name: guide.cardTitle }],
    render(ctx) {
      return `
        <section class="page-hero guide-header">
          ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Guides', path: '/guides/' }, { name: guide.cardTitle }])}
          <div class="container page-hero__inner">
            <p class="eyebrow">${guide.category} guide</p>
            <h1>${guide.title}</h1>
            <p class="page-hero__lead">${guide.excerpt}</p>
            <div class="guide-byline">
              <span>${icon('users')} StudentTools Hub editorial</span>
              <span>${icon('clock')} ${guide.readTime}</span>
              <span>${icon('calendar')} Updated December 2026</span>
            </div>
          </div>
        </section>

        <section class="article-section">
          <div class="container article-shell">
            <article class="article-main prose">
              <div class="guide-takeaways">
                <h2>Key takeaways</h2>
                <ul>
                  ${guide.takeaways.map((item) => `<li>${item}</li>`).join('')}
                </ul>
              </div>

              ${renderGuideSections(ctx, guide)}

              <div class="guide-tool-cta">
                <div>
                  <strong>Try it with your own numbers</strong>
                  <p>${guide.toolCtaText}</p>
                </div>
                <a class="btn btn--primary" href="${ctx.url(tool.path)}">${icon(tool.icon)} ${tool.cta}</a>
              </div>

              <section class="guide-section" aria-labelledby="faq">
                <h2 id="faq">Frequently asked questions</h2>
                ${ctx.faq(guide.faqs, guide.slug)}
              </section>

              ${ctx.adSlot('guide-bottom', 'article-bottom')}

              <div class="article-block">
                <h2>Related tools</h2>
                ${ctx.relatedTools(guide.toolId)}
              </div>
            </article>

            <aside class="article-sidebar" aria-label="Guide sidebar">
              ${ctx.adSlot('guide-sidebar', 'sidebar')}
              <div class="sidebar-card">
                <h2>${icon('list')} On this page</h2>
                <ul class="toc-list">
                  ${guide.sections.map((section) => `<li><a href="#${section.id}">${section.title}</a></li>`).join('')}
                  <li><a href="#faq">Frequently asked questions</a></li>
                </ul>
              </div>
              <div class="sidebar-card sidebar-card--teal">
                <h2>${icon(tool.icon)} Free tool</h2>
                <p>${guide.toolCtaText}</p>
                <a class="btn btn--primary btn--sm sidebar-cta" href="${ctx.url(tool.path)}">${tool.cta} ${icon('arrow-right')}</a>
              </div>
              <div class="sidebar-card sidebar-card--soft">
                <h2>${icon('book-open')} More guides</h2>
                <ul class="sidebar-links">
                  ${otherGuides
                    .map((item) => `<li><a href="${ctx.url(item.path)}">${icon('arrow-up-right')} ${item.cardTitle}</a></li>`)
                    .join('')}
                </ul>
              </div>
            </aside>
          </div>
        </section>`;
    },
    schema(ctx) {
      const today = new Date().toISOString().slice(0, 10);
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: guide.title,
          description: guide.description,
          articleSection: guide.category,
          inLanguage: 'en',
          datePublished: guide.published,
          dateModified: today,
          mainEntityOfPage: ctx.absolute(guide.path),
          image: `${ctx.settings.siteUrl}${ctx.settings.basePath}assets/og-cover.png`,
          author: { '@type': 'Organization', name: ctx.settings.siteName, url: ctx.absolute('/') },
          publisher: {
            '@type': 'Organization',
            name: ctx.settings.siteName,
            url: ctx.absolute('/'),
            logo: { '@type': 'ImageObject', url: `${ctx.settings.siteUrl}${ctx.settings.basePath}assets/apple-touch-icon.png` },
          },
        },
        faqSchema(guide.faqs),
      ];
    },
  };
}
