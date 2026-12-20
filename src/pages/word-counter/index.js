import { icon } from '../../utilities/icons.js';
import { faqSchema } from '../../../scripts/lib/layout.mjs';

const FAQS = [
  {
    q: 'Is this word counter free and private?',
    a: 'Yes. It is free, requires no account, and processes your text entirely in your browser. Your essay is not uploaded to a server, and it is not stored unless you explicitly choose Save draft.',
  },
  {
    q: 'How does the word counter count words?',
    a: 'It uses the browser’s built-in Intl.Segmenter word segmentation where available, with a Unicode-aware fallback. Numbers count as words, punctuation and emoji do not, and hyphenated compounds such as well-known count as one word.',
  },
  {
    q: 'Why does Microsoft Word or Google Docs show a slightly different count?',
    a: 'Different applications handle hyphenated words, dashes, slashes, numbers, symbols, footnotes, and non-English text in slightly different ways. The differences are usually small. Leave a few words of buffer under a strict limit.',
  },
  {
    q: 'How many pages is 500 words?',
    a: 'About one page single-spaced or two pages double-spaced in 12-point Times New Roman with one-inch margins. Page counts vary with font, margins, spacing, and headings.',
  },
  {
    q: 'How are reading time and speaking time estimated?',
    a: 'Reading time divides word count by your reading speed in words per minute (default 225 wpm). Speaking time uses your speaking speed (default 130 wpm). You can adjust both speeds in the tool.',
  },
  {
    q: 'Does the word counter save my essay automatically?',
    a: 'No. Nothing is saved unless you choose Save draft. If you do, the draft stays in this browser’s local storage until you delete it or clear your browser data.',
  },
];

export function renderWordCounterPage(ctx) {
  return `
    <section class="page-hero page-hero--tool">
      ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Word Counter' }])}
      <div class="container page-hero__inner">
        <p class="eyebrow">Writing Tools</p>
        <h1>Free Word Counter</h1>
        <p class="page-hero__lead">Paste an essay, assignment, or set of notes and see live word, character, sentence, and paragraph counts, plus reading time, speaking time, and a word goal tracker. Your text stays in your browser.</p>
        <div class="page-hero__meta">
          <span class="badge badge--amber">${icon('text')} Live statistics</span>
          <span class="badge badge--blue">${icon('target')} Word goal tracker</span>
          <span class="badge badge--teal">${icon('lock')} Text never uploaded</span>
        </div>
      </div>
    </section>

    <div class="container tool-workspace">
      <div id="word-counter-app" data-tool="word-counter">
        <noscript><p class="noscript-note">The Word Counter needs JavaScript to run. Please enable JavaScript in your browser; your text is processed locally and never uploaded.</p></noscript>
      </div>
    </div>

    <section class="article-section">
      <div class="container article-shell">
        <article class="article-main prose">
          <h2 id="what-it-does">What this word counter does</h2>
          <p>The Word Counter is a distraction-free editor with live statistics. As you type or paste text, it updates:</p>
          <ul>
            <li><strong>Words:</strong> the number of word-like units, using Unicode-aware segmentation so accented letters and non-Latin scripts work correctly.</li>
            <li><strong>Characters:</strong> every character in the text, including spaces and line breaks.</li>
            <li><strong>Characters without spaces:</strong> letters, numbers, punctuation, and symbols, but not spaces, tabs, or line breaks.</li>
            <li><strong>Sentences:</strong> sentence segments that contain at least one letter or number, with common abbreviations such as “Dr.” handled so they do not start a false new sentence.</li>
            <li><strong>Paragraphs:</strong> non-empty lines or blocks separated by line breaks.</li>
            <li><strong>Reading time and speaking time:</strong> estimates based on adjustable words-per-minute speeds.</li>
          </ul>
          <p>The editor also includes a word goal tracker, quick text actions, and an optional local draft so you can close the tab and come back later on the same device.</p>

          <h2 id="how-to-use">How to use the word counter</h2>
          <ol>
            <li><strong>Paste or type your text.</strong> Click inside the editor and paste with Ctrl+V (or ⌘V on a Mac), or use the <em>Paste text</em> button if your browser allows clipboard access. Statistics update immediately.</li>
            <li><strong>Set a word goal.</strong> Choose 500, 1,000, or 2,000 words, or type a custom target. The tracker shows your current count, words remaining, progress percentage, and a progress bar. If you go over your target, it shows how many words over you are.</li>
            <li><strong>Adjust reading and speaking speeds.</strong> Move the sliders or type words per minute to match how quickly you read or speak. Reading and speaking times recalculate instantly.</li>
            <li><strong>Clean up pasted text.</strong> <em>Remove extra spaces</em> collapses repeated spaces and tabs, trims each line, and reduces long runs of blank lines to a single blank line.</li>
            <li><strong>Copy, download, or clear.</strong> Copy the text to your clipboard, download it as a plain-text file, or clear the editor. Clearing asks for confirmation first.</li>
            <li><strong>Save a draft only if you want to.</strong> <em>Save draft</em> stores your text, word goal, and speed settings in this browser. <em>Load draft</em> restores them, and <em>Delete saved draft</em> removes the saved copy without changing the text in the editor.</li>
          </ol>

          ${ctx.adSlot('word-inline', 'inline')}

          <h2 id="counting-behavior">How words, sentences, and paragraphs are counted</h2>
          <p>Counting words sounds simple, but edge cases matter. Here is how this tool handles them:</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Input</th><th scope="col">How it is counted</th><th scope="col">Example</th></tr></thead>
              <tbody>
                <tr><td>Multiple spaces and line breaks</td><td>Collapsed as separators; they do not create empty words</td><td><code>Hello&nbsp;&nbsp;&nbsp;world</code> = 2 words</td></tr>
                <tr><td>Punctuation</td><td>Not counted as words</td><td><code>Hello, world!</code> = 2 words</td></tr>
                <tr><td>Numbers</td><td>Counted as words; decimals stay together</td><td><code>3.14 is pi</code> = 3 words</td></tr>
                <tr><td>Contractions</td><td>Counted as one word</td><td><code>don't</code> = 1 word</td></tr>
                <tr><td>Hyphenated compounds</td><td>Counted as one word by this tool</td><td><code>well-known</code> = 1 word</td></tr>
                <tr><td>Emoji and symbols</td><td>Not counted as words, but included in character counts</td><td><code>Great job 🎉</code> = 2 words</td></tr>
                <tr><td>Unicode and other languages</td><td>Segmented with the browser’s Unicode rules where available</td><td><code>Café résumé</code> = 2 words</td></tr>
                <tr><td>Empty text</td><td>All counts and times are zero</td><td><code>   </code> = 0 words, 3 characters</td></tr>
              </tbody>
            </table>
          </div>
          <p><strong>Word counts can differ between applications.</strong> Microsoft Word, Google Docs, Apple Pages, and online counters do not all treat hyphenated compounds, dashes, slashes, citations, footnotes, headers, or non-English scripts the same way. A small difference is normal. If your assignment has a strict limit, leave a few words of buffer and check which elements your instructor includes in the count.</p>
          <p>For sentence counting, the tool avoids splitting after common abbreviations such as Dr., Mr., Mrs., Ms., Prof., e.g., i.e., and U.S., and it does not split decimals such as 3.14. Unusual punctuation or missing full stops can still affect the sentence count, so treat it as an estimate. Paragraphs are counted as non-empty lines; a paragraph separated by a single line break counts as a new paragraph.</p>

          <h2 id="essay-length">How long is a 500-word essay?</h2>
          <p>Word limits are easier to plan when you know what they look like on a page. In 12-point Times New Roman with one-inch margins:</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Word count</th><th scope="col" class="num">Single-spaced</th><th scope="col" class="num">Double-spaced</th><th scope="col">Reading time at 225 wpm</th></tr></thead>
              <tbody>
                <tr><td>250 words</td><td class="num">≈ ½ page</td><td class="num">≈ 1 page</td><td>≈ 1 min 7 sec</td></tr>
                <tr><td>500 words</td><td class="num">≈ 1 page</td><td class="num">≈ 2 pages</td><td>≈ 2 min 13 sec</td></tr>
                <tr><td>750 words</td><td class="num">≈ 1½ pages</td><td class="num">≈ 3 pages</td><td>≈ 3 min 20 sec</td></tr>
                <tr><td>1,000 words</td><td class="num">≈ 2 pages</td><td class="num">≈ 4 pages</td><td>≈ 4 min 27 sec</td></tr>
                <tr><td>1,500 words</td><td class="num">≈ 3 pages</td><td class="num">≈ 6 pages</td><td>≈ 6 min 40 sec</td></tr>
                <tr><td>2,000 words</td><td class="num">≈ 4 pages</td><td class="num">≈ 8 pages</td><td>≈ 8 min 53 sec</td></tr>
              </tbody>
            </table>
          </div>
          <p>Formatting changes page counts: a larger font, wider margins, extra paragraph spacing, headings, or indented quotations all take up more room. Word count is the reliable target. For a full breakdown of 500-word essays, including speaking time and trimming tips, read our guide on <a href="${ctx.url('/guides/how-long-is-a-500-word-essay/')}">how long a 500-word essay is</a>.</p>

          ${ctx.adSlot('word-example', 'inline')}

          <h2 id="reading-time">How reading and speaking time are estimated</h2>
          <p>Time estimates use a simple formula:</p>
          <div class="formula-box">Time in minutes = word count ÷ words per minute</div>
          <p>The default silent reading speed is <strong>225 words per minute</strong>, a typical average for college-level reading. The default speaking speed is <strong>130 words per minute</strong>, a clear presentation pace. A 500-word essay therefore takes about 2 minutes 13 seconds to read silently and about 3 minutes 51 seconds to read aloud.</p>
          <p>Actual time depends on the text and the reader. Dense academic writing with unfamiliar vocabulary takes longer than a familiar news article, and a speech with pauses, slides, or audience reactions runs longer than the raw speaking rate suggests. Adjust the sliders or number fields to match your own pace; the estimates update immediately. If you are preparing a timed presentation, practice reading your text aloud and compare the real duration with the estimate.</p>

          <h2 id="privacy">Privacy: your text stays in your browser</h2>
          <p>The Word Counter runs entirely on your device. Your text is never sent to a server, and it is not stored automatically. The optional <em>Save draft</em> button uses your browser’s local storage only when you click it. That saved draft stays on the device and browser you used until you delete it, clear saved data, or clear your browser storage. If you share a computer, delete the saved draft when you finish.</p>

          <h2 id="common-mistakes">Common mistakes when tracking word counts</h2>
          <ul>
            <li><strong>Counting references or title pages when the limit excludes them.</strong> Check what your instructor counts before trimming your argument.</li>
            <li><strong>Cutting it too close to the maximum.</strong> Different apps disagree by a few words, so aim a little under a strict limit.</li>
            <li><strong>Forgetting that citations add words.</strong> In-text citations and quotations count in most word processors unless your instructor says otherwise.</li>
            <li><strong>Assuming a page count equals a word count.</strong> Formatting changes pages; your assignment’s word limit is the target.</li>
            <li><strong>Using the default reading speed for a timed speech.</strong> Adjust the speaking speed to your actual pace and practice aloud.</li>
          </ul>

          <h2 id="faq">Frequently asked questions</h2>
          ${ctx.faq(FAQS, 'word')}

          <div class="article-block">
            <h2>Related tools</h2>
            ${ctx.relatedTools('word-counter')}
          </div>
        </article>

        <aside class="article-sidebar" aria-label="Word counter guide sidebar">
          ${ctx.adSlot('word-sidebar', 'sidebar')}
          <div class="sidebar-card">
            <h2>${icon('list')} On this page</h2>
            <ul class="toc-list">
              <li><a href="#what-it-does">What this tool does</a></li>
              <li><a href="#how-to-use">How to use it</a></li>
              <li><a href="#counting-behavior">How text is counted</a></li>
              <li><a href="#essay-length">How long is 500 words?</a></li>
              <li><a href="#reading-time">Reading &amp; speaking time</a></li>
              <li><a href="#privacy">Privacy</a></li>
              <li><a href="#common-mistakes">Common mistakes</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>
          <div class="sidebar-card sidebar-card--soft">
            <h2>${icon('book-open')} Keep learning</h2>
            <ul class="sidebar-links">
              <li><a href="${ctx.url('/guides/how-long-is-a-500-word-essay/')}">${icon('arrow-up-right')} How long is a 500-word essay?</a></li>
              <li><a href="${ctx.url('/apa-citation-generator/')}">${icon('quote')} APA Citation Generator</a></li>
              <li><a href="${ctx.url('/study-schedule-generator/')}">${icon('calendar-check')} Study Schedule Generator</a></li>
            </ul>
          </div>
          <div class="sidebar-card sidebar-card--teal">
            <h2>${icon('shield')} Private by default</h2>
            <p>Nothing you paste is uploaded, analyzed on a server, or saved without your explicit choice. Close the tab and the text is gone unless you saved a draft.</p>
          </div>
        </aside>
      </div>
    </section>`;
}

export const wordCounterPage = {
  path: '/word-counter/',
  key: 'word-counter',
  pageType: 'tool',
  entry: 'word-counter',
  activeNav: 'writing',
  title: 'Free Word Counter — Count Words, Characters & Reading Time | StudentTools Hub',
  metaDescription:
    'Free online word counter for essays and assignments. Count words, characters, sentences, and paragraphs live, track a word goal, and estimate reading and speaking time privately.',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Free Word Counter' }],
  render: renderWordCounterPage,
  schema(ctx) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Free Word Counter',
        url: ctx.absolute('/word-counter/'),
        description: 'Count words, characters, sentences, and paragraphs live, track a word goal, and estimate reading and speaking time without uploading your text.',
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
