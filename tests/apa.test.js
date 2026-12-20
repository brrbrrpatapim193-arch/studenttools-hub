import { describe, expect, it } from 'vitest';
import {
  buildBibliographyHtml,
  buildBibliographyText,
  createEmptyFields,
  formatDateParts,
  formatEdition,
  generateCitation,
  initialsFromFirst,
  normalizeDoi,
  normalizeUrl,
  richToHtml,
  sentenceCaseTitle,
  shortTitleForInText,
  sortBibliography,
  validateFields,
} from '../src/tools/apa-citation-generator/logic.js';
import { APA_EXAMPLES } from '../src/tools/apa-citation-generator/examples.js';

function fields(overrides = {}) {
  return { ...createEmptyFields(), ...overrides };
}

describe('APA Citation Generator — documented examples', () => {
  it('formats a book reference (Jackson, 2019)', () => {
    const result = generateCitation('book', APA_EXAMPLES.book.fields);
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'Jackson, L. M. (2019). The psychology of prejudice: From attitudes to social action (2nd ed.). American Psychological Association. https://doi.org/10.1037/0000168-000'
    );
    expect(result.reference.html).toBe(
      'Jackson, L. M. (2019). <em>The psychology of prejudice: From attitudes to social action</em> (2nd ed.). American Psychological Association. https://doi.org/10.1037/0000168-000'
    );
    expect(result.inText.parenthetical.plain).toBe('(Jackson, 2019)');
    expect(result.inText.narrative.plain).toBe('Jackson (2019)');
    expect(result.warnings).toEqual([]);
  });

  it('formats a website reference (Price, 2018)', () => {
    const result = generateCitation('website', APA_EXAMPLES.website.fields);
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'Price, D. (2018, March 23). Laziness does not exist. Medium. https://humanparts.medium.com/laziness-does-not-exist-3af27e312d01'
    );
    expect(result.reference.html).toBe(
      'Price, D. (2018, March 23). <em>Laziness does not exist</em>. Medium. https://humanparts.medium.com/laziness-does-not-exist-3af27e312d01'
    );
    expect(result.inText.parenthetical.plain).toBe('(Price, 2018)');
    expect(result.inText.narrative.plain).toBe('Price (2018)');
  });

  it('formats a journal article with three authors (Drollinger et al., 2006)', () => {
    const result = generateCitation('journal', APA_EXAMPLES.journal.fields);
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'Drollinger, T., Comer, L. B., & Warrington, P. T. (2006). Development and validation of the active empathetic listening scale. Psychology & Marketing, 23(2), 161–180. https://doi.org/10.1002/mar.20105'
    );
    // Journal title and volume are italic; issue and pages are not.
    expect(result.reference.html).toContain('<em>Psychology &amp; Marketing, 23</em>(2), 161–180.');
    expect(result.inText.parenthetical.plain).toBe('(Drollinger et al., 2006)');
    expect(result.inText.narrative.plain).toBe('Drollinger et al. (2006)');
  });

  it('formats an online news article (Richards, 2019)', () => {
    const result = generateCitation('news', APA_EXAMPLES.news.fields);
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'Richards, C. (2019, December 9). Best music of 2019: Lana Del Rey sings lullabies about the end of America. Washington Post. https://www.washingtonpost.com/entertainment/music/best-music-of-2019-lana-del-rey-sings-lullabies-about-the-end-of-america/2019/12/06/6e82c5ec-15d8-11ea-a659-7d69641c6ff7_story.html'
    );
    expect(result.reference.html).toContain('<em>Washington Post</em>.');
    expect(result.inText.parenthetical.plain).toBe('(Richards, 2019)');
  });

  it('formats a magazine article (Peterzell, 1990)', () => {
    const result = generateCitation('magazine', APA_EXAMPLES.magazine.fields);
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe('Peterzell, J. (1990, April). Better late than never. Time, 135(17), 20–21.');
    expect(result.reference.html).toBe(
      'Peterzell, J. (1990, April). Better late than never. <em>Time, 135</em>(17), 20–21.'
    );
    expect(result.inText.parenthetical.plain).toBe('(Peterzell, 1990)');
  });

  it('formats a book chapter in an edited book (Armstrong, 2019)', () => {
    const result = generateCitation('chapter', APA_EXAMPLES.chapter.fields);
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'Armstrong, D. (2019). Malory and character. In M. G. Leitch & C. J. Rushton (Eds.), A new companion to Malory (pp. 144–163). D. S. Brewer.'
    );
    expect(result.reference.html).toBe(
      'Armstrong, D. (2019). Malory and character. In M. G. Leitch &amp; C. J. Rushton (Eds.), <em>A new companion to Malory</em> (pp. 144–163). D. S. Brewer.'
    );
    expect(result.inText.parenthetical.plain).toBe('(Armstrong, 2019)');
  });
});

describe('APA Citation Generator — authors and in-text rules', () => {
  it('converts first names to initials, including hyphenated names', () => {
    expect(initialsFromFirst('Lori M.')).toBe('L. M.');
    expect(initialsFromFirst('Jean-Paul')).toBe('J.-P.');
    expect(initialsFromFirst('Mary Jane')).toBe('M. J.');
    expect(initialsFromFirst('L.')).toBe('L.');
    expect(initialsFromFirst('')).toBe('');
  });

  it('handles two authors with an ampersand in the reference and in text', () => {
    const result = generateCitation(
      'book',
      fields({
        authors: [
          { first: 'John', last: 'Smith' },
          { first: 'Alice', last: 'Jones' },
        ],
        year: '2020',
        title: 'A short guide to studying',
        publisher: 'Campus Press',
      })
    );
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe('Smith, J., & Jones, A. (2020). A short guide to studying. Campus Press.');
    expect(result.inText.parenthetical.plain).toBe('(Smith & Jones, 2020)');
    expect(result.inText.narrative.plain).toBe('Smith and Jones (2020)');
  });

  it('uses et al. in text for three or more authors', () => {
    const result = generateCitation('journal', {
      ...APA_EXAMPLES.journal.fields,
      authors: [
        { first: 'A.', last: 'Alpha' },
        { first: 'B.', last: 'Beta' },
        { first: 'C.', last: 'Gamma' },
        { first: 'D.', last: 'Delta' },
      ],
    });
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toMatch(/^Alpha, A\., Beta, B\., Gamma, C\., & Delta, D\. \(2006\)/);
    expect(result.inText.parenthetical.plain).toBe('(Alpha et al., 2006)');
    expect(result.inText.narrative.plain).toBe('Alpha et al. (2006)');
  });

  it('lists the first 19 authors, an ellipsis, and the final author for 21+ authors', () => {
    const authors = Array.from({ length: 21 }, (_, i) => ({
      first: `F${i + 1}`,
      last: `Author${String(i + 1).padStart(2, '0')}`,
    }));
    const result = generateCitation('journal', {
      ...APA_EXAMPLES.journal.fields,
      authors,
      doi: '',
      url: 'https://example.com/article',
    });
    expect(result.ok).toBe(true);
    const ref = result.reference.plain;
    expect(ref).toContain('Author01, F.');
    expect(ref).toContain('Author19, F., . . . Author21, F. (2006).');
    expect(ref).not.toContain('Author20');
    expect(ref).not.toContain('& Author21');
    expect(result.inText.parenthetical.plain).toBe('(Author01 et al., 2006)');
  });

  it('handles organization authors, abbreviations, and matching website names', () => {
    const result = generateCitation(
      'website',
      fields({
        authorMode: 'organization',
        orgName: 'American Psychological Association',
        orgAbbrev: 'APA',
        year: '2020',
        month: '2',
        title: 'Publication manual of the American Psychological Association',
        websiteName: 'American Psychological Association',
        url: 'https://www.apa.org/pubs/books/publication-manual',
      })
    );
    expect(result.ok).toBe(true);
    // Website name matches the group author, so it is omitted.
    expect(result.reference.plain).toBe(
      'American Psychological Association. (2020, February). Publication manual of the American Psychological Association. https://www.apa.org/pubs/books/publication-manual'
    );
    expect(result.inText.parenthetical.plain).toBe('(American Psychological Association [APA], 2020)');
    expect(result.inText.narrative.plain).toBe('American Psychological Association (APA, 2020)');
  });

  it('omits the website name when a group author matches it (ASPCA example)', () => {
    const result = generateCitation(
      'website',
      fields({
        authorMode: 'organization',
        orgName: 'American Society for the Prevention of Cruelty to Animals',
        year: '2019',
        month: '11',
        day: '21',
        title: 'Justice served: Case closed for over 40 dogfighting victims',
        websiteName: 'American Society for the Prevention of Cruelty to Animals',
        url: 'https://www.aspca.org/news/justice-served-case-closed-over-40-dogfighting-victims',
      })
    );
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'American Society for the Prevention of Cruelty to Animals. (2019, November 21). Justice served: Case closed for over 40 dogfighting victims. https://www.aspca.org/news/justice-served-case-closed-over-40-dogfighting-victims'
    );
    expect(result.inText.parenthetical.plain).toBe(
      '(American Society for the Prevention of Cruelty to Animals, 2019)'
    );
  });

  it('moves the title to the author position when no author is given', () => {
    const website = generateCitation(
      'website',
      fields({
        authorMode: 'persons',
        authors: [{ first: '', last: '' }],
        year: '2024',
        month: '6',
        day: '3',
        title: 'Census records',
        websiteName: 'Chicago History Museum',
        url: 'https://www.chicagohistory.org/research/arc/',
      })
    );
    expect(website.ok).toBe(true);
    expect(website.reference.plain).toBe(
      'Census records. (2024, June 3). Chicago History Museum. https://www.chicagohistory.org/research/arc/'
    );
    expect(website.reference.html).toContain('<em>Census records</em>.');
    expect(website.inText.parenthetical.plain).toBe('(Census Records, 2024)');
    expect(website.inText.parenthetical.html).toContain('<em>Census Records</em>');

    const article = generateCitation(
      'journal',
      fields({
        year: '2023',
        title: 'Teaching students to evaluate online sources',
        journalName: 'College Teaching',
        volume: '71',
        issue: '4',
        pages: '45-58',
      })
    );
    expect(article.reference.plain).toBe(
      'Teaching students to evaluate online sources. (2023). College Teaching, 71(4), 45–58.'
    );
    expect(article.inText.parenthetical.plain).toBe('("Teaching Students," 2023)');
    expect(article.inText.narrative.plain).toBe('"Teaching Students" (2023)');
  });

  it('uses (n.d.) when the publication date is missing and warns the user', () => {
    const result = generateCitation(
      'website',
      fields({
        authors: [{ first: 'Dana', last: 'Nguyen' }],
        title: 'How to form a study group',
        websiteName: 'Student Learning Center',
        url: 'https://example.edu/study-groups',
      })
    );
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'Nguyen, D. (n.d.). How to form a study group. Student Learning Center. https://example.edu/study-groups'
    );
    expect(result.inText.parenthetical.plain).toBe('(Nguyen, n.d.)');
    expect(result.warnings.join(' ')).toMatch(/n\.d\./);
  });
});

describe('APA Citation Generator — formatting rules and edge cases', () => {
  it('applies sentence case while preserving acronyms, mixed-case names, and proper nouns', () => {
    const preserve = new Set(['malory', 'lana', 'del', 'rey', 'america']);
    expect(sentenceCaseTitle('The psychology of prejudice: From attitudes to social action')).toBe(
      'The psychology of prejudice: From attitudes to social action'
    );
    expect(sentenceCaseTitle('A new companion to Malory', preserve)).toBe('A new companion to Malory');
    expect(sentenceCaseTitle('Using NASA data and iPhone apps in COVID-19 research')).toBe(
      'Using NASA data and iPhone apps in COVID-19 research'
    );
    expect(sentenceCaseTitle('Best music of 2019: Lana Del Rey sings lullabies about the end of America', preserve)).toBe(
      'Best music of 2019: Lana Del Rey sings lullabies about the end of America'
    );
    expect(sentenceCaseTitle('THE PSYCHOLOGY OF LEARNING')).toBe('The psychology of learning');
    expect(sentenceCaseTitle('Keep My Own Capitalization', new Set(), false)).toBe('Keep My Own Capitalization');
  });

  it('allows manual title capitalization and extra proper nouns', () => {
    const result = generateCitation(
      'book',
      fields({
        authors: [{ first: 'R.', last: 'Smith' }],
        year: '2021',
        title: 'Studies in Shropshire Folklore',
        properNouns: 'Shropshire',
        publisher: 'Example Press',
      })
    );
    expect(result.reference.plain).toBe('Smith, R. (2021). Studies in Shropshire folklore. Example Press.');

    const manual = generateCitation(
      'book',
      fields({
        authors: [{ first: 'R.', last: 'Smith' }],
        year: '2021',
        title: 'Studies in Shropshire Folklore',
        autoSentenceCase: false,
        publisher: 'Example Press',
      })
    );
    expect(manual.reference.plain).toBe('Smith, R. (2021). Studies in Shropshire Folklore. Example Press.');
  });

  it('normalizes DOIs and URLs', () => {
    expect(normalizeDoi('10.1037/0000168-000').value).toBe('https://doi.org/10.1037/0000168-000');
    expect(normalizeDoi('https://doi.org/10.1037/0000168-000').value).toBe('https://doi.org/10.1037/0000168-000');
    expect(normalizeDoi('doi:10.1002/mar.20105').value).toBe('https://doi.org/10.1002/mar.20105');
    expect(normalizeDoi('not-a-doi').error).toBeTruthy();
    expect(normalizeUrl('example.com/page').value).toBe('https://example.com/page');
    expect(normalizeUrl('https://example.com/page').value).toBe('https://example.com/page');
    expect(normalizeUrl('ftp://example.com/file').error).toBeTruthy();
    expect(normalizeUrl('not a url').error).toBeTruthy();
  });

  it('normalizes editions and handles first editions', () => {
    expect(formatEdition('2')).toBe('2nd ed.');
    expect(formatEdition('3rd')).toBe('3rd ed.');
    expect(formatEdition('11')).toBe('11th ed.');
    expect(formatEdition('2nd ed.')).toBe('2nd ed.');
    expect(formatEdition('Revised')).toBe('Rev. ed.');
    expect(formatEdition('1')).toBe('');
    expect(formatEdition('first edition')).toBe('');
    expect(formatEdition('')).toBe('');
  });

  it('validates dates and formats publication dates', () => {
    expect(formatDateParts('2020', '4', '9').text).toBe('(2020, April 9)');
    expect(formatDateParts('2020', '4', '').text).toBe('(2020, April)');
    expect(formatDateParts('2020', '', '').text).toBe('(2020)');
    expect(formatDateParts('', '', '').text).toBe('(n.d.)');
    expect(formatDateParts('2020', '', '9').errors[0].field).toBe('day');
    expect(formatDateParts('2020', '2', '30').errors[0].message).toMatch(/does not exist/);
    expect(formatDateParts('20', '', '').errors[0].field).toBe('year');
    expect(formatDateParts('2020', '13', '').errors[0].field).toBe('month');
  });

  it('formats an edited book with primary editors', () => {
    const result = generateCitation(
      'book',
      fields({
        role: 'editor',
        authors: [
          { first: 'M. G.', last: 'Leitch' },
          { first: 'C. J.', last: 'Rushton' },
        ],
        year: '2019',
        title: 'A new companion to Malory',
        properNouns: 'Malory',
        publisher: 'D. S. Brewer',
      })
    );
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'Leitch, M. G., & Rushton, C. J. (Eds.). (2019). A new companion to Malory. D. S. Brewer.'
    );
    expect(result.inText.parenthetical.plain).toBe('(Leitch & Rushton, 2019)');
  });

  it('omits the publisher when it is the same as the group author', () => {
    const result = generateCitation(
      'book',
      fields({
        authorMode: 'organization',
        orgName: 'American Psychological Association',
        year: '2020',
        title: 'Publication manual of the American Psychological Association',
        edition: '7th',
        publisher: 'American Psychological Association',
      })
    );
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'American Psychological Association. (2020). Publication manual of the American Psychological Association (7th ed.).'
    );
  });

  it('handles a single editor and edition/page punctuation in a chapter', () => {
    const result = generateCitation(
      'chapter',
      fields({
        authors: [{ first: 'Jane', last: 'Doe' }],
        year: '2022',
        title: 'A chapter title',
        editors: [{ first: 'John', last: 'Roe' }],
        bookTitle: 'The edited collection',
        edition: '2',
        pages: '66-72',
        publisher: 'Example Press',
      })
    );
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'Doe, J. (2022). A chapter title. In J. Roe (Ed.), The edited collection (2nd ed., pp. 66–72). Example Press.'
    );
  });

  it('supports magazine articles without volume/issue and with URLs', () => {
    const result = generateCitation(
      'magazine',
      fields({
        authors: [{ first: 'Alex', last: 'Rivera' }],
        year: '2024',
        month: '9',
        title: 'The science of better sleep',
        magazineName: 'Campus Life',
        url: 'https://example.com/sleep',
      })
    );
    expect(result.ok).toBe(true);
    expect(result.reference.plain).toBe(
      'Rivera, A. (2024, September). The science of better sleep. Campus Life. https://example.com/sleep'
    );
    expect(result.reference.html).toBe(
      'Rivera, A. (2024, September). The science of better sleep. <em>Campus Life</em>. https://example.com/sleep'
    );
  });

  it('returns field-level validation errors instead of fabricating missing details', () => {
    const missing = generateCitation('website', fields({ url: '' }));
    expect(missing.ok).toBe(false);
    expect(missing.reference).toBeNull();
    const messages = missing.errors.map((e) => e.message).join(' ');
    expect(messages).toMatch(/Enter the source title/);
    expect(messages).toMatch(/Enter the URL/);

    const partialAuthor = generateCitation(
      'book',
      fields({ authors: [{ first: 'Lori', last: '' }], year: '2020', title: 'Untitled', publisher: 'Press' })
    );
    expect(partialAuthor.ok).toBe(false);
    expect(partialAuthor.errors.some((e) => e.field === 'authors.0.last')).toBe(true);

    const invalid = generateCitation(
      'journal',
      fields({ year: '2020', title: 'Test', journalName: 'Journal', doi: 'bad-doi', url: 'ftp://bad' })
    );
    expect(invalid.ok).toBe(false);
    expect(invalid.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['doi', 'url']));
  });

  it('warns about missing recommended details while still generating', () => {
    const book = generateCitation(
      'book',
      fields({ authors: [{ first: 'A.', last: 'Author' }], year: '2020', title: 'A book without a publisher' })
    );
    expect(book.ok).toBe(true);
    expect(book.warnings.join(' ')).toMatch(/Publisher is missing/);

    const chapter = generateCitation(
      'chapter',
      fields({ authors: [{ first: 'A.', last: 'Author' }], year: '2020', title: 'Chapter', bookTitle: 'Book' })
    );
    expect(chapter.ok).toBe(true);
    expect(chapter.warnings.length).toBeGreaterThanOrEqual(2);
    expect(chapter.reference.plain).toBe('Author, A. (2020). Chapter. In Book.');
  });

  it('escapes HTML in rich output and keeps italics as <em>', () => {
    const html = richToHtml([
      { text: 'A & B <script> ', italic: false },
      { text: 'Safe title', italic: true },
    ]);
    expect(html).toBe('A &amp; B &lt;script&gt; <em>Safe title</em>');
  });

  it('creates short titles for in-text citations', () => {
    expect(shortTitleForInText('The psychology of prejudice: From attitudes to social action')).toBe('The Psychology');
    expect(shortTitleForInText('Census records')).toBe('Census Records');
    expect(shortTitleForInText('a very long title about studying')).toBe('A Very');
  });
});

describe('APA Citation Generator — bibliography helpers', () => {
  const entries = [
    { id: '3', sourceType: 'journal', result: generateCitation('journal', APA_EXAMPLES.journal.fields) },
    { id: '1', sourceType: 'book', result: generateCitation('book', APA_EXAMPLES.book.fields) },
    { id: '2', sourceType: 'chapter', result: generateCitation('chapter', APA_EXAMPLES.chapter.fields) },
  ];

  it('sorts references alphabetically', () => {
    const sorted = sortBibliography(entries);
    expect(sorted.map((entry) => entry.id)).toEqual(['2', '3', '1']); // Armstrong, Drollinger, Jackson
  });

  it('builds a plain-text bibliography for copying or download', () => {
    const text = buildBibliographyText(entries);
    const lines = text.split('\n\n');
    expect(lines[0]).toBe('References');
    expect(lines[1]).toMatch(/^Armstrong, D\./);
    expect(lines[2]).toMatch(/^Drollinger, T\./);
    expect(lines[3]).toMatch(/^Jackson, L\. M\./);
  });

  it('builds an HTML bibliography with hanging indents', () => {
    const html = buildBibliographyHtml(entries);
    expect(html).toContain('text-indent:-0.5in');
    expect(html).toContain('<em>The psychology of prejudice');
    expect(html.indexOf('Armstrong')).toBeLessThan(html.indexOf('Jackson'));
  });

  it('validateFields exposes normalized data and error objects', () => {
    const result = validateFields('book', APA_EXAMPLES.book.fields);
    expect(result.errors).toEqual([]);
    expect(result.data.doi).toBe('https://doi.org/10.1037/0000168-000');
    expect(result.data.edition).toBe('2nd ed.');
  });
});
