import { TOOLS } from '../../content/tools.js';
import { icon } from '../../utilities/icons.js';

export function renderNotFoundPage(ctx) {
  return `
    <section class="not-found">
      <div class="container">
        <div class="not-found__code" aria-hidden="true">404</div>
        <h1>Page not found</h1>
        <p>The page you were looking for does not exist, may have moved, or the link may contain a typo. Try one of the free tools below or head back to the homepage.</p>
        <div class="hero-actions" style="justify-content:center">
          <a class="btn btn--primary btn--lg" href="${ctx.url('/')}">${icon('arrow-left')} Back to homepage</a>
          <a class="btn btn--secondary btn--lg" href="${ctx.url('/guides/')}">${icon('book-open')} Browse guides</a>
        </div>
        <div class="not-found__links">
          ${TOOLS.map((tool) => `<a class="btn btn--secondary btn--sm" href="${ctx.url(tool.path)}">${icon(tool.icon)} ${tool.name}</a>`).join('')}
        </div>
      </div>
    </section>`;
}

export const notFoundPage = {
  path: '/404.html',
  key: '404',
  pageType: 'not-found',
  entry: 'page',
  activeNav: '',
  title: 'Page Not Found (404) | StudentTools Hub',
  metaDescription: 'The page you requested could not be found. Browse the free GPA calculator, final grade calculator, APA citation generator, word counter, and study schedule generator.',
  breadcrumbs: [],
  render: renderNotFoundPage,
};
