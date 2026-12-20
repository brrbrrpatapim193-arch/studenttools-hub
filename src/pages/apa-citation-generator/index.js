import { icon } from '../../utilities/icons.js';
import { faqSchema } from '../../../scripts/lib/layout.mjs';

const FAQS = [
  {
    q: 'Is this APA Citation Generator free to use?',
    a: 'Yes. You can format references and in-text citations, build a bibliography, copy it, print it, and download it as a text file without creating an account.',
  },
  {
    q: 'Which APA edition does the generator follow?',
    a: 'It follows APA 7th edition reference and in-text citation conventions, including author rules, sentence-case titles, italic formatting, DOIs as https://doi.org/ links, and (n.d.) for missing dates.',
  },
  {
    q: 'Does the generator find or verify my sources?',
    a: 'No. It formats only the author, date, title, and publication details you type. It does not search databases, look up sources, or confirm that a DOI, URL, or author is correct. Always compare the result with the original source.',
  },
  {
    q: 'How do I cite a source with no author or no date?',
    a: 'Leave the author fields blank and the generator moves the title to the author position. Leave the year blank only when the source truly has no date; the citation will use (n.d.). Check the source carefully before deciding no date exists.',
  },
  {
    q: 'Can I copy the citation with italics?',
    a: 'Yes. In browsers that support rich-text clipboard copying, Copy reference and Copy bibliography keep italics. A plain-text copy is used as a fallback, and Download .txt always gives a plain-text version.',
  },
  {
    q: 'How should I use the bibliography builder?',
    a: 'Generate a citation, choose Add to bibliography, and repeat for each source. The list sorts alphabetically. You can edit or remove entries, copy or download the list, print it with hanging indents, or save it locally in your browser.',
  },
];

export function renderApaPage(ctx) {
  return `
    <section class="page-hero page-hero--tool">
      ${ctx.breadcrumbs([{ name: 'Home', path: '/' }, { name: 'APA Citation Generator' }])}
      <div class="container page-hero__inner">
        <p class="eyebrow">Writing Tools</p>
        <h1>APA Citation Generator</h1>
        <p class="page-hero__lead">Format APA 7th edition references and in-text citations for websites, books, journal articles, news articles, magazine articles, and book chapters. Collect your sources in a bibliography you can copy, print, or download.</p>
        <div class="page-hero__meta">
          <span class="badge badge--teal">${icon('quote')} APA 7th edition</span>
          <span class="badge badge--blue">${icon('list')} Bibliography builder</span>
          <span class="badge badge--outline">${icon('lock')} Private &amp; local</span>
        </div>
      </div>
    </section>

    <div class="container tool-workspace">
      <div id="apa-app" data-tool="apa-citation-generator">
        <noscript><p class="noscript-note">The APA Citation Generator needs JavaScript to run. Please enable JavaScript in your browser; your source details stay on your device.</p></noscript>
      </div>
    </div>

    <section class="article-section">
      <div class="container article-shell">
        <article class="article-main prose">
          <h2 id="what-it-does">What this APA citation generator does</h2>
          <p>This tool turns the publication details you enter into three outputs: an <strong>APA 7th edition reference list entry</strong>, a <strong>parenthetical in-text citation</strong>, and a <strong>narrative in-text citation</strong>. You can copy the reference or in-text citations, add the source to a bibliography, edit entries later, and print or download the finished reference list.</p>
          <p>It supports six common source types: website, book, journal article, online news article, magazine article, and book chapter. Each source type shows only the fields that matter for that kind of source, and you can add or remove authors and editors as needed.</p>
          <div class="callout callout--warning"><strong>Important limitation:</strong> this generator does not search for, look up, or verify sources. It formats only the details you enter and never invents authors, dates, titles, DOIs, or URLs. Always compare the generated citation with the original source and your instructor’s requirements, and consult the <a href="https://apastyle.apa.org/style-grammar-guidelines/references/examples" target="_blank" rel="noopener noreferrer">official APA Style reference examples</a> for anything unusual.</div>

          <h2 id="how-to-use">How to use the generator</h2>
          <ol>
            <li><strong>Choose a source type.</strong> Select Website, Book, Journal Article, Online News Article, Magazine Article, or Book Chapter. The form changes to show the relevant fields.</li>
            <li><strong>Enter the author or organization.</strong> Switch between <em>People</em> and <em>Organization</em>. For people, enter first names or initials and last names separately; the generator converts them to APA initials. Add more authors with <em>Add author</em>. Leave the author blank only if the source truly has no author.</li>
            <li><strong>Add the publication date.</strong> Enter the year, and the month and day when the source provides them. Leave the year blank only when the source has no date; the citation will use (n.d.).</li>
            <li><strong>Type the title and source details.</strong> Enter the title as it appears on the source. The generator applies APA sentence case automatically and keeps acronyms, mixed-case names, and words with numbers. Add any proper nouns it should keep capitalized, or uncheck automatic sentence case to control capitalization yourself.</li>
            <li><strong>Fill in the remaining fields.</strong> Add the website name, publisher, journal name, volume, issue, pages, edition, DOI, or URL that apply. The form marks required fields and explains optional ones.</li>
            <li><strong>Select Generate Citation.</strong> Review the reference and both in-text citations. If a field is missing or invalid, the generator lists the exact problem and links it to the field.</li>
            <li><strong>Copy or add to your bibliography.</strong> Use <em>Copy reference</em>, the copy buttons beside each in-text citation, or <em>Add to bibliography</em>. The bibliography sorts entries alphabetically and supports editing, deleting, copying, printing, TXT download, and optional local saving.</li>
          </ol>

          ${ctx.adSlot('apa-inline', 'inline')}

          <h2 id="source-types">Reference formats by source type</h2>
          <p>APA references generally follow the pattern <strong>Author. (Date). Title. Source. URL or DOI</strong>, with italics and punctuation changing by source type. The table below summarizes the formats the generator uses.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Source type</th><th scope="col">APA 7 reference pattern</th></tr></thead>
              <tbody>
                <tr><td><strong>Website</strong></td><td>Author. (Year, Month Day). <em>Title of page</em>. Site Name. URL</td></tr>
                <tr><td><strong>Book</strong></td><td>Author. (Year). <em>Title of book</em> (2nd ed.). Publisher. https://doi.org/xxxx</td></tr>
                <tr><td><strong>Journal article</strong></td><td>Author. (Year). Title of article. <em>Journal Name, volume</em>(issue), pages. https://doi.org/xxxx</td></tr>
                <tr><td><strong>Online news article</strong></td><td>Author. (Year, Month Day). Title of article. <em>Publication Name</em>. URL</td></tr>
                <tr><td><strong>Magazine article</strong></td><td>Author. (Year, Month). Title of article. <em>Magazine Name, volume</em>(issue), pages. URL</td></tr>
                <tr><td><strong>Book chapter</strong></td><td>Author. (Year). Title of chapter. In E. Editor (Ed.), <em>Title of book</em> (pp. 45–67). Publisher. https://doi.org/xxxx</td></tr>
              </tbody>
            </table>
          </div>

          <h2 id="worked-examples">Worked examples</h2>
          <p>The examples below follow published examples from APA Style and Purdue OWL’s APA 7 guide. You can load each one in the generator to see how the fields map to the formatted output.</p>
          <div class="example-card">
            <span class="example-card__eyebrow">${icon('book')} Book with edition and DOI</span>
            <p class="apa-reference-box">Jackson, L. M. (2019). <em>The psychology of prejudice: From attitudes to social action</em> (2nd ed.). American Psychological Association. https://doi.org/10.1037/0000168-000</p>
            <p class="field__hint mt-2">In text: (Jackson, 2019) or Jackson (2019). The edition appears in parentheses after the italicized title, and the DOI is formatted as a full https://doi.org/ link.</p>
          </div>
          <div class="example-card">
            <span class="example-card__eyebrow">${icon('file-text')} Journal article with three authors</span>
            <p class="apa-reference-box">Drollinger, T., Comer, L. B., &amp; Warrington, P. T. (2006). Development and validation of the active empathetic listening scale. <em>Psychology &amp; Marketing, 23</em>(2), 161–180. https://doi.org/10.1002/mar.20105</p>
            <p class="field__hint mt-2">In text: (Drollinger et al., 2006) or Drollinger et al. (2006). The journal title and volume are italicized together; the issue number and page range are not. Hyphens in page ranges become en dashes.</p>
          </div>
          <div class="example-card">
            <span class="example-card__eyebrow">${icon('globe')} Web page with an individual author</span>
            <p class="apa-reference-box">Price, D. (2018, March 23). <em>Laziness does not exist</em>. Medium. https://humanparts.medium.com/laziness-does-not-exist-3af27e312d01</p>
            <p class="field__hint mt-2">In text: (Price, 2018) or Price (2018). The page title is italicized and uses sentence case; the site name is plain text.</p>
          </div>
          <div class="example-card">
            <span class="example-card__eyebrow">${icon('book-open')} Chapter in an edited book</span>
            <p class="apa-reference-box">Armstrong, D. (2019). Malory and character. In M. G. Leitch &amp; C. J. Rushton (Eds.), <em>A new companion to Malory</em> (pp. 144–163). D. S. Brewer.</p>
            <p class="field__hint mt-2">In text: (Armstrong, 2019) or Armstrong (2019). Book editors appear with initials first, followed by (Eds.) and a comma before the italicized book title.</p>
          </div>

          ${ctx.adSlot('apa-example', 'inline')}

          <h2 id="in-text-citations">Parenthetical and narrative citations</h2>
          <p>In-text citations give credit in the body of your paper and point readers to the reference list. The generator produces both forms so you can choose the one that fits your sentence.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th scope="col">Authors</th><th scope="col">Parenthetical</th><th scope="col">Narrative</th></tr></thead>
              <tbody>
                <tr><td>One author</td><td>(Jackson, 2019)</td><td>Jackson (2019)</td></tr>
                <tr><td>Two authors</td><td>(Smith &amp; Jones, 2020)</td><td>Smith and Jones (2020)</td></tr>
                <tr><td>Three or more authors</td><td>(Drollinger et al., 2006)</td><td>Drollinger et al. (2006)</td></tr>
                <tr><td>Group author with abbreviation</td><td>(American Psychological Association [APA], 2020)</td><td>American Psychological Association (APA, 2020)</td></tr>
                <tr><td>No author, article or chapter</td><td>("Teaching Students," 2023)</td><td>"Teaching Students" (2023)</td></tr>
                <tr><td>No author, book or web page</td><td>(<em>Census Records</em>, 2024)</td><td><em>Census Records</em> (2024)</td></tr>
                <tr><td>No date</td><td>(Nguyen, n.d.)</td><td>Nguyen (n.d.)</td></tr>
              </tbody>
            </table>
          </div>
          <p>Use the ampersand inside parentheses and in the reference list, but write "and" in narrative sentences with two authors. For three or more authors, use "et al." from the first citation. For a group author with an abbreviation, the first citation includes the full name and the abbreviation in square brackets; later citations may use the abbreviation alone. The generated citation shows the first-citation form.</p>

          <h2 id="formatting-rules">Author, title, and publication rules the generator applies</h2>
          <ul>
            <li><strong>Author names:</strong> last name first, then initials with periods, such as <code>Drollinger, T.</code> Hyphenated first names keep the hyphen: <code>Jean-Paul</code> becomes <code>J.-P.</code></li>
            <li><strong>Number of authors:</strong> one to 20 authors are all listed in the reference entry. For 21 or more, list the first 19, an ellipsis, and the final author. In-text citations use "et al." for three or more authors.</li>
            <li><strong>Group authors:</strong> organization names are written in full in the reference list. An optional abbreviation is used in in-text citations. If the group author and website name are the same, the website name is omitted.</li>
            <li><strong>Missing author:</strong> the title moves to the author position, before the date.</li>
            <li><strong>Missing date:</strong> use <code>(n.d.)</code>. The generator adds a reminder to confirm the source truly has no date.</li>
            <li><strong>Sentence case:</strong> titles of books, chapters, articles, and web pages capitalize the first word, the first word after a colon or dash, and proper nouns. Journal, newspaper, magazine, and website names keep their normal title capitalization. Use the proper-noun field or turn off automatic sentence case to correct any name the generator cannot recognize.</li>
            <li><strong>Italics:</strong> italicize book titles, web page titles, journal names with volume numbers, magazine names with volume numbers, and newspaper names. Article and chapter titles are not italicized.</li>
            <li><strong>DOIs and URLs:</strong> DOIs are formatted as <code>https://doi.org/…</code> links with no period after them. If you paste a DOI or a doi.org link, the generator normalizes it. A DOI is used instead of a URL when both are provided.</li>
            <li><strong>Editions and pages:</strong> first editions are omitted; later editions appear as <code>(2nd ed.)</code>. Page ranges use an en dash, and chapter page ranges are preceded by <code>pp.</code> (or <code>p.</code> for a single page).</li>
            <li><strong>Online news vs. website:</strong> use the Online News Article type for newspapers and outlets with an associated newspaper, such as <em>The Washington Post</em>. For online-only news sites such as BBC News, use the Website type.</li>
          </ul>

          <h2 id="bibliography-builder">Building your reference list</h2>
          <p>Each time you choose <em>Add to bibliography</em>, the generated reference is added to the list below the generator. The list is sorted alphabetically by the formatted reference, and the display uses a hanging indent so you can see how the entry should look on a References page.</p>
          <ul>
            <li><strong>Edit:</strong> loads the entry back into the form so you can change fields and update it in place.</li>
            <li><strong>Remove:</strong> deletes a single entry from your bibliography.</li>
            <li><strong>Copy bibliography:</strong> copies the complete sorted list with hanging indents and italics where supported.</li>
            <li><strong>Download .txt:</strong> saves a plain-text file with the heading “References” and each entry separated by a blank line.</li>
            <li><strong>Print:</strong> opens a print-ready reference list with the heading “References,” double spacing, Times New Roman 12-point type, and a half-inch hanging indent.</li>
            <li><strong>Save locally:</strong> stores your bibliography in this browser only. <em>Load saved</em> restores it, and <em>Clear saved</em> removes the saved copy.</li>
          </ul>
          <p>If you use a word processor, paste the bibliography as rich text or copy entries one at a time, then check that italics and hanging indents survived. The generator does not add a title page, running head, or page numbers for your paper.</p>

          <h2 id="limitations">Academic integrity and limitations</h2>
          <p>Citation tools reduce formatting work, but they do not replace reading your sources or understanding the rules. Keep these limits in mind:</p>
          <ul>
            <li><strong>No source lookup.</strong> The generator cannot detect a misspelled author, a wrong year, or a DOI that points to a different article.</li>
            <li><strong>No verification.</strong> It does not confirm that a source exists, that a URL resolves, or that a page lists the author or date you entered.</li>
            <li><strong>No invented details.</strong> If a field is blank, the generator omits it or uses (n.d.) where APA allows; it never fills in a plausible author or date.</li>
            <li><strong>Special cases need checking.</strong> Translated or edited books with an author, multivolume works, reports, datasets, social media, and legal materials have extra APA rules. Consult the official APA Style guidance for those source types.</li>
            <li><strong>Follow your instructor.</strong> Some courses require specific editions, page numbers for every citation, or particular formatting for online sources. Your instructor’s requirements come first.</li>
          </ul>

          <h2 id="common-mistakes">Common APA mistakes to check</h2>
          <ul>
            <li>Using “Retrieved from” before an ordinary URL; APA 7 does not require it for stable pages.</li>
            <li>Italicizing article or chapter titles while leaving the journal or book title plain.</li>
            <li>Italicizing the issue number instead of the volume number.</li>
            <li>Using an ampersand in a narrative sentence with two authors.</li>
            <li>Repeating the website name when it is identical to the group author.</li>
            <li>Leaving a citation in title case when APA requires sentence case, or lowercasing a proper noun such as a name or place.</li>
            <li>Submitting a generated citation without checking it against the original source.</li>
          </ul>

          <h2 id="faq">Frequently asked questions</h2>
          ${ctx.faq(FAQS, 'apa')}

          <div class="article-block">
            <h2>Related tools</h2>
            ${ctx.relatedTools('apa')}
          </div>
        </article>

        <aside class="article-sidebar" aria-label="APA citation guide sidebar">
          ${ctx.adSlot('apa-sidebar', 'sidebar')}
          <div class="sidebar-card">
            <h2>${icon('list')} On this page</h2>
            <ul class="toc-list">
              <li><a href="#what-it-does">What this tool does</a></li>
              <li><a href="#how-to-use">How to use it</a></li>
              <li><a href="#source-types">Reference formats</a></li>
              <li><a href="#worked-examples">Worked examples</a></li>
              <li><a href="#in-text-citations">In-text citations</a></li>
              <li><a href="#formatting-rules">Formatting rules</a></li>
              <li><a href="#bibliography-builder">Bibliography builder</a></li>
              <li><a href="#limitations">Limitations</a></li>
              <li><a href="#common-mistakes">Common mistakes</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>
          <div class="sidebar-card sidebar-card--soft">
            <h2>${icon('book-open')} Official guidance</h2>
            <p>APA Style publishes reference examples for every source type. Use them to confirm unusual cases.</p>
            <a class="btn btn--secondary btn--sm sidebar-cta" href="https://apastyle.apa.org/style-grammar-guidelines/references/examples" target="_blank" rel="noopener noreferrer">APA Style reference examples ${icon('external-link')}</a>
          </div>
          <div class="sidebar-card sidebar-card--teal">
            <h2>${icon('shield')} Your sources stay private</h2>
            <p>Citation details and your bibliography are processed in this browser. Nothing is uploaded. Saving a bibliography is optional and stays in local browser storage.</p>
          </div>
        </aside>
      </div>
    </section>`;
}

export const apaPage = {
  path: '/apa-citation-generator/',
  key: 'apa',
  pageType: 'tool',
  entry: 'apa',
  activeNav: 'writing',
  printSections: ['print-bibliography'],
  title: 'APA Citation Generator — Free APA 7th Edition References & In-Text Citations | StudentTools Hub',
  metaDescription:
    'Free APA 7th edition citation generator for websites, books, journal articles, news, magazines, and book chapters. Create in-text citations and a printable bibliography.',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'APA Citation Generator' }],
  render: renderApaPage,
  schema(ctx) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'APA Citation Generator',
        url: ctx.absolute('/apa-citation-generator/'),
        description: 'Generate APA 7th edition references, parenthetical and narrative in-text citations, and an alphabetical bibliography for six common source types.',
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
