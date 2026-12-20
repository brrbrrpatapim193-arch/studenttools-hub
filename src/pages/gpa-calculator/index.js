import { icon } from '../../utilities/icons.js';
import { faqSchema } from '../../../scripts/lib/layout.mjs';

const FAQS = [
  {
    q: 'How is GPA calculated?',
    a: 'Multiply each course’s grade point value by its credit hours to get quality points. Add the quality points for all included courses, then divide by the total included credit hours.',
  },
  {
    q: 'What is the difference between semester GPA and cumulative GPA?',
    a: 'Semester GPA covers only the courses you enter for one term. Cumulative GPA combines your previous college coursework with your new courses, using previous GPA × previous credits plus new quality points.',
  },
  {
    q: 'Does this calculator use my school’s grading scale?',
    a: 'Only if you select or enter it. The tool includes a standard 4.0 scale, a 4.0 scale with plus/minus grades, and an editable custom scale. Grading scales vary by school, so check your catalog or transcript key and customize the values if needed.',
  },
  {
    q: 'How do pass/fail or ungraded courses affect my GPA?',
    a: 'Courses marked pass/fail, credit/no-credit, incomplete, withdrawn, or audited are usually excluded from GPA calculations. Choose the matching grade code or uncheck Count for that course, and confirm your school’s policy.',
  },
  {
    q: 'Why does my result differ slightly from my transcript?',
    a: 'Your school may use a rounded previous GPA, different grade points, transfer credit rules, repeated-course policies, or more decimal places. Treat the calculator as a close estimate and ask your registrar when an exact figure matters.',
  },
  {
    q: 'Is my grade information private?',
    a: 'Yes. Calculations run entirely in your browser and nothing is uploaded. The Save calculation button stores your entries only in this browser’s local storage, and you can clear that saved data at any time.',
  },
];

export function renderGpaPage(ctx) {
  return `
    <section class="page-hero page-hero--tool">
      ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'GPA Calculator' }])}
      <div class="container page-hero__inner">
        <p class="eyebrow">Grade Tools</p>
        <h1>GPA Calculator</h1>
        <p class="page-hero__lead">Calculate your semester GPA or estimate your updated cumulative GPA using credit-weighted grade points. Supports a standard 4.0 scale, plus/minus grades, and fully custom grading scales — right in your browser.</p>
        <div class="page-hero__meta">
          <span class="badge badge--blue">${icon('calculator')} Credit-weighted</span>
          <span class="badge badge--teal">${icon('lock')} Private &amp; local</span>
          <span class="badge badge--outline">${icon('check-circle')} Free · No sign-up</span>
        </div>
      </div>
    </section>

    <div class="container tool-workspace">
      <div id="gpa-app" data-tool="gpa-calculator">
        <noscript><p class="noscript-note">The GPA Calculator needs JavaScript to run. Please enable JavaScript in your browser; all calculations happen on your device.</p></noscript>
      </div>
    </div>

    <section class="article-section">
      <div class="container article-shell">
        <article class="article-main prose">
          <h2 id="what-it-does">What this GPA calculator does</h2>
          <p>Your grade point average is a <strong>credit-weighted average</strong> of your grades. A four-credit course changes your GPA more than a one-credit course, so simply averaging letter grades gives the wrong answer. This calculator applies the standard formula colleges use:</p>
          <div class="formula-box">Quality points for a course = grade point value × credit hours<br>GPA = total quality points ÷ total included credits</div>
          <p>Enter each course, choose its letter grade, and confirm the credit hours. The calculator fills in the grade point value from your selected scale, but you can edit a course’s grade points if your school uses an honors adjustment or another value. Courses you mark as pass/fail, incomplete, withdrawn, audited, or otherwise excluded stay in your list but do not enter the formula. Zero-credit courses are also excluded, with a note explaining why.</p>
          <p><strong>Grading scales vary between schools.</strong> Some use a standard 4.0 scale, some add plus and minus steps, and others use 4.3, 5.0, or percentage-based systems. The calculator lets you switch between common scales or edit every grade value in the custom scale panel. Always confirm the scale with your school before making decisions that depend on the result.</p>

          <h2 id="how-to-use">How to use the GPA calculator</h2>
          <ol>
            <li><strong>Choose semester or cumulative GPA.</strong> Semester mode calculates the GPA for the courses currently listed. Cumulative mode also asks for your previous cumulative GPA and previous completed credits.</li>
            <li><strong>Select your grading scale.</strong> Pick Standard 4.0, 4.0 with plus/minus, or Custom scale. In custom mode, edit the grade labels and point values below the scale menu.</li>
            <li><strong>Enter each course.</strong> Type a course name, select a letter grade, and enter the credit hours from your transcript or syllabus. Use <em>Add course</em> for more rows and the trash button to remove one.</li>
            <li><strong>Check the grade points and Count box.</strong> Grade points fill in automatically. Uncheck <em>Count</em> for a course that should not affect your GPA, or choose an excluded grade code such as P, W, or I.</li>
            <li><strong>Calculate.</strong> Select <em>Calculate GPA</em> to see your GPA, total credits, total quality points, and a course-by-course breakdown. If you change an entry, the result updates automatically.</li>
            <li><strong>Save only if you want to.</strong> <em>Save calculation</em> stores your entries in this browser. <em>Load saved</em> restores them, and <em>Clear saved</em> removes the saved copy. Nothing is saved automatically.</li>
          </ol>

          ${ctx.adSlot('gpa-inline', 'inline')}

          <h2 id="worked-example">Worked example: Mathematics and English</h2>
          <p>Suppose you take Mathematics (grade A, 3 credits) and English (grade B, 4 credits) on a standard 4.0 scale where A = 4.0 and B = 3.0.</p>
          <div class="example-card">
            <span class="example-card__eyebrow">${icon('sparkles')} Sample calculation</span>
            <h3>Two courses, different credit hours</h3>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th scope="col">Course</th><th scope="col">Grade</th><th scope="col" class="num">Credits</th><th scope="col" class="num">Grade points</th><th scope="col" class="num">Quality points</th></tr></thead>
                <tbody>
                  <tr><td>Mathematics</td><td>A</td><td class="num">3</td><td class="num">4.0</td><td class="num">4.0 × 3 = 12.0</td></tr>
                  <tr><td>English</td><td>B</td><td class="num">4</td><td class="num">3.0</td><td class="num">3.0 × 4 = 12.0</td></tr>
                </tbody>
                <tfoot><tr><td colspan="2">Total</td><td class="num">7</td><td class="num">—</td><td class="num">24.0</td></tr></tfoot>
              </table>
            </div>
            <div class="example-result"><span>GPA = 24.0 ÷ 7 =</span><strong>3.43</strong></div>
            <p class="field__hint mt-2">The exact result is 3.42857…, which rounds to 3.43. English earns the same quality points as Mathematics despite the lower grade because it carries four credits instead of three.</p>
          </div>
          <p>You can reproduce this example in the calculator with the <em>Try example</em> button. If you switch to the plus/minus scale, A is still 4.0 and B is still 3.0, so the result remains 3.43. Change English to B+ and the result becomes (12.0 + 13.2) ÷ 7 = 3.60.</p>

          ${ctx.adSlot('gpa-example', 'inline')}

          <h2 id="cumulative-gpa">Cumulative GPA: combining old and new coursework</h2>
          <p>Cumulative GPA includes every course that counts toward your degree, not just this term. Switch to <strong>Cumulative GPA</strong> to enter your previous cumulative GPA and previous completed credits along with your new courses. The calculator combines previous quality points with new quality points:</p>
          <div class="formula-box">Updated cumulative GPA = (previous GPA × previous credits + new quality points) ÷ (previous credits + new credits)</div>
          <p>For example, suppose you have a 3.20 cumulative GPA after 60 credits and then earn the 24 quality points from the Mathematics and English example above:</p>
          <ul>
            <li>Previous quality points: 3.20 × 60 = 192.00</li>
            <li>Combined quality points: 192.00 + 24.00 = 216.00</li>
            <li>Combined credits: 60 + 7 = 67</li>
            <li>Updated cumulative GPA: 216.00 ÷ 67 = 3.2239… → <strong>3.22</strong></li>
          </ul>
          <div class="callout"><strong>About rounding:</strong> your transcript usually shows a rounded GPA such as 3.20 instead of 3.196. Multiplying that rounded value by 60 can shift the estimate slightly. Transfer credits, pass/fail courses, repeated courses, and grade replacement rules can shift it more. If you need the unrounded figure, your registrar has it.</div>
          <p>If you have no previous college credits, enter 0 for previous completed credits. The calculator then treats your new coursework as the starting point for your cumulative GPA.</p>

          <h2 id="gpa-scales">Understanding different GPA scales</h2>
          <p>The two most common four-point scales are shown below. Neither is universal: some schools do not award minus grades, some count an A+ as 4.3 or 4.0, and others use a 5.0 or percentage system.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Grade</th><th scope="col" class="num">Standard 4.0</th><th scope="col" class="num">4.0 with plus/minus</th></tr></thead>
              <tbody>
                <tr><td>A</td><td class="num">4.0</td><td class="num">4.0</td></tr>
                <tr><td>A−</td><td class="num">—</td><td class="num">3.7</td></tr>
                <tr><td>B+</td><td class="num">—</td><td class="num">3.3</td></tr>
                <tr><td>B</td><td class="num">3.0</td><td class="num">3.0</td></tr>
                <tr><td>B−</td><td class="num">—</td><td class="num">2.7</td></tr>
                <tr><td>C+</td><td class="num">—</td><td class="num">2.3</td></tr>
                <tr><td>C</td><td class="num">2.0</td><td class="num">2.0</td></tr>
                <tr><td>D</td><td class="num">1.0</td><td class="num">1.0</td></tr>
                <tr><td>F</td><td class="num">0.0</td><td class="num">0.0</td></tr>
              </tbody>
            </table>
          </div>
          <p>The plus/minus preset in this calculator also includes C− (1.7), D+ (1.3), and D− (0.7). If your school uses different steps, select <strong>Custom scale</strong> and edit the values. For deeper explanations and more examples, read our guide on <a href="${ctx.url('/guides/how-to-calculate-gpa/')}">how to calculate GPA</a>.</p>

          <h2 id="common-mistakes">Common mistakes to avoid</h2>
          <ul>
            <li><strong>Averaging GPAs equally.</strong> A one-credit A and a four-credit C do not average to 3.0; weighted by credits, they give (4 + 8) ÷ 5 = 2.4.</li>
            <li><strong>Mixing grading scales.</strong> Do not use A− = 3.7 if your school does not award minus grades, and do not combine 4.0 and 5.0 values in one calculation.</li>
            <li><strong>Including excluded courses.</strong> Pass/fail, incomplete, withdrawn, and zero-credit courses usually do not carry grade points.</li>
            <li><strong>Using a rounded previous GPA.</strong> Rounding has a small effect that grows with the number of previous credits.</li>
            <li><strong>Ignoring school policies.</strong> Repeated courses, transfer credits, and grade forgiveness rules can change which courses belong in the calculation.</li>
          </ul>

          <h2 id="faq">Frequently asked questions</h2>
          ${ctx.faq(FAQS, 'gpa')}

          <div class="article-block">
            <h2>Related tools</h2>
            ${ctx.relatedTools('gpa')}
          </div>
        </article>

        <aside class="article-sidebar" aria-label="GPA guide sidebar">
          ${ctx.adSlot('gpa-sidebar', 'sidebar')}
          <div class="sidebar-card">
            <h2>${icon('list')} On this page</h2>
            <ul class="toc-list">
              <li><a href="#what-it-does">What this tool does</a></li>
              <li><a href="#how-to-use">How to use it</a></li>
              <li><a href="#worked-example">Worked example</a></li>
              <li><a href="#cumulative-gpa">Cumulative GPA</a></li>
              <li><a href="#gpa-scales">GPA scales</a></li>
              <li><a href="#common-mistakes">Common mistakes</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>
          <div class="sidebar-card sidebar-card--soft">
            <h2>${icon('book-open')} Keep learning</h2>
            <ul class="sidebar-links">
              <li><a href="${ctx.url('/guides/how-to-calculate-gpa/')}">${icon('arrow-up-right')} How to calculate GPA</a></li>
              <li><a href="${ctx.url('/final-grade-calculator/')}">${icon('target')} Final Grade Calculator</a></li>
              <li><a href="${ctx.url('/study-schedule-generator/')}">${icon('calendar-check')} Study Schedule Generator</a></li>
            </ul>
          </div>
          <div class="sidebar-card sidebar-card--teal">
            <h2>${icon('shield')} Your grades stay private</h2>
            <p>Every calculation runs in your browser. Your course names, grades, and credits are never uploaded. Saved calculations stay in this browser until you clear them.</p>
          </div>
        </aside>
      </div>
    </section>`;
}

export const gpaPage = {
  path: '/gpa-calculator/',
  key: 'gpa',
  pageType: 'tool',
  entry: 'gpa',
  activeNav: 'grades',
  title: 'GPA Calculator — Free Semester & Cumulative GPA Tool | StudentTools Hub',
  metaDescription:
    'Free GPA calculator for college students. Calculate semester and cumulative GPA with credit hours, plus/minus grades, custom scales, and pass/fail exclusions.',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'GPA Calculator' }],
  render: renderGpaPage,
  schema(ctx) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'GPA Calculator',
        url: ctx.absolute('/gpa-calculator/'),
        description: 'Calculate semester and cumulative GPA with credit-weighted courses, plus/minus grading, and custom grade scales.',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any modern web browser',
        browserRequirements: 'Requires JavaScript. Runs entirely in the browser.',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@type': 'Organization', name: ctx.settings.siteName, url: ctx.absolute('/') },
      },
      faqSchema(FAQS),
    ];
  },
};
