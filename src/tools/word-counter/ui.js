import {
  analyzeText,
  cleanText,
  computeGoal,
  DEFAULT_READING_WPM,
  DEFAULT_SPEAKING_WPM,
  formatDuration,
  READING_SPEED_RANGE,
  SPEAKING_SPEED_RANGE,
  WORD_GOAL_PRESETS,
} from './logic.js';
import { icon } from '../../utilities/icons.js';
import { copyPlainText, downloadBlob } from '../../utilities/clipboard.js';
import { storageGet, storageHas, storageRemove, storageSet } from '../../utilities/storage.js';

export const WORD_COUNTER_DRAFT_KEY = 'studenttools-hub:word-counter:draft:v1';

const numberFormatter = new Intl.NumberFormat('en-US');

function formatCount(value) {
  return numberFormatter.format(Math.max(0, Number(value) || 0));
}

function createInitialState() {
  return {
    text: '',
    target: 500,
    readingWpm: DEFAULT_READING_WPM,
    speakingWpm: DEFAULT_SPEAKING_WPM,
  };
}

function clampSpeed(value, range, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(range.max, Math.max(range.min, Math.round(n)));
}

export function initWordCounter(root = document.querySelector('#word-counter-app')) {
  if (!root) return null;
  const state = createInitialState();

  root.innerHTML = `
    <div class="tool-shell">
      <div class="tool-shell__bar">
        <span class="tool-shell__id">${icon('text')} Word Counter</span>
        <span class="tool-shell__privacy">${icon('lock')} Works in your browser · text is never uploaded</span>
      </div>
      <div class="tool-shell__body">
        <div class="wc-layout">
          <div class="wc-editor-panel">
            <div class="wc-editor-head">
              <label for="wc-text">Your text</label>
              <span>Paste or type an essay, assignment, or notes</span>
            </div>
            <textarea id="wc-text" class="wc-textarea" data-wc-text placeholder="Start typing or paste your essay here…" spellcheck="true" aria-describedby="wc-privacy-note"></textarea>
            <div class="wc-toolbar" role="toolbar" aria-label="Text actions">
              <button type="button" class="btn btn--secondary" data-action="copy">${icon('copy')} Copy text</button>
              <button type="button" class="btn btn--secondary" data-action="paste">${icon('clipboard')} Paste text</button>
              <button type="button" class="btn btn--secondary" data-action="download">${icon('download')} Download .txt</button>
              <button type="button" class="btn btn--secondary" data-action="clean">${icon('sparkles')} Remove extra spaces</button>
              <button type="button" class="btn btn--danger-soft" data-action="clear">${icon('trash')} Clear text</button>
            </div>
            <p class="wc-privacy-line" id="wc-privacy-note">${icon('shield')}<span>Your text is processed only in this browser tab. It is never uploaded, and it is not stored unless you explicitly choose <strong>Save draft</strong>.</span></p>
            <div class="wc-draft-actions mt-2">
              <button type="button" class="btn btn--ghost" data-action="save-draft">${icon('save')} Save draft</button>
              <button type="button" class="btn btn--ghost" data-action="load-draft">${icon('folder-open')} Load draft</button>
              <button type="button" class="btn btn--ghost" data-action="delete-draft">${icon('trash')} Delete saved draft</button>
            </div>
            <p class="status-text mt-2" data-status role="status" aria-live="polite"></p>
          </div>

          <aside class="wc-side" aria-label="Text statistics and settings">
            <div class="wc-card wc-card--stats">
              <h3>Live statistics</h3>
              <div class="wc-stats-grid" data-stats>
                <div class="wc-stat wc-stat--main"><span>Words</span><strong data-stat="words">0</strong></div>
                <div class="wc-stat"><span>Characters</span><strong data-stat="characters">0</strong></div>
                <div class="wc-stat"><span>Characters (no spaces)</span><strong data-stat="charactersNoSpaces">0</strong></div>
                <div class="wc-stat"><span>Sentences</span><strong data-stat="sentences">0</strong></div>
                <div class="wc-stat"><span>Paragraphs</span><strong data-stat="paragraphs">0</strong></div>
                <div class="wc-stat"><span>Reading time</span><strong data-stat="readingTime">0 sec</strong></div>
                <div class="wc-stat"><span>Speaking time</span><strong data-stat="speakingTime">0 sec</strong></div>
              </div>
            </div>

            <div class="wc-card">
              <h3>Word goal tracker</h3>
              <div class="wc-goal-presets" role="group" aria-label="Word goal presets">
                ${WORD_GOAL_PRESETS.map((preset) => `<button type="button" class="wc-preset" data-goal="${preset}" aria-pressed="false">${formatCount(preset)} words</button>`).join('')}
              </div>
              <div class="wc-goal-input-row">
                <label for="wc-goal-input">Custom target</label>
                <input id="wc-goal-input" class="input" type="number" inputmode="numeric" min="1" step="50" value="500" data-goal-input />
                <span>words</span>
              </div>
              <div class="wc-progress">
                <div class="wc-progress__top"><span data-goal-label>0 of 500 words</span><span data-goal-percent>0%</span></div>
                <div class="wc-progress__track" role="progressbar" aria-label="Word goal progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-goal-bar>
                  <div class="wc-progress__fill" data-goal-fill style="width:0%"></div>
                </div>
                <div class="wc-progress__meta"><span data-goal-remaining>500 words remaining</span><span data-goal-detail></span></div>
              </div>
            </div>

            <div class="wc-card">
              <h3>Reading &amp; speaking speed</h3>
              <div class="wc-speed-row">
                <div class="wc-speed-row__head"><label for="wc-reading-range">Reading speed</label><strong data-reading-label>225 wpm</strong></div>
                <div class="wc-speed-row__controls">
                  <input id="wc-reading-range" type="range" min="${READING_SPEED_RANGE.min}" max="${READING_SPEED_RANGE.max}" step="5" value="${DEFAULT_READING_WPM}" data-speed-range="readingWpm" aria-label="Reading speed slider" />
                  <input class="input" type="number" inputmode="numeric" min="${READING_SPEED_RANGE.min}" max="${READING_SPEED_RANGE.max}" step="5" value="${DEFAULT_READING_WPM}" data-speed-number="readingWpm" aria-label="Reading speed in words per minute" />
                </div>
              </div>
              <div class="wc-speed-row">
                <div class="wc-speed-row__head"><label for="wc-speaking-range">Speaking speed</label><strong data-speaking-label>130 wpm</strong></div>
                <div class="wc-speed-row__controls">
                  <input id="wc-speaking-range" type="range" min="${SPEAKING_SPEED_RANGE.min}" max="${SPEAKING_SPEED_RANGE.max}" step="5" value="${DEFAULT_SPEAKING_WPM}" data-speed-range="speakingWpm" aria-label="Speaking speed slider" />
                  <input class="input" type="number" inputmode="numeric" min="${SPEAKING_SPEED_RANGE.min}" max="${SPEAKING_SPEED_RANGE.max}" step="5" value="${DEFAULT_SPEAKING_WPM}" data-speed-number="speakingWpm" aria-label="Speaking speed in words per minute" />
                </div>
              </div>
              <p class="field__hint mt-2">Silent reading averages about 200–250 words per minute; a clear spoken pace is about 120–150. Adjust either to match your style.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  `;

  const q = (selector) => root.querySelector(selector);
  const textarea = q('[data-wc-text]');
  const statusEl = q('[data-status]');
  const goalInput = q('[data-goal-input]');
  const goalBar = q('[data-goal-bar]');
  const goalFill = q('[data-goal-fill]');
  const goalLabel = q('[data-goal-label]');
  const goalPercent = q('[data-goal-percent]');
  const goalRemaining = q('[data-goal-remaining]');
  const goalDetail = q('[data-goal-detail]');

  const actionButtons = {};
  root.querySelectorAll('[data-action]').forEach((button) => {
    actionButtons[button.dataset.action] = button;
  });

  function setStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.toggle('status-text--error', isError);
  }

  function updateDraftButtons() {
    const hasText = state.text.length > 0;
    const hasDraft = storageHas(WORD_COUNTER_DRAFT_KEY);
    ['copy', 'download', 'clean', 'clear', 'save-draft'].forEach((name) => {
      if (actionButtons[name]) actionButtons[name].disabled = !hasText;
    });
    if (actionButtons['load-draft']) actionButtons['load-draft'].disabled = !hasDraft;
    if (actionButtons['delete-draft']) actionButtons['delete-draft'].disabled = !hasDraft;
  }

  function updateGoalUI(words) {
    const goal = computeGoal(words, state.target);
    root.querySelectorAll('[data-goal]').forEach((button) => {
      button.setAttribute('aria-pressed', String(goal.hasGoal && Number(button.dataset.goal) === goal.target));
    });

    if (!goal.hasGoal) {
      goalLabel.textContent = 'No word goal set';
      goalPercent.textContent = '—';
      goalRemaining.textContent = 'Enter a target word count to track progress.';
      goalDetail.textContent = '';
      goalFill.style.width = '0%';
      goalFill.classList.remove('is-complete');
      goalBar.setAttribute('aria-valuenow', '0');
      goalBar.setAttribute('aria-valuetext', 'No word goal set');
      return;
    }

    const pctText = `${formatCount(goal.percentRounded)}%`;
    goalLabel.textContent = `${formatCount(goal.current)} of ${formatCount(goal.target)} words`;
    goalPercent.textContent = pctText;
    goalRemaining.textContent = goal.reached
      ? goal.over > 0
        ? `${formatCount(goal.over)} word${goal.over === 1 ? '' : 's'} over target`
        : 'Goal reached!'
      : `${formatCount(goal.remaining)} word${goal.remaining === 1 ? '' : 's'} remaining`;
    goalDetail.textContent = goal.reached ? 'Goal complete' : `Target: ${formatCount(goal.target)} words`;
    goalFill.style.width = `${goal.percentCapped.toFixed(1)}%`;
    goalFill.classList.toggle('is-complete', goal.reached);
    goalBar.setAttribute('aria-valuenow', String(Math.round(goal.percentCapped)));
    goalBar.setAttribute('aria-valuetext', `${formatCount(goal.current)} of ${formatCount(goal.target)} words, ${goal.percentRounded}%`);
  }

  function updateStats() {
    const stats = analyzeText(state.text, { readingWpm: state.readingWpm, speakingWpm: state.speakingWpm });
    const values = {
      words: formatCount(stats.words),
      characters: formatCount(stats.characters),
      charactersNoSpaces: formatCount(stats.charactersNoSpaces),
      sentences: formatCount(stats.sentences),
      paragraphs: formatCount(stats.paragraphs),
      readingTime: formatDuration(stats.readingSeconds),
      speakingTime: formatDuration(stats.speakingSeconds),
    };
    Object.entries(values).forEach(([key, value]) => {
      const el = q(`[data-stat="${key}"]`);
      if (el) el.textContent = value;
    });
    updateGoalUI(stats.words);
    updateDraftButtons();
    return stats;
  }

  function syncSpeedControls() {
    const readingLabel = q('[data-reading-label]');
    const speakingLabel = q('[data-speaking-label]');
    readingLabel.textContent = `${state.readingWpm} wpm`;
    speakingLabel.textContent = `${state.speakingWpm} wpm`;
    const readingRange = q('[data-speed-range="readingWpm"]');
    const readingNumber = q('[data-speed-number="readingWpm"]');
    const speakingRange = q('[data-speed-range="speakingWpm"]');
    const speakingNumber = q('[data-speed-number="speakingWpm"]');
    readingRange.value = state.readingWpm;
    readingNumber.value = state.readingWpm;
    speakingRange.value = state.speakingWpm;
    speakingNumber.value = state.speakingWpm;
  }

  function setText(nextText, message = '') {
    state.text = nextText;
    textarea.value = nextText;
    updateStats();
    if (message) setStatus(message);
  }

  function applyGoal(value) {
    const n = Number(value);
    state.target = Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
    goalInput.value = state.target > 0 ? String(state.target) : '';
    updateStats();
  }

  function applySpeed(kind, rawValue, source) {
    const range = kind === 'readingWpm' ? READING_SPEED_RANGE : SPEAKING_SPEED_RANGE;
    const fallback = kind === 'readingWpm' ? DEFAULT_READING_WPM : DEFAULT_SPEAKING_WPM;
    const parsed = Number(rawValue);
    if (String(rawValue).trim() === '' || !Number.isFinite(parsed)) return;
    state[kind] = clampSpeed(parsed, range, fallback);
    if (source === 'range') {
      q(`[data-speed-number="${kind}"]`).value = state[kind];
    } else {
      q(`[data-speed-range="${kind}"]`).value = state[kind];
    }
    q(kind === 'readingWpm' ? '[data-reading-label]' : '[data-speaking-label]').textContent = `${state[kind]} wpm`;
    updateStats();
  }

  // Text input
  textarea.addEventListener('input', () => {
    state.text = textarea.value;
    updateStats();
  });

  // Goal controls
  goalInput.addEventListener('input', () => {
    const raw = goalInput.value.trim();
    const n = Number(raw);
    state.target = raw !== '' && Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
    updateStats();
  });

  // Speed controls
  root.querySelectorAll('[data-speed-range]').forEach((range) => {
    range.addEventListener('input', () => applySpeed(range.dataset.speedRange, range.value, 'range'));
  });
  root.querySelectorAll('[data-speed-number]').forEach((input) => {
    input.addEventListener('input', () => applySpeed(input.dataset.speedNumber, input.value, 'number'));
  });

  // Actions
  root.addEventListener('click', async (event) => {
    const preset = event.target.closest('[data-goal]');
    if (preset) {
      applyGoal(preset.dataset.goal);
      setStatus(`Word goal set to ${formatCount(state.target)} words.`);
      return;
    }

    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;

    if (action === 'copy') {
      if (!state.text) return;
      const ok = await copyPlainText(state.text);
      setStatus(ok ? 'Text copied to the clipboard.' : 'Could not copy automatically. Select the text and press Ctrl+C (or ⌘C).', !ok);
    } else if (action === 'paste') {
      try {
        if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
          throw new Error('Clipboard read is not supported');
        }
        const clip = await navigator.clipboard.readText();
        if (!clip) {
          setStatus('The clipboard is empty or access was not granted.', true);
          return;
        }
        const focused = document.activeElement === textarea;
        let start = focused ? textarea.selectionStart : textarea.value.length;
        let end = focused ? textarea.selectionEnd : textarea.value.length;
        if (typeof start !== 'number' || typeof end !== 'number') {
          start = textarea.value.length;
          end = textarea.value.length;
        }
        const next = textarea.value.slice(0, start) + clip + textarea.value.slice(end);
        setText(next, 'Clipboard text pasted.');
        textarea.focus();
        const caret = start + clip.length;
        textarea.setSelectionRange(caret, caret);
      } catch {
        setStatus('Your browser blocked clipboard access. Paste with Ctrl+V (or ⌘V) instead.', true);
      }
    } else if (action === 'download') {
      if (!state.text) return;
      downloadBlob('word-counter-text.txt', state.text, 'text/plain;charset=utf-8');
      setStatus('Text downloaded as word-counter-text.txt.');
    } else if (action === 'clean') {
      if (!state.text) return;
      const cleaned = cleanText(state.text);
      if (cleaned === state.text) {
        setStatus('No extra spaces found.');
        return;
      }
      setText(cleaned, 'Extra spaces removed. Word and character counts updated.');
    } else if (action === 'clear') {
      if (!state.text) return;
      const confirmed = typeof window.confirm === 'function' ? window.confirm('Clear all text? This cannot be undone.') : true;
      if (!confirmed) return;
      setText('', 'Text cleared.');
      textarea.focus();
    } else if (action === 'save-draft') {
      if (!state.text) return;
      const payload = {
        version: 1,
        savedAt: new Date().toISOString(),
        text: state.text,
        target: state.target,
        readingWpm: state.readingWpm,
        speakingWpm: state.speakingWpm,
      };
      const ok = storageSet(WORD_COUNTER_DRAFT_KEY, payload);
      updateDraftButtons();
      setStatus(ok ? 'Draft saved on this device. It stays in this browser until you delete it.' : 'Could not save the draft — browser storage is unavailable or full.', !ok);
    } else if (action === 'load-draft') {
      const draft = storageGet(WORD_COUNTER_DRAFT_KEY, null);
      if (!draft || typeof draft.text !== 'string') {
        updateDraftButtons();
        setStatus('No saved draft was found on this device.', true);
        return;
      }
      state.text = draft.text;
      state.target = Number.isFinite(Number(draft.target)) && Number(draft.target) > 0 ? Math.round(Number(draft.target)) : 0;
      state.readingWpm = clampSpeed(draft.readingWpm, READING_SPEED_RANGE, DEFAULT_READING_WPM);
      state.speakingWpm = clampSpeed(draft.speakingWpm, SPEAKING_SPEED_RANGE, DEFAULT_SPEAKING_WPM);
      textarea.value = state.text;
      goalInput.value = state.target > 0 ? String(state.target) : '';
      syncSpeedControls();
      updateStats();
      setStatus('Saved draft loaded from this device.');
    } else if (action === 'delete-draft') {
      const ok = storageRemove(WORD_COUNTER_DRAFT_KEY);
      updateDraftButtons();
      setStatus(ok ? 'Saved draft deleted from this browser. Your current text was not changed.' : 'Could not access browser storage.', !ok);
    }
  });

  // Initial paint
  syncSpeedControls();
  updateStats();

  return {
    getState: () => ({ ...state }),
    setText,
    applyGoal,
    updateStats,
  };
}
