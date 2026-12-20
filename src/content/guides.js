/**
 * Original educational guides. Each guide renders as a static, indexable page
 * under /guides/<slug>/ and appears on the Guides hub and homepage.
 */
export const GUIDES = Object.freeze([
  {
    slug: 'how-to-calculate-gpa',
    path: '/guides/how-to-calculate-gpa/',
    category: 'Grades',
    categoryKey: 'grades',
    title: 'How to Calculate GPA: A Step-by-Step Guide',
    cardTitle: 'How to Calculate GPA: A Step-by-Step Guide',
    excerpt: 'Learn the weighted GPA formula, how credit hours change your average, how to combine a previous GPA with new grades, and why grading scales differ by school.',
    description: 'Learn how to calculate semester and cumulative GPA with credit-weighted grade points, worked examples, and a clear explanation of different grading scales.',
    readTime: '8 min read',
    icon: 'calculator',
    artColor: 'blue',
    published: '2026-12-20',
    takeaways: [
      'GPA is a credit-weighted average: multiply each grade point value by the course credit hours, add the results, and divide by total included credits.',
      'Credit hours matter. A four-credit course moves your GPA more than a one-credit course with the same grade.',
      'Cumulative GPA combines previous quality points with new quality points, using the same grading scale.',
      'Grading scales vary by school. Confirm whether your school uses a standard 4.0, plus/minus, 4.3, 5.0, or another system.',
    ],
    sections: [
      {
        id: 'what-gpa-measures',
        title: 'What GPA actually measures',
        html: `
          <p>Your grade point average (GPA) summarizes your grades in a single number. It is not a simple average of letter grades, though. Colleges weight each course by its credit hours, so a four-credit biology course counts twice as much as a two-credit elective.</p>
          <p>Schools convert letter grades to grade points using their own grading scale. A common scale gives an A a value of 4.0, a B a value of 3.0, and so on. Some schools add plus and minus steps, while others use scales that go up to 4.3 or 5.0. That is why a GPA of 3.5 at one university may not mean exactly the same thing as a 3.5 at another.</p>
          <div class="callout"><strong>Before you calculate:</strong> open your school's catalog or transcript key and find the grade point values it uses. Use those values instead of assuming every school follows the same 4.0 table.</div>
        `,
      },
      {
        id: 'gpa-formula',
        title: 'The GPA formula',
        html: `
          <p>For each course that counts toward your GPA, multiply the grade point value by the number of credit hours. That product is the course's <strong>quality points</strong>. Add the quality points for all included courses, then divide by the total included credit hours.</p>
          <div class="formula-box">Quality points = grade point value × credit hours<br>GPA = total quality points ÷ total included credits</div>
          <div class="example-card">
            <span class="example-card__eyebrow">Worked example</span>
            <h3>Mathematics and English</h3>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th scope="col">Course</th><th scope="col">Grade</th><th scope="col" class="num">Credits</th><th scope="col" class="num">Grade points</th><th scope="col" class="num">Quality points</th></tr></thead>
                <tbody>
                  <tr><td>Mathematics</td><td>A</td><td class="num">3</td><td class="num">4.0</td><td class="num">12.0</td></tr>
                  <tr><td>English</td><td>B</td><td class="num">4</td><td class="num">3.0</td><td class="num">12.0</td></tr>
                </tbody>
                <tfoot><tr><td colspan="2">Total</td><td class="num">7</td><td class="num">—</td><td class="num">24.0</td></tr></tfoot>
              </table>
            </div>
            <div class="example-result"><span>GPA</span><strong>24.0 ÷ 7 = 3.43</strong></div>
            <p class="field__hint mt-2">The exact value is 3.42857…, which rounds to 3.43. Notice that English earns the same quality points as Mathematics even though its grade is lower, because English carries more credits.</p>
          </div>
        `,
      },
      {
        id: 'credit-hours',
        title: 'How credit hours affect your GPA',
        html: `
          <p>Credit hours are the weight of each course. A course worth four credits has four times the influence of a one-credit course. This has practical consequences:</p>
          <ul>
            <li><strong>Heavy courses matter most.</strong> Improving a four-credit course from a C to a B raises your GPA more than doing the same in a one-credit seminar.</li>
            <li><strong>One weak grade may not be as damaging as it looks.</strong> A C in a one-credit lab is quickly offset by strong grades in larger courses.</li>
            <li><strong>Zero-credit courses do not count.</strong> A zero-credit orientation or workshop has no weight in the formula, even if it appears on your transcript.</li>
            <li><strong>Credit hours must match your transcript.</strong> Use the credit value listed by your registrar, not the number of hours you spent in class each week.</li>
          </ul>
          <p>If you are repeating a course, check your school's repeat policy. Some schools replace the old grade entirely, some average the two attempts, and others exclude the first attempt only after a form is filed. Your GPA calculator cannot guess that policy, so enter only the courses your school says count.</p>
        `,
      },
      {
        id: 'cumulative-gpa',
        title: 'How to calculate cumulative GPA',
        html: `
          <p>Semester GPA covers one term. Cumulative GPA covers every term that counts toward your degree. To estimate your updated cumulative GPA, you need your previous cumulative GPA, the number of completed credits behind it, and the quality points from your new courses.</p>
          <div class="formula-box">Previous quality points = previous GPA × previous completed credits<br>Updated cumulative GPA = (previous quality points + new quality points) ÷ (previous credits + new credits)</div>
          <p>Suppose you have a 3.20 cumulative GPA after 60 completed credits, and you earn the 24 quality points from the Mathematics and English example above.</p>
          <div class="example-card">
            <span class="example-card__eyebrow">Worked example</span>
            <h3>Updating a cumulative GPA</h3>
            <ol>
              <li>Previous quality points: 3.20 × 60 = 192.0</li>
              <li>New quality points: 12.0 + 12.0 = 24.0</li>
              <li>Combined quality points: 192.0 + 24.0 = 216.0</li>
              <li>Combined credits: 60 + 7 = 67</li>
              <li>Updated cumulative GPA: 216.0 ÷ 67 = 3.2239…, or <strong>3.22</strong></li>
            </ol>
          </div>
          <p><strong>Why rounding matters:</strong> your transcript usually shows a rounded previous GPA, such as 3.20 instead of 3.196. Multiplying that rounded value by 60 can shift your estimate slightly. Transfer credits, pass/fail courses, repeated courses, and grade replacement rules can shift it more. Treat the result as a close estimate and ask your registrar when the exact number matters for a scholarship, graduation honor, or application.</p>
        `,
      },
      {
        id: 'grading-scales',
        title: 'Understanding different GPA scales',
        html: `
          <p>There is no single universal GPA scale. The table below shows the two most common four-point versions, followed by other systems you may encounter.</p>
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
          <p>Other schools use a 4.3 scale with an A+ worth 4.3, a 5.0 scale for advanced courses, or a percentage-based system. Some do not award D− or D grades at all. Because of these differences, never mix grade point values from two scales in one calculation.</p>
        `,
      },
      {
        id: 'excluded-courses',
        title: 'Pass/fail, incomplete, withdrawn, and repeated courses',
        html: `
          <p>Not every course on your schedule belongs in the GPA formula. Many schools exclude:</p>
          <ul>
            <li><strong>Pass/fail and credit/no-credit courses</strong>, which award credit without grade points.</li>
            <li><strong>Incompletes and withdrawals</strong>, which usually carry no grade points while unresolved.</li>
            <li><strong>Audited courses</strong>, which do not earn graded credit.</li>
            <li><strong>Developmental or remedial courses</strong>, which may earn credit but not GPA credit.</li>
          </ul>
          <p>Rules vary by institution, so read your catalog. In the GPA Calculator, choose a grade code such as P or W from the grade menu, or uncheck <em>Count</em> for a course that should stay out of the calculation. The course will still appear in your list so you can see that it was intentionally excluded.</p>
        `,
      },
      {
        id: 'common-mistakes',
        title: 'Common GPA mistakes to avoid',
        html: `
          <ul>
            <li><strong>Averaging course GPAs equally.</strong> A 4.0 in a one-credit course and a 2.0 in a four-credit course do not average to 3.0; the weighted GPA is 2.4.</li>
            <li><strong>Mixing scales.</strong> Using A− = 3.7 when your school does not award minus grades inflates or deflates your result.</li>
            <li><strong>Forgetting excluded courses.</strong> Including a pass/fail class with an invented point value changes your GPA.</li>
            <li><strong>Using a rounded previous GPA.</strong> Small differences grow when multiplied by many credits.</li>
            <li><strong>Assuming all credits transfer.</strong> Transfer courses often count toward graduation without entering your new school's GPA.</li>
          </ul>
        `,
      },
    ],
    faqs: [
      {
        q: 'Is a 3.43 GPA good?',
        a: 'It depends on your school, program, and goals. On a 4.0 scale, 3.43 is a solid B+ average and is often competitive for many programs, but selective scholarships and graduate schools may expect higher. Always compare against the specific requirements you are working toward.',
      },
      {
        q: 'How do I calculate my major GPA?',
        a: 'Use the same credit-weighted formula, but include only the courses your department counts toward the major. Check your degree audit or ask your advisor which courses qualify.',
      },
      {
        q: 'Does a withdrawn course affect my GPA?',
        a: 'Usually a W does not carry grade points, so it does not enter the GPA calculation. It can still affect attempted credits, financial aid, or full-time status, so confirm your school policy.',
      },
      {
        q: 'Why is my calculated GPA slightly different from my transcript?',
        a: 'Transcript GPAs may include transfer rules, repeated-course policies, rounded previous totals, or a different grading scale. Use the unrounded values from your registrar for the closest match.',
      },
    ],
    toolId: 'gpa',
    toolCtaText: 'Calculate your own GPA with credit hours, plus/minus grades, and custom scales.',
  },
  {
    slug: 'how-to-calculate-final-grade',
    path: '/guides/how-to-calculate-final-grade/',
    category: 'Grades',
    categoryKey: 'grades',
    title: 'How to Calculate the Grade You Need on a Final Exam',
    cardTitle: 'How to Calculate the Grade You Need on a Final Exam',
    excerpt: 'Use the final grade formula to find the exam score you need, see whether your target is still possible, and check what it takes just to pass.',
    description: 'Learn how to calculate the grade you need on a final exam using current grade, target grade, and final exam weight, with worked examples and passing-grade checks.',
    readTime: '7 min read',
    icon: 'target',
    artColor: 'indigo',
    published: '2026-12-20',
    takeaways: [
      'Required final exam grade = (target − current grade × completed weight) ÷ final exam weight.',
      'If the final is worth 30% of your grade, your completed work is worth 70%.',
      'A required score above 100% means the target is not achievable through the final alone.',
      'Check what you need just to pass as well as your stretch target, and confirm the weights in your syllabus.',
    ],
    sections: [
      {
        id: 'why-calculate',
        title: 'Why calculate the score you need?',
        html: `
          <p>Knowing that you "need a high final" is not useful. Knowing that you need at least 96.67% changes how you plan your study time. The calculation tells you whether your goal is comfortably in reach, requires an excellent exam, or is no longer mathematically possible.</p>
          <p>It also protects you from two common traps: assuming you are safe when a heavy final could still lower your grade, and panicking about a target that is already secured by strong work during the term.</p>
        `,
      },
      {
        id: 'the-formula',
        title: 'The final grade formula',
        html: `
          <p>Your current grade represents the work you have completed so far. If the final exam is worth <strong>W</strong> percent of the course grade, your completed work is worth <strong>100 − W</strong> percent. The final exam has to supply the difference between your target and the points your completed work already contributes.</p>
          <div class="formula-box">Completed weight = 100% − final exam weight<br>Points already earned toward the course = current grade × completed weight<br>Required final exam grade = (target − points already earned) ÷ final exam weight</div>
          <p>When you plug in percentages, remember to convert the final exam weight to a decimal. A 30% final is 0.30, not 30.</p>
          <div class="example-card">
            <span class="example-card__eyebrow">Worked example</span>
            <h3>Current 80%, final worth 30%, target 85%</h3>
            <ol>
              <li>Completed work is worth 100% − 30% = 70%.</li>
              <li>Your completed work contributes 80 × 0.70 = 56 percentage points.</li>
              <li>You need 85 − 56 = 29 more percentage points from the final.</li>
              <li>Divide by the final weight as a decimal: 29 ÷ 0.30 = 96.666…%.</li>
            </ol>
            <div class="example-result"><span>Final exam score needed</span><strong>≈ 96.67%</strong></div>
            <p class="field__hint mt-2">If you score 96.67% on the final, your overall grade is 56 + (96.67 × 0.30) = 85.00%. Scoring 100% on the final would give you 86.00% overall.</p>
          </div>
        `,
      },
      {
        id: 'weighted-grades',
        title: 'How weighted grades work',
        html: `
          <p>Most courses are a collection of weighted categories: homework, quizzes, papers, a midterm, and a final exam. Each category's weight is its share of 100% of the course grade. A category's contribution to your overall grade is its weight multiplied by your average in that category.</p>
          <div class="formula-box">Overall grade = Σ (category weight × category score)</div>
          <p>Suppose your syllabus lists Homework 20%, Quizzes 20%, Midterm 25%, and Final Exam 35%. If you have scores of 92%, 84%, and 78% on the first three categories, your earned weighted points are:</p>
          <ul>
            <li>Homework: 20 × 0.92 = 18.4 points</li>
            <li>Quizzes: 20 × 0.84 = 16.8 points</li>
            <li>Midterm: 25 × 0.78 = 19.5 points</li>
          </ul>
          <p>That is 54.7 points out of 100 so far. The remaining 35% is the final exam, so to finish with 85% overall you would need (85 − 54.7) ÷ 35 × 100 = <strong>86.57%</strong> on the final.</p>
          <p>When some categories are ungraded, your <em>current course points</em> are not the same as your current average on graded work. The first tells you where you stand in the course; the second tells you how you have performed on what has been graded. The weighted assignment calculator shows both so you do not confuse them.</p>
        `,
      },
      {
        id: 'passing-grade',
        title: 'How to calculate the grade you need to pass',
        html: `
          <p>Run the same formula a second time using your school's passing threshold as the target. For a course that requires 60% to pass, with a current grade of 80% and a final worth 30%:</p>
          <div class="formula-box">(60 − 80 × 0.70) ÷ 0.30 = (60 − 56) ÷ 0.30 = 13.33%</div>
          <p>You would need only 13.33% on the final to pass, even though you need 96.67% to reach your 85% goal. Seeing both numbers together helps you decide where to focus your energy. If you are already above the passing threshold before the final counts, passing is secured.</p>
        `,
      },
      {
        id: 'impossible-targets',
        title: 'What if the target is impossible or already secured?',
        html: `
          <p>Three special cases are worth recognizing:</p>
          <ul>
            <li><strong>Already secured:</strong> the formula gives a required score of 0% or less. Even a zero on the final would leave you at or above your target. You can still study for the final to protect your grade or learn the material, but the target itself is safe.</li>
            <li><strong>Not achievable:</strong> the required score is above 100%. Even a perfect final would not reach the target. The result shows the highest overall grade still possible so you can aim for the best realistic outcome.</li>
            <li><strong>Zero or full weight:</strong> if the final is worth 0%, your overall grade stays at your current grade. If it is worth 100%, your final exam score is your overall grade, and your current grade does not affect the calculation.</li>
          </ul>
          <p>If your target is out of reach, check your syllabus for dropped scores, extra credit, or replacement policies before assuming the worst. Then talk with your instructor about what is realistically possible.</p>
        `,
      },
      {
        id: 'points-based',
        title: 'Points-based courses',
        html: `
          <p>Some courses do not use percentages at all. Every assignment is worth a fixed number of points, and your grade is total points earned divided by total points possible. Suppose you have 680 of 800 points so far and the final exam is worth 200 points. The course total is 1,000 points.</p>
          <div class="example-card">
            <span class="example-card__eyebrow">Points-based example</span>
            <h3>680 / 800 points so far, final worth 200 points, target 85%</h3>
            <ol>
              <li>An 85% overall grade requires 0.85 × 1,000 = 850 points.</li>
              <li>You already have 680 points, so you need 850 − 680 = 170 points on the final.</li>
              <li>170 out of 200 points is 170 ÷ 200 = 85%.</li>
            </ol>
            <div class="example-result"><span>Points needed</span><strong>170 of 200 (85%)</strong></div>
          </div>
          <p>Do not mix the two systems. If your syllabus uses weights, use the percentage formula; if it uses points, add up the points. The Final Grade Calculator includes a separate points-based tab for this case.</p>
        `,
      },
      {
        id: 'common-mistakes',
        title: 'Common final grade calculation mistakes',
        html: `
          <ul>
            <li><strong>Forgetting to convert the weight to a decimal.</strong> Dividing by 30 instead of 0.30 produces an answer that is far too small.</li>
            <li><strong>Using 100% as the completed weight.</strong> If the final is worth 30%, only 70% of the course is already completed.</li>
            <li><strong>Treating your current grade as points.</strong> An 80% current grade contributes 80 × 0.70 = 56 points, not 80 points, when the final is worth 30%.</li>
            <li><strong>Ignoring rounding.</strong> A displayed grade of 79.5% may be rounded; your instructor's gradebook may calculate with more decimal places.</li>
            <li><strong>Assuming the syllabus weights are current.</strong> Instructors sometimes change weights or drop the lowest score. Confirm the numbers in the latest syllabus or gradebook.</li>
          </ul>
        `,
      },
    ],
    faqs: [
      {
        q: 'What if I need more than 100% on the final?',
        a: 'Then the target cannot be reached through the final exam alone under the weights you entered. Check whether extra credit or dropped scores exist, confirm the weights, and speak with your instructor about a realistic goal.',
      },
      {
        q: 'Can I still get an A if my current grade is low?',
        a: 'Use the formula with your school\u2019s A threshold as the target. If the result is 100% or less, an A is still mathematically possible. If it is above 100%, focus on the highest grade that is still within reach.',
      },
      {
        q: 'What does "already secured" mean?',
        a: 'It means your completed work already contributes enough points that even a 0% on the final would keep you at or above your target. You still need to take the final, but the target grade itself is safe.',
      },
      {
        q: 'What if my final exam is worth 0% or 100%?',
        a: 'A 0% final does not change your overall grade at all. A 100% final is your entire course grade, so you need exactly your target percentage on it.',
      },
    ],
    toolId: 'final-grade',
    toolCtaText: 'Find the final exam score you need for your target and passing threshold.',
  },
  {
    slug: 'apa-citation-basics',
    path: '/guides/apa-citation-basics/',
    category: 'Writing',
    categoryKey: 'writing',
    title: 'APA 7th Edition Citation Basics: Books, Websites, and Journal Articles',
    cardTitle: 'APA 7th Edition Citation Basics: Books, Websites, and Journal Articles',
    excerpt: 'A practical guide to APA 7 references and in-text citations, with examples for books, websites, and journal articles, plus rules for missing authors and dates.',
    description: 'Learn APA 7th edition citation basics: reference list formats for books, websites, and journal articles, plus parenthetical and narrative in-text citations.',
    readTime: '9 min read',
    icon: 'quote',
    artColor: 'teal',
    published: '2026-12-20',
    takeaways: [
      'Every APA source appears in two places: a reference list entry and an in-text citation.',
      'Reference entries generally follow Author. (Date). Title. Source. URL or DOI.',
      'Use italics for book titles, web page titles, and journal titles with volume numbers; use plain text for article and chapter titles.',
      'In-text citations use & inside parentheses and the word "and" in narrative sentences.',
    ],
    sections: [
      {
        id: 'two-places',
        title: 'APA citations appear in two places',
        html: `
          <p>APA Style uses an author–date system. When you paraphrase or quote a source in your paper, you add a short <strong>in-text citation</strong>. At the end of the paper, you list every cited source in a <strong>reference list</strong> on a new page titled <em>References</em>.</p>
          <p>The in-text citation points the reader to the full reference entry. The reference entry gives enough detail to find the source. If a source is cited in your paper, it must appear in the reference list, and every entry in the reference list should be cited in the text.</p>
          <p>This guide follows APA 7th edition conventions and uses published examples from APA Style and Purdue OWL. Always check your instructor's requirements and the <a href="https://apastyle.apa.org/style-grammar-guidelines/references/examples" target="_blank" rel="noopener noreferrer">official APA Style reference examples</a> for cases not covered here.</p>
        `,
      },
      {
        id: 'core-pattern',
        title: 'The core reference pattern',
        html: `
          <p>Most APA references follow the same four-part pattern. Each part answers a question: who created it, when was it published, what is it called, and where can the reader find it?</p>
          <div class="formula-box">Author. (Date). <em>Title</em>. Source. URL or DOI</div>
          <p>The details change by source type. A journal article adds volume, issue, and page numbers. A book adds an edition or publisher when needed. A website adds the site name. Notice that APA 7 does not add "Retrieved from" before ordinary URLs or DOIs.</p>
        `,
      },
      {
        id: 'how-to-cite-a-book',
        title: 'How to cite a book in APA 7',
        html: `
          <p>An authored book reference lists the author's last name and initials, the publication year, the book title in italics and sentence case, the edition if it is not the first, the publisher, and a DOI or URL if available.</p>
          <div class="formula-box">Author, A. A. (Year). <em>Title of work: Capital letter also for subtitle</em> (2nd ed.). Publisher. https://doi.org/xxxx</div>
          <div class="example-card">
            <span class="example-card__eyebrow">APA Style example</span>
            <h3>Authored book with edition and DOI</h3>
            <p class="apa-reference-box">Jackson, L. M. (2019). <em>The psychology of prejudice: From attitudes to social action</em> (2nd ed.). American Psychological Association. https://doi.org/10.1037/0000168-000</p>
            <p class="field__hint mt-2">In text: (Jackson, 2019) or Jackson (2019) argued that…</p>
          </div>
          <ul>
            <li><strong>First editions:</strong> do not include an edition note unless the book is a later edition or a revised edition.</li>
            <li><strong>Publisher omitted:</strong> when the author is also the publisher, leave the publisher out.</li>
            <li><strong>Edited book:</strong> put the editors in the author position and add (Ed.) or (Eds.) before the year: <code>Leitch, M. G., &amp; Rushton, C. J. (Eds.). (2019). <em>A new companion to Malory</em>. D. S. Brewer.</code></li>
          </ul>
        `,
      },
      {
        id: 'how-to-cite-a-website',
        title: 'How to cite a website in APA 7',
        html: `
          <p>For a web page, list the author or organization, the publication date as specifically as the page shows it, the page title in italics and sentence case, the website name, and the URL.</p>
          <div class="formula-box">Author, A. A. (Year, Month Day). <em>Title of page</em>. Site Name. URL</div>
          <div class="example-card">
            <span class="example-card__eyebrow">Purdue OWL example</span>
            <h3>Web page with an individual author</h3>
            <p class="apa-reference-box">Price, D. (2018, March 23). <em>Laziness does not exist</em>. Medium. https://humanparts.medium.com/laziness-does-not-exist-3af27e312d01</p>
          </div>
          <p>Special rules cover common website situations:</p>
          <ul>
            <li><strong>Group author:</strong> when an organization wrote the page, use the organization as the author. Example: <code>American Psychological Association. (2020, February). <em>Title of page</em>. https://www.apa.org/…</code></li>
            <li><strong>Author and site name are the same:</strong> omit the site name so it is not repeated. If the author is "American Society for the Prevention of Cruelty to Animals" and the site name is the same, the reference goes from the title straight to the URL.</li>
            <li><strong>No author:</strong> move the page title to the author position, then give the date, site name, and URL: <code><em>Census records</em>. (2024, June 3). Chicago History Museum. https://www.chicagohistory.org/research/arc/</code></li>
            <li><strong>No date:</strong> use (n.d.) in place of the year.</li>
          </ul>
          <p>Online-only news sites such as BBC News are usually cited as web pages on a news website. Newspapers with an associated print paper, such as <em>The Washington Post</em> or <em>The New York Times</em>, use the newspaper article format instead.</p>
        `,
      },
      {
        id: 'how-to-cite-a-journal-article',
        title: 'How to cite a journal article in APA 7',
        html: `
          <p>A journal article reference lists the authors, the year, the article title in plain sentence case, the journal title and volume number in italics, the issue number in parentheses without italics, the page range, and the DOI.</p>
          <div class="formula-box">Author, A. A., Author, B. B., &amp; Author, C. C. (Year). Title of article. <em>Title of Periodical, volume</em>(issue), pages. https://doi.org/xxxx</div>
          <div class="example-card">
            <span class="example-card__eyebrow">Purdue OWL example</span>
            <h3>Journal article with three authors and a DOI</h3>
            <p class="apa-reference-box">Drollinger, T., Comer, L. B., &amp; Warrington, P. T. (2006). Development and validation of the active empathetic listening scale. <em>Psychology &amp; Marketing, 23</em>(2), 161–180. https://doi.org/10.1002/mar.20105</p>
            <p class="field__hint mt-2">In text: (Drollinger et al., 2006) because there are three authors.</p>
          </div>
          <ul>
            <li><strong>Italics:</strong> the journal title and volume number are italicized together. The issue number and page numbers are not italicized.</li>
            <li><strong>Page ranges:</strong> use an en dash between page numbers, as in 161–180.</li>
            <li><strong>DOIs:</strong> present a DOI as a full https://doi.org/ link. If no DOI is available, include a URL when the article is freely available online; otherwise omit the URL.</li>
            <li><strong>Article numbers:</strong> if the journal uses article numbers instead of pages, write "Article e12345" in place of the page range.</li>
          </ul>
        `,
      },
      {
        id: 'in-text-citations',
        title: 'Parenthetical and narrative citations',
        html: `
          <p>APA has two in-text citation styles. A <strong>parenthetical citation</strong> puts the author and year at the end of the sentence inside parentheses. A <strong>narrative citation</strong> makes the author part of the sentence and puts only the year in parentheses.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Authors</th><th scope="col">Parenthetical</th><th scope="col">Narrative</th></tr></thead>
              <tbody>
                <tr><td>One author</td><td>(Jackson, 2019)</td><td>Jackson (2019)</td></tr>
                <tr><td>Two authors</td><td>(Smith &amp; Jones, 2020)</td><td>Smith and Jones (2020)</td></tr>
                <tr><td>Three or more</td><td>(Drollinger et al., 2006)</td><td>Drollinger et al. (2006)</td></tr>
                <tr><td>Group author</td><td>(American Psychological Association [APA], 2020)</td><td>American Psychological Association (APA, 2020)</td></tr>
                <tr><td>No author (article)</td><td>("Teaching Students," 2023)</td><td>"Teaching Students" (2023)</td></tr>
                <tr><td>No author (book or web page)</td><td>(<em>Census Records</em>, 2024)</td><td><em>Census Records</em> (2024)</td></tr>
                <tr><td>No date</td><td>(Nguyen, n.d.)</td><td>Nguyen (n.d.)</td></tr>
              </tbody>
            </table>
          </div>
          <p>Notice the small but important differences:</p>
          <ul>
            <li>Use the ampersand (&amp;) inside parentheses, but write "and" in narrative sentences with two authors.</li>
            <li>For three or more authors, use "et al." after the first author's surname from the very first citation.</li>
            <li>When a group author has a familiar abbreviation, spell out the full name in the first citation and put the abbreviation in square brackets. You may use the abbreviation alone in later citations.</li>
            <li>For a source with no author, shorten the title and put it in the author position. Italicize the title if it is italicized in the reference entry; otherwise put it in quotation marks.</li>
            <li>When you quote directly, add a page number or paragraph number: (Jackson, 2019, p. 42).</li>
          </ul>
        `,
      },
      {
        id: 'missing-info-sentence-case',
        title: 'Missing information, sentence case, and proper nouns',
        html: `
          <p>Sources do not always provide every detail. APA has consistent rules for the common gaps:</p>
          <ul>
            <li><strong>No author:</strong> start with the title, then the date, then the source.</li>
            <li><strong>No date:</strong> use (n.d.). Do not invent a year from a copyright line or a page footer unless the source clearly identifies it as the publication date.</li>
            <li><strong>No page numbers:</strong> omit the page range; do not make one up.</li>
            <li><strong>No DOI:</strong> omit it. If the article has no DOI and is behind a subscription database, APA generally omits the URL too.</li>
          </ul>
          <p><strong>Sentence case</strong> means capitalizing only the first word of a title, the first word after a colon or dash, and proper nouns. Article titles, chapter titles, book titles, and web page titles use sentence case in APA references. Journal names, newspaper names, and website names keep their normal title capitalization.</p>
          <p>Automatic sentence-case tools cannot know every proper noun. A person's name, a place, a language, an organization, or a brand may need to stay capitalized even when it is not the first word. Always read the generated title and correct it against the original source. The APA Citation Generator includes a proper-noun field and an option to turn off automatic sentence case when you want to control capitalization yourself.</p>
          <div class="callout callout--warning"><strong>Check before you submit.</strong> A citation generator formats the details you type; it does not search for the source or verify that it exists. Compare every author, date, title, DOI, and URL with the original source and your instructor's guidelines.</div>
        `,
      },
      {
        id: 'common-mistakes',
        title: 'Common APA citation mistakes',
        html: `
          <ul>
            <li><strong>Adding "Retrieved from" before ordinary URLs.</strong> APA 7 no longer uses that phrase for stable pages. Use a retrieval date only when content is designed to change over time and no archived version is available.</li>
            <li><strong>Italicizing the article title.</strong> Journal article and chapter titles are plain text; the journal name and volume are italicized.</li>
            <li><strong>Italicizing the issue number.</strong> The issue goes in parentheses after the italicized volume and is not italicized.</li>
            <li><strong>Using "&amp;" in narrative sentences.</strong> Write "Smith and Jones (2020) found…" in narrative form and save the ampersand for parentheses and the reference list.</li>
            <li><strong>Listing every author in text.</strong> Use "et al." for three or more authors in in-text citations, even though all authors appear in the reference entry (up to 20; for 21 or more, list the first 19, an ellipsis, and the final author).</li>
            <li><strong>Repeating the site name when it matches the author.</strong> If the group author and website name are the same, omit the site name.</li>
            <li><strong>Trusting a citation without checking.</strong> Typos in DOIs, missing dates, and wrong capitalization are common. Verify the final list.</li>
          </ul>
        `,
      },
    ],
    faqs: [
      {
        q: 'Do I use "et al." for two authors?',
        a: 'No. For two authors, name both in every in-text citation: (Smith & Jones, 2020) or Smith and Jones (2020). Use "et al." for three or more authors.',
      },
      {
        q: 'How do I cite a source with no author?',
        a: 'Move the title to the author position in the reference entry. In text, use a shortened title in the author position, italicized if the title is italicized in the reference list and in quotation marks otherwise.',
      },
      {
        q: 'What does (n.d.) mean?',
        a: 'It stands for "no date." Use it when the source does not give a publication date. Do not substitute a copyright year or an access date unless APA guidance calls for a retrieval date.',
      },
      {
        q: 'Is a DOI written as a number or a URL?',
        a: 'In APA 7, present a DOI as a full URL beginning with https://doi.org/, for example https://doi.org/10.1037/0000168-000, with no period after it.',
      },
    ],
    toolId: 'apa',
    toolCtaText: 'Format APA 7 references and in-text citations, then build and print your reference list.',
  },
  {
    slug: 'how-long-is-a-500-word-essay',
    path: '/guides/how-long-is-a-500-word-essay/',
    category: 'Writing',
    categoryKey: 'writing',
    title: 'How Long Is a 500-Word Essay?',
    cardTitle: 'How Long Is a 500-Word Essay?',
    excerpt: 'See how many pages 500 words takes, how long it takes to read or speak, what counts as a word, and how to stay inside an essay word limit.',
    description: 'Find out how long a 500-word essay is in pages, paragraphs, reading time, and speaking time, plus how to track word limits accurately.',
    readTime: '6 min read',
    icon: 'text',
    artColor: 'amber',
    published: '2026-12-20',
    takeaways: [
      'A 500-word essay is about one page single-spaced or two pages double-spaced in 12-point Times New Roman with 1-inch margins.',
      'At 225 words per minute, 500 words takes about 2 minutes 13 seconds to read silently.',
      'At 130 words per minute, 500 words takes about 3 minutes 51 seconds to speak aloud.',
      'Word counts differ slightly between Word, Google Docs, and online counters, so leave a small buffer under the limit.',
    ],
    sections: [
      {
        id: 'quick-answer',
        title: 'The quick answer',
        html: `
          <p>A 500-word essay is a short piece of writing, usually three to five paragraphs long. In a standard academic format, it fills roughly:</p>
          <ul>
            <li><strong>1 page single-spaced</strong></li>
            <li><strong>2 pages double-spaced</strong></li>
          </ul>
          <p>Those estimates assume 12-point Times New Roman or a similar serif font, one-inch margins, and ordinary paragraph spacing. A larger font, wider margins, extra space between paragraphs, or a long heading can push the essay onto another page. Page counts are a rough guide; the word limit in your assignment is what matters.</p>
          <div class="callout"><strong>Rule of thumb:</strong> one double-spaced page in 12-point Times New Roman holds about 250–275 words. Double that for 500 words.</div>
        `,
      },
      {
        id: 'pages-by-word-count',
        title: 'Pages by word count',
        html: `
          <p>The table below gives approximate page counts for common essay lengths. These assume 12-point Times New Roman, one-inch margins, and standard line spacing. They do not include title pages or reference lists.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Word count</th><th scope="col" class="num">Single-spaced pages</th><th scope="col" class="num">Double-spaced pages</th><th scope="col">Typical structure</th></tr></thead>
              <tbody>
                <tr><td>250 words</td><td class="num">≈ 0.5</td><td class="num">≈ 1</td><td>One or two focused paragraphs</td></tr>
                <tr><td>300 words</td><td class="num">≈ 0.6</td><td class="num">≈ 1.2</td><td>Short response or discussion post</td></tr>
                <tr><td>500 words</td><td class="num">≈ 1</td><td class="num">≈ 2</td><td>Three to five paragraphs</td></tr>
                <tr><td>750 words</td><td class="num">≈ 1.5</td><td class="num">≈ 3</td><td>Short essay with a clear thesis</td></tr>
                <tr><td>1,000 words</td><td class="num">≈ 2</td><td class="num">≈ 4</td><td>Standard college essay</td></tr>
                <tr><td>1,500 words</td><td class="num">≈ 3</td><td class="num">≈ 6</td><td>Longer analytical essay</td></tr>
                <tr><td>2,000 words</td><td class="num">≈ 4</td><td class="num">≈ 8</td><td>Research paper or term essay</td></tr>
              </tbody>
            </table>
          </div>
          <p>These are estimates, not rules. A 500-word essay full of short dialogue or headings looks shorter than one with long paragraphs and indented quotations. If page length matters, check how your instructor wants the document formatted.</p>
        `,
      },
      {
        id: 'what-counts-as-a-word',
        title: 'What counts as a word?',
        html: `
          <p>Most word processors and counters agree on ordinary words separated by spaces, but they differ at the edges. Here is how common items are usually handled:</p>
          <ul>
            <li><strong>Numbers:</strong> "2026" and "3.14" usually count as one word each.</li>
            <li><strong>Contractions and possessives:</strong> "don't" and "student's" usually count as one word.</li>
            <li><strong>Hyphenated compounds:</strong> "well-known" may count as one word or two depending on the tool. Our counter treats it as one.</li>
            <li><strong>Em dashes and slashes:</strong> words separated only by a dash may count as two words. "and/or" may count as one or two.</li>
            <li><strong>Symbols and emoji:</strong> punctuation and emoji are not words. A number with a symbol, such as "$50" or "50%", counts as one word.</li>
            <li><strong>Citations:</strong> "(Smith, 2020)" usually counts as two words. Whether in-text citations and reference entries count toward your limit depends on your instructor.</li>
          </ul>
          <p>Footnotes, headers, title pages, abstracts, and reference lists are often excluded from essay word limits, but policies vary by course. When in doubt, ask whether the limit includes citations and headings, and use the same counting method your instructor uses.</p>
        `,
      },
      {
        id: 'track-word-limit',
        title: 'How to track an essay word limit',
        html: `
          <ol>
            <li><strong>Find the exact rule.</strong> Note whether the limit is a maximum, a minimum, or a range, and whether it allows a percentage over or under. A "1,000 words ± 10%" assignment accepts 900–1,100 words.</li>
            <li><strong>Check what is excluded.</strong> Title pages, reference lists, appendices, and sometimes block quotations may not count.</li>
            <li><strong>Aim just inside the limit.</strong> If the maximum is 500 words, target 470–490 words. Different counters can disagree by a handful of words, and a small buffer protects you.</li>
            <li><strong>Use a goal tracker.</strong> Enter your target in the Word Counter and watch the remaining-word count as you revise. Seeing "38 words remaining" is more useful than repeatedly recounting the whole essay.</li>
            <li><strong>Count the final version.</strong> Adding a citation or changing a heading can push you over. Recount after your last edit and after formatting the document.</li>
          </ol>
        `,
      },
      {
        id: 'reading-speaking-time',
        title: 'How reading and speaking time are estimated',
        html: `
          <p>Reading time depends on the reader, the difficulty of the text, and the purpose. A comfortable average for silent academic reading is about <strong>200–250 words per minute</strong>. Our Word Counter uses 225 words per minute by default, which you can adjust.</p>
          <div class="formula-box">Reading time (minutes) = word count ÷ reading speed in words per minute</div>
          <p>For 500 words at 225 words per minute: 500 ÷ 225 = 2.22 minutes, or about <strong>2 minutes 13 seconds</strong>.</p>
          <p>Speaking is slower. A clear presentation pace is about <strong>120–150 words per minute</strong>. Our default is 130 words per minute, so 500 words takes 500 ÷ 130 = 3.85 minutes, or about <strong>3 minutes 51 seconds</strong> to say aloud.</p>
          <p>These numbers are planning estimates. A dense philosophical passage takes longer to read than a familiar news article, and a presentation with pauses, slides, or audience reactions takes longer than the raw speaking rate suggests. Use the speed controls in the Word Counter to match your own pace.</p>
        `,
      },
      {
        id: 'trim-to-limit',
        title: 'How to trim an essay to 500 words',
        html: `
          <p>Cutting words is easier when you cut whole ideas before cutting individual phrases. Try this order:</p>
          <ol>
            <li><strong>Check your thesis and topic sentences.</strong> Remove paragraphs that repeat a point you already made.</li>
            <li><strong>Cut filler phrases.</strong> "Due to the fact that" becomes "because"; "in order to" becomes "to"; "has the ability to" becomes "can".</li>
            <li><strong>Replace weak verb phrases.</strong> "Make a decision" becomes "decide"; "come to the conclusion" becomes "conclude".</li>
            <li><strong>Shorten examples.</strong> Keep the detail that supports your claim and cut background the reader does not need.</li>
            <li><strong>Remove redundant transitions.</strong> You do not need "In addition, furthermore, moreover" in every paragraph.</li>
            <li><strong>Keep your evidence and citations.</strong> Do not cut the quotation or source that proves your point just to save ten words.</li>
          </ol>
          <p>Read the trimmed essay aloud. If a sentence still makes sense without a word or phrase, leave it out.</p>
        `,
      },
    ],
    faqs: [
      {
        q: 'How many paragraphs is 500 words?',
        a: 'Most 500-word essays use three to five paragraphs: an introduction, two or three body paragraphs, and a conclusion. Short paragraphs and dialogue can increase the count, while long paragraphs can reduce it.',
      },
      {
        q: 'Is 500 words one page or two pages?',
        a: 'It is about one page single-spaced or two pages double-spaced in 12-point Times New Roman with one-inch margins. Formatting choices can change the page count.',
      },
      {
        q: 'How long does it take to read 500 words?',
        a: 'At an average silent reading speed of 225 words per minute, about 2 minutes 13 seconds. Slower or faster readers will take more or less time.',
      },
      {
        q: 'Why does Google Docs show a different word count than this tool?',
        a: 'Tools handle hyphenated words, dashes, numbers, symbols, and non-English text slightly differently. The difference is usually small. Leave a few words of buffer under a strict limit.',
      },
    ],
    toolId: 'word-counter',
    toolCtaText: 'Paste your draft, set a word goal, and see live counts and reading time.',
  },
  {
    slug: 'weekly-study-schedule',
    path: '/guides/weekly-study-schedule/',
    category: 'Study Planning',
    categoryKey: 'study',
    title: 'How to Build a Weekly Study Schedule You Will Actually Follow',
    cardTitle: 'How to Build a Weekly Study Schedule You Will Actually Follow',
    excerpt: 'Turn exam dates and assignment deadlines into a realistic weekly plan using honest availability, short focused sessions, and clear priorities.',
    description: 'Learn how to create a weekly study schedule around exams and assignment deadlines, prioritize urgent work, include breaks, and balance multiple courses.',
    readTime: '8 min read',
    icon: 'calendar-check',
    artColor: 'violet',
    published: '2026-12-20',
    takeaways: [
      'Start with the time you genuinely have, not an ideal week you will never follow.',
      'Schedule the nearest deadline first, then let difficulty and priority decide how extra time is shared.',
      'Study in focused blocks of about 45–50 minutes with short breaks, and leave a buffer day before each deadline.',
      'A schedule is a plan, not a contract. Regenerate it when a deadline changes or a day gets away from you.',
    ],
    sections: [
      {
        id: 'real-availability',
        title: 'Start with real availability',
        html: `
          <p>The most common reason study schedules fail is that they are built for an imaginary student with unlimited evenings. A plan you can actually follow starts with the time you really have.</p>
          <ol>
            <li><strong>List your fixed commitments.</strong> Classes, labs, work shifts, commuting, practices, meals, and sleep come first. Study time fits around them.</li>
            <li><strong>Choose realistic study days.</strong> If Friday night is always social, do not schedule a three-hour study block then. Pick the days and times you are most likely to be free and alert.</li>
            <li><strong>Estimate available hours per day.</strong> Two focused hours on a busy weekday are more useful than a five-hour block you will skip.</li>
            <li><strong>Protect one buffer block.</strong> Leave some unscheduled time each week for work that runs long or a concept that needs a second pass.</li>
          </ol>
          <p>When you use the Study Schedule Generator, these choices become the available study days, the start time of your study window, and the hours per day. Changing any of them and regenerating gives you a new plan in seconds.</p>
        `,
      },
      {
        id: 'deadlines-and-priorities',
        title: 'List every deadline and weight it fairly',
        html: `
          <p>Write down each exam and assignment deadline separately. If one course has both an essay due in seven days and a final exam in fourteen days, add two rows: "History Essay — assignment — due in 7 days" and "History Final — exam — due in 14 days". Each row gets its own estimate of study hours.</p>
          <p>Then rate each item on three things:</p>
          <ul>
            <li><strong>Deadline:</strong> how many days remain before the exam or due date.</li>
            <li><strong>Difficulty:</strong> how much effort this subject usually takes you. A statistics exam may need more preparation than a review-heavy elective.</li>
            <li><strong>Priority:</strong> how much this assessment matters to your grade or goals.</li>
          </ul>
          <p>The generator combines these into a priority score: <code>urgency × difficulty × priority</code>. Urgency rises as the deadline gets closer. When two subjects share a deadline, the one with the higher score receives more time if your availability is tight. When time is short overall, earlier deadlines are scheduled first so urgent work is not starved.</p>
          <div class="callout"><strong>Estimate study hours honestly.</strong> For a first pass, allow about 1–2 hours per credit for exam preparation spread over several days, then adjust based on how confident you feel. A three-hour estimate that is finished is better than a ten-hour estimate that makes you give up.</div>
        `,
      },
      {
        id: 'sessions-and-breaks',
        title: 'Block focused sessions with breaks',
        html: `
          <p>Long, vague blocks such as "Study biology, 6–9 PM" invite procrastination. Short, specific sessions are easier to start and easier to finish.</p>
          <ul>
            <li><strong>Use 45–50 minute sessions.</strong> They are long enough for real work and short enough to stay focused.</li>
            <li><strong>Take a 10-minute break between sessions.</strong> Stand up, stretch, get water, and look away from your screen. The break is part of the plan, not a failure.</li>
            <li><strong>Give each session one job.</strong> "Redo missed equilibrium problems" is more useful than "study chemistry".</li>
            <li><strong>Use active recall.</strong> Close the notes and write what you remember, work problems from memory, or explain a concept aloud. Re-reading highlights feels productive but is weaker practice.</li>
            <li><strong>Mix subjects across the week.</strong> Spacing practice over several days helps memory more than one long cramming session.</li>
          </ul>
          <p>With 45-minute sessions and 10-minute breaks, a three-hour window holds three focused sessions. The last 25 minutes are left free rather than squeezing in a fourth session that would run past your window.</p>
        `,
      },
      {
        id: 'sample-week',
        title: 'A sample student plan',
        html: `
          <p>Consider a student with three upcoming deadlines, five available weekday evenings, a 5:00 PM start, three hours per evening, 45-minute sessions, and 10-minute breaks:</p>
          <ul>
            <li><strong>History Essay</strong> — assignment due in 7 days, medium difficulty, high priority, 4 estimated hours</li>
            <li><strong>Mathematics</strong> — exam in 10 days, hard, high priority, 6 estimated hours</li>
            <li><strong>Biology</strong> — exam in 14 days, medium difficulty, medium priority, 5 estimated hours</li>
          </ul>
          <p>The History essay has the nearest deadline, so it receives the first sessions. Mathematics is next because its deadline is closer than Biology's and its difficulty is higher. As each subject finishes its estimated hours, the remaining slots move to the next one. Starting on a Monday, the generated plan looks like this:</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Day</th><th scope="col">5:00–5:45 PM</th><th scope="col">5:55–6:40 PM</th><th scope="col">6:50 PM onward</th></tr></thead>
              <tbody>
                <tr><td>Monday</td><td>History Essay</td><td>History Essay</td><td>History Essay (ends 7:35)</td></tr>
                <tr><td>Tuesday</td><td>History Essay</td><td>History Essay</td><td>History Essay (ends 7:05), then Mathematics (7:15–8:00)</td></tr>
                <tr><td>Wednesday</td><td>Mathematics</td><td>Mathematics</td><td>Mathematics (ends 7:35)</td></tr>
                <tr><td>Thursday</td><td>Mathematics</td><td>Mathematics</td><td>Mathematics (ends 7:35)</td></tr>
                <tr><td>Friday</td><td>Mathematics</td><td>Biology</td><td>Biology (ends 7:35)</td></tr>
                <tr><td>Next Monday</td><td>Biology</td><td>Biology</td><td>Biology (ends 7:35)</td></tr>
                <tr><td>Next Tuesday</td><td>Biology</td><td>Biology (short wrap-up, 30 min)</td><td>Plan complete</td></tr>
              </tbody>
            </table>
          </div>
          <p class="field__hint">Every evening uses the same 5:00–8:00 PM window with 10-minute breaks. Exact dates and session order depend on the day of the week you start and on your availability settings.</p>
          <p>Load the sample student in the Study Schedule Generator to see the exact dates and times for today. Edit the availability, hours, or deadlines and regenerate to compare plans.</p>
        `,
      },
      {
        id: 'balance-assignments',
        title: 'How to balance multiple assignments',
        html: `
          <ul>
            <li><strong>Start with the nearest deadline, but not only the nearest.</strong> A paper due tomorrow comes first, but a final exam in two weeks still needs regular small sessions so it does not become an emergency later.</li>
            <li><strong>Break essays into stages.</strong> One session for sources, one for an outline, one for a draft, one for revision. A four-hour essay estimate is much less intimidating as four 45-minute tasks.</li>
            <li><strong>Finish before the deadline day.</strong> Aim to have work complete one day early. That leaves room for formatting problems, printer failures, or a question for your instructor.</li>
            <li><strong>Do not let one course crowd out all the others.</strong> If a difficult course is eating every session, check whether your estimate is realistic or whether you need to raise its priority and reduce something else.</li>
            <li><strong>Review your plan each week.</strong> Cross off completed sessions, move anything that slipped, and regenerate when deadlines or availability change.</li>
          </ul>
        `,
      },
      {
        id: 'falling-behind',
        title: 'What to do when you fall behind',
        html: `
          <p>Missing a study session does not ruin the plan. Treat the schedule as a living tool:</p>
          <ol>
            <li><strong>Mark what is done.</strong> Seeing progress is motivating, and the completion tracker shows exactly what remains.</li>
            <li><strong>Regenerate with honest availability.</strong> If two evenings disappeared, lower your available hours and regenerate. The new plan will show what still fits and what does not.</li>
            <li><strong>Shrink the task, not the sleep.</strong> Thirty focused minutes on practice problems is better than an all-nighter that leaves you useless for the exam.</li>
            <li><strong>Ask for help early.</strong> If the plan reports that several hours cannot fit before a deadline, talk to your instructor or a tutor now rather than after the deadline.</li>
          </ol>
          <p>The goal is not a perfect timetable. It is a clear next step every time you sit down to study.</p>
        `,
      },
    ],
    faqs: [
      {
        q: 'How many hours should I study per day?',
        a: 'There is no universal number. Many students do well with 2–4 focused hours on weekdays, adjusted for course load and deadlines. Consistency and active practice matter more than long, passive study blocks.',
      },
      {
        q: 'Should I study one subject per day or several?',
        a: 'Mixing subjects across a week usually supports memory better than cramming one subject into a single marathon session. Short daily or alternate-day sessions give you spacing between reviews.',
      },
      {
        q: 'How does the generator decide which subject to schedule first?',
        a: 'It schedules the earliest deadline first so urgent work is protected. When deadlines tie, it gives more time to the subject with the higher urgency × difficulty × priority score. Any work that still cannot fit is reported in the plan.',
      },
      {
        q: 'Can I edit the generated schedule?',
        a: 'Yes. Add, edit, remove, or mark sessions complete. You can also change your available hours and regenerate. Manual sessions are checked for overlaps and for your subject deadlines.',
      },
    ],
    toolId: 'study-schedule',
    toolCtaText: 'Create a study plan around your real deadlines and download it as a calendar file.',
  },
]);

export const GUIDE_BY_SLUG = Object.fromEntries(GUIDES.map((guide) => [guide.slug, guide]));
export const GUIDE_BY_TOOL_ID = Object.fromEntries(GUIDES.map((guide) => [guide.toolId, guide]));
