import { TOOLS, TOOL_BY_ID } from '../../content/tools.js';
import { GUIDES } from '../../content/guides.js';
import { icon } from '../../utilities/icons.js';
import { faqSchema, renderFaq, renderGuideCard, renderToolCard, escapeHtml } from '../../../scripts/lib/layout.mjs';

const HOME_FAQS = [
  {
    q: 'Is StudentTools Hub really free?',
    a: 'Yes. All five tools are free to use without an account, subscription, or trial. The site is designed to be supported by clearly labeled advertising when the owner enables it, and advertising is disabled by default.',
  },
  {
    q: 'Do I need to create an account or sign in?',
    a: 'No. Every tool works immediately in your browser. Optional Save and Load buttons store your own data only on your device when you choose them.',
  },
  {
    q: 'Is my data private?',
    a: 'The tools run entirely in your browser. Grades, essay text, citation details, and study schedules are not uploaded to a server. If you choose to save something locally, it stays in your browser storage until you clear it or clear your browser data.',
  },
  {
    q: 'Are the GPA and final grade results official?',
    a: 'No. They are estimates based on the numbers and grading scale you enter. Schools differ in grading scales, rounding, repeat policies, and weighting, so confirm important decisions with your registrar or instructor.',
  },
  {
    q: 'Does the APA Citation Generator look up sources automatically?',
    a: 'No. It formats only the author, date, title, and publication details you type. It does not search for sources or verify that they exist. Always compare the generated citation with the original source and your instructor\u2019s guidelines.',
  },
  {
    q: 'Does the site work on phones and tablets?',
    a: 'Yes. Every page is responsive, keyboard accessible, and usable on mobile, tablet, and desktop. Your text and saved work never leave your device.',
  },
];

function heroVisualHtml() {
  return `
  <div class="hero-visual" aria-hidden="true">
    <div class="hero-visual__glow hero-visual__glow--one"></div>
    <div class="hero-visual__glow hero-visual__glow--two"></div>

    <div class="hero-card hero-card--snapshot">
      <div class="snapshot-head">
        <span class="snapshot-head__icon">${icon('calculator')}</span>
        <strong>Semester snapshot</strong>
        <span class="badge badge--green">On track</span>
      </div>
      <div class="snapshot-body">
        <div class="gpa-ring">
          <svg viewBox="0 0 100 100">
            <defs>
              <linearGradient id="hero-ring-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#2563EB" />
                <stop offset="1" stop-color="#4F46E5" />
              </linearGradient>
            </defs>
            <circle class="gpa-ring__track" cx="50" cy="50" r="40"></circle>
            <circle class="gpa-ring__value" cx="50" cy="50" r="40" stroke-dasharray="251.3" stroke-dashoffset="52"></circle>
          </svg>
          <div class="gpa-ring__label"><strong>3.60</strong><span>GPA</span></div>
        </div>
        <div class="snapshot-bars">
          <div>
            <div class="snapshot-bar__top"><span>Mathematics</span><span>A · 4.0</span></div>
            <div class="snapshot-bar__track"><div class="snapshot-bar__fill" style="width:100%"></div></div>
          </div>
          <div>
            <div class="snapshot-bar__top"><span>English</span><span>B · 3.0</span></div>
            <div class="snapshot-bar__track"><div class="snapshot-bar__fill snapshot-bar__fill--indigo" style="width:75%"></div></div>
          </div>
          <div>
            <div class="snapshot-bar__top"><span>Biology</span><span>A− · 3.7</span></div>
            <div class="snapshot-bar__track"><div class="snapshot-bar__fill snapshot-bar__fill--teal" style="width:92.5%"></div></div>
          </div>
        </div>
      </div>
      <div class="snapshot-foot"><span>12 credits included</span><span><strong>Weighted by credit hours</strong></span></div>
    </div>

    <div class="hero-float hero-float--words">${icon('text')} 1,240 words · 5 min read</div>

    <div class="hero-card hero-card--citation">
      <div class="citation-mini__head"><span>APA 7th edition</span>${icon('quote')}</div>
      <p class="citation-mini__text">Jackson, L. M. (2019). <em>The psychology of prejudice</em> (2nd ed.). American Psychological Association.</p>
    </div>

    <div class="hero-float hero-float--private">${icon('shield')} 100% in your browser</div>

    <div class="hero-card hero-card--schedule">
      <div class="schedule-mini__head">${icon('calendar-check')} This week’s study plan</div>
      <div class="schedule-mini__week">
        <div class="schedule-mini__day">M<span class="schedule-mini__slot"></span><span class="schedule-mini__slot schedule-mini__slot--teal"></span></div>
        <div class="schedule-mini__day">T<span class="schedule-mini__slot"></span><span class="schedule-mini__slot schedule-mini__slot--indigo"></span></div>
        <div class="schedule-mini__day">W<span class="schedule-mini__slot schedule-mini__slot--teal"></span><span class="schedule-mini__slot"></span></div>
        <div class="schedule-mini__day">T<span class="schedule-mini__slot schedule-mini__slot--indigo"></span><span class="schedule-mini__slot schedule-mini__slot--empty"></span></div>
        <div class="schedule-mini__day">F<span class="schedule-mini__slot"></span><span class="schedule-mini__slot schedule-mini__slot--teal"></span></div>
      </div>
      <div class="schedule-mini__foot"><span class="schedule-mini__dot"></span> 45 min sessions · 10 min breaks</div>
    </div>
  </div>`;
}

function gradeBandVisual() {
  return `
  <div class="band__visual">
    <div class="mock-panel mock-panel--blue">
      <div class="mock-panel__head"><strong>${icon('target')} Final grade check</strong><span class="badge badge--blue">Example</span></div>
      <div class="mock-course">
        <span class="mock-course__icon">M</span>
        <div class="mock-course__body"><strong>Mathematics</strong><span>3 credits · grade A</span></div>
        <span class="mock-course__grade">4.0</span>
      </div>
      <div class="mock-course">
        <span class="mock-course__icon mock-course__icon--teal">E</span>
        <div class="mock-course__body"><strong>English</strong><span>4 credits · grade B</span></div>
        <span class="mock-course__grade">3.0</span>
      </div>
      <div class="mock-gauge">
        <div class="mock-gauge__top"><span>Final exam score needed for 85%</span><strong>96.67%</strong></div>
        <div class="mock-gauge__track"><div class="mock-gauge__fill"></div><span class="mock-gauge__marker" title="Target"></span></div>
        <div class="mock-gauge__legend"><span>Current grade 80%</span><span>Final worth 30%</span></div>
      </div>
    </div>
  </div>`;
}

function writingBandVisual() {
  return `
  <div class="band__visual">
    <div class="mock-stack">
      <div class="mock-ref">
        <div class="mock-ref__label"><span>Reference preview</span><span class="badge badge--teal">APA 7</span></div>
        <p>Drollinger, T., Comer, L. B., &amp; Warrington, P. T. (2006). Development and validation of the active empathetic listening scale. <em>Psychology &amp; Marketing, 23</em>(2), 161–180. https://doi.org/10.1002/mar.20105</p>
        <div class="mock-ref__foot"><span class="badge badge--outline">Journal article</span><span class="badge badge--outline">In text: (Drollinger et al., 2006)</span></div>
      </div>
      <div class="mock-stats">
        <div class="mock-stat"><span>Words</span><strong>1,240</strong></div>
        <div class="mock-stat"><span>Reading time</span><strong>5 min 31 sec</strong></div>
        <div class="mock-stat"><span>Paragraphs</span><strong>6</strong></div>
      </div>
      <div class="mock-goal">
        <div class="mock-goal__top"><span>Essay goal: 1,500 words</span><span>83%</span></div>
        <div class="mock-goal__track"><div class="mock-goal__fill"></div></div>
      </div>
    </div>
  </div>`;
}

function studyBandVisual() {
  return `
  <div class="band__visual">
    <div class="mock-panel mock-panel--indigo">
      <div class="mock-panel__head"><strong>${icon('calendar-check')} Sample study week</strong><span class="badge badge--violet">Auto-planned</span></div>
      <div class="mock-week">
        <div class="mock-week__day"><span class="mock-week__name">Mon</span><div class="mock-week__blocks"><span class="mock-block mock-block--teal">History</span><span class="mock-block mock-block--teal">History</span><span class="mock-block">Math</span></div></div>
        <div class="mock-week__day"><span class="mock-week__name">Tue</span><div class="mock-week__blocks"><span class="mock-block mock-block--teal">History</span><span class="mock-block">Math</span><span class="mock-block mock-block--indigo">Biology</span></div></div>
        <div class="mock-week__day"><span class="mock-week__name">Wed</span><div class="mock-week__blocks"><span class="mock-block">Math</span><span class="mock-block">Math</span><span class="mock-block mock-block--indigo">Biology</span></div></div>
        <div class="mock-week__day"><span class="mock-week__name">Thu</span><div class="mock-week__blocks"><span class="mock-block">Math</span><span class="mock-block mock-block--indigo">Biology</span><span class="mock-block mock-block--empty">Free</span></div></div>
        <div class="mock-week__day"><span class="mock-week__name">Fri</span><div class="mock-week__blocks"><span class="mock-block mock-block--indigo">Biology</span><span class="mock-block mock-block--empty">Free</span></div></div>
      </div>
      <div class="mock-legend">
        <span><span class="mock-dot"></span> Mathematics</span>
        <span><span class="mock-dot mock-dot--indigo"></span> Biology</span>
        <span><span class="mock-dot mock-dot--teal"></span> History Essay</span>
      </div>
    </div>
  </div>`;
}

export function renderHomePage(ctx) {
  const featuredGuides = [
    GUIDES.find((guide) => guide.slug === 'how-to-calculate-gpa'),
    GUIDES.find((guide) => guide.slug === 'apa-citation-basics'),
    GUIDES.find((guide) => guide.slug === 'weekly-study-schedule'),
  ];

  return {
    html: `
    <section class="home-hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="hero-badge"><span class="hero-badge__dot"></span> Free academic toolkit · No sign-up</span>
          <h1 class="hero-title">Free Student Tools for <span class="highlight">Better Grades</span> and Faster Studying</h1>
          <p class="hero-lead">Calculate your GPA, plan your final grades, generate APA citations, count essay words, and organize your study schedule for free.</p>

          <form class="hero-search" role="search" data-tool-search aria-label="Search student tools">
            <div class="hero-search__row">
              <div class="hero-search__field">
                ${icon('search')}
                <label class="sr-only" for="tool-search-input">Search student tools</label>
                <input class="hero-search__input" id="tool-search-input" type="search" placeholder="Search tools: GPA, APA, words…" data-tool-search-input autocomplete="off" aria-controls="tool-search-results" aria-describedby="tool-search-status" />
              </div>
              <button type="submit" class="btn btn--primary">Search tools</button>
            </div>
            <div class="hero-search__results" id="tool-search-results" data-tool-search-results hidden>
              <p class="hero-search__status" id="tool-search-status" data-tool-search-status role="status" aria-live="polite"></p>
              <ul class="hero-search__list" data-tool-search-list></ul>
              <p class="hero-search__empty" data-tool-search-empty hidden>No tools match that search. Try “GPA”, “citation”, “words”, or “schedule”.</p>
            </div>
          </form>

          <div class="hero-actions">
            <a class="btn btn--primary btn--lg" href="#tools">${icon('grid')} Browse All Tools</a>
            <a class="btn btn--secondary btn--lg" href="#grade-tools">${icon('calculator')} Explore Grades</a>
          </div>

          <ul class="hero-points">
            <li>${icon('check-circle')} Always free</li>
            <li>${icon('check-circle')} No account needed</li>
            <li>${icon('check-circle')} Runs in your browser</li>
          </ul>
        </div>
        ${heroVisualHtml()}
      </div>
    </section>

    <section class="trust-strip" aria-label="Why students use StudentTools Hub">
      <div class="container trust-grid">
        <div class="trust-item"><span class="trust-item__icon trust-item__icon--blue">${icon('lock')}</span><div><strong>Private by design</strong><span>Your inputs stay on your device</span></div></div>
        <div class="trust-item"><span class="trust-item__icon">${icon('zap')}</span><div><strong>Instant answers</strong><span>Results update as you work</span></div></div>
        <div class="trust-item"><span class="trust-item__icon trust-item__icon--blue">${icon('users')}</span><div><strong>Built for students</strong><span>College and university focused</span></div></div>
        <div class="trust-item"><span class="trust-item__icon">${icon('check-circle')}</span><div><strong>No paywalls</strong><span>Every tool is free to use</span></div></div>
      </div>
    </section>

    <section class="section section--white" id="tools" aria-labelledby="popular-tools-title">
      <div class="container">
        <div class="section__head section__head--center">
          <p class="eyebrow">Popular Student Tools</p>
          <h2 id="popular-tools-title">Five free tools for grades, writing, and study planning</h2>
          <p>Pick a tool and start working right away. No account, no uploads, and no software to install. <span class="text-muted" data-tools-count>Showing all 5 tools</span></p>
        </div>
        <div class="tool-grid" data-tools-grid>
          ${TOOLS.map((tool) => renderToolCard(ctx, tool)).join('')}
        </div>
        <div class="tools-empty" data-tools-empty hidden>
          <p><strong>No tools match that search.</strong> Try a broader word like “grades”, “writing”, or “schedule”.</p>
          <button type="button" class="btn btn--secondary btn--sm mt-2" data-clear-search>${icon('rotate-ccw')} Clear search</button>
        </div>
        ${ctx.adSlot('home-top', 'leaderboard')}
      </div>
    </section>

    <section class="section" id="grade-tools" aria-labelledby="grade-tools-title">
      <div class="container band">
        <div class="band__copy">
          <p class="eyebrow">Grade Calculators</p>
          <h2 id="grade-tools-title">Know where you stand — and what you need next</h2>
          <p>Turn your grades into a clear plan. Weighted GPA calculations show how each course affects your average, while the final grade calculator tells you exactly what score to aim for on exam day.</p>
          <div class="band-links">
            <a class="band-link" href="${ctx.url('/gpa-calculator/')}">
              <span class="band-link__icon">${icon('calculator')}</span>
              <span class="band-link__body"><strong>GPA Calculator</strong><span>Semester and cumulative GPA with credit hours, plus/minus grading, and custom scales.</span></span>
              ${icon('arrow-right')}
            </a>
            <a class="band-link" href="${ctx.url('/final-grade-calculator/')}">
              <span class="band-link__icon band-link__icon--indigo">${icon('target')}</span>
              <span class="band-link__body"><strong>Final Grade Calculator</strong><span>Find the final exam score you need, compare a passing threshold, or calculate weighted and points-based grades.</span></span>
              ${icon('arrow-right')}
            </a>
          </div>
          <p class="band-note">${icon('info')} Results are estimates. Grading scales, rounding, and course policies vary by school, so confirm important decisions with your registrar or instructor.</p>
        </div>
        ${gradeBandVisual()}
      </div>
    </section>

    <section class="section section--tint" id="writing-tools" aria-labelledby="writing-tools-title">
      <div class="container band band--reverse">
        ${writingBandVisual()}
        <div class="band__copy">
          <p class="eyebrow eyebrow--teal">Academic Writing Tools</p>
          <h2 id="writing-tools-title">Write cleaner papers from first draft to final citation</h2>
          <p>Keep momentum while you write. Check your word count and reading time as you type, then format APA 7th edition references and in-text citations for your bibliography.</p>
          <div class="band-links">
            <a class="band-link" href="${ctx.url('/apa-citation-generator/')}">
              <span class="band-link__icon band-link__icon--teal">${icon('quote')}</span>
              <span class="band-link__body"><strong>APA Citation Generator</strong><span>References and in-text citations for websites, books, journal articles, news, magazines, and book chapters, plus a bibliography builder.</span></span>
              ${icon('arrow-right')}
            </a>
            <a class="band-link" href="${ctx.url('/word-counter/')}">
              <span class="band-link__icon">${icon('text')}</span>
              <span class="band-link__body"><strong>Word Counter</strong><span>Live word, character, sentence, and paragraph counts with a goal tracker and reading-time estimates.</span></span>
              ${icon('arrow-right')}
            </a>
          </div>
          <p class="band-note">${icon('shield')} Your essay text and citation details are processed locally. Nothing is uploaded, and nothing is saved unless you choose to save it.</p>
        </div>
      </div>
      <div class="container">
        ${ctx.adSlot('home-middle', 'leaderboard')}
      </div>
    </section>

    <section class="section section--white" id="study-tools" aria-labelledby="study-tools-title">
      <div class="container band">
        <div class="band__copy">
          <p class="eyebrow">Study Planning</p>
          <h2 id="study-tools-title">Turn deadlines into a study plan you can follow</h2>
          <p>Tell the Study Schedule Generator when your exams and assignments are due, how hard each subject feels, and when you are actually free. It builds a realistic timetable with breaks, spreads sessions across your available days, and flags work that will not fit.</p>
          <div class="band-links">
            <a class="band-link" href="${ctx.url('/study-schedule-generator/')}">
              <span class="band-link__icon band-link__icon--indigo">${icon('calendar-check')}</span>
              <span class="band-link__body"><strong>Study Schedule Generator</strong><span>Prioritize urgent deadlines, edit sessions, track completion, print your timetable, or export it as an .ics calendar file.</span></span>
              ${icon('arrow-right')}
            </a>
          </div>
          <p class="band-note">${icon('calendar')} Dates and times use your device's local time zone, so sessions import into your calendar at the right local time.</p>
        </div>
        ${studyBandVisual()}
      </div>
    </section>

    <section class="section" id="how-it-works" aria-labelledby="how-it-works-title">
      <div class="container">
        <div class="section__head section__head--center">
          <p class="eyebrow">How It Works</p>
          <h2 id="how-it-works-title">Three steps from question to answer</h2>
          <p>StudentTools Hub keeps the process simple: choose a tool, enter your details, and get a clear result you can check and use.</p>
        </div>
        <div class="steps-grid">
          <article class="step-card">
            <div class="step-card__top"><span class="step-card__num">STEP 01</span><span class="step-card__icon">${icon('grid')}</span></div>
            <h3>Choose a tool</h3>
            <p>Open the GPA calculator, final grade calculator, APA citation generator, word counter, or study schedule generator. Every tool is free and works without an account.</p>
          </article>
          <article class="step-card">
            <div class="step-card__top"><span class="step-card__num">STEP 02</span><span class="step-card__icon">${icon('pen-line')}</span></div>
            <h3>Enter your details</h3>
            <p>Type your grades, paste your essay, describe your source, or list your deadlines. The forms explain what each field means and validate entries as you go.</p>
          </article>
          <article class="step-card">
            <div class="step-card__top"><span class="step-card__num">STEP 03</span><span class="step-card__icon">${icon('sparkles')}</span></div>
            <h3>Get an instant answer</h3>
            <p>See a clear result with the reasoning behind it. Copy, print, download, or save it locally if you want to keep it for later.</p>
          </article>
        </div>
        <div class="privacy-banner">
          <span class="privacy-banner__icon">${icon('shield')}</span>
          <div>
            <strong>Your work stays in your browser</strong>
            <p>All five tools run entirely on your device. Course grades, essay text, citation entries, and study schedules are never sent to our servers. Optional save buttons use your browser's local storage, and you can clear saved data at any time.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--white" id="faq" aria-labelledby="home-faq-title">
      <div class="container container--narrow">
        <div class="section__head section__head--center">
          <p class="eyebrow">Frequently Asked Questions</p>
          <h2 id="home-faq-title">Questions students ask before getting started</h2>
        </div>
        ${renderFaq(HOME_FAQS, 'home')}
      </div>
    </section>

    <section class="section" id="guides" aria-labelledby="latest-guides-title">
      <div class="container">
        <div class="section__head">
          <p class="eyebrow">Latest Student Guides</p>
          <h2 id="latest-guides-title">Practical guides for grades, writing, and study planning</h2>
          <p>Original, plain-language explanations that show the formulas, examples, and common mistakes behind each tool.</p>
        </div>
        <div class="guide-grid">
          ${featuredGuides.filter(Boolean).map((guide) => renderGuideCard(ctx, guide)).join('')}
        </div>
        <div class="mt-4">
          <a class="btn btn--secondary" href="${ctx.url('/guides/')}">${icon('book-open')} Browse all study guides</a>
        </div>
        ${ctx.adSlot('home-bottom', 'leaderboard', { className: 'mt-4' })}
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="cta-band">
          <div class="cta-band__copy">
            <h2>Ready to make this semester easier?</h2>
            <p>Start with the GPA calculator, check what you need on your final, or build a study plan around your next deadline. Every tool is free and nothing leaves your browser.</p>
          </div>
          <div class="cta-band__actions">
            <a class="btn btn--white btn--lg" href="${ctx.url('/gpa-calculator/')}">${icon('calculator')} Open GPA Calculator</a>
            <a class="btn btn--outline-light btn--lg" href="#tools">Explore all tools</a>
          </div>
        </div>
      </div>
    </section>`,
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: ctx.settings.siteName,
        url: ctx.absolute('/'),
        description: ctx.settings.siteDescription,
        inLanguage: 'en',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: ctx.settings.siteName,
        url: ctx.absolute('/'),
        logo: `${ctx.settings.siteUrl}${ctx.settings.basePath}assets/apple-touch-icon.png`,
        description: 'Free, private, browser-based academic tools for students.',
      },
      faqSchema(HOME_FAQS),
    ],
  };
}

export const homePage = {
  path: '/',
  key: 'home',
  pageType: 'home',
  entry: 'home',
  activeNav: 'home',
  title: 'StudentTools Hub — Free Student Tools for Better Grades and Faster Studying',
  ogTitle: 'StudentTools Hub — Free Student Tools for Better Grades and Faster Studying',
  metaDescription:
    'Free browser-based tools for students: GPA calculator, final grade calculator, APA 7 citation generator, word counter, and study schedule generator. No sign-up, no uploads.',
  breadcrumbs: [],
  render: renderHomePage,
  schema: undefined,
};

void escapeHtml;
void TOOL_BY_ID;
