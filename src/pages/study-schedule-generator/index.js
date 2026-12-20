import { icon } from '../../utilities/icons.js';
import { faqSchema } from '../../../scripts/lib/layout.mjs';

const FAQS = [
  {
    q: 'How does the Study Schedule Generator decide what to study first?',
    a: 'It schedules the nearest deadline first so urgent work is protected. When subjects share a deadline, it gives more time to the subject with the higher priority score, which combines urgency, difficulty, and priority. Any work that still cannot fit is reported in the plan.',
  },
  {
    q: 'What happens if I do not have enough time before my deadlines?',
    a: 'The generator still schedules as much as fits, then shows an alert listing each subject with unscheduled hours. It explains that you may need more available days or hours, lower estimated hours, or reconsider the deadline.',
  },
  {
    q: 'Are sessions scheduled on the exam or deadline day?',
    a: 'No. Sessions are placed only on days before the deadline, so you are not studying for an exam on the day it takes place or finishing an essay on the day it is due. Make sure your start date gives you enough days before the deadline.',
  },
  {
    q: 'Can I edit sessions after the schedule is generated?',
    a: 'Yes. You can add a session, edit its subject, date, start time, or duration, remove a session, and mark sessions complete. Manual sessions are checked for overlaps and for the subject deadline.',
  },
  {
    q: 'How does the calendar download work?',
    a: 'Download .ics creates a standard iCalendar file using local wall-clock times, so calendar apps place each session at the local time shown in your plan. Open the downloaded file in Apple Calendar, Google Calendar, Outlook, or another calendar app to import the events.',
  },
  {
    q: 'Is my schedule private?',
    a: 'Yes. The generator runs entirely in your browser and nothing is uploaded. Save locally stores your plan in this browser only, and Clear saved removes it. Dates and times use your device’s local time zone.',
  },
];

export function renderStudySchedulePage(ctx) {
  return `
    <section class="page-hero page-hero--tool">
      ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Study Schedule Generator' }])}
      <div class="container page-hero__inner">
        <p class="eyebrow">Study Tools</p>
        <h1>Study Schedule Generator</h1>
        <p class="page-hero__lead">Turn exam dates and assignment deadlines into a realistic study timetable. Set your subjects, difficulty, priority, and available hours; get a plan with breaks, edit sessions, track progress, and export it to your calendar.</p>
        <div class="page-hero__meta">
          <span class="badge badge--violet">${icon('calendar-check')} Exam &amp; deadline aware</span>
          <span class="badge badge--blue">${icon('download')} ICS calendar export</span>
          <span class="badge badge--teal">${icon('lock')} Private &amp; local</span>
        </div>
      </div>
    </section>

    <div class="container tool-workspace">
      <div id="study-app" data-tool="study-schedule-generator">
        <noscript><p class="noscript-note">The Study Schedule Generator needs JavaScript to run. Please enable JavaScript in your browser; your schedule stays on your device.</p></noscript>
      </div>
    </div>

    <section class="article-section">
      <div class="container article-shell">
        <article class="article-main prose">
          <h2 id="what-it-does">What this study schedule generator does</h2>
          <p>The generator builds a realistic study timetable from the deadlines and availability you enter. It does not just divide your hours evenly. It reads your available study time, identifies upcoming exams and assignment deadlines, protects urgent work, gives more time to harder or higher-priority subjects when capacity is tight, spreads sessions across your available days, and inserts breaks between sessions.</p>
          <p>Each subject row represents one deadline: an exam, an assignment, or another task. If one course has both an essay due soon and a final exam later, add it twice with a separate deadline and estimated hours for each. The tool assigns each subject a color, generates sessions before its deadline, and reports any study hours that cannot fit.</p>

          <h2 id="how-to-use">How to use the generator</h2>
          <ol>
            <li><strong>Add your subjects and deadlines.</strong> For each exam or assignment, enter a subject name, deadline date, type (Exam, Assignment, or Other), difficulty, priority, and estimated study hours. Use <em>Add subject</em> for more rows.</li>
            <li><strong>Set your real availability.</strong> Choose the plan start date, the days of the week you can study, the time your study window starts, how many hours per day you have, your preferred session length, and break duration. All dates and times use your local time zone.</li>
            <li><strong>Select Generate Schedule.</strong> The generator places sessions on the earliest available days before each deadline, using your session length and breaks. It never schedules a session on or after a deadline.</li>
            <li><strong>Review the summary and any warnings.</strong> The plan shows scheduled hours, requested hours, unscheduled hours, completion progress, a subject legend, and an alert for any work that could not fit.</li>
            <li><strong>Switch between Daily and Weekly views.</strong> Daily view groups sessions by date with breaks shown between them. Weekly view lays out each week from Monday to Sunday with subject colors.</li>
            <li><strong>Edit your plan.</strong> Add a session, edit a session’s subject, date, start time, or duration, remove a session, or check off completed sessions. To change your availability, update the fields above and choose <em>Regenerate</em> or <em>Generate Schedule</em>.</li>
            <li><strong>Export or save.</strong> Print the schedule, download it as an .ics calendar file, or save it locally in this browser. <em>Load saved</em> restores your saved plan, and <em>Clear saved</em> removes the saved copy.</li>
          </ol>

          ${ctx.adSlot('study-inline', 'inline')}

          <h2 id="how-it-prioritizes">How the scheduler prioritizes your work</h2>
          <p>The algorithm is designed to be predictable and easy to explain:</p>
          <ol>
            <li><strong>Read available study time.</strong> For each date from your start date up to the day before your last deadline, the generator checks whether that weekday is selected. Each available day gets a study window from your start time for the number of hours you entered.</li>
            <li><strong>Break each subject into sessions.</strong> Estimated hours are converted to minutes and split into blocks of your preferred session length. Any remainder becomes a shorter final session. For example, 4 hours with 45-minute sessions becomes five 45-minute sessions and one 15-minute wrap-up.</li>
            <li><strong>Prioritize urgent deadlines.</strong> Work is scheduled on the earliest available days, and the subject with the nearest deadline always goes first. This earliest-deadline-first rule prevents an urgent exam or essay from being crowded out by work that is due later.</li>
            <li><strong>Weight difficulty and priority.</strong> Every subject gets a priority score: <code>urgency × difficulty × priority</code>. Urgency rises as the deadline gets closer using <code>1 + 12 ÷ (days until deadline + 2)</code>. Difficulty factors are Easy 1.0, Medium 1.25, and Hard 1.5. Priority factors are Low 0.85, Medium 1.0, and High 1.2.</li>
            <li><strong>Share time fairly when deadlines tie.</strong> When subjects share a deadline, the next session goes to the subject with the fewest scheduled minutes per priority point. A hard, high-priority subject therefore receives more time when capacity is tight, while other subjects still receive sessions as their ratio catches up.</li>
            <li><strong>Include breaks and avoid overlaps.</strong> Sessions are placed one after another inside each day’s window with your break duration between them. A session is only placed if it fits completely inside the window, so sessions never overlap and never run past the end of your available time.</li>
            <li><strong>Report what cannot fit.</strong> If some estimated hours remain unscheduled, the plan lists them by subject with the hours planned and the hours that did not fit.</li>
          </ol>

          <h2 id="sample-student">Sample student: three deadlines in two weeks</h2>
          <p>The generator opens with an editable sample plan. It uses local dates counted from today, so the exact calendar dates change with the day you visit, but the deadlines are always relative to today:</p>
          <ul>
            <li><strong>History Essay</strong> — assignment due in <strong>7 days</strong>, medium difficulty, high priority, 4 estimated hours</li>
            <li><strong>Mathematics</strong> — exam in <strong>10 days</strong>, hard difficulty, high priority, 6 estimated hours</li>
            <li><strong>Biology</strong> — exam in <strong>14 days</strong>, medium difficulty, medium priority, 5 estimated hours</li>
          </ul>
          <p>Default availability is Monday through Friday, 5:00 PM to 8:00 PM (3 hours per day), with 45-minute sessions and 10-minute breaks. That window holds three focused sessions per day, with 25 minutes left over rather than squeezing in a fourth session. Across the first seven available weekdays the generator fits all 15 estimated hours:</p>
          <div class="example-card">
            <span class="example-card__eyebrow">${icon('calendar-check')} Example plan summary</span>
            <h3>What the sample plan produces</h3>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th scope="col">Subject</th><th scope="col">Deadline</th><th scope="col" class="num">Estimated</th><th scope="col" class="num">Scheduled</th><th scope="col">Sessions</th></tr></thead>
                <tbody>
                  <tr><td>History Essay</td><td>7 days</td><td class="num">4 h</td><td class="num">4 h</td><td>Five 45-min sessions + one 15-min wrap-up</td></tr>
                  <tr><td>Mathematics</td><td>10 days</td><td class="num">6 h</td><td class="num">6 h</td><td>Eight 45-min sessions</td></tr>
                  <tr><td>Biology</td><td>14 days</td><td class="num">5 h</td><td class="num">5 h</td><td>Six 45-min sessions + one 30-min wrap-up</td></tr>
                </tbody>
                <tfoot><tr><td>Total</td><td>—</td><td class="num">15 h</td><td class="num">15 h</td><td>21 sessions across 7 study days</td></tr></tfoot>
              </table>
            </div>
            <div class="example-result example-result--teal"><span>Unscheduled</span><strong>0 h</strong></div>
            <p class="field__hint mt-2">The History essay receives the first sessions because it has the nearest deadline. Mathematics follows, then Biology. If you start on a different weekday, or reduce your available days or hours, the exact dates and session order change — and some hours may not fit.</p>
          </div>
          <p>Try changing the sample: reduce available hours to 1.5 per day, uncheck Friday, or add another subject. Regenerate and read the unscheduled alert to see how much room you really have before your deadlines.</p>

          ${ctx.adSlot('study-example', 'inline')}

          <h2 id="editing-exporting">Editing, progress, and calendar export</h2>
          <p>Your first generated plan is a starting point. Real weeks change, so the schedule is fully editable:</p>
          <ul>
            <li><strong>Add or edit a session.</strong> Choose the subject, date, start time, and duration. The dialog previews the end time and rejects overlapping sessions, sessions before the plan start date, sessions on or after the subject’s deadline, and sessions that would run past 11:59 PM.</li>
            <li><strong>Remove a session.</strong> Removed time is recalculated in the subject legend and unscheduled summary, so you can see if the subject now falls short of its estimate.</li>
            <li><strong>Mark sessions complete.</strong> Check <em>Done</em> on any session. The completion progress bar and summary update, and completion is included when you save locally.</li>
            <li><strong>Print.</strong> Opens a print-ready timetable grouped by day with times, subjects, and session types.</li>
            <li><strong>Download .ics.</strong> Creates an iCalendar file with one event per session using floating local times, so events land at the local time shown in your plan. Import the file into your calendar app.</li>
            <li><strong>Save locally.</strong> Stores your form inputs, schedule, completion checkmarks, and current view in this browser. <em>Load saved</em> restores them; <em>Clear saved</em> deletes the saved copy without changing the plan on screen.</li>
          </ul>
          <div class="callout"><strong>Local dates and times:</strong> all dates are calendar dates in your local time zone, and all session times are local wall-clock times. The calendar file deliberately omits UTC offsets so sessions import at the local time you planned rather than shifting by a time-zone conversion.</div>

          <h2 id="common-mistakes">Common study planning mistakes</h2>
          <ul>
            <li><strong>Overestimating available time.</strong> A plan built on six hours every evening collapses after two days. Start with hours you can repeat.</li>
            <li><strong>Setting the start date too late.</strong> Sessions are only placed on days before the deadline. If an exam is tomorrow, only today can hold study time.</li>
            <li><strong>Combining two deadlines into one row.</strong> An essay due in 7 days and an exam in 14 days need separate rows so the earlier deadline is protected.</li>
            <li><strong>Ignoring the unscheduled alert.</strong> If the plan says hours could not fit, adding more hours is not the only fix — lower your estimate, start earlier, or adjust the deadline with your instructor.</li>
            <li><strong>Never regenerating.</strong> When a week goes sideways, update your real availability and regenerate. A plan that adapts is more useful than one you abandon.</li>
          </ul>

          <h2 id="faq">Frequently asked questions</h2>
          ${ctx.faq(FAQS, 'study')}

          <div class="article-block">
            <h2>Related tools</h2>
            ${ctx.relatedTools('study-schedule')}
          </div>
        </article>

        <aside class="article-sidebar" aria-label="Study schedule guide sidebar">
          ${ctx.adSlot('study-sidebar', 'sidebar')}
          <div class="sidebar-card">
            <h2>${icon('list')} On this page</h2>
            <ul class="toc-list">
              <li><a href="#what-it-does">What this tool does</a></li>
              <li><a href="#how-to-use">How to use it</a></li>
              <li><a href="#how-it-prioritizes">How prioritization works</a></li>
              <li><a href="#sample-student">Sample student plan</a></li>
              <li><a href="#editing-exporting">Editing &amp; export</a></li>
              <li><a href="#common-mistakes">Common mistakes</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>
          <div class="sidebar-card sidebar-card--soft">
            <h2>${icon('book-open')} Keep learning</h2>
            <ul class="sidebar-links">
              <li><a href="${ctx.url('/guides/weekly-study-schedule/')}">${icon('arrow-up-right')} How to build a weekly study schedule</a></li>
              <li><a href="${ctx.url('/final-grade-calculator/')}">${icon('target')} Final Grade Calculator</a></li>
              <li><a href="${ctx.url('/gpa-calculator/')}">${icon('calculator')} GPA Calculator</a></li>
            </ul>
          </div>
          <div class="sidebar-card sidebar-card--teal">
            <h2>${icon('shield')} Your plan stays yours</h2>
            <p>Subjects, deadlines, and schedules are processed in your browser and never uploaded. Saving is optional and stays in this browser until you clear it.</p>
          </div>
        </aside>
      </div>
    </section>`;
}

export const studySchedulePage = {
  path: '/study-schedule-generator/',
  key: 'study-schedule',
  pageType: 'tool',
  entry: 'study-schedule',
  activeNav: 'study',
  printSections: ['print-schedule'],
  title: 'Study Schedule Generator — Free Exam & Assignment Study Planner | StudentTools Hub',
  metaDescription:
    'Free study schedule generator. Build a personalized study timetable around exam dates and assignment deadlines, edit sessions, track progress, print, or export to calendar (.ics).',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Study Schedule Generator' }],
  render: renderStudySchedulePage,
  schema(ctx) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Study Schedule Generator',
        url: ctx.absolute('/study-schedule-generator/'),
        description: 'Create a personalized study timetable from exam dates, assignment deadlines, difficulty, priority, and available study hours. Export to ICS calendar or print.',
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
