import { icon } from '../../utilities/icons.js';
import { faqSchema } from '../../../scripts/lib/layout.mjs';

const FAQS = [
  {
    q: 'How do I calculate what I need on my final exam?',
    a: 'Multiply your current grade by the percentage of the course that is already completed, subtract that from your target grade, and divide by the final exam weight as a decimal. For an 80% current grade, a 30% final, and an 85% target: (85 − 80 × 0.70) ÷ 0.30 = 96.67%.',
  },
  {
    q: 'What does it mean if I need more than 100% on the final?',
    a: 'It means your target cannot be reached through the final exam alone with the weights you entered. The calculator shows the highest overall grade still possible. Check your syllabus for extra credit or dropped scores, confirm the weights, and talk with your instructor about a realistic goal.',
  },
  {
    q: 'Can I still pass if my current grade is low?',
    a: 'Enter your school’s passing percentage in the passing threshold field. The calculator shows the score you need just to pass alongside the score you need for your target. If even 100% on the final is not enough to pass, the result will say so.',
  },
  {
    q: 'How does the weighted assignment calculator handle ungraded work?',
    a: 'Leave the score blank for categories that are not graded yet. The calculator shows your current grade on graded work, the weighted points you have earned, and the score you need on the remaining weight to reach your target. Category weights should add up to 100%.',
  },
  {
    q: 'What is the difference between percentage weights and points?',
    a: 'Percentage weights divide the course into shares such as 20% homework and 30% final. Points-based courses award fixed points per assignment and divide total points earned by total points possible. Use the matching tab so you do not mix the two methods.',
  },
  {
    q: 'Are the results official?',
    a: 'No. Results are estimates based on the numbers you enter and assume your current grade covers all completed work. Your instructor’s gradebook may use extra decimal places, dropped scores, or updated weights. Confirm important decisions with your syllabus and instructor.',
  },
];

export function renderFinalGradePage(ctx) {
  return `
    <section class="page-hero page-hero--tool">
      ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Final Grade Calculator' }])}
      <div class="container page-hero__inner">
        <p class="eyebrow">Grade Tools</p>
        <h1>Final Grade Calculator</h1>
        <p class="page-hero__lead">Find the grade you need on your final exam, compare your target with a passing threshold, and calculate weighted assignment or points-based grades. Enter your numbers once and see what it takes to reach your goal.</p>
        <div class="page-hero__meta">
          <span class="badge badge--indigo">${icon('target')} Final exam &amp; pass check</span>
          <span class="badge badge--blue">${icon('layers')} Weighted assignments</span>
          <span class="badge badge--teal">${icon('lock')} Private &amp; local</span>
        </div>
      </div>
    </section>

    <div class="container tool-workspace">
      <div id="final-grade-app" data-tool="final-grade-calculator">
        <noscript><p class="noscript-note">The Final Grade Calculator needs JavaScript to run. Please enable JavaScript in your browser; all calculations happen on your device.</p></noscript>
      </div>
    </div>

    <section class="article-section">
      <div class="container article-shell">
        <article class="article-main prose">
          <h2 id="what-it-does">What this final grade calculator does</h2>
          <p>This tool answers three related questions with one workspace:</p>
          <ul>
            <li><strong>Final exam grade:</strong> What score do I need on the final exam to reach my target overall grade? What do I need just to pass?</li>
            <li><strong>Weighted assignments:</strong> Given categories with different weights and some ungraded work, what is my current grade and what do I need on what remains?</li>
            <li><strong>Points-based course:</strong> If my grade is based on total points, how many points do I need on the final exam?</li>
          </ul>
          <p>For the final exam tab, the calculation assumes your current grade represents all completed work and the final exam is the only remaining component. If the final is worth <strong>W</strong> percent, completed work is worth <strong>100 − W</strong> percent. The final exam has to supply the difference between your target and the contribution from completed work:</p>
          <div class="formula-box">Required final exam grade = (Target grade − Current grade × Completed weight) ÷ Final exam weight</div>
          <p>Weights must be converted from percentages to decimals: a 30% final is 0.30, and the completed weight is 0.70. The calculator handles that conversion for you and explains the assumptions behind each result.</p>

          <h2 id="how-to-use">How to use the calculator</h2>
          <ol>
            <li><strong>Open the tab that matches your syllabus.</strong> Use <em>Final exam grade</em> for a single remaining exam, <em>Weighted assignments</em> for categories with different weights, and <em>Points-based</em> for total-point courses.</li>
            <li><strong>Enter your current grade, target grade, and final exam weight.</strong> Add your school’s passing threshold if you want to compare what you need just to pass with what you need for your goal.</li>
            <li><strong>Read the result and its explanation.</strong> The result card shows the score you need, whether the target is achievable, the highest and lowest overall grades still possible, and the assumptions behind the calculation.</li>
            <li><strong>Try the other tabs if your course is more complex.</strong> The weighted tab lets you leave ungraded categories blank, and the points tab converts points into the score needed on the final.</li>
            <li><strong>Adjust and recalculate.</strong> Change any input to update the result instantly. Use <em>Reset</em> to clear the tab or <em>Try example</em> to reload the worked example.</li>
          </ol>

          <h2 id="worked-example">Worked example: 80% current grade, 30% final, 85% target</h2>
          <p>Suppose your current grade is 80%, your final exam is worth 30% of the course grade, and you want at least 85% overall.</p>
          <div class="example-card">
            <span class="example-card__eyebrow">${icon('sparkles')} Sample calculation</span>
            <h3>Finding the score needed on the final</h3>
            <ol>
              <li>Completed work is worth 100% − 30% = 70%, or 0.70 as a decimal.</li>
              <li>Your current grade contributes 80 × 0.70 = 56 percentage points.</li>
              <li>You need 85 − 56 = 29 more points from the final exam.</li>
              <li>Divide by the final weight: 29 ÷ 0.30 = 96.666…%.</li>
            </ol>
            <div class="example-result"><span>Final exam score needed for 85% overall</span><strong>≈ 96.67%</strong></div>
            <p class="field__hint mt-2">A 100% on the final would give you 56 + 30 = 86.00% overall. A 0% would leave you at 56.00%.</p>
          </div>
          <p>Now check what you need just to pass at 60%: (60 − 56) ÷ 0.30 = <strong>13.33%</strong>. You need 96.67% for your target, but only 13.33% to pass. Seeing both numbers helps you decide how to spend your study time. The calculator displays both comparisons side by side when you enter a passing threshold.</p>

          ${ctx.adSlot('final-example', 'inline')}

          <h2 id="weighted-grades">Weighted assignments and incomplete grading</h2>
          <p>Weighted courses split your grade across categories. Each category contributes its weight multiplied by your score in that category. For example, suppose your syllabus lists Homework 20%, Quizzes 20%, Midterm 25%, and Final Exam 35%. You have scores of 92%, 84%, and 78% on the first three categories, and the final exam is not graded yet.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Category</th><th scope="col" class="num">Weight</th><th scope="col" class="num">Score</th><th scope="col" class="num">Weighted points</th></tr></thead>
              <tbody>
                <tr><td>Homework</td><td class="num">20%</td><td class="num">92%</td><td class="num">20 × 0.92 = 18.40</td></tr>
                <tr><td>Quizzes</td><td class="num">20%</td><td class="num">84%</td><td class="num">20 × 0.84 = 16.80</td></tr>
                <tr><td>Midterm</td><td class="num">25%</td><td class="num">78%</td><td class="num">25 × 0.78 = 19.50</td></tr>
                <tr><td>Final Exam</td><td class="num">35%</td><td class="num">Not graded</td><td class="num">—</td></tr>
              </tbody>
              <tfoot><tr><td>Totals</td><td class="num">100%</td><td class="num">—</td><td class="num">54.70 earned · 35 remaining</td></tr></tfoot>
            </table>
          </div>
          <p>Your <strong>current course points</strong> are 54.70 out of 100. Your average on graded work is 54.70 ÷ 65 = 84.15%, but that is not your final grade yet because 35% of the course is still ungraded. To finish with 85% overall, you need (85 − 54.70) ÷ 35 × 100 = <strong>86.57%</strong> on the remaining work.</p>
          <p>When you enter categories, the calculator checks that the weights add up to 100%. If they total 70% or 120%, it shows your current weighted points but pauses the target comparison and explains that the weights need fixing. That prevents misleading advice based on an incomplete syllabus.</p>

          ${ctx.adSlot('final-inline', 'inline')}

          <h2 id="result-messages">What each result message means</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Situation</th><th scope="col">What the result means</th></tr></thead>
              <tbody>
                <tr><td><strong>Achievable</strong></td><td>The required score is between 0% and 100%. The result shows the minimum final exam score you need, rounded to two decimal places.</td></tr>
                <tr><td><strong>Not achievable</strong></td><td>The required score is above 100%. Even a perfect final would not reach the target; the result shows the highest overall grade still possible and how far short it falls.</td></tr>
                <tr><td><strong>Already secured</strong></td><td>The required score is 0% or less. Even a 0% on the final leaves you at or above your target.</td></tr>
                <tr><td><strong>Final worth 0%</strong></td><td>The final exam does not affect your grade. Your overall grade stays at your current grade, so the target is either already met or cannot be changed by the final.</td></tr>
                <tr><td><strong>Final worth 100%</strong></td><td>The final exam is your entire course grade. You need exactly your target percentage on it, and your current grade does not change the result.</td></tr>
                <tr><td><strong>Missing or invalid inputs</strong></td><td>Blank fields, grades outside 0–100%, or negative weights produce a clear error list instead of a result. Fix the listed entries and calculate again.</td></tr>
              </tbody>
            </table>
          </div>
          <p>For a points-based course, the same logic works in points instead of percentages. If you have 680 of 800 points and the final is worth 200 points, the course total is 1,000 points. An 85% target requires 850 points, so you need 170 of the 200 final points, which is 85%. The points tab shows the required points, the equivalent percentage, and the best and worst overall grades still possible.</p>

          <h2 id="common-mistakes">Common mistakes to avoid</h2>
          <ul>
            <li><strong>Using the wrong completed weight.</strong> If the final is worth 30%, your current grade only covers 70% of the course. Using 100% makes the required score look far too low.</li>
            <li><strong>Dividing by the weight as a whole number.</strong> Divide by 0.30, not 30.</li>
            <li><strong>Treating your current grade as points.</strong> An 80% current grade contributes 56 points when 70% of the course is complete, not 80 points.</li>
            <li><strong>Forgetting that weights must total 100%.</strong> If your category weights add up to 90%, your grade scale is incomplete and the target comparison will not be reliable.</li>
            <li><strong>Ignoring rounding and gradebook rules.</strong> Instructors may drop the lowest quiz, round only at the end, or update weights. Check the latest syllabus and gradebook.</li>
          </ul>

          <h2 id="faq">Frequently asked questions</h2>
          ${ctx.faq(FAQS, 'final')}

          <div class="article-block">
            <h2>Related tools</h2>
            ${ctx.relatedTools('final-grade')}
          </div>
        </article>

        <aside class="article-sidebar" aria-label="Final grade guide sidebar">
          ${ctx.adSlot('final-sidebar', 'sidebar')}
          <div class="sidebar-card">
            <h2>${icon('list')} On this page</h2>
            <ul class="toc-list">
              <li><a href="#what-it-does">What this tool does</a></li>
              <li><a href="#how-to-use">How to use it</a></li>
              <li><a href="#worked-example">Worked example</a></li>
              <li><a href="#weighted-grades">Weighted assignments</a></li>
              <li><a href="#result-messages">Result messages</a></li>
              <li><a href="#common-mistakes">Common mistakes</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>
          <div class="sidebar-card sidebar-card--soft">
            <h2>${icon('book-open')} Keep learning</h2>
            <ul class="sidebar-links">
              <li><a href="${ctx.url('/guides/how-to-calculate-final-grade/')}">${icon('arrow-up-right')} How to calculate your final grade</a></li>
              <li><a href="${ctx.url('/gpa-calculator/')}">${icon('calculator')} GPA Calculator</a></li>
              <li><a href="${ctx.url('/study-schedule-generator/')}">${icon('calendar-check')} Study Schedule Generator</a></li>
            </ul>
          </div>
          <div class="sidebar-card sidebar-card--teal">
            <h2>${icon('shield')} Nothing leaves your browser</h2>
            <p>Your grades and targets are calculated locally. Nothing is uploaded or saved unless you choose to save it in another tool.</p>
          </div>
        </aside>
      </div>
    </section>`;
}

export const finalGradePage = {
  path: '/final-grade-calculator/',
  key: 'final-grade',
  pageType: 'tool',
  entry: 'final-grade',
  activeNav: 'grades',
  title: 'Final Grade Calculator — What Do I Need on My Final Exam? | StudentTools Hub',
  metaDescription:
    'Free final grade calculator. Find the score you need on your final exam, compare a passing threshold, and calculate weighted assignment or points-based grades.',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Final Grade Calculator' }],
  render: renderFinalGradePage,
  schema(ctx) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Final Grade Calculator',
        url: ctx.absolute('/final-grade-calculator/'),
        description: 'Find the final exam grade you need, compare a pass/fail threshold, and calculate weighted assignment or points-based course grades.',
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
