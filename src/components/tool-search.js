import { escapeHtml } from '../utilities/dom.js';

/** Homepage tool search: filters the tool grid and shows a quick-results panel. */
export function initToolSearch() {
  const form = document.querySelector('[data-tool-search]');
  if (!form) return;
  const input = form.querySelector('[data-tool-search-input]');
  const results = document.querySelector('[data-tool-search-results]');
  const status = document.querySelector('[data-tool-search-status]');
  const list = document.querySelector('[data-tool-search-list]');
  const empty = document.querySelector('[data-tool-search-empty]');
  const cards = Array.from(document.querySelectorAll('.tool-card[data-search]'));
  const countEl = document.querySelector('[data-tools-count]');
  const gridEmpty = document.querySelector('[data-tools-empty]');
  const clearButtons = Array.from(document.querySelectorAll('[data-clear-search]'));

  const tools = cards.map((card) => ({
    card,
    title: card.dataset.title || card.querySelector('.tool-card__title')?.textContent.trim() || '',
    description: card.querySelector('.tool-card__desc')?.textContent.trim() || '',
    category: card.dataset.category || '',
    keywords: card.dataset.search || '',
    href: card.querySelector('a.btn')?.getAttribute('href') || '#',
    iconHtml: card.querySelector('.tool-icon')?.innerHTML || '',
  }));

  let currentMatches = [];

  function setPanel(open) {
    if (results) results.hidden = !open;
  }

  function update(query) {
    const normalized = query.trim().toLowerCase();
    const tokens = normalized.split(/\s+/).filter(Boolean);

    if (tokens.length === 0) {
      currentMatches = [];
      tools.forEach((tool) => tool.card.classList.remove('is-filtered-out'));
      setPanel(false);
      if (countEl) countEl.textContent = `Showing all ${tools.length} tools`;
      if (gridEmpty) gridEmpty.hidden = true;
      if (status) status.textContent = '';
      return;
    }

    currentMatches = tools.filter((tool) => {
      const haystack = `${tool.title} ${tool.description} ${tool.category} ${tool.keywords}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });

    const matchSet = new Set(currentMatches.map((tool) => tool.card));
    tools.forEach((tool) => tool.card.classList.toggle('is-filtered-out', !matchSet.has(tool.card)));

    if (countEl) countEl.textContent = `Showing ${currentMatches.length} of ${tools.length} tools`;
    if (gridEmpty) gridEmpty.hidden = currentMatches.length > 0;
    if (status) status.textContent = `${currentMatches.length} tool${currentMatches.length === 1 ? '' : 's'} found for “${query.trim()}”`;

    if (list) {
      list.innerHTML = currentMatches
        .map(
          (tool) => `
          <li>
            <a class="hero-search__result" href="${escapeHtml(tool.href)}">
              <span class="hero-search__result-icon">${tool.iconHtml}</span>
              <span class="hero-search__result-text"><strong>${escapeHtml(tool.title)}</strong><span>${escapeHtml(tool.category)} · ${escapeHtml(tool.description)}</span></span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>
            </a>
          </li>`
        )
        .join('');
    }
    if (empty) empty.hidden = currentMatches.length > 0;
    setPanel(true);
  }

  function clearSearch() {
    if (!input) return;
    input.value = '';
    update('');
    input.focus();
  }

  if (input) {
    input.addEventListener('input', () => update(input.value));
    input.addEventListener('focus', () => {
      if (input.value.trim()) setPanel(true);
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (input.value) {
          event.preventDefault();
          clearSearch();
        } else {
          setPanel(false);
        }
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (currentMatches.length > 0) window.location.href = currentMatches[0].href;
      }
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (currentMatches.length > 0) window.location.href = currentMatches[0].href;
    else if (input) input.focus();
  });

  document.addEventListener('click', (event) => {
    if (!form.contains(event.target) && !(results && results.contains(event.target))) setPanel(false);
  });

  clearButtons.forEach((button) => button.addEventListener('click', clearSearch));

  update('');
}
