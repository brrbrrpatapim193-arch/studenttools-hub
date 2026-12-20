import { TOOLS } from '../../content/tools.js';
import { icon } from '../../utilities/icons.js';

export function renderAboutPage(ctx) {
  return `
    <section class="page-hero">
      ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'About' }])}
      <div class="container page-hero__inner">
        <p class="eyebrow">About</p>
        <h1>About StudentTools Hub</h1>
        <p class="page-hero__lead">StudentTools Hub is a free collection of browser-based academic tools for college and university students. We built it to make everyday study tasks — calculating a GPA, checking a final exam target, formatting a citation, counting words, and planning study time — fast, private, and easy to understand.</p>
        <div class="page-hero__meta">
          <span class="badge badge--blue">${icon('check-circle')} Free to use</span>
          <span class="badge badge--teal">${icon('lock')} No account required</span>
          <span class="badge badge--outline">${icon('shield')} Runs in your browser</span>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container article-shell">
        <article class="article-main prose">
          <h2 id="why">Why StudentTools Hub exists</h2>
          <p>Students juggle grades, citations, word limits, and deadlines across several courses at once. Many online calculators bury a simple answer behind sign-up forms, upload limits, or ads that look like tools. StudentTools Hub takes a different approach: open a page, enter your details, get a clear result, and keep your work on your own device.</p>
          <p>There are no accounts, no subscriptions, and no paid APIs behind the core features. Every tool runs as JavaScript in your browser, so it works the same way whether you are on a laptop in a library, a tablet in class, or a phone between lectures.</p>

          <h2 id="tools">What you can do here</h2>
          <div class="info-grid mb-3">
            ${TOOLS.map(
              (tool, index) => `
              <div class="info-card">
                <span class="info-card__icon ${index % 3 === 1 ? 'info-card__icon--indigo' : index % 3 === 2 ? 'info-card__icon--teal' : ''}">${icon(tool.icon)}</span>
                <h3><a href="${ctx.url(tool.path)}">${tool.name}</a></h3>
                <p>${tool.cardDescription}</p>
              </div>`
            ).join('')}
          </div>

          <h2 id="browser">How browser-based calculations work</h2>
          <p>Each tool is a static web page with its own calculation code. When you enter grades, paste an essay, describe a citation source, or list study deadlines, that information stays in your browser tab and is processed by code running on your device. Nothing is sent to a server we operate — because there is no backend server, database, or user account system behind the tools.</p>
          <p>Some tools offer an optional save feature. When you click <strong>Save calculation</strong>, <strong>Save locally</strong>, or <strong>Save draft</strong>, your data is written to your browser’s local storage on that device. It is not synchronized across devices and is not visible to us. You can remove saved data with the matching clear or delete button or by clearing your browser’s site data.</p>
          <div class="callout"><strong>No fake social proof.</strong> We do not publish invented testimonials, visitor counts, or approval claims. The value of the site is in the tools and explanations themselves, and we would rather earn trust through accuracy and privacy than through marketing claims.</div>

          <h2 id="principles">Our editorial and engineering principles</h2>
          <ul>
            <li><strong>Accuracy with honesty.</strong> Formulas follow standard methods, but GPA scales, course policies, and citation rules vary. Each tool explains its assumptions and limits instead of pretending every school works the same way.</li>
            <li><strong>Privacy by default.</strong> Student-entered content is never uploaded, never sold, and never sent to advertising or analytics integrations. Optional storage requires an explicit click.</li>
            <li><strong>No fabricated citations.</strong> The APA Citation Generator formats only the details you enter. It does not search for sources, fill in missing authors, or claim to verify a source.</li>
            <li><strong>Accessibility.</strong> Pages use semantic HTML, keyboard-friendly controls, visible focus styles, labeled forms, and text alternatives for visual summaries. If you meet an accessibility barrier, please tell us by email.</li>
            <li><strong>Speed and simplicity.</strong> The site is built as static files with lightweight SVG icons, system fonts, and minimal JavaScript. There is no heavy framework or third-party script required for the tools to work.</li>
            <li><strong>Maintainability.</strong> Calculation logic is separated from interface code and covered by automated tests, so formulas can be checked and the site can be expanded with new tools over time.</li>
          </ul>

          <h2 id="who">Who it is for</h2>
          <p>StudentTools Hub is designed for college and university students, but anyone can use it: high school students checking a weighted grade, parents helping with a study plan, tutors demonstrating a GPA calculation, or instructors pointing students to a neutral citation formatter. The tools assume U.S.-style letter grades and APA 7th edition citation conventions; students outside those systems should use the custom GPA scale and verify citation requirements for their institution.</p>

          <h2 id="limits">What the site is not</h2>
          <ul>
            <li>It is not an official transcript, degree audit, or academic advising service. Your registrar and instructor have the authoritative records and policies.</li>
            <li>It is not affiliated with the American Psychological Association or any college or university. “APA” refers to the citation style published by the American Psychological Association.</li>
            <li>It does not guarantee grades, citations, or study outcomes. You are responsible for checking results before submitting academic work or making decisions.</li>
          </ul>

          <h2 id="contact">Get in touch</h2>
          <p>Found a calculation error, a confusing explanation, or an accessibility problem? We welcome corrections and suggestions. Visit the <a href="${ctx.url('/contact/')}">Contact page</a> for the site’s email address, or read our <a href="${ctx.url('/privacy-policy/')}">Privacy Policy</a> and <a href="${ctx.url('/terms/')}">Terms of Use</a>.</p>

          <div class="article-block">
            <h2>Start using the tools</h2>
            ${ctx.relatedTools('', { limit: 3 })}
          </div>
        </article>

        <aside class="article-sidebar" aria-label="About sidebar">
          <div class="sidebar-card">
            <h2>${icon('list')} On this page</h2>
            <ul class="toc-list">
              <li><a href="#why">Why StudentTools Hub exists</a></li>
              <li><a href="#tools">What you can do here</a></li>
              <li><a href="#browser">How browser-based calculations work</a></li>
              <li><a href="#principles">Editorial and engineering principles</a></li>
              <li><a href="#who">Who it is for</a></li>
              <li><a href="#limits">What the site is not</a></li>
              <li><a href="#contact">Get in touch</a></li>
            </ul>
          </div>
          <div class="sidebar-card sidebar-card--teal">
            <h2>${icon('shield')} Our privacy promise</h2>
            <p>Grades, essays, citations, and schedules stay in your browser. Nothing is uploaded, and optional ads or analytics are disabled unless the site owner turns them on with clear disclosure and consent controls.</p>
          </div>
          <div class="sidebar-card sidebar-card--soft">
            <h2>${icon('book-open')} Read next</h2>
            <ul class="sidebar-links">
              <li><a href="${ctx.url('/guides/')}">${icon('arrow-up-right')} All student guides</a></li>
              <li><a href="${ctx.url('/privacy-policy/')}">${icon('shield')} Privacy Policy</a></li>
              <li><a href="${ctx.url('/terms/')}">${icon('file-text')} Terms of Use</a></li>
            </ul>
          </div>
        </aside>
      </div>
    </section>`;
}

export const aboutPage = {
  path: '/about/',
  key: 'about',
  pageType: 'about',
  entry: 'page',
  activeNav: 'about',
  title: 'About StudentTools Hub — Free, Private Browser-Based Student Tools',
  metaDescription:
    'Learn about StudentTools Hub: five free, browser-based academic tools for grades, APA citations, word counting, and study planning, built to keep student data private.',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'About' }],
  render: renderAboutPage,
  schema(ctx) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'About StudentTools Hub',
        url: ctx.absolute('/about/'),
        description: 'StudentTools Hub provides five free, private, browser-based academic tools for students.',
        isPartOf: { '@type': 'WebSite', name: ctx.settings.siteName, url: ctx.absolute('/') },
      },
    ];
  },
};
