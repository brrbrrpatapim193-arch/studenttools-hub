import { icon } from '../../utilities/icons.js';
import { escapeHtml } from '../../../scripts/lib/layout.mjs';

export function renderContactPage(ctx) {
  const email = ctx.settings.contactEmail;
  const hasEmail = Boolean(email);
  const subject = encodeURIComponent('StudentTools Hub feedback');
  const mailto = hasEmail ? `mailto:${encodeURIComponent(email)}?subject=${subject}` : '';

  const contactBody = hasEmail
    ? `
      <div class="contact-card">
        <span class="contact-card__icon">${icon('mail')}</span>
        <h2>Email StudentTools Hub</h2>
        <p>Questions, corrections, accessibility feedback, and partnership or advertising enquiries are welcome by email. This site does not use a contact form, so your message goes straight to the inbox below.</p>
        <div class="contact-email">
          <a class="btn btn--primary btn--lg" href="${mailto}">${icon('mail')} Email <span class="contact-email__address">${escapeHtml(email)}</span></a>
          <button type="button" class="btn btn--secondary btn--lg" data-copy-email="${escapeHtml(email)}">${icon('copy')} Copy email address</button>
        </div>
        <p class="status-text mt-2" data-copy-email-status role="status" aria-live="polite"></p>
        <div class="contact-topics">
          <div class="contact-topic"><strong>Report a problem</strong><span>Tell us which tool you used, what you entered, and what result you expected. Do not send sensitive personal data.</span></div>
          <div class="contact-topic"><strong>Suggest a correction</strong><span>Found a confusing explanation, a typo, or a citation rule that needs another look? Include the page link.</span></div>
          <div class="contact-topic"><strong>Accessibility feedback</strong><span>Describe the barrier you encountered and, if you can, the browser or assistive technology you use.</span></div>
        </div>
      </div>`
    : `
      <div class="contact-card">
        <span class="contact-card__icon">${icon('mail')}</span>
        <h2>Contact email not published yet</h2>
        <p>This copy of StudentTools Hub does not have a contact email configured, so there is no working email link to show. No contact form is provided because a form that cannot send messages would be misleading.</p>
        <div class="owner-checklist" style="text-align:left">
          <strong>For the site owner: finish this page before publishing</strong>
          <ul>
            <li>Set <code>contactEmail</code> in <code>site.config.js</code> (or the <code>CONTACT_EMAIL</code> repository variable in GitHub Actions) to a monitored email address.</li>
            <li>Rebuild and deploy the site. This page will automatically show a working email link and copy button.</li>
            <li>Update the Privacy Policy and Terms of Use with the same email address.</li>
          </ul>
        </div>
        <div class="contact-topics">
          <div class="contact-topic"><strong>Looking for answers?</strong><span>Browse the <a href="${ctx.url('/guides/')}">study guides</a> or check the frequently asked questions on each tool page.</span></div>
          <div class="contact-topic"><strong>Privacy questions</strong><span>Read the <a href="${ctx.url('/privacy-policy/')}">Privacy Policy</a> to see exactly what is stored in your browser and what is never uploaded.</span></div>
          <div class="contact-topic"><strong>Using the tools</strong><span>Every tool is free and works without an account. Open the <a href="${ctx.url('/')}">homepage</a> to choose one.</span></div>
        </div>
      </div>`;

  return `
    <section class="page-hero">
      ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Contact' }])}
      <div class="container page-hero__inner">
        <p class="eyebrow">Contact</p>
        <h1>Contact StudentTools Hub</h1>
        <p class="page-hero__lead">Have a question about a tool, a correction to a guide, or feedback about accessibility? Here is how to reach the site owner.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        ${contactBody}
        <div class="container--narrow" style="padding:0;margin:32px auto 0">
          <div class="surface-note">
            ${icon('shield')}
            <div><strong>Keep personal data out of emails.</strong> Please do not email your full academic record, student ID number, or sensitive personal information. For tool questions, a short description of the inputs and the result you expected is enough.</div>
          </div>
        </div>
      </div>
    </section>`;
}

export const contactPage = {
  path: '/contact/',
  key: 'contact',
  pageType: 'contact',
  entry: 'page',
  activeNav: '',
  title: 'Contact StudentTools Hub — Questions, Corrections & Feedback',
  metaDescription:
    'Contact StudentTools Hub by email for questions, corrections, accessibility feedback, or partnership enquiries. No contact form and no account required.',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Contact' }],
  render: renderContactPage,
  schema(ctx) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact StudentTools Hub',
        url: ctx.absolute('/contact/'),
        description: 'Contact information for StudentTools Hub.',
      },
    ];
  },
};
