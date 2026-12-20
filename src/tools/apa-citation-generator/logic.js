/**
 * APA Citation Generator — pure APA 7th edition formatting logic (no DOM).
 *
 * The generator formats only the details a student enters. It never looks up,
 * invents, or verifies authors, dates, titles, DOIs, or URLs. Always check the
 * result against the original source and the official APA Style guidance:
 * https://apastyle.apa.org/style-grammar-guidelines/references/examples
 */

export const SOURCE_TYPES = Object.freeze([
  { id: 'website', label: 'Website', icon: 'globe', description: 'Web page or online article on a website' },
  { id: 'book', label: 'Book', icon: 'book', description: 'Authored or edited book, including e-books' },
  { id: 'journal', label: 'Journal Article', icon: 'file-text', description: 'Scholarly journal article with volume, issue, or DOI' },
  { id: 'news', label: 'Online News Article', icon: 'clipboard', description: 'Newspaper or news outlet with an associated paper' },
  { id: 'magazine', label: 'Magazine Article', icon: 'layers', description: 'Print or online magazine article' },
  { id: 'chapter', label: 'Book Chapter', icon: 'book-open', description: 'Chapter in an edited book' },
]);

export const SOURCE_TYPE_IDS = SOURCE_TYPES.map((type) => type.id);

export const MONTHS = Object.freeze([
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]);

const MINOR_WORDS = new Set([
  'a', 'an', 'the', 'and', 'but', 'or', 'nor', 'for', 'so', 'yet', 'as', 'at', 'by', 'in', 'of', 'on', 'per', 'to', 'up',
  'via', 'with', 'from', 'into', 'over', 'past', 'than', 'upon', 'within', 'without',
]);

const COMMON_ALL_CAPS_WORDS = new Set([
  'THE', 'AND', 'FOR', 'WITH', 'FROM', 'THIS', 'THAT', 'THESE', 'THOSE', 'INTO', 'OVER', 'UNDER', 'ABOUT', 'THEIR',
  'THERE', 'WHICH', 'WOULD', 'COULD', 'SHOULD', 'HAVE', 'HAS', 'HAD', 'NOT', 'BUT', 'ARE', 'WAS', 'WERE', 'WILL',
  'YOUR', 'OUR', 'ITS', 'CAN', 'MAY', 'MORE', 'MOST', 'SOME', 'SUCH', 'ONLY', 'ALSO', 'WHEN', 'WHAT', 'HOW', 'WHO',
  'WHY', 'WHERE', 'ALL', 'ANY', 'BOTH', 'EACH', 'FEW', 'ONE', 'TWO', 'OUT', 'OFF', 'OF', 'ON', 'IN', 'TO', 'AT', 'BY',
  'AS', 'OR', 'AN', 'IS', 'IT', 'BE', 'DO', 'GO', 'NO', 'SO', 'UP', 'US', 'WE', 'HE', 'ME', 'MY', 'IF',
]);

const EPS = 1e-9;

export function createEmptyFields() {
  return {
    authorMode: 'persons',
    authors: [{ first: '', last: '' }],
    orgName: '',
    orgAbbrev: '',
    role: 'author',
    year: '',
    month: '',
    day: '',
    title: '',
    properNouns: '',
    autoSentenceCase: true,
    websiteName: '',
    publisher: '',
    journalName: '',
    publicationName: '',
    magazineName: '',
    bookTitle: '',
    volume: '',
    issue: '',
    pages: '',
    edition: '',
    doi: '',
    url: '',
    editors: [{ first: '', last: '' }],
  };
}

export function createDefaultFieldsForType(sourceType) {
  const fields = createEmptyFields();
  if (sourceType === 'news') fields.autoSentenceCase = true;
  return fields;
}

/* ------------------------------------------------------------------ */
/* Rich text helpers                                                   */
/* ------------------------------------------------------------------ */

function normalizeRich(parts) {
  const merged = [];
  for (const part of parts) {
    if (!part || part.text === '') continue;
    const text = String(part.text);
    const italic = Boolean(part.italic);
    const last = merged[merged.length - 1];
    if (last && last.italic === italic) last.text += text;
    else merged.push({ text, italic });
  }
  return merged;
}

export function richToPlain(parts) {
  return (parts || []).map((part) => part.text).join('');
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function richToHtml(parts) {
  return (parts || [])
    .map((part) => (part.italic ? `<em>${escapeHtml(part.text)}</em>` : escapeHtml(part.text)))
    .join('');
}

function makeResult(parts) {
  const rich = normalizeRich(parts);
  return { rich, plain: richToPlain(rich), html: richToHtml(rich) };
}

function push(parts, text, italic = false) {
  if (text !== undefined && text !== null && text !== '') parts.push({ text: String(text), italic });
}

function normalizeWhitespace(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function stripTrailingPeriods(value) {
  return normalizeWhitespace(value).replace(/\.+$/g, '').trim();
}

/** Add a period unless the text already ends with sentence punctuation. */
function sentenceEnd(value) {
  const text = normalizeWhitespace(value);
  if (!text) return '';
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

/** Add a period to a name or publisher unless it already ends with punctuation. */
function nameEnd(value) {
  const text = normalizeWhitespace(value);
  if (!text) return '';
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

/* ------------------------------------------------------------------ */
/* Names and authors                                                   */
/* ------------------------------------------------------------------ */

function firstLetter(part) {
  const chars = Array.from(part);
  const letter = chars.find((ch) => /\p{L}/u.test(ch));
  return letter ? letter.toUpperCase() : '';
}

/** Convert a first-name string into APA initials: "Jean-Paul" → "J.-P.", "Lori M." → "L. M." */
export function initialsFromFirst(firstName) {
  const raw = normalizeWhitespace(firstName);
  if (!raw) return '';
  const tokens = raw.split(' ').filter(Boolean);
  const initials = [];
  for (const token of tokens) {
    const hyphenParts = token.split(/[-‐‑]/).filter(Boolean);
    const partInitials = hyphenParts.map((part) => firstLetter(part)).filter(Boolean);
    if (partInitials.length === 0) continue;
    initials.push(partInitials.map((letter) => `${letter}.`).join('-'));
  }
  return initials.join(' ');
}

export function formatPersonReference(person) {
  const last = normalizeWhitespace(person?.last);
  const initials = initialsFromFirst(person?.first);
  if (!last || !initials) return '';
  return `${last}, ${initials}`;
}

export function formatPersonNarrative(person) {
  const last = normalizeWhitespace(person?.last);
  const initials = initialsFromFirst(person?.first);
  if (!last || !initials) return '';
  return `${initials} ${last}`;
}

function isBlankPerson(person) {
  return normalizeWhitespace(person?.first) === '' && normalizeWhitespace(person?.last) === '';
}

function getActivePersons(list) {
  return (Array.isArray(list) ? list : []).filter((person) => !isBlankPerson(person));
}

function formatAuthorListReference(persons, role = 'author') {
  const names = persons.map(formatPersonReference);
  let joined = '';
  if (names.length === 1) joined = names[0];
  else if (names.length === 2) joined = `${names[0]}, & ${names[1]}`;
  else if (names.length > 20) joined = `${names.slice(0, 19).join(', ')}, . . . ${names[names.length - 1]}`;
  else joined = `${names.slice(0, -1).join(', ')}, & ${names[names.length - 1]}`;

  if (role === 'editor-primary') {
    return `${joined} ${names.length === 1 ? '(Ed.)' : '(Eds.)'}.`;
  }
  return nameEnd(joined);
}

function formatEditorsNarrative(persons) {
  const names = persons.map(formatPersonNarrative);
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  if (names.length > 20) return `${names.slice(0, 19).join(', ')}, . . . ${names[names.length - 1]}`;
  return `${names.slice(0, -1).join(', ')}, & ${names[names.length - 1]}`;
}

function normalizeEntity(value) {
  return normalizeWhitespace(value)
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function sameEntity(a, b) {
  const na = normalizeEntity(a);
  const nb = normalizeEntity(b);
  return Boolean(na && nb && na === nb);
}

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

function parseMonth(value) {
  const raw = normalizeWhitespace(value);
  if (!raw) return { month: null, error: null };
  if (/^\d{1,2}$/.test(raw)) {
    const n = Number(raw);
    if (n >= 1 && n <= 12) return { month: n, error: null };
    return { month: null, error: 'Publication month must be between January (1) and December (12).' };
  }
  const lower = raw.toLowerCase();
  const index = MONTHS.findIndex((m) => m.toLowerCase() === lower || m.toLowerCase().slice(0, 3) === lower);
  if (index >= 0) return { month: index + 1, error: null };
  return { month: null, error: 'Enter a valid publication month (for example, April).' };
}

/**
 * Format an APA date: (2020), (2020, April), (2020, April 9), or (n.d.).
 */
export function formatDateParts(yearValue, monthValue = '', dayValue = '', options = {}) {
  const includeDay = options.includeDay !== false;
  const yearRaw = normalizeWhitespace(yearValue);
  const monthRaw = normalizeWhitespace(monthValue);
  const dayRaw = includeDay ? normalizeWhitespace(dayValue) : '';
  const errors = [];

  if (!yearRaw) {
    if (monthRaw) errors.push({ field: 'month', message: 'Enter a publication year before adding a month.' });
    if (dayRaw) errors.push({ field: 'day', message: 'Enter a publication year and month before adding a day.' });
    return { text: '(n.d.)', yearText: 'n.d.', year: null, month: null, day: null, hasDate: false, errors };
  }

  if (!/^\d{4}$/.test(yearRaw) || Number(yearRaw) < 1000 || Number(yearRaw) > 2999) {
    errors.push({ field: 'year', message: 'Publication year must be a four-digit year (for example, 2024).' });
    return { text: '(n.d.)', yearText: 'n.d.', year: null, month: null, day: null, hasDate: false, errors };
  }
  const year = Number(yearRaw);

  const parsedMonth = parseMonth(monthRaw);
  if (parsedMonth.error) errors.push({ field: 'month', message: parsedMonth.error });
  const month = parsedMonth.month;

  let day = null;
  if (dayRaw) {
    if (!monthRaw || month === null) {
      if (!monthRaw) errors.push({ field: 'day', message: 'Enter a publication month before adding a day.' });
    } else if (!/^\d{1,2}$/.test(dayRaw)) {
      errors.push({ field: 'day', message: 'Publication day must be a number from 1 to 31.' });
    } else {
      const d = Number(dayRaw);
      const check = new Date(year, month - 1, d);
      if (d < 1 || d > 31 || check.getFullYear() !== year || check.getMonth() !== month - 1 || check.getDate() !== d) {
        errors.push({ field: 'day', message: 'That day does not exist in the selected month and year.' });
      } else {
        day = d;
      }
    }
  }

  if (errors.length > 0) {
    return { text: '(n.d.)', yearText: 'n.d.', year: null, month: null, day: null, hasDate: false, errors };
  }

  let dateText = String(year);
  if (month !== null) dateText += `, ${MONTHS[month - 1]}`;
  if (month !== null && day !== null) dateText += ` ${day}`;
  return {
    text: `(${dateText})`,
    yearText: String(year),
    year,
    month,
    day,
    hasDate: true,
    errors: [],
  };
}

/* ------------------------------------------------------------------ */
/* DOI, URL, edition, pages                                            */
/* ------------------------------------------------------------------ */

export function normalizeDoi(value) {
  const raw = normalizeWhitespace(value);
  if (!raw) return { value: '', error: null };
  let core = raw.replace(/^doi:\s*/i, '').replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').trim();
  if (!/^10\.\d{4,9}\/\S+$/.test(core)) {
    return { value: '', error: 'Enter a valid DOI, such as 10.1037/0000168-000 or https://doi.org/10.1037/0000168-000.' };
  }
  return { value: `https://doi.org/${core}`, error: null };
}

export function normalizeUrl(value) {
  const raw = normalizeWhitespace(value).replace(/^<|>$/g, '');
  if (!raw) return { value: '', error: null };
  if (/\s/.test(raw)) return { value: '', error: 'URL cannot contain spaces. Copy the link directly from your browser.' };
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { value: '', error: 'URL must start with http:// or https://.' };
    }
    if (!parsed.hostname.includes('.')) {
      return { value: '', error: 'Enter a complete URL, such as https://example.com/page.' };
    }
    return { value: candidate, error: null };
  } catch {
    return { value: '', error: 'Enter a valid URL, such as https://example.com/page.' };
  }
}

function ordinal(n) {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  const rem10 = n % 10;
  if (rem10 === 1) return `${n}st`;
  if (rem10 === 2) return `${n}nd`;
  if (rem10 === 3) return `${n}rd`;
  return `${n}th`;
}

/** Normalize an edition for APA: "2" → "2nd ed."; first editions are omitted. */
export function formatEdition(value) {
  let raw = normalizeWhitespace(value).replace(/\.+$/g, '').trim();
  if (!raw) return '';
  const lower = raw.toLowerCase();
  if (/^(1|1st|first)(\s+(ed|edition))?$/.test(lower)) return '';
  if (/^rev(ised)?(\s+(ed|edition))?$/.test(lower)) return 'Rev. ed.';
  const numeric = lower.match(/^(\d+)(st|nd|rd|th)?(\s+(ed|edition))?$/);
  if (numeric) {
    const n = Number(numeric[1]);
    if (n <= 1) return '';
    return `${ordinal(n)} ed.`;
  }
  if (/\bedition$/.test(lower)) raw = raw.replace(/\s+edition$/i, ' ed.');
  else if (!/\bed$/.test(lower)) raw = `${raw} ed`;
  if (!raw.endsWith('.')) raw += '.';
  return raw;
}

/** Convert hyphens in a page range to an en dash. */
export function formatPageRange(value) {
  const raw = normalizeWhitespace(value)
    .replace(/^(?:pp?\.?|pages?)\s*/i, '')
    .replace(/[‐‑‒–—−]/g, '-')
    .replace(/\s*-\s*/g, '-');
  if (!raw) return '';
  return raw.replace(/([\p{L}\p{N}])\s*-\s*([\p{L}\p{N}])/gu, '$1–$2');
}

function formatJournalPages(value) {
  const raw = normalizeWhitespace(value);
  if (!raw) return '';
  if (/^article\s+/i.test(raw)) return `Article ${raw.replace(/^article\s+/i, '')}`;
  if (/^e\d+[a-z]?$/i.test(raw)) return `Article ${raw}`;
  return formatPageRange(raw);
}

function formatChapterPages(value) {
  const formatted = formatPageRange(value);
  if (!formatted) return null;
  const isRange = /–|-/.test(formatted);
  return { prefix: isRange ? 'pp.' : 'p.', text: formatted };
}

/* ------------------------------------------------------------------ */
/* Title case / sentence case                                          */
/* ------------------------------------------------------------------ */

function stripTokenPunctuation(token) {
  return token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
}

function buildPreserveSet(fields, activePersons, activeEditors, orgName) {
  const preserve = new Set();
  const addWords = (text) => {
    const parts = normalizeWhitespace(text).split(/[\s,;]+/).filter(Boolean);
    for (const part of parts) {
      const core = stripTokenPunctuation(part).toLowerCase();
      if (core.length > 1) preserve.add(core);
    }
  };
  addWords(fields.properNouns || '');
  addWords(orgName || '');
  for (const person of [...activePersons, ...activeEditors]) {
    addWords(person.first);
    addWords(person.last);
  }
  return preserve;
}

/**
 * Apply APA sentence case while keeping acronyms, mixed-case names, words
 * containing digits, and user-specified proper nouns.
 */
export function sentenceCaseTitle(rawTitle, preserveSet = new Set(), auto = true) {
  const base = stripTrailingPeriods(rawTitle);
  if (!base) return '';
  if (!auto) return base;

  const tokens = base.split(/(\s+)/);
  let capitalizeNext = true;
  const result = [];

  for (const token of tokens) {
    if (!token) continue;
    if (/^\s+$/.test(token)) {
      result.push(token);
      continue;
    }

    const core = stripTokenPunctuation(token);
    if (!core) {
      result.push(token);
      if (/[:—–.?!]$/.test(token)) capitalizeNext = true;
      continue;
    }

    const leading = token.slice(0, token.indexOf(core));
    const trailing = token.slice(token.indexOf(core) + core.length);
    const lowerCore = core.toLowerCase();
    // Mixed-case brand names and acronyms such as "iPhone", "YouTube", or "PhD"
    // are preserved. Capital letters at the start of a hyphen part (e.g., the
    // "Esteem" in title-case "Self-Esteem") do not count as mixed case.
    const hyphenParts = core.split('-');
    const hasMixedCasePart = hyphenParts.some((part) => {
      const chars = Array.from(part);
      if (chars.length < 2) return false;
      const rest = chars.slice(1).join('');
      return /[A-Z\p{Lu}]/u.test(rest) && !/^[A-Z]+$/.test(part);
    });
    const isAllCapsAcronym = /^[A-Z]{2,5}$/.test(core) && !COMMON_ALL_CAPS_WORDS.has(core);
    const hasDigit = /\d/.test(core);
    const preservedHyphen = hyphenParts.length > 1 && hyphenParts.some((part) => preserveSet.has(part.toLowerCase()));
    const shouldPreserve =
      preserveSet.has(lowerCore) || preservedHyphen || hasMixedCasePart || isAllCapsAcronym || hasDigit;

    let outputCore;
    if (shouldPreserve) {
      outputCore = core;
    } else {
      outputCore = lowerCore;
      if (capitalizeNext) {
        const chars = Array.from(outputCore);
        outputCore = chars.length ? chars[0].toUpperCase() + chars.slice(1).join('') : outputCore;
      }
    }

    result.push(`${leading}${outputCore}${trailing}`);
    capitalizeNext = /[:—–.?!]$/.test(token);
  }

  return result.join('').replace(/\s+/g, ' ').trim();
}

/** Title-case a short title for no-author in-text citations. */
export function titleCaseForInText(text) {
  const words = normalizeWhitespace(text).split(' ').filter(Boolean);
  return words
    .map((word, index) => {
      if (/^[A-Z]{2,5}$/.test(stripTokenPunctuation(word))) return word;
      const core = stripTokenPunctuation(word).toLowerCase();
      if (index > 0 && index < words.length - 1 && MINOR_WORDS.has(core)) return word.toLowerCase();
      const chars = Array.from(word);
      let changed = false;
      return chars
        .map((ch) => {
          if (!changed && /\p{L}/u.test(ch)) {
            changed = true;
            return ch.toUpperCase();
          }
          return ch;
        })
        .join('');
    })
    .join(' ');
}

export function shortTitleForInText(title, maxWords = 2) {
  const cleaned = stripTrailingPeriods(title).replace(/[“”"]/g, '');
  const words = cleaned.split(/\s+/).filter((word) => stripTokenPunctuation(word).length > 0);
  return titleCaseForInText(words.slice(0, maxWords).join(' '));
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

function collectPersons(list, label, fieldPrefix, errors) {
  const source = Array.isArray(list) ? list : [];
  const active = [];
  source.forEach((person, index) => {
    if (isBlankPerson(person)) return;
    const first = normalizeWhitespace(person.first);
    const last = normalizeWhitespace(person.last);
    if (!first) {
      errors.push({ field: `${fieldPrefix}.${index}.first`, message: `${label} ${active.length + 1}: enter a first name (or initials).` });
    } else if (!initialsFromFirst(first)) {
      errors.push({ field: `${fieldPrefix}.${index}.first`, message: `${label} ${active.length + 1}: first name must include a letter.` });
    }
    if (!last) {
      errors.push({ field: `${fieldPrefix}.${index}.last`, message: `${label} ${active.length + 1}: enter a last name.` });
    }
    active.push({ first, last, index });
  });
  return active;
}

/**
 * Validate and normalize source details. Returns { errors, warnings, data }.
 */
export function validateFields(sourceType, rawFields = {}) {
  const fields = { ...createEmptyFields(), ...rawFields };
  const errors = [];
  const warnings = [];
  const type = SOURCE_TYPE_IDS.includes(sourceType) ? sourceType : 'website';
  if (!SOURCE_TYPE_IDS.includes(sourceType)) {
    errors.push({ field: 'sourceType', message: 'Choose a supported source type.' });
  }

  const authorMode = fields.authorMode === 'organization' ? 'organization' : 'persons';
  const role = type === 'book' && fields.role === 'editor' ? 'editor' : 'author';
  const activeAuthors = collectPersons(fields.authors, authorMode === 'organization' ? 'Author' : role === 'editor' ? 'Editor' : 'Author', 'authors', errors);
  const activeEditors = type === 'chapter' ? collectPersons(fields.editors, 'Book editor', 'editors', errors) : [];
  const orgName = normalizeWhitespace(fields.orgName);
  const orgAbbrev = normalizeWhitespace(fields.orgAbbrev).replace(/^\[|\]$/g, '').replace(/^\(|\)$/g, '').trim();

  if (authorMode === 'organization') {
    if (!orgName && orgAbbrev) {
      errors.push({ field: 'orgName', message: 'Enter the organization name before adding an abbreviation.' });
    }
    if (orgName && orgAbbrev && orgAbbrev.length > 12) {
      warnings.push('The organization abbreviation looks long. Use the shortest familiar form, such as APA or WHO.');
    }
  }

  if (role === 'editor' && authorMode === 'persons' && activeAuthors.length === 0) {
    errors.push({ field: 'authors.0.last', message: 'Add at least one editor or switch the role back to Author.' });
  }
  if (role === 'editor' && authorMode === 'organization' && !orgName) {
    errors.push({ field: 'orgName', message: 'Enter the organization name or switch the role back to Author.' });
  }

  const title = stripTrailingPeriods(fields.title);
  const bookTitle = stripTrailingPeriods(fields.bookTitle);
  const websiteName = stripTrailingPeriods(fields.websiteName);
  const publisher = stripTrailingPeriods(fields.publisher);
  const journalName = stripTrailingPeriods(fields.journalName);
  const publicationName = stripTrailingPeriods(fields.publicationName);
  const magazineName = stripTrailingPeriods(fields.magazineName);
  const volume = normalizeWhitespace(fields.volume);
  const issue = normalizeWhitespace(fields.issue);
  const pages = normalizeWhitespace(fields.pages);
  const edition = formatEdition(fields.edition);

  if (!title) {
    errors.push({ field: 'title', message: type === 'chapter' ? 'Enter the chapter title.' : 'Enter the source title.' });
  }
  if (type === 'chapter' && !bookTitle) {
    errors.push({ field: 'bookTitle', message: 'Enter the title of the book that contains the chapter.' });
  }
  if (type === 'journal' && !journalName) {
    errors.push({ field: 'journalName', message: 'Enter the journal name.' });
  }
  if (type === 'news' && !publicationName) {
    errors.push({ field: 'publicationName', message: 'Enter the newspaper or news publication name.' });
  }
  if (type === 'magazine' && !magazineName) {
    errors.push({ field: 'magazineName', message: 'Enter the magazine name.' });
  }

  const dateOptions = { includeDay: type === 'website' || type === 'news' };
  const dateInfo =
    type === 'book' || type === 'journal' || type === 'chapter'
      ? formatDateParts(fields.year, '', '', { includeDay: false })
      : type === 'magazine'
        ? formatDateParts(fields.year, fields.month, '', { includeDay: false })
        : formatDateParts(fields.year, fields.month, fields.day, dateOptions);
  errors.push(...dateInfo.errors);

  const doiInfo = normalizeDoi(fields.doi);
  if (doiInfo.error && ['book', 'journal', 'chapter'].includes(type)) {
    errors.push({ field: 'doi', message: doiInfo.error });
  }
  const urlInfo = normalizeUrl(fields.url);
  if (urlInfo.error) errors.push({ field: 'url', message: urlInfo.error });

  if (type === 'website' && !urlInfo.value && !urlInfo.error) {
    errors.push({ field: 'url', message: 'Enter the URL of the web page.' });
  }
  if (type === 'news' && !urlInfo.value && !urlInfo.error) {
    errors.push({ field: 'url', message: 'Enter the URL of the online news article.' });
  }

  // Warnings for missing details that APA usually expects (the generator still works).
  if (!dateInfo.hasDate && dateInfo.errors.length === 0) {
    warnings.push('No publication year was entered, so the citation uses (n.d.). Confirm the source really has no publication date.');
  }

  const hasGroupAuthor = authorMode === 'organization' && Boolean(orgName);
  const hasAnyAuthor = hasGroupAuthor || activeAuthors.length > 0;

  const groupMatches = (candidate) =>
    hasGroupAuthor && (sameEntity(candidate, orgName) || (orgAbbrev && sameEntity(candidate, orgAbbrev)));

  if (type === 'website') {
    if (!hasAnyAuthor && !websiteName) {
      warnings.push('No author or website name was entered. Add the website name if the page has one.');
    } else if (hasAnyAuthor && !websiteName) {
      warnings.push('Website name is missing. Add it unless the author is the same as the website.');
    }
  }

  if (type === 'book') {
    let publisherOmitted = false;
    if (publisher) {
      if (groupMatches(publisher)) publisherOmitted = true;
      else if (authorMode === 'persons' && activeAuthors.length === 1) {
        const sole = activeAuthors[0];
        if (sameEntity(publisher, `${sole.first} ${sole.last}`)) publisherOmitted = true;
      }
    }
    if (!publisher && !publisherOmitted) {
      warnings.push('Publisher is missing. Add it unless the author is also the publisher.');
    }
  }

  if (type === 'journal' && !pages) {
    warnings.push('No page range or article number was entered. Add pages if the article has them.');
  }

  if (type === 'chapter') {
    if (activeEditors.length === 0) warnings.push('No book editors were entered. Add editors if this chapter appears in an edited book.');
    if (!pages) warnings.push('Page range is missing. Add the chapter page numbers if available.');
    if (!publisher) warnings.push('Publisher is missing. Add the book publisher.');
  }

  const normalized = {
    ...fields,
    authorMode,
    role,
    activeAuthors,
    activeEditors,
    orgName,
    orgAbbrev,
    title,
    bookTitle,
    websiteName,
    publisher,
    journalName,
    publicationName,
    magazineName,
    volume,
    issue,
    pages,
    edition,
    doi: ['book', 'journal', 'chapter'].includes(type) ? doiInfo.value : '',
    url: urlInfo.value,
    dateInfo,
    autoSentenceCase: fields.autoSentenceCase !== false,
  };

  return { errors, warnings, data: normalized };
}

/* ------------------------------------------------------------------ */
/* Citation generation                                                 */
/* ------------------------------------------------------------------ */

function buildCreatorInfo(data) {
  const { authorMode, role, activeAuthors, orgName, orgAbbrev } = data;
  if (authorMode === 'organization' && orgName) {
    return {
      kind: 'group',
      name: orgName,
      abbreviation: orgAbbrev || '',
      role,
      persons: [],
    };
  }
  if (activeAuthors.length > 0) {
    return { kind: 'persons', persons: activeAuthors, role };
  }
  return { kind: 'none', role, persons: [] };
}

function buildAuthorBlock(creatorInfo) {
  if (creatorInfo.kind === 'persons') {
    return formatAuthorListReference(creatorInfo.persons, creatorInfo.role === 'editor' ? 'editor-primary' : 'author');
  }
  if (creatorInfo.kind === 'group') {
    const base = stripTrailingPeriods(creatorInfo.name);
    if (creatorInfo.role === 'editor') return `${base} (Ed.).`;
    return nameEnd(creatorInfo.name);
  }
  return null;
}

function buildInTextAuthor(creatorInfo, fields, type, formattedTitle) {
  if (creatorInfo.kind === 'persons') {
    const surnames = creatorInfo.persons.map((person) => normalizeWhitespace(person.last));
    if (surnames.length === 1) return { kind: 'person', text: surnames[0], narrativeText: surnames[0] };
    if (surnames.length === 2) {
      return {
        kind: 'person',
        text: `${surnames[0]} & ${surnames[1]}`,
        narrativeText: `${surnames[0]} and ${surnames[1]}`,
      };
    }
    return { kind: 'person', text: `${surnames[0]} et al.`, narrativeText: `${surnames[0]} et al.` };
  }
  if (creatorInfo.kind === 'group') {
    return { kind: 'group', text: creatorInfo.name, abbreviation: creatorInfo.abbreviation };
  }
  const short = shortTitleForInText(formattedTitle || fields.title);
  const italic = type === 'website' || type === 'book';
  return { kind: 'title', text: short, italic, quoted: !italic };
}

function buildInText(authorInfo, yearText) {
  if (authorInfo.kind === 'title') {
    if (authorInfo.italic) {
      return {
        parenthetical: makeResult([{ text: '(', italic: false }, { text: authorInfo.text, italic: true }, { text: `, ${yearText})`, italic: false }]),
        narrative: makeResult([{ text: authorInfo.text, italic: true }, { text: ` (${yearText})`, italic: false }]),
      };
    }
    return {
      parenthetical: makeResult([{ text: `("${authorInfo.text}," ${yearText})` }]),
      narrative: makeResult([{ text: `"${authorInfo.text}" (${yearText})` }]),
    };
  }
  if (authorInfo.kind === 'group') {
    if (authorInfo.abbreviation) {
      return {
        parenthetical: makeResult([{ text: `(${authorInfo.text} [${authorInfo.abbreviation}], ${yearText})` }]),
        narrative: makeResult([{ text: `${authorInfo.text} (${authorInfo.abbreviation}, ${yearText})` }]),
      };
    }
    return {
      parenthetical: makeResult([{ text: `(${authorInfo.text}, ${yearText})` }]),
      narrative: makeResult([{ text: `${authorInfo.text} (${yearText})` }]),
    };
  }
  return {
    parenthetical: makeResult([{ text: `(${authorInfo.text}, ${yearText})` }]),
    narrative: makeResult([{ text: `${authorInfo.narrativeText || authorInfo.text} (${yearText})` }]),
  };
}

function appendLink(parts, link) {
  if (link) push(parts, ` ${link}`);
}

function appendTitleWithItalics(parts, title, italic) {
  if (italic) {
    push(parts, title, true);
    if (!/[.!?]$/.test(title)) push(parts, '.');
  } else {
    push(parts, sentenceEnd(title));
  }
}

function buildPeriodicalSegments(parts, name, volume, issue, pages, link, { magazine = false } = {}) {
  const hasVolume = Boolean(volume);
  const hasIssue = Boolean(issue);
  const pageText = magazine ? formatPageRange(pages) : formatJournalPages(pages);

  if (hasVolume) push(parts, `${name}, ${volume}`, true);
  else push(parts, name, true);
  if (hasIssue) push(parts, `(${issue})`);
  if (pageText) push(parts, `, ${pageText}`);
  push(parts, '.');
  appendLink(parts, link);
}

function formatPreserveSet(data) {
  return buildPreserveSet(data, data.activeAuthors, data.activeEditors, data.orgName);
}

/**
 * Generate an APA 7 reference and in-text citations from manually entered details.
 */
export function generateCitation(sourceType, rawFields = {}) {
  const validation = validateFields(sourceType, rawFields);
  const { errors, warnings, data } = validation;
  if (errors.length > 0) {
    return {
      ok: false,
      sourceType,
      errors,
      warnings,
      reference: null,
      inText: null,
      sortKey: '',
    };
  }

  const type = sourceType;
  const creatorInfo = buildCreatorInfo(data);
  const authorBlock = buildAuthorBlock(creatorInfo);
  const dateText = data.dateInfo.text;
  const yearText = data.dateInfo.yearText;
  const preserveSet = formatPreserveSet(data);
  const title = sentenceCaseTitle(data.title, preserveSet, data.autoSentenceCase);
  const bookTitle = sentenceCaseTitle(data.bookTitle, preserveSet, data.autoSentenceCase);
  const link = data.doi || data.url || '';

  const parts = [];

  if (type === 'website') {
    const omitSite = creatorInfo.kind === 'group' && data.websiteName &&
      (sameEntity(data.websiteName, creatorInfo.name) || (creatorInfo.abbreviation && sameEntity(data.websiteName, creatorInfo.abbreviation)));
    const showSite = data.websiteName && !omitSite;

    if (creatorInfo.kind !== 'none') {
      push(parts, authorBlock, false);
      push(parts, ` ${dateText}. `);
      appendTitleWithItalics(parts, title, true);
      if (showSite) push(parts, ` ${nameEnd(data.websiteName)}`);
      appendLink(parts, data.url);
    } else {
      appendTitleWithItalics(parts, title, true);
      push(parts, ` ${dateText}.`);
      if (showSite) push(parts, ` ${nameEnd(data.websiteName)}`);
      appendLink(parts, data.url);
    }
  } else if (type === 'book') {
    let omitPublisher = false;
    if (data.publisher) {
      if (creatorInfo.kind === 'group' && (sameEntity(data.publisher, creatorInfo.name) || (creatorInfo.abbreviation && sameEntity(data.publisher, creatorInfo.abbreviation)))) {
        omitPublisher = true;
      } else if (creatorInfo.kind === 'persons' && creatorInfo.persons.length === 1) {
        const sole = creatorInfo.persons[0];
        if (sameEntity(data.publisher, `${sole.first} ${sole.last}`)) omitPublisher = true;
      }
    }
    const showPublisher = data.publisher && !omitPublisher;

    if (creatorInfo.kind !== 'none') {
      push(parts, authorBlock, false);
      push(parts, ` ${dateText}. `);
      push(parts, title, true);
      if (data.edition) {
        push(parts, ` (${data.edition}).`);
      } else if (!/[.!?]$/.test(title)) {
        push(parts, '.');
      }
      if (showPublisher) push(parts, ` ${nameEnd(data.publisher)}`);
      appendLink(parts, link);
    } else {
      push(parts, title, true);
      if (data.edition) {
        push(parts, ` (${data.edition}).`);
      } else if (!/[.!?]$/.test(title)) {
        push(parts, '.');
      }
      push(parts, ` ${dateText}.`);
      if (showPublisher) push(parts, ` ${nameEnd(data.publisher)}`);
      appendLink(parts, link);
    }
  } else if (type === 'journal') {
    if (creatorInfo.kind !== 'none') {
      push(parts, authorBlock, false);
      push(parts, ` ${dateText}. `);
      push(parts, sentenceEnd(title));
      push(parts, ' ');
    } else {
      push(parts, sentenceEnd(title));
      push(parts, ` ${dateText}. `);
    }
    buildPeriodicalSegments(parts, data.journalName, data.volume, data.issue, data.pages, link);
  } else if (type === 'news') {
    if (creatorInfo.kind !== 'none') {
      push(parts, authorBlock, false);
      push(parts, ` ${dateText}. `);
      push(parts, sentenceEnd(title));
      push(parts, ' ');
    } else {
      push(parts, sentenceEnd(title));
      push(parts, ` ${dateText}. `);
    }
    push(parts, data.publicationName, true);
    push(parts, '.');
    appendLink(parts, data.url);
  } else if (type === 'magazine') {
    if (creatorInfo.kind !== 'none') {
      push(parts, authorBlock, false);
      push(parts, ` ${dateText}. `);
      push(parts, sentenceEnd(title));
      push(parts, ' ');
    } else {
      push(parts, sentenceEnd(title));
      push(parts, ` ${dateText}. `);
    }
    buildPeriodicalSegments(parts, data.magazineName, data.volume, data.issue, data.pages, data.url, { magazine: true });
  } else if (type === 'chapter') {
    const chapterPages = formatChapterPages(data.pages);
    const parentheticalBits = [];
    if (data.edition) parentheticalBits.push(data.edition);
    if (chapterPages) parentheticalBits.push(`${chapterPages.prefix} ${chapterPages.text}`);
    const parenthetical = parentheticalBits.length ? `(${parentheticalBits.join(', ')})` : '';

    if (creatorInfo.kind !== 'none') {
      push(parts, authorBlock, false);
      push(parts, ` ${dateText}. `);
      push(parts, sentenceEnd(title));
      push(parts, ' ');
    } else {
      push(parts, sentenceEnd(title));
      push(parts, ` ${dateText}. `);
    }

    push(parts, 'In ');
    if (data.activeEditors.length > 0) {
      const editorsNarrative = formatEditorsNarrative(data.activeEditors);
      const editorLabel = data.activeEditors.length === 1 ? '(Ed.), ' : '(Eds.), ';
      push(parts, `${editorsNarrative} ${editorLabel}`);
    }
    push(parts, bookTitle, true);
    if (parenthetical) push(parts, ` ${parenthetical}`);
    push(parts, '.');
    if (data.publisher) push(parts, ` ${nameEnd(data.publisher)}`);
    appendLink(parts, link);
  }

  const reference = makeResult(parts);
  const authorInfo = buildInTextAuthor(creatorInfo, data, type, title);
  const inText = buildInText(authorInfo, yearText);

  return {
    ok: true,
    sourceType: type,
    errors: [],
    warnings,
    reference,
    inText,
    sortKey: reference.plain.toLowerCase(),
    meta: {
      yearText,
      title,
      authorKind: creatorInfo.kind,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Bibliography helpers                                                */
/* ------------------------------------------------------------------ */

function entryReference(entry) {
  return entry?.result?.reference || entry?.reference || null;
}

/** Alphabetical APA-style sort using the formatted reference (author/title, then year). */
export function sortBibliography(entries) {
  return [...(Array.isArray(entries) ? entries : [])].sort((a, b) => {
    const ra = entryReference(a)?.plain || '';
    const rb = entryReference(b)?.plain || '';
    const cmp = ra.localeCompare(rb, 'en', { sensitivity: 'base' });
    if (cmp !== 0) return cmp;
    return String(a.id || '').localeCompare(String(b.id || ''));
  });
}

export function buildBibliographyText(entries) {
  const sorted = sortBibliography(entries);
  const lines = sorted.map((entry) => entryReference(entry)?.plain || '').filter(Boolean);
  if (lines.length === 0) return 'References\n';
  return `References\n\n${lines.join('\n\n')}\n`;
}

export function buildBibliographyHtml(entries) {
  const sorted = sortBibliography(entries);
  const items = sorted
    .map((entry) => entryReference(entry)?.html || '')
    .filter(Boolean)
    .map((html) => `<p style="margin:0 0 0.5em 0;padding-left:0.5in;text-indent:-0.5in;">${html}</p>`)
    .join('');
  return `<div style="font-family:'Times New Roman',Times,serif;font-size:12pt;line-height:2;">${items}</div>`;
}

/** Rich HTML for copying a complete bibliography with a "References" heading and hanging indents. */
export function bibliographyClipboardHtml(entries) {
  const sorted = sortBibliography(entries);
  const items = sorted
    .map((entry) => entryReference(entry)?.html || '')
    .filter(Boolean)
    .map((html) => `<p style="margin:0 0 0.5em 0;padding-left:0.5in;text-indent:-0.5in;">${html}</p>`)
    .join('');
  return `<div style="font-family:'Times New Roman',Times,serif;font-size:12pt;line-height:2;"><p style="margin:0 0 1em 0;text-align:center;font-weight:bold;">References</p>${items}</div>`;
}
