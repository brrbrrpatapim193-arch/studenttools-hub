import {
  bibliographyClipboardHtml,
  buildBibliographyText,
  createEmptyFields,
  generateCitation,
  MONTHS,
  SOURCE_TYPES,
  sortBibliography,
} from './logic.js';
import { getExampleForType } from './examples.js';
import { icon } from '../../utilities/icons.js';
import { escapeHtml, prefersReducedMotion } from '../../utilities/dom.js';
import { copyRichText, downloadBlob } from '../../utilities/clipboard.js';
import { storageGet, storageHas, storageRemove, storageSet } from '../../utilities/storage.js';
import { printHtmlSection } from '../../utilities/print.js';

export const APA_BIBLIOGRAPHY_KEY = 'studenttools-hub:apa-bibliography:v1';

let entrySeq = 0;

function cloneFields(fields) {
  return {
    ...createEmptyFields(),
    ...fields,
    authors: (fields.authors || [{ first: '', last: '' }]).map((person) => ({ first: person.first ?? '', last: person.last ?? '' })),
    editors: (fields.editors || [{ first: '', last: '' }]).map((person) => ({ first: person.first ?? '', last: person.last ?? '' })),
  };
}

function createEntryId() {
  entrySeq += 1;
  return `ref-${Date.now()}-${entrySeq}`;
}

function monthOptions(selected) {
  const current = String(selected ?? '');
  return [
    '<option value="">Month (optional)</option>',
    ...MONTHS.map((name, index) => `<option value="${index + 1}" ${current === String(index + 1) ? 'selected' : ''}>${name}</option>`),
  ].join('');
}

function fieldLabel(type) {
  switch (type) {
    case 'website':
      return 'Page title';
    case 'book':
      return 'Book title';
    case 'chapter':
      return 'Chapter title';
    default:
      return 'Article title';
  }
}

function sourceTypeLabel(type) {
  return (SOURCE_TYPES.find((item) => item.id === type) || SOURCE_TYPES[0]).label;
}

function statusBadgeForType(type) {
  return sourceTypeLabel(type);
}

export function initApaCitationGenerator(root = document.querySelector('#apa-app')) {
  if (!root) return null;

  const example = getExampleForType('website');
  const state = {
    sourceType: 'website',
    drafts: { website: cloneFields(example.fields) },
    results: {},
    hasGenerated: { website: true },
    editingId: null,
    bibliography: [],
    lastCopyStatus: '',
  };

  const sourceTabsHtml = SOURCE_TYPES.map(
    (type) => `
      <button type="button" class="source-tab" role="tab" id="apa-tab-${type.id}" aria-controls="apa-form-panel" aria-selected="false" tabindex="-1" data-source-type="${type.id}">
        ${icon(type.icon)}<span>${escapeHtml(type.label)}</span>
      </button>`
  ).join('');

  root.innerHTML = `
    <div class="tool-shell">
      <div class="tool-shell__bar">
        <span class="tool-shell__id">${icon('quote')} APA Citation Generator · 7th edition</span>
        <span class="tool-shell__privacy">${icon('lock')} Works in your browser · your sources are never uploaded</span>
      </div>
      <div class="tool-shell__body">
        <div class="apa-source-tabs" role="tablist" aria-label="Source type">
          ${sourceTabsHtml}
        </div>

        <div class="apa-layout">
          <div class="apa-form-card" id="apa-form-panel" role="tabpanel" aria-labelledby="apa-tab-website">
            <div data-apa-editing-banner></div>
            <form data-apa-form novalidate>
              <div data-apa-form-fields></div>
              <div class="apa-form-actions">
                <button type="submit" class="btn btn--primary" data-apa-submit>${icon('sparkles')} Generate Citation</button>
                <button type="button" class="btn btn--secondary" data-action="load-example">${icon('book-open')} Load example</button>
                <button type="button" class="btn btn--ghost" data-action="reset-form">${icon('rotate-ccw')} Reset form</button>
                <button type="button" class="btn btn--ghost" data-action="cancel-edit" data-cancel-edit hidden>Cancel edit</button>
              </div>
              <p class="status-text mt-2" data-apa-status role="status" aria-live="polite"></p>
            </form>
          </div>

          <div class="apa-output-card" data-apa-output aria-live="polite"></div>
        </div>

        <section class="apa-bibliography" aria-labelledby="apa-bib-title">
          <div class="apa-bib-head">
            <div>
              <h3 id="apa-bib-title">${icon('list')} Your bibliography <span class="badge badge--blue" data-bib-count>0 references</span></h3>
              <p>References are sorted alphabetically. Edit, remove, copy, print, or download the list when you are ready.</p>
            </div>
            <div class="apa-bib-actions">
              <button type="button" class="btn btn--secondary btn--sm" data-action="copy-bib">${icon('copy')} Copy bibliography</button>
              <button type="button" class="btn btn--secondary btn--sm" data-action="download-bib">${icon('download')} Download .txt</button>
              <button type="button" class="btn btn--secondary btn--sm" data-action="print-bib">${icon('print')} Print</button>
              <button type="button" class="btn btn--secondary btn--sm" data-action="save-bib">${icon('save')} Save locally</button>
              <button type="button" class="btn btn--secondary btn--sm" data-action="load-bib">${icon('folder-open')} Load saved</button>
              <button type="button" class="btn btn--ghost btn--sm" data-action="clear-saved-bib">${icon('trash')} Clear saved</button>
              <button type="button" class="btn btn--ghost btn--sm" data-action="clear-bib">${icon('trash')} Clear all</button>
            </div>
          </div>
          <div data-apa-bib-list></div>
          <p class="status-text mt-2" data-apa-bib-status role="status" aria-live="polite"></p>
          <p class="field__hint mt-2">This generator formats only the details you type; it does not search for or verify sources. Always compare the result with the original source and your instructor's requirements.</p>
        </section>
      </div>
    </div>
  `;

  const q = (selector) => root.querySelector(selector);
  const form = q('[data-apa-form]');
  const formFields = q('[data-apa-form-fields]');
  const editingBanner = q('[data-apa-editing-banner]');
  const submitButton = q('[data-apa-submit]');
  const cancelEditButton = q('[data-cancel-edit]');
  const formStatus = q('[data-apa-status]');
  const outputRegion = q('[data-apa-output]');
  const bibList = q('[data-apa-bib-list]');
  const bibCount = q('[data-bib-count]');
  const bibStatus = q('[data-apa-bib-status]');
  const formPanel = q('#apa-form-panel');

  function fields() {
    if (!state.drafts[state.sourceType]) state.drafts[state.sourceType] = createEmptyFields();
    return state.drafts[state.sourceType];
  }

  function currentResult() {
    return state.results[state.sourceType] || null;
  }

  function setStatus(target, message, isError = false) {
    const el = target === 'bib' ? bibStatus : formStatus;
    el.textContent = message;
    el.classList.toggle('status-text--error', isError);
  }

  /* ---------------- Form rendering ---------------- */

  function inputField({ id, field, label, value = '', type = 'text', placeholder = '', hint = '', attrs = '', optional = false, errorSlot = true }) {
    return `
      <div class="field">
        <label class="field__label" for="${id}">${escapeHtml(label)}${optional ? ' <span class="optional">optional</span>' : ''}</label>
        <input class="input" id="${id}" data-field="${field}" type="${type}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" ${attrs} autocomplete="off" />
        ${hint ? `<span class="field__hint">${hint}</span>` : ''}
        ${errorSlot ? `<p class="field__error" data-error-for="${field}"></p>` : ''}
      </div>`;
  }

  function selectField({ id, field, label, value = '', options = [], hint = '', optional = false }) {
    return `
      <div class="field">
        <label class="field__label" for="${id}">${escapeHtml(label)}${optional ? ' <span class="optional">optional</span>' : ''}</label>
        <select class="select" id="${id}" data-field="${field}">
          ${options.map((opt) => `<option value="${escapeHtml(opt.value)}" ${String(opt.value) === String(value) ? 'selected' : ''}>${escapeHtml(opt.label)}</option>`).join('')}
        </select>
        ${hint ? `<span class="field__hint">${hint}</span>` : ''}
        <p class="field__error" data-error-for="${field}"></p>
      </div>`;
  }

  function personsBlockHtml(prefix, list, labelSingular, addLabel, helper) {
    const rows = list
      .map(
        (person, index) => `
        <div class="author-row" data-person-prefix="${prefix}" data-person-index="${index}">
          <div class="field">
            <label class="sr-only" for="${prefix}-${index}-first">${labelSingular} ${index + 1} first name</label>
            <input class="input" id="${prefix}-${index}-first" data-field="${prefix}.${index}.first" type="text" value="${escapeHtml(person.first)}" placeholder="First name or initials" autocomplete="off" />
            <p class="field__error" data-error-for="${prefix}.${index}.first"></p>
          </div>
          <div class="field">
            <label class="sr-only" for="${prefix}-${index}-last">${labelSingular} ${index + 1} last name</label>
            <input class="input" id="${prefix}-${index}-last" data-field="${prefix}.${index}.last" type="text" value="${escapeHtml(person.last)}" placeholder="Last name" autocomplete="off" />
            <p class="field__error" data-error-for="${prefix}.${index}.last"></p>
          </div>
          <button type="button" class="icon-btn icon-btn--danger" data-action="remove-${prefix === 'editors' ? 'editor' : 'author'}" data-index="${index}" aria-label="Remove ${labelSingular.toLowerCase()} ${index + 1}" ${list.length <= 1 ? 'disabled' : ''}>${icon('trash')}</button>
        </div>`
      )
      .join('');
    return `
      <div class="author-rows" data-persons="${prefix}">${rows}</div>
      <p class="field__hint mt-1">${helper}</p>
      <div class="mt-2">
        <button type="button" class="btn btn--secondary btn--sm" data-action="add-${prefix === 'editors' ? 'editor' : 'author'}">${icon('plus')} ${escapeHtml(addLabel)}</button>
      </div>`;
  }

  function authorsSectionHtml(type, f) {
    const isEditorRole = type === 'book' && f.role === 'editor';
    const roleField =
      type === 'book'
        ? `<div class="form-grid mb-3">
            ${selectField({
              id: 'apa-role',
              field: 'role',
              label: 'Author or editor role',
              value: f.role,
              options: [
                { value: 'author', label: 'Author (or no author)' },
                { value: 'editor', label: 'Editor of an edited book' },
              ],
              hint: 'Choose Editor when the whole book is edited and no single author is listed.',
            })}
          </div>`
        : '';

    const modeButtons = `
      <div class="author-mode-row">
        <div class="segmented" role="group" aria-label="Author type">
          <button type="button" class="segmented__btn" data-action="set-author-mode" data-mode="persons" aria-pressed="${f.authorMode !== 'organization'}">People</button>
          <button type="button" class="segmented__btn" data-action="set-author-mode" data-mode="organization" aria-pressed="${f.authorMode === 'organization'}">Organization</button>
        </div>
        <span class="field__hint">${f.authorMode === 'organization' ? 'Use a group author when an organization wrote the work.' : 'Leave the author blank only if no author or group is named.'}</span>
      </div>`;

    const personBlock =
      f.authorMode === 'organization'
        ? `<div class="form-grid">
            ${inputField({ id: 'apa-org-name', field: 'orgName', label: isEditorRole ? 'Organization editor' : 'Organization author', value: f.orgName, placeholder: 'e.g., American Psychological Association', hint: 'Write the full name of the organization. Do not abbreviate it here.', optional: true })}
            ${inputField({ id: 'apa-org-abbrev', field: 'orgAbbrev', label: 'Abbreviation for in-text citations', value: f.orgAbbrev, placeholder: 'e.g., APA', hint: 'Optional. If provided, the first in-text citation includes it in brackets.', optional: true })}
          </div>`
        : personsBlockHtml(
            'authors',
            f.authors,
            isEditorRole ? 'Editor' : 'Author',
            isEditorRole ? 'Add editor' : 'Add author',
            isEditorRole
              ? 'List editors in the order shown on the book. Use initials if the source gives only initials.'
              : 'List authors in the order shown on the source. Enter first names or initials and last names separately.'
          );

    const editorsBlock =
      type === 'chapter'
        ? `<div class="apa-form-section">
            <h3 class="apa-form-section__title">${icon('users')} Book editors <span class="optional">(if edited)</span></h3>
            ${personsBlockHtml('editors', f.editors, 'Book editor', 'Add editor', 'Enter the editors of the whole book, not the chapter author. Leave blank if the book has no editors.')}
          </div>`
        : '';

    return `
      <div class="apa-form-section">
        <h3 class="apa-form-section__title">${icon('users')} ${isEditorRole ? 'Editors' : 'Author'}</h3>
        ${roleField}
        ${modeButtons}
        ${personBlock}
      </div>
      ${editorsBlock}`;
  }

  function monthSelectOptions() {
    return [{ value: '', label: 'Month (optional)' }, ...MONTHS.map((name, index) => ({ value: index + 1, label: name }))];
  }

  function dateSectionHtml(type, f) {
    const yearField = inputField({
      id: 'apa-year',
      field: 'year',
      label: 'Publication year',
      value: f.year,
      placeholder: 'e.g., 2024',
      attrs: 'inputmode="numeric" maxlength="4"',
      hint: 'Leave blank only when the source truly has no publication date; the citation will use (n.d.).',
    });
    if (type === 'website' || type === 'news') {
      return `
        <div class="form-grid form-grid--3">
          ${yearField}
          ${selectField({ id: 'apa-month', field: 'month', label: 'Month', value: f.month, options: monthSelectOptions(), optional: true })}
          ${inputField({ id: 'apa-day', field: 'day', label: 'Day', value: f.day, placeholder: 'e.g., 9', type: 'number', attrs: 'min="1" max="31" inputmode="numeric"', optional: true })}
        </div>`;
    }
    if (type === 'magazine') {
      return `<div class="form-grid">${yearField}${selectField({ id: 'apa-month', field: 'month', label: 'Month', value: f.month, options: monthSelectOptions(), optional: true })}</div>`;
    }
    return `<div class="form-grid">${yearField}</div>`;
  }

  function titleToolsHtml(f) {
    return `
      <div class="field mt-2">
        <label class="field__label" for="apa-proper-nouns">Proper nouns to keep capitalized <span class="optional">optional</span></label>
        <input class="input" id="apa-proper-nouns" data-field="properNouns" type="text" value="${escapeHtml(f.properNouns)}" placeholder="e.g., Malory, NASA, America" autocomplete="off" />
        <span class="field__hint">Separate with commas. Automatic sentence case already keeps acronyms, mixed-case names, and words with numbers.</span>
      </div>
      <label class="checkbox mt-2">
        <input type="checkbox" data-field="autoSentenceCase" ${f.autoSentenceCase !== false ? 'checked' : ''} />
        <span>Convert titles to APA sentence case automatically (uncheck to keep your own capitalization)</span>
      </label>`;
  }

  function titleSectionHtml(type, f) {
    const label = fieldLabel(type);
    return `
      <div class="apa-form-section">
        <h3 class="apa-form-section__title">${icon('file-text')} Title</h3>
        <div class="field">
          <label class="field__label" for="apa-title">${escapeHtml(label)}</label>
          <input class="input" id="apa-title" data-field="title" type="text" value="${escapeHtml(f.title)}" placeholder="${type === 'book' ? 'e.g., The psychology of prejudice' : type === 'chapter' ? 'e.g., Malory and character' : 'Enter the title exactly as it appears on the source'}" autocomplete="off" />
          <p class="field__error" data-error-for="title"></p>
        </div>
        ${type === 'chapter' ? `<div class="field mt-3"><label class="field__label" for="apa-book-title">Book title</label><input class="input" id="apa-book-title" data-field="bookTitle" type="text" value="${escapeHtml(f.bookTitle)}" placeholder="e.g., A new companion to Malory" autocomplete="off" /><p class="field__error" data-error-for="bookTitle"></p></div>` : ''}
        ${titleToolsHtml(f)}
      </div>`;
  }

  function sourceSectionHtml(type, f) {
    const errorP = (field) => `<p class="field__error" data-error-for="${field}"></p>`;
    if (type === 'website') {
      return `
        <div class="apa-form-section">
          <h3 class="apa-form-section__title">${icon('globe')} Website details</h3>
          <div class="form-grid">
            ${inputField({ id: 'apa-website-name', field: 'websiteName', label: 'Website name', value: f.websiteName, placeholder: 'e.g., Medium', optional: true, hint: 'Omit this if the website name is the same as the group author.' })}
            ${inputField({ id: 'apa-url', field: 'url', label: 'URL', value: f.url, placeholder: 'https://example.com/page', type: 'url', attrs: 'inputmode="url"', hint: 'Paste the direct link to the page.' })}
          </div>
        </div>`;
    }
    if (type === 'book') {
      return `
        <div class="apa-form-section">
          <h3 class="apa-form-section__title">${icon('book')} Book details</h3>
          <div class="form-grid">
            ${inputField({ id: 'apa-edition', field: 'edition', label: 'Edition', value: f.edition, placeholder: 'e.g., 2nd', optional: true, hint: 'Leave blank for a first edition. Write 2nd, 3rd, Revised, and so on.' })}
            ${inputField({ id: 'apa-publisher', field: 'publisher', label: 'Publisher', value: f.publisher, placeholder: 'e.g., American Psychological Association', optional: true, hint: 'Omit the publisher only if it is the same as the author.' })}
            ${inputField({ id: 'apa-doi', field: 'doi', label: 'DOI', value: f.doi, placeholder: 'e.g., 10.1037/0000168-000', optional: true, hint: 'Enter a DOI or a https://doi.org/ link. A DOI is preferred over a URL.' })}
            ${inputField({ id: 'apa-url', field: 'url', label: 'URL', value: f.url, placeholder: 'https://example.com/book', type: 'url', attrs: 'inputmode="url"', optional: true, hint: 'Used only when no DOI is provided.' })}
          </div>
        </div>`;
    }
    if (type === 'journal') {
      return `
        <div class="apa-form-section">
          <h3 class="apa-form-section__title">${icon('file-text')} Journal details</h3>
          <div class="form-grid">
            ${inputField({ id: 'apa-journal-name', field: 'journalName', label: 'Journal name', value: f.journalName, placeholder: 'e.g., Psychology & Marketing', hint: 'Use the full journal title as printed.' })}
            ${inputField({ id: 'apa-volume', field: 'volume', label: 'Volume', value: f.volume, placeholder: 'e.g., 23', optional: true })}
            ${inputField({ id: 'apa-issue', field: 'issue', label: 'Issue', value: f.issue, placeholder: 'e.g., 2', optional: true })}
            ${inputField({ id: 'apa-pages', field: 'pages', label: 'Pages or article number', value: f.pages, placeholder: 'e.g., 161-180 or Article e12345', optional: true, hint: 'Hyphens in page ranges become en dashes automatically.' })}
            ${inputField({ id: 'apa-doi', field: 'doi', label: 'DOI', value: f.doi, placeholder: 'e.g., 10.1002/mar.20105', optional: true, hint: 'Preferred over a URL when both are available.' })}
            ${inputField({ id: 'apa-url', field: 'url', label: 'URL', value: f.url, placeholder: 'https://example.com/article', type: 'url', attrs: 'inputmode="url"', optional: true, hint: 'Used only when no DOI is provided.' })}
          </div>
        </div>`;
    }
    if (type === 'news') {
      return `
        <div class="apa-form-section">
          <h3 class="apa-form-section__title">${icon('clipboard')} News details</h3>
          <div class="form-grid">
            ${inputField({ id: 'apa-publication-name', field: 'publicationName', label: 'Newspaper or news publication', value: f.publicationName, placeholder: 'e.g., Washington Post', hint: 'Use this type for outlets with an associated newspaper. For online-only news sites such as BBC News, choose Website.' })}
            ${inputField({ id: 'apa-url', field: 'url', label: 'URL', value: f.url, placeholder: 'https://example.com/news/story', type: 'url', attrs: 'inputmode="url"', hint: 'Paste the direct link to the article.' })}
          </div>
        </div>`;
    }
    if (type === 'magazine') {
      return `
        <div class="apa-form-section">
          <h3 class="apa-form-section__title">${icon('layers')} Magazine details</h3>
          <div class="form-grid">
            ${inputField({ id: 'apa-magazine-name', field: 'magazineName', label: 'Magazine name', value: f.magazineName, placeholder: 'e.g., Time', hint: 'Use the full magazine title as printed.' })}
            ${inputField({ id: 'apa-volume', field: 'volume', label: 'Volume', value: f.volume, placeholder: 'e.g., 135', optional: true })}
            ${inputField({ id: 'apa-issue', field: 'issue', label: 'Issue', value: f.issue, placeholder: 'e.g., 17', optional: true })}
            ${inputField({ id: 'apa-pages', field: 'pages', label: 'Pages', value: f.pages, placeholder: 'e.g., 20-21', optional: true })}
            ${inputField({ id: 'apa-url', field: 'url', label: 'URL', value: f.url, placeholder: 'https://example.com/article', type: 'url', attrs: 'inputmode="url"', optional: true, hint: 'Include a URL for online magazine articles.' })}
          </div>
        </div>`;
    }
    // chapter
    return `
      <div class="apa-form-section">
        <h3 class="apa-form-section__title">${icon('book-open')} Book and chapter details</h3>
        <div class="form-grid">
          ${inputField({ id: 'apa-edition', field: 'edition', label: 'Book edition', value: f.edition, placeholder: 'e.g., 2nd', optional: true, hint: 'Leave blank for a first edition.' })}
          ${inputField({ id: 'apa-pages', field: 'pages', label: 'Chapter page range', value: f.pages, placeholder: 'e.g., 144-163', optional: true, hint: 'Hyphens become en dashes automatically.' })}
          ${inputField({ id: 'apa-publisher', field: 'publisher', label: 'Publisher', value: f.publisher, placeholder: 'e.g., D. S. Brewer', optional: true })}
          ${inputField({ id: 'apa-doi', field: 'doi', label: 'DOI', value: f.doi, placeholder: 'e.g., 10.1002/9781110000000.ch1', optional: true })}
          ${inputField({ id: 'apa-url', field: 'url', label: 'URL', value: f.url, placeholder: 'https://example.com/book', type: 'url', attrs: 'inputmode="url"', optional: true, hint: 'Used only when no DOI is provided.' })}
        </div>
      </div>`;
  }

  function renderForm() {
    const type = state.sourceType;
    const f = fields();
    const typeInfo = SOURCE_TYPES.find((item) => item.id === type) || SOURCE_TYPES[0];
    formPanel.setAttribute('aria-labelledby', `apa-tab-${type}`);
    root.querySelectorAll('[data-source-type]').forEach((tab) => {
      const active = tab.dataset.sourceType === type;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    formFields.innerHTML = `
      <p class="panel-subtitle">${escapeHtml(typeInfo.description)}. Fields marked optional can be left blank when they do not apply.</p>
      ${authorsSectionHtml(type, f)}
      <div class="apa-form-section">
        <h3 class="apa-form-section__title">${icon('calendar')} Publication date</h3>
        ${dateSectionHtml(type, f)}
      </div>
      ${titleSectionHtml(type, f)}
      ${sourceSectionHtml(type, f)}
    `;

    const editing = Boolean(state.editingId);
    submitButton.innerHTML = `${icon(editing ? 'save' : 'sparkles')} ${editing ? 'Update bibliography entry' : 'Generate Citation'}`;
    cancelEditButton.hidden = !editing;
    editingBanner.innerHTML = editing
      ? `<div class="apa-editing-banner"><span>${icon('edit')} Editing a saved bibliography entry. Update it below or cancel to keep the original.</span></div>`
      : '';
    applyErrorsToForm();
  }

  function applyErrorsToForm() {
    const result = currentResult();
    const errorMap = new Map();
    if (result && !result.ok) {
      result.errors.forEach((error) => errorMap.set(error.field, error.message));
    }
    formFields.querySelectorAll('[data-field]').forEach((input) => {
      const field = input.getAttribute('data-field');
      if (errorMap.has(field)) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    });
    formFields.querySelectorAll('[data-error-for]').forEach((slot) => {
      const field = slot.getAttribute('data-error-for');
      slot.textContent = errorMap.get(field) || '';
    });
  }

  /* ---------------- Output rendering ---------------- */

  function emptyOutputHtml(title, text) {
    return `<div class="apa-output-empty"><span class="apa-output-empty__icon">${icon('quote')}</span><strong>${escapeHtml(title)}</strong><p>${escapeHtml(text)}</p></div>`;
  }

  function renderOutput() {
    const result = currentResult();
    if (!state.hasGenerated[state.sourceType] || !result) {
      outputRegion.innerHTML = emptyOutputHtml('Your APA citation will appear here', 'Choose a source type, enter the details from your source, and select Generate Citation.');
      return;
    }
    if (!result.ok) {
      outputRegion.innerHTML = `
        <div class="alert alert--danger" role="alert">${icon('alert-circle')}<div><strong>Please fix these details:</strong><ul>${result.errors
          .map((error) => `<li>${escapeHtml(error.message)}</li>`)
          .join('')}</ul></div></div>
        <div class="mt-3">${emptyOutputHtml('Citation not generated yet', 'Fix the highlighted fields on the left, then generate the citation again.')}</div>`;
      return;
    }

    const warnings = result.warnings.length
      ? `<div class="apa-warnings">${result.warnings
          .map((warning) => `<div class="alert alert--warning">${icon('alert-triangle')}<div>${escapeHtml(warning)}</div></div>`)
          .join('')}</div>`
      : '';

    const editing = Boolean(state.editingId);
    outputRegion.innerHTML = `
      <div class="apa-result-block">
        <div class="apa-result-label"><span>Reference list entry</span><span class="badge badge--blue">${escapeHtml(statusBadgeForType(result.sourceType))}</span></div>
        <div class="apa-reference-box" data-reference-box>${result.reference.html}</div>
      </div>
      <div class="apa-result-block">
        <div class="apa-result-label"><span>In-text citations</span><span>First citation</span></div>
        <div class="apa-intext-grid">
          <div class="apa-intext-box">
            <div class="apa-intext-box__head"><span>Parenthetical</span><button type="button" data-action="copy-intext" data-kind="parenthetical" aria-label="Copy parenthetical in-text citation">${icon('copy')} Copy</button></div>
            <p class="apa-intext-text" data-intext-box="parenthetical">${result.inText.parenthetical.html}</p>
          </div>
          <div class="apa-intext-box">
            <div class="apa-intext-box__head"><span>Narrative</span><button type="button" data-action="copy-intext" data-kind="narrative" aria-label="Copy narrative in-text citation">${icon('copy')} Copy</button></div>
            <p class="apa-intext-text" data-intext-box="narrative">${result.inText.narrative.html}</p>
          </div>
        </div>
      </div>
      <div class="apa-output-actions">
        <button type="button" class="btn btn--secondary btn--sm" data-action="copy-reference">${icon('copy')} Copy reference</button>
        <button type="button" class="btn btn--primary btn--sm" data-action="add-to-bib">${icon(editing ? 'save' : 'plus')} ${editing ? 'Update bibliography entry' : 'Add to bibliography'}</button>
      </div>
      ${warnings}
      <p class="field__hint mt-2">Generated only from the details you entered. Check authors, dates, capitalization, and links against the original source before submitting your paper.</p>
    `;
  }

  /* ---------------- Bibliography rendering ---------------- */

  function renderBibliography() {
    const entries = sortBibliography(state.bibliography);
    const count = entries.length;
    bibCount.textContent = `${count} reference${count === 1 ? '' : 's'}`;
    const hasSaved = storageHas(APA_BIBLIOGRAPHY_KEY);

    const actionButtons = {
      'copy-bib': count === 0,
      'download-bib': count === 0,
      'print-bib': count === 0,
      'save-bib': count === 0,
      'load-bib': !hasSaved,
      'clear-saved-bib': !hasSaved,
      'clear-bib': count === 0,
    };
    Object.entries(actionButtons).forEach(([action, disabled]) => {
      const button = root.querySelector(`.apa-bib-actions [data-action="${action}"]`);
      if (button) button.disabled = disabled;
    });

    if (count === 0) {
      bibList.innerHTML = `<div class="bib-empty"><strong>Your bibliography is empty</strong>Generate a citation, then choose Add to bibliography to collect your references here.</div>`;
      return;
    }

    bibList.innerHTML = `<ul class="bib-list">${entries
      .map((entry) => {
        const isEditing = entry.id === state.editingId;
        const meta = [sourceTypeLabel(entry.sourceType)];
        if (entry.result?.warnings?.length) meta.push(`${entry.result.warnings.length} note${entry.result.warnings.length === 1 ? '' : 's'}`);
        return `
          <li class="bib-item" data-bib-id="${escapeHtml(entry.id)}" ${isEditing ? 'style="border-color:var(--primary)"' : ''}>
            <div class="bib-item__body">
              <p class="bib-item__ref">${entry.result.reference.html}</p>
              <div class="bib-item__meta">
                <span class="badge badge--outline">${escapeHtml(meta[0])}</span>
                <span>In text:</span><code>${escapeHtml(entry.result.inText.parenthetical.plain)}</code>
                ${isEditing ? '<span class="badge badge--amber">Editing</span>' : ''}
              </div>
            </div>
            <div class="bib-item__actions">
              <button type="button" class="btn btn--secondary btn--sm" data-action="edit-bib" data-id="${escapeHtml(entry.id)}">${icon('edit')} Edit</button>
              <button type="button" class="btn btn--danger-soft btn--sm" data-action="remove-bib" data-id="${escapeHtml(entry.id)}">${icon('trash')} Remove</button>
            </div>
          </li>`;
      })
      .join('')}</ul>`;
  }

  /* ---------------- Generation ---------------- */

  function generateCurrent(announce = true) {
    const type = state.sourceType;
    const result = generateCitation(type, fields());
    state.results[type] = result;
    state.hasGenerated[type] = true;
    renderOutput();
    applyErrorsToForm();
    if (announce) {
      if (result.ok) {
        const note = result.warnings.length ? ` ${result.warnings.length} note${result.warnings.length === 1 ? '' : 's'} to review.` : '';
        setStatus('form', `Citation generated.${note}`);
      } else {
        setStatus('form', `Please fix ${result.errors.length} field${result.errors.length === 1 ? '' : 's'} before generating the citation.`, true);
      }
    }
    return result;
  }

  function cloneResult(result) {
    return {
      ...result,
      errors: [...(result.errors || [])],
      warnings: [...(result.warnings || [])],
      reference: result.reference ? { ...result.reference, rich: result.reference.rich.map((part) => ({ ...part })) } : null,
      inText: result.inText
        ? {
            parenthetical: { ...result.inText.parenthetical, rich: result.inText.parenthetical.rich.map((part) => ({ ...part })) },
            narrative: { ...result.inText.narrative, rich: result.inText.narrative.rich.map((part) => ({ ...part })) },
          }
        : null,
    };
  }

  /* ---------------- Actions ---------------- */

  function loadExample() {
    const ex = getExampleForType(state.sourceType);
    if (!ex) return;
    state.drafts[state.sourceType] = cloneFields(ex.fields);
    state.editingId = null;
    renderForm();
    generateCurrent(true);
    setStatus('form', `Example loaded: ${ex.label}.`);
  }

  function resetForm() {
    state.drafts[state.sourceType] = createEmptyFields();
    state.results[state.sourceType] = null;
    state.hasGenerated[state.sourceType] = false;
    state.editingId = null;
    renderForm();
    renderOutput();
    setStatus('form', 'Form reset.');
  }

  function addToBibliography() {
    let result = currentResult();
    if (!state.hasGenerated[state.sourceType] || !result || !result.ok) {
      result = generateCurrent(true);
    }
    if (!result || !result.ok) {
      setStatus('form', 'Fix the highlighted fields before adding this reference to your bibliography.', true);
      return;
    }
    const fieldsCopy = cloneFields(fields());
    const resultCopy = cloneResult(result);

    if (state.editingId) {
      const index = state.bibliography.findIndex((entry) => entry.id === state.editingId);
      if (index >= 0) {
        state.bibliography[index] = {
          ...state.bibliography[index],
          sourceType: state.sourceType,
          fields: fieldsCopy,
          result: resultCopy,
          updatedAt: new Date().toISOString(),
        };
      }
      state.editingId = null;
      renderForm();
      renderOutput();
      renderBibliography();
      setStatus('form', 'Reference updated in your bibliography.');
      setStatus('bib', 'Saved your edits to the reference list.');
      return;
    }

    const duplicate = state.bibliography.some((entry) => entry.result?.reference?.plain === result.reference.plain);
    if (duplicate) {
      setStatus('form', 'That reference is already in your bibliography.', true);
      return;
    }

    state.bibliography.push({
      id: createEntryId(),
      sourceType: state.sourceType,
      fields: fieldsCopy,
      result: resultCopy,
      addedAt: new Date().toISOString(),
    });
    renderBibliography();
    setStatus('form', `Reference added to your bibliography (${state.bibliography.length} total).`);
    setStatus('bib', 'Reference added. Use Edit or Remove beside an entry to change your list.');
  }

  function startEdit(id) {
    const entry = state.bibliography.find((item) => item.id === id);
    if (!entry) return;
    state.sourceType = entry.sourceType;
    state.drafts[entry.sourceType] = cloneFields(entry.fields);
    state.editingId = entry.id;
    state.hasGenerated[entry.sourceType] = true;
    renderForm();
    generateCurrent(false);
    renderBibliography();
    setStatus('form', 'Editing a bibliography entry. Make your changes, then choose Update bibliography entry.');
    try {
      root.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    } catch {
      // Scrolling is a convenience only.
    }
  }

  function cancelEdit() {
    state.editingId = null;
    renderForm();
    renderOutput();
    renderBibliography();
    setStatus('form', 'Editing cancelled. Your bibliography was not changed.');
  }

  function removeBibliographyEntry(id) {
    const entry = state.bibliography.find((item) => item.id === id);
    if (!entry) return;
    state.bibliography = state.bibliography.filter((item) => item.id !== id);
    if (state.editingId === id) {
      state.editingId = null;
      renderForm();
      renderOutput();
    }
    renderBibliography();
    setStatus('bib', 'Reference removed from your bibliography.');
  }

  function copyReference() {
    const result = currentResult();
    if (!result || !result.ok) {
      setStatus('form', 'Generate a valid citation before copying.', true);
      return;
    }
    copyRichText({
      html: `<span style="font-family:'Times New Roman',Times,serif;font-size:12pt;">${result.reference.html}</span>`,
      plain: result.reference.plain,
    }).then((mode) => {
      if (mode === 'rich') setStatus('form', 'Reference copied with italics.');
      else if (mode === 'plain') setStatus('form', 'Reference copied as plain text (rich-text copying is not available in this browser).');
      else setStatus('form', 'Could not copy automatically. Select the reference text and copy it manually.', true);
    });
  }

  function copyInText(kind) {
    const result = currentResult();
    const citation = result?.ok ? result.inText?.[kind] : null;
    if (!citation) {
      setStatus('form', 'Generate a valid citation before copying.', true);
      return;
    }
    copyRichText({
      html: `<span style="font-family:'Times New Roman',Times,serif;font-size:12pt;">${citation.html}</span>`,
      plain: citation.plain,
    }).then((mode) => {
      if (mode) setStatus('form', `${kind === 'narrative' ? 'Narrative' : 'Parenthetical'} in-text citation copied${mode === 'plain' ? ' as plain text' : ''}.`);
      else setStatus('form', 'Could not copy automatically. Select the citation text and copy it manually.', true);
    });
  }

  function copyBibliography() {
    const entries = sortBibliography(state.bibliography);
    if (entries.length === 0) return;
    copyRichText({
      html: bibliographyClipboardHtml(entries),
      plain: buildBibliographyText(entries),
    }).then((mode) => {
      if (mode) setStatus('bib', `Bibliography copied${mode === 'plain' ? ' as plain text' : ' with hanging indents and italics'}.`);
      else setStatus('bib', 'Could not copy automatically. Use Download .txt instead.', true);
    });
  }

  function downloadBibliography() {
    if (state.bibliography.length === 0) return;
    downloadBlob('apa-references.txt', buildBibliographyText(state.bibliography), 'text/plain;charset=utf-8');
    setStatus('bib', 'Bibliography downloaded as apa-references.txt.');
  }

  function printBibliography() {
    const entries = sortBibliography(state.bibliography);
    if (entries.length === 0) return;
    const html = `<div class="print-apa"><h1>References</h1>${entries.map((entry) => `<p>${entry.result.reference.html}</p>`).join('')}</div>`;
    const ok = printHtmlSection('print-bibliography', html);
    if (ok) setStatus('bib', 'Opening the print dialog for your reference list.');
  }

  function saveBibliography() {
    if (state.bibliography.length === 0) return;
    const payload = { version: 1, savedAt: new Date().toISOString(), entries: state.bibliography };
    const ok = storageSet(APA_BIBLIOGRAPHY_KEY, payload);
    renderBibliography();
    setStatus('bib', ok ? `Bibliography saved on this device (${state.bibliography.length} reference${state.bibliography.length === 1 ? '' : 's'}).` : 'Could not save — browser storage is unavailable or full.', !ok);
  }

  function loadBibliography() {
    const saved = storageGet(APA_BIBLIOGRAPHY_KEY, null);
    const entries = Array.isArray(saved?.entries) ? saved.entries.filter((entry) => entry && entry.id && entry.fields && entry.result?.reference?.plain) : [];
    if (entries.length === 0) {
      renderBibliography();
      setStatus('bib', 'No saved bibliography was found on this device.', true);
      return;
    }
    state.bibliography = entries.map((entry) => ({
      ...entry,
      fields: cloneFields(entry.fields),
      result: cloneResult(entry.result),
    }));
    state.editingId = null;
    renderForm();
    renderOutput();
    renderBibliography();
    setStatus('bib', `Saved bibliography loaded (${entries.length} reference${entries.length === 1 ? '' : 's'}).`);
  }

  function clearSavedBibliography() {
    const ok = storageRemove(APA_BIBLIOGRAPHY_KEY);
    renderBibliography();
    setStatus('bib', ok ? 'Saved bibliography data cleared from this browser. Your current list was not changed.' : 'Could not access browser storage.', !ok);
  }

  function clearBibliography() {
    if (state.bibliography.length === 0) return;
    const confirmed = typeof window.confirm === 'function' ? window.confirm(`Remove all ${state.bibliography.length} references from your bibliography?`) : true;
    if (!confirmed) return;
    state.bibliography = [];
    state.editingId = null;
    renderForm();
    renderOutput();
    renderBibliography();
    setStatus('bib', 'Bibliography cleared.');
  }

  /* ---------------- Events ---------------- */

  // Source tabs
  const tablist = root.querySelector('[role="tablist"]');
  const tabOrder = SOURCE_TYPES.map((type) => type.id);
  function selectSourceType(type, focus = false) {
    if (!tabOrder.includes(type)) return;
    if (state.editingId && type !== state.sourceType) {
      state.editingId = null;
      renderBibliography();
      setStatus('form', 'Editing cancelled because the source type changed. Your bibliography was not changed.');
    }
    state.sourceType = type;
    if (!state.drafts[type]) state.drafts[type] = createEmptyFields();
    renderForm();
    renderOutput();
    if (focus) {
      const tab = root.querySelector(`[data-source-type="${type}"]`);
      if (tab) tab.focus();
    }
  }

  tablist.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-source-type]');
    if (tab) selectSourceType(tab.dataset.sourceType);
  });
  tablist.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = tabOrder.indexOf(state.sourceType);
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % tabOrder.length;
    if (event.key === 'ArrowLeft') next = (current - 1 + tabOrder.length) % tabOrder.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabOrder.length - 1;
    selectSourceType(tabOrder[next], true);
  });

  // Form submit
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    generateCurrent(true);
  });

  // Form input updates
  form.addEventListener('input', (event) => {
    const target = event.target;
    const field = target.dataset.field;
    if (!field) return;
    const f = fields();
    if (field === 'autoSentenceCase') {
      f.autoSentenceCase = target.checked;
    } else if (field.startsWith('authors.') || field.startsWith('editors.')) {
      const [group, indexRaw, prop] = field.split('.');
      const index = Number(indexRaw);
      if (Array.isArray(f[group]) && f[group][index] && (prop === 'first' || prop === 'last')) {
        f[group][index][prop] = target.value;
      }
    } else if (field in f) {
      f[field] = target.value;
    }
    if (state.hasGenerated[state.sourceType]) generateCurrent(false);
  });

  form.addEventListener('change', (event) => {
    const target = event.target;
    if (target.dataset.field === 'role') {
      fields().role = target.value === 'editor' ? 'editor' : 'author';
      renderForm();
      if (state.hasGenerated[state.sourceType]) generateCurrent(false);
    } else if (target.dataset.field === 'month') {
      fields().month = target.value;
      if (state.hasGenerated[state.sourceType]) generateCurrent(false);
    } else if (target.dataset.field === 'autoSentenceCase') {
      fields().autoSentenceCase = target.checked;
      if (state.hasGenerated[state.sourceType]) generateCurrent(false);
    }
  });

  // Global click delegation
  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'set-author-mode') {
      fields().authorMode = button.dataset.mode === 'organization' ? 'organization' : 'persons';
      renderForm();
      if (state.hasGenerated[state.sourceType]) generateCurrent(false);
      const active = formFields.querySelector(`[data-action="set-author-mode"][data-mode="${fields().authorMode}"]`);
      if (active) active.focus();
    } else if (action === 'add-author') {
      fields().authors.push({ first: '', last: '' });
      renderForm();
      if (state.hasGenerated[state.sourceType]) generateCurrent(false);
      const inputs = formFields.querySelectorAll('[data-field^="authors."][data-field$=".first"]');
      if (inputs.length) inputs[inputs.length - 1].focus();
    } else if (action === 'remove-author') {
      const f = fields();
      if (f.authors.length <= 1) return;
      f.authors.splice(Number(button.dataset.index), 1);
      renderForm();
      if (state.hasGenerated[state.sourceType]) generateCurrent(false);
    } else if (action === 'add-editor') {
      fields().editors.push({ first: '', last: '' });
      renderForm();
      if (state.hasGenerated[state.sourceType]) generateCurrent(false);
      const inputs = formFields.querySelectorAll('[data-field^="editors."][data-field$=".first"]');
      if (inputs.length) inputs[inputs.length - 1].focus();
    } else if (action === 'remove-editor') {
      const f = fields();
      if (f.editors.length <= 1) return;
      f.editors.splice(Number(button.dataset.index), 1);
      renderForm();
      if (state.hasGenerated[state.sourceType]) generateCurrent(false);
    } else if (action === 'load-example') {
      loadExample();
    } else if (action === 'reset-form') {
      resetForm();
    } else if (action === 'cancel-edit') {
      cancelEdit();
    } else if (action === 'copy-reference') {
      copyReference();
    } else if (action === 'copy-intext') {
      copyInText(button.dataset.kind === 'narrative' ? 'narrative' : 'parenthetical');
    } else if (action === 'add-to-bib') {
      addToBibliography();
    } else if (action === 'copy-bib') {
      copyBibliography();
    } else if (action === 'download-bib') {
      downloadBibliography();
    } else if (action === 'print-bib') {
      printBibliography();
    } else if (action === 'save-bib') {
      saveBibliography();
    } else if (action === 'load-bib') {
      loadBibliography();
    } else if (action === 'clear-saved-bib') {
      clearSavedBibliography();
    } else if (action === 'clear-bib') {
      clearBibliography();
    } else if (action === 'edit-bib') {
      startEdit(button.dataset.id);
    } else if (action === 'remove-bib') {
      removeBibliographyEntry(button.dataset.id);
    }
  });

  // Initial paint: website example pre-generated, empty bibliography
  renderForm();
  generateCurrent(false);
  renderBibliography();

  return {
    getState: () => state,
    generateCurrent,
    addToBibliography,
    loadExample,
    resetForm,
  };
}
