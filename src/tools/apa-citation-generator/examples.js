/**
 * Demonstration sources for the APA generator. Each example uses bibliographic
 * details published in APA Style or Purdue OWL's APA 7 reference examples so
 * students can see the expected formatting. These are examples only; the tool
 * does not look up or verify sources.
 */
import { createEmptyFields } from './logic.js';

export const APA_EXAMPLES = Object.freeze({
  website: {
    label: 'Web page with an individual author',
    source: 'Purdue OWL APA 7 electronic sources example',
    fields: {
      ...createEmptyFields(),
      authorMode: 'persons',
      authors: [{ first: 'D.', last: 'Price' }],
      year: '2018',
      month: '3',
      day: '23',
      title: 'Laziness does not exist',
      websiteName: 'Medium',
      url: 'https://humanparts.medium.com/laziness-does-not-exist-3af27e312d01',
    },
  },
  book: {
    label: 'Authored book with edition and DOI',
    source: 'APA Style book reference example',
    fields: {
      ...createEmptyFields(),
      authorMode: 'persons',
      authors: [{ first: 'L. M.', last: 'Jackson' }],
      role: 'author',
      year: '2019',
      title: 'The psychology of prejudice: From attitudes to social action',
      edition: '2nd',
      publisher: 'American Psychological Association',
      doi: '10.1037/0000168-000',
    },
  },
  journal: {
    label: 'Journal article with three authors and a DOI',
    source: 'Purdue OWL APA 7 periodical example',
    fields: {
      ...createEmptyFields(),
      authorMode: 'persons',
      authors: [
        { first: 'T.', last: 'Drollinger' },
        { first: 'L. B.', last: 'Comer' },
        { first: 'P. T.', last: 'Warrington' },
      ],
      year: '2006',
      title: 'Development and validation of the active empathetic listening scale',
      journalName: 'Psychology & Marketing',
      volume: '23',
      issue: '2',
      pages: '161-180',
      doi: '10.1002/mar.20105',
    },
  },
  news: {
    label: 'Online newspaper article',
    source: 'Purdue OWL APA 7 online news example',
    fields: {
      ...createEmptyFields(),
      authorMode: 'persons',
      authors: [{ first: 'C.', last: 'Richards' }],
      year: '2019',
      month: '12',
      day: '9',
      title: 'Best music of 2019: Lana Del Rey sings lullabies about the end of America',
      properNouns: 'Lana Del Rey, America',
      publicationName: 'Washington Post',
      url: 'https://www.washingtonpost.com/entertainment/music/best-music-of-2019-lana-del-rey-sings-lullabies-about-the-end-of-america/2019/12/06/6e82c5ec-15d8-11ea-a659-7d69641c6ff7_story.html',
    },
  },
  magazine: {
    label: 'Print magazine article with volume and issue',
    source: 'Purdue OWL APA 7 magazine example',
    fields: {
      ...createEmptyFields(),
      authorMode: 'persons',
      authors: [{ first: 'J.', last: 'Peterzell' }],
      year: '1990',
      month: '4',
      title: 'Better late than never',
      magazineName: 'Time',
      volume: '135',
      issue: '17',
      pages: '20-21',
    },
  },
  chapter: {
    label: 'Chapter in an edited book',
    source: 'Purdue OWL APA 7 book chapter example',
    fields: {
      ...createEmptyFields(),
      authorMode: 'persons',
      authors: [{ first: 'D.', last: 'Armstrong' }],
      year: '2019',
      title: 'Malory and character',
      properNouns: 'Malory',
      editors: [
        { first: 'M. G.', last: 'Leitch' },
        { first: 'C. J.', last: 'Rushton' },
      ],
      bookTitle: 'A new companion to Malory',
      pages: '144-163',
      publisher: 'D. S. Brewer',
    },
  },
});

export function getExampleForType(sourceType) {
  const example = APA_EXAMPLES[sourceType];
  if (!example) return null;
  return {
    ...example,
    fields: {
      ...createEmptyFields(),
      ...example.fields,
      authors: (example.fields.authors || [{ first: '', last: '' }]).map((person) => ({ ...person })),
      editors: (example.fields.editors || [{ first: '', last: '' }]).map((person) => ({ ...person })),
    },
  };
}
