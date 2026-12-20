import { icon } from '../../utilities/icons.js';
import { escapeHtml } from '../../../scripts/lib/layout.mjs';

export function renderPrivacyPage(ctx) {
  const email = ctx.settings.contactEmail;
  const contactLine = email
    ? `email <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>`
    : 'use the contact method published on the <a href="' + ctx.url('/contact/') + '">Contact page</a> once the site owner configures a contact email';

  return `
    <section class="page-hero">
      ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Privacy Policy' }])}
      <div class="container page-hero__inner">
        <p class="eyebrow">Legal</p>
        <h1>Privacy Policy</h1>
        <p class="page-hero__lead">StudentTools Hub is designed so that the information you enter into the tools stays on your device. This policy explains what is processed in your browser, what may be stored locally, and how hosting, optional advertising, and optional analytics work.</p>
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
            <p>This policy describes the site as built. Before publishing, the owner must review it and fill in the items below. If you add hosting, analytics, advertising, or other third-party services, update this policy to match.</p>
            <ul>
              <li>Confirm the production domain and whether a custom domain is used; update the “Contact” section with a monitored email address (set <code>contactEmail</code> in <code>site.config.js</code>).</li>
              <li>Confirm the hosting provider and its privacy statement if you do not use GitHub Pages.</li>
              <li>Decide whether Google AdSense will be enabled. If yes, configure publisher ID and ad slots, review Google’s current policies and consent requirements (including a Google-certified CMP for EEA, UK, and Swiss visitors), and confirm whether the site is directed to children or teens.</li>
              <li>Decide whether optional analytics will be enabled. If yes, add the measurement ID and confirm the disclosure below matches your configuration.</li>
              <li>Insert your legal entity name, business address (if required), governing jurisdiction, and effective date where applicable. Have a qualified professional review the policy for your jurisdiction.</li>
            </ul>
          </div>

          <h2 id="summary">1. Summary</h2>
          <ul>
            <li><strong>No accounts.</strong> StudentTools Hub does not offer user accounts, sign-ups, or logins.</li>
            <li><strong>Local processing.</strong> Grades, essay text, citation entries, study schedules, and any names you type into a tool are processed in your browser and are not transmitted to us.</li>
            <li><strong>No automatic saving.</strong> Tools do not save your work automatically. Save buttons store data only in your browser’s local storage when you click them.</li>
            <li><strong>No student content in ads or analytics.</strong> Advertising and optional analytics, if enabled, do not receive the content you type into the tools.</li>
            <li><strong>Disabled by default.</strong> Advertising and analytics are disabled in the default configuration. The site sets no cookies of its own.</li>
          </ul>

          <h2 id="information-you-enter">2. Information you enter into the tools</h2>
          <p>The tools ask for information such as course names, letter grades, credit hours, grade point values, assignment categories, citation source details (author names, dates, titles, URLs, DOIs), essay or notes text, subject names, exam and assignment deadlines, and study availability.</p>
          <p>This information is handled entirely by JavaScript running in your browser tab. It is not sent to StudentTools Hub, stored on a server we control, or shared with third parties by the tools. Because the site has no backend database, we cannot access, view, or recover anything you type.</p>
          <p>If you close or refresh the page, information that was not explicitly saved is lost. We recommend keeping your own copy of any essay, citation list, or schedule you want to keep.</p>

          <h2 id="browser-storage">3. Browser local storage</h2>
          <p>Some features use your browser’s local storage so you can return to saved work on the same device. Local storage is kept by your browser and is not automatically sent to any server. The table below lists every key the site uses.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Storage key</th><th scope="col">What it stores</th><th scope="col">When it is written</th></tr></thead>
              <tbody>
                <tr><td><code>studenttools-hub:theme</code></td><td>Your light or dark mode preference</td><td>When you use the theme toggle</td></tr>
                <tr><td><code>studenttools-hub:gpa-calculator:v1</code></td><td>Your GPA calculator entries, selected scale, custom scale values, and cumulative fields</td><td>Only when you click “Save calculation”</td></tr>
                <tr><td><code>studenttools-hub:apa-bibliography:v1</code></td><td>Your saved bibliography entries and their formatted citations</td><td>Only when you click “Save locally” in the bibliography</td></tr>
                <tr><td><code>studenttools-hub:word-counter:draft:v1</code></td><td>Your draft text, word goal, and reading and speaking speeds</td><td>Only when you click “Save draft”</td></tr>
                <tr><td><code>studenttools-hub:study-schedule:v1</code></td><td>Your subjects, availability settings, generated schedule, completion checkmarks, and selected view</td><td>Only when you click “Save locally” in the schedule</td></tr>
                <tr><td><code>studenttools-hub:consent</code></td><td>Your choice to allow or decline optional advertising and analytics</td><td>Only when advertising or analytics is enabled and you answer the consent banner</td></tr>
              </tbody>
            </table>
          </div>
          <p>Saved data remains in your browser until you remove it using the matching clear or delete button, switch the theme back, or clear site data in your browser settings. Clearing browser data, using private browsing, or switching devices or browsers may remove saved data. There is no server-side copy to restore.</p>

          <h2 id="hosting">4. Hosting and server logs</h2>
          <p>StudentTools Hub is a static website. It is designed to be hosted on GitHub Pages, which serves the site’s files. Like most hosting providers, GitHub may automatically record standard technical information when it delivers a web page, such as IP address, browser user agent, requested URL, referring page, and timestamps, in connection with security, reliability, and aggregate usage measurement. We do not control those logs and do not combine them with information you enter into the tools. GitHub processes this information under its own privacy statement: <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">GitHub General Privacy Statement</a>.</p>
          <p>If the site owner uses a different hosting provider or custom domain, that provider’s practices apply instead. The owner must update this section before publishing with any non-GitHub hosting details.</p>

          <h2 id="advertising">5. Advertising (Google AdSense)</h2>
          <p>Advertising is <strong>disabled by default</strong>. When enabled by the site owner, StudentTools Hub uses Google AdSense to display clearly labeled advertisements. Advertisements are kept separate from tool controls, buttons, navigation, and text editors, and they never impersonate a StudentTools Hub tool.</p>
          <p>When AdSense is enabled and loaded, Google and its partners may use cookies, local storage, web beacons, IP address, device information, and similar technologies to deliver, measure, and — where you have consented or where permitted — personalize advertisements. Those technologies are set by Google, not by StudentTools Hub. We do not send the grades, essay text, citation entries, schedules, or names you type into the tools to AdSense.</p>
          <ul>
            <li><strong>Consent controls.</strong> When advertising is enabled, the site includes a consent banner. If you decline, AdSense is not loaded and ad spaces stay hidden. You can revisit your choice at any time with the “Ad consent settings” link in the footer.</li>
            <li><strong>EEA, UK, and Swiss visitors.</strong> Where required, the site owner must use a Google-certified consent management platform (CMP) configured through AdSense Privacy &amp; messaging so that consent is collected and signaled as Google requires. The built-in consent banner is a first-party gate, not a substitute for a certified CMP where one is legally required.</li>
            <li><strong>Managing Google ads.</strong> You can learn how Google uses information from sites that use its services at <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Google’s Advertising Policies</a> and manage personalized ads through <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>.</li>
            <li><strong>Children and teens.</strong> StudentTools Hub is intended for college and university students and is not directed to children under 13. The site owner must configure AdSense appropriately for child and teen audiences, including any required child-directed treatment or age-related protections, before enabling advertising.</li>
          </ul>

          <h2 id="analytics">6. Optional analytics</h2>
          <p>Analytics is <strong>disabled by default</strong>. If the site owner enables optional analytics, the site loads Google Analytics 4 using the owner’s measurement ID to understand aggregate traffic and usage, such as page views, approximate region, device category, and referral source. Google Analytics may set cookies or use identifiers for this purpose. The site does not send tool inputs, saved text, citations, grades, schedules, or names to analytics, and no custom analytics events containing student-entered content are implemented.</p>
          <p>When analytics requires consent, it loads only after you accept the consent banner. If analytics is enabled without a consent requirement, the owner should confirm that this matches applicable law. If you decline optional analytics, no analytics script is loaded.</p>

          <h2 id="cookies">7. Cookies</h2>
          <p>The StudentTools Hub site itself does not set cookies. It uses browser local storage only for the optional features described above. Third-party cookies or identifiers may be used only if the site owner enables Google AdSense or Google Analytics, as described in those sections. You can block or delete cookies and local storage through your browser settings, although blocking local storage will prevent optional save features from working.</p>

          <h2 id="your-choices">8. Your choices and rights</h2>
          <ul>
            <li><strong>Clear saved data.</strong> Use the Clear saved or Delete saved draft buttons in each tool, or clear site data in your browser.</li>
            <li><strong>Change ad or analytics consent.</strong> Use “Ad consent settings” in the footer when advertising or analytics is enabled, or clear the consent entry in your browser storage.</li>
            <li><strong>Use the tools without saving.</strong> Every tool works fully without clicking any save button. Nothing is stored unless you choose it.</li>
            <li><strong>Contact.</strong> Depending on where you live, you may have rights to access, correct, delete, or restrict processing of personal data, or to object to certain processing. Because we do not hold tool inputs on a server, most requests concern local browser data you can delete directly or data processed by Google or the hosting provider. Questions can be sent to ${contactLine}.</li>
          </ul>

          <h2 id="children">9. Children’s privacy</h2>
          <p>StudentTools Hub is designed for college and university students and is not directed to children under 13. We do not knowingly collect personal information from children. Because the tools do not transmit entries to us, we do not knowingly receive personal information from any visitor through the tools. If you believe a child has sent personal information by email, contact us so it can be removed. Site owners enabling advertising or analytics must comply with applicable child and teen privacy and advertising rules.</p>

          <h2 id="third-party-links">10. Third-party links</h2>
          <p>Guides and tool pages link to external resources such as the official APA Style website and GitHub’s privacy statement. Those websites have their own privacy practices, and this policy does not apply to them. Advertising, when enabled, is served by Google and is subject to Google’s policies.</p>

          <h2 id="changes">11. Changes to this policy</h2>
          <p>This policy may be updated when the site’s features, legal requirements, or third-party services change. The “Last updated” date at the top shows when it was last revised. If advertising or analytics is enabled, or a new integration is added, the owner must update this policy before those features go live.</p>

          <h2 id="contact">12. Contact</h2>
          <p>For privacy questions about StudentTools Hub, ${contactLine}.</p>

          <div class="callout"><strong>Plain-language reminder:</strong> your grades, essays, citations, and schedules stay in your browser; save buttons are optional; ads and analytics are off unless the site owner turns them on with the disclosures and consent controls described here.</div>
        </div>
      </div>
    </section>`;
}

export const privacyPage = {
  path: '/privacy-policy/',
  key: 'privacy-policy',
  pageType: 'legal',
  entry: 'page',
  activeNav: '',
  title: 'Privacy Policy | StudentTools Hub',
  metaDescription:
    'StudentTools Hub privacy policy: local browser processing, optional local storage, hosting logs, Google AdSense consent controls, optional analytics, and your choices.',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Privacy Policy' }],
  render: renderPrivacyPage,
  schema(ctx) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Privacy Policy',
        url: ctx.absolute('/privacy-policy/'),
        description: 'Privacy policy for StudentTools Hub.',
      },
    ];
  },
};

void icon;
