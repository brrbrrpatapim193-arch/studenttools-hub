import { escapeHtml } from '../../../scripts/lib/layout.mjs';

export function renderTermsPage(ctx) {
  const email = ctx.settings.contactEmail;
  const contactLine = email
    ? `email <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>`
    : 'use the contact method published on the <a href="' + ctx.url('/contact/') + '">Contact page</a> once the site owner configures a contact email';

  return `
    <section class="page-hero">
      ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Terms' }])}
      <div class="container page-hero__inner">
        <p class="eyebrow">Legal</p>
        <h1>Terms of Use</h1>
        <p class="page-hero__lead">These terms explain the educational purpose of StudentTools Hub, the limits of its calculators and citation generator, and your responsibilities when using the site.</p>
      </div>
    </section>

    <section class="section">
      <div class="container container--narrow">
        <div class="legal-shell prose">
          <div class="legal-meta">
            <span><strong>Last updated:</strong> December 20, 2026</span>
            <span><strong>Applies to:</strong> ${escapeHtml(ctx.settings.siteName)}</span>
          </div>

          <div class="owner-checklist">
            <strong>Site owner checklist — complete before publishing</strong>
            <p>These terms are a practical starting template for a free educational website. Before publishing, the owner should review them and complete the following:</p>
            <ul>
              <li>Insert the legal name of the site owner or publisher, a monitored contact email (set <code>contactEmail</code> in <code>site.config.js</code>), and the governing jurisdiction and venue for disputes.</li>
              <li>Confirm that the liability, warranty, and intellectual property sections are appropriate for your situation and comply with local consumer protection rules.</li>
              <li>Update the advertising, analytics, and third-party sections if you enable AdSense, enable analytics, or add services beyond those described here.</li>
              <li>Have a qualified legal professional review the final terms. This template is not legal advice.</li>
            </ul>
          </div>

          <h2 id="acceptance">1. Acceptance of these terms</h2>
          <p>By accessing or using StudentTools Hub, you agree to these Terms of Use and our <a href="${ctx.url('/privacy-policy/')}">Privacy Policy</a>. If you do not agree, please do not use the site. If you use the site on behalf of an institution or organization, you confirm that you have authority to accept these terms for that organization.</p>

          <h2 id="educational-purpose">2. Educational purpose only</h2>
          <p>StudentTools Hub provides free educational tools and explanations for students. The site is for general informational and educational purposes. It is not a transcript service, degree audit, academic advising service, legal service, or official record, and it does not provide professional advice of any kind. Always follow your institution’s official policies and your instructor’s directions.</p>

          <h2 id="calculator-limitations">3. Calculator limitations</h2>
          <ul>
            <li><strong>Estimates only.</strong> The GPA Calculator and Final Grade Calculator produce estimates based only on the numbers and grading scale you enter. They cannot know your school’s rounding rules, dropped scores, extra credit policies, repeated-course rules, transfer credit decisions, or grade replacement policies.</li>
            <li><strong>Grading scales vary.</strong> Schools use different grade point values, plus/minus systems, 4.3 or 5.0 scales, percentage systems, and pass/fail rules. Using the wrong scale produces an inaccurate result. Confirm your school’s scale before relying on a calculation.</li>
            <li><strong>Assumptions.</strong> The final grade calculator assumes your current grade covers all completed work and that the final exam or remaining categories are the only remaining components. Real gradebooks may calculate differently.</li>
            <li><strong>No guarantee of grades.</strong> A calculated target is not a promise that a particular exam score or final grade is achievable, will be recorded, or will satisfy a scholarship, major, or graduation requirement.</li>
          </ul>

          <h2 id="citation-verification">4. Citation generator and academic integrity</h2>
          <p>The APA Citation Generator formats citation details that you manually enter. It does not search for, retrieve, or verify sources, and it does not check whether an author, date, title, DOI, URL, or publisher is accurate or exists. Generated citations may contain errors caused by missing, incomplete, or incorrectly entered information, or by unusual source types that need special APA rules.</p>
          <ul>
            <li>You are responsible for checking every generated reference and in-text citation against the original source, the current APA Style guidance, and your instructor’s requirements before submitting academic work.</li>
            <li>You are responsible for following your institution’s academic integrity and plagiarism policies. A citation generator does not make plagiarism acceptable and does not replace understanding how to attribute sources.</li>
            <li>StudentTools Hub is not affiliated with, endorsed by, or sponsored by the American Psychological Association. “APA” refers to the citation style published by that organization.</li>
          </ul>

          <h2 id="study-schedule">5. Study schedule generator</h2>
          <p>The Study Schedule Generator creates a suggested timetable from the subjects, deadlines, difficulty, priority, availability, session length, and break duration you provide. It is a planning aid, not a guarantee of academic results. Sessions are placed on selected weekdays before each deadline using the rules described on the tool page, but the schedule may not account for every constraint in your life.</p>
          <p>Calendar files (.ics) are generated using local wall-clock times. Calendar applications differ in how they import, display, and synchronize events, so check imported sessions in your calendar app. You are responsible for editing the schedule when your circumstances change and for meeting your actual deadlines.</p>

          <h2 id="your-responsibilities">6. Your responsibilities</h2>
          <ul>
            <li>Provide accurate information and use results critically. Do not rely on a single calculation for high-stakes decisions.</li>
            <li>Keep your own copies of important work. Saved data in browser local storage can be lost if you clear browser data, use private browsing, change devices or browsers, or encounter a storage error.</li>
            <li>Use the site lawfully and do not attempt to disrupt, overload, scrape at abusive volumes, or interfere with the site or its hosting.</li>
            <li>Do not enter other people’s sensitive personal information into the tools unless you have the right to do so.</li>
          </ul>

          <h2 id="intellectual-property">7. Intellectual property</h2>
          <p>The StudentTools Hub name, design, original explanations, guides, interface text, SVG icons, and software code are owned by the site owner or used with permission and are protected by applicable intellectual property laws. You may use the site and print or download your own results for personal, educational, and non-commercial purposes. You may not copy, republish, sell, or redistribute substantial parts of the site or its content as your own product without written permission. Third-party names and trademarks, including Google, AdSense, GitHub, and APA, belong to their respective owners.</p>

          <h2 id="third-party">8. Third-party links, hosting, and advertising</h2>
          <p>The site may link to third-party websites such as the official APA Style site or GitHub. We do not control those websites and are not responsible for their content or privacy practices. StudentTools Hub may be hosted on GitHub Pages and may display clearly labeled advertisements served by Google AdSense if the site owner enables advertising. Advertising does not constitute an endorsement of the advertiser or its products. Your interactions with advertisers are solely between you and the advertiser.</p>

          <h2 id="warranty">9. Disclaimer of warranties</h2>
          <p>To the fullest extent permitted by law, StudentTools Hub is provided “as is” and “as available,” without warranties of any kind, whether express or implied, including implied warranties of merchantability, fitness for a particular purpose, accuracy, and non-infringement. We do not warrant that the site will be uninterrupted, error-free, secure, or free of harmful components, or that any calculation, citation, schedule, or guide is complete or accurate for your particular situation.</p>

          <h2 id="liability">10. Limitation of liability</h2>
          <p>To the fullest extent permitted by law, the site owner and contributors will not be liable for any indirect, incidental, special, consequential, exemplary, or punitive damages, or for any loss of grades, academic standing, data, opportunities, or profits, arising out of or related to your use of or inability to use StudentTools Hub, even if advised of the possibility of such damages. Where liability cannot be excluded, it is limited to the amount you paid to use the site, which is zero for the free tools. Some jurisdictions do not allow certain exclusions, so parts of this section may not apply to you.</p>

          <h2 id="changes">11. Changes and termination</h2>
          <p>We may add, change, suspend, or discontinue any tool, guide, or feature at any time without notice. We may update these terms from time to time; the “Last updated” date shows when they changed. Continued use of the site after changes means you accept the revised terms. If you do not agree, stop using the site.</p>

          <h2 id="governing-law">12. Governing law and contact</h2>
          <p>These terms are governed by the laws of the jurisdiction where the site owner is established, without regard to conflict-of-law rules, unless mandatory local consumer law provides otherwise. The site owner must insert the specific jurisdiction here before publishing. Questions about these terms can be sent by ${contactLine}.</p>

          <div class="callout"><strong>Bottom line:</strong> use the tools as helpful estimates and drafts, check every result against official records and original sources, and keep your own copies of anything important.</div>
        </div>
      </div>
    </section>`;
}

export const termsPage = {
  path: '/terms/',
  key: 'terms',
  pageType: 'legal',
  entry: 'page',
  activeNav: '',
  title: 'Terms of Use | StudentTools Hub',
  metaDescription:
    'Terms of Use for StudentTools Hub: educational purpose, GPA and final grade calculator limitations, citation verification, user responsibilities, and disclaimers.',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Terms' }],
  render: renderTermsPage,
  schema(ctx) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Terms of Use',
        url: ctx.absolute('/terms/'),
        description: 'Terms of Use for StudentTools Hub.',
      },
    ];
  },
};
