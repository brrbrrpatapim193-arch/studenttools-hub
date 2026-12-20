import {
  calculateGPA,
  createDefaultCustomScale,
  formatCredits,
  formatGpa,
  formatQualityPoints,
  getGradeOptions,
  getScaleGrades,
  GPA_EXAMPLE,
  GRADE_SCALES,
  toNumber,
} from './logic.js';
import { icon } from '../../utilities/icons.js';
import { escapeHtml } from '../../utilities/dom.js';
import { storageGet, storageRemove, storageSet } from '../../utilities/storage.js';

export const GPA_STORAGE_KEY = 'studenttools-hub:gpa-calculator:v1';

const EXCLUDED_PREFIX = '__excluded__:';
let courseSeq = 0;

function nextCourseId() {
  courseSeq += 1;
  return `course-${courseSeq}`;
}

function createCourse(overrides = {}) {
  return {
    id: nextCourseId(),
    name: '',
    grade: 'A',
    excludedGrade: false,
    points: 4.0,
    credits: '',
    included: true,
    customPoints: false,
    ...overrides,
  };
}

function getScaleLabel(scaleId) {
  return (GRADE_SCALES[scaleId] || GRADE_SCALES.standard).name;
}

function pointsForGrade(scaleId, customGrades, grade) {
  const found = getScaleGrades(scaleId, customGrades).find((g) => String(g.label).trim() === grade);
  return found ? toNumber(found.points) : 4.0;
}

function excludedLabels() {
  return getGradeOptions('standard').filter((g) => g.excluded).map((g) => g.label);
}

function createInitialState() {
  return {
    mode: 'semester',
    scale: 'standard',
    customGrades: createDefaultCustomScale(),
    courses: [createCourse(), createCourse()],
    previousGpa: '',
    previousCredits: '',
    hasCalculated: false,
    lastResult: null,
  };
}

function formatSavedTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function initGpaCalculator(root = document.querySelector('#gpa-app')) {
  if (!root) return null;
  let state = createInitialState();

  root.innerHTML = `
    <div class="tool-shell" data-gpa-root>
      <div class="tool-shell__bar">
        <span class="tool-shell__id">${icon('calculator')} GPA Calculator</span>
        <span class="tool-shell__privacy">${icon('lock')} Works in your browser · nothing is uploaded</span>
      </div>
      <div class="tool-shell__body">
        <div class="gpa-topbar">
          <div>
            <span class="label" id="gpa-mode-label">GPA type</span>
            <div class="segmented" role="group" aria-labelledby="gpa-mode-label">
              <button type="button" class="segmented__btn" data-mode="semester" aria-pressed="true">Semester GPA</button>
              <button type="button" class="segmented__btn" data-mode="cumulative" aria-pressed="false">Cumulative GPA</button>
            </div>
          </div>
          <div class="field gpa-scale-field">
            <label class="field__label" for="gpa-scale">Grading scale</label>
            <select id="gpa-scale" class="select" data-field="scale">
              <option value="standard">Standard 4.0</option>
              <option value="plusminus">4.0 with plus/minus</option>
              <option value="custom">Custom scale</option>
            </select>
          </div>
        </div>

        <div class="gpa-scale-info" data-scale-info></div>

        <div class="custom-scale-panel" data-custom-panel hidden>
          <div class="custom-scale-panel__head">
            <strong>Custom grading scale</strong>
            <span>Edit labels or point values to match your school's scale.</span>
          </div>
          <div class="custom-scale-grid" data-custom-grid></div>
          <button type="button" class="btn btn--secondary btn--sm" data-action="add-grade">${icon('plus')} Add grade</button>
        </div>

        <div class="gpa-cumulative-panel" data-cumulative-panel hidden>
          <div class="form-grid">
            <div class="field">
              <label class="field__label" for="gpa-prev-gpa">Previous cumulative GPA</label>
              <input id="gpa-prev-gpa" class="input" data-field="previousGpa" type="number" inputmode="decimal" min="0" step="0.01" placeholder="e.g., 3.20" />
            </div>
            <div class="field">
              <label class="field__label" for="gpa-prev-credits">Previous completed credits</label>
              <input id="gpa-prev-credits" class="input" data-field="previousCredits" type="number" inputmode="decimal" min="0" step="0.5" placeholder="e.g., 60" />
            </div>
          </div>
          <p class="field__hint mt-1">Use the same grading scale as your new courses. If you have no previous credits, enter 0.</p>
        </div>

        <div class="course-head" aria-hidden="true">
          <span>Course</span><span>Letter grade</span><span>Credits</span><span>Grade points</span><span>Count</span><span></span>
        </div>
        <div data-courses-region></div>

        <div class="course-actions">
          <div class="course-actions__group">
            <button type="button" class="btn btn--secondary btn--sm" data-action="add-course">${icon('plus')} Add course</button>
            <button type="button" class="btn btn--ghost btn--sm" data-action="example">${icon('sparkles')} Try example</button>
          </div>
          <div class="course-actions__group course-actions__group--end">
            <button type="button" class="btn btn--secondary btn--sm" data-action="save">${icon('save')} Save calculation</button>
            <button type="button" class="btn btn--secondary btn--sm" data-action="load">${icon('folder-open')} Load saved</button>
            <button type="button" class="btn btn--ghost btn--sm" data-action="clear-saved">${icon('trash')} Clear saved</button>
          </div>
        </div>

        <div class="toolbar mt-3">
          <button type="button" class="btn btn--primary" data-action="calculate">${icon('calculator')} Calculate GPA</button>
          <button type="button" class="btn btn--ghost" data-action="reset">${icon('rotate-ccw')} Reset</button>
          <span class="status-text" data-status role="status" aria-live="polite"></span>
        </div>
        <div class="mt-3" data-errors role="alert" aria-live="assertive"></div>
        <div class="gpa-result-area mt-3" data-result-region aria-live="polite"></div>
      </div>
    </div>
  `;

  const q = (selector) => root.querySelector(selector);
  const scaleSelect = q('[data-field="scale"]');
  const scaleInfo = q('[data-scale-info]');
  const customPanel = q('[data-custom-panel]');
  const customGrid = q('[data-custom-grid]');
  const cumulativePanel = q('[data-cumulative-panel]');
  const coursesRegion = q('[data-courses-region]');
  const statusEl = q('[data-status]');
  const errorsEl = q('[data-errors]');
  const resultRegion = q('[data-result-region]');
  const prevGpaInput = q('[data-field="previousGpa"]');
  const prevCreditsInput = q('[data-field="previousCredits"]');

  function setStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.toggle('status-text--error', isError);
  }

  function currentGradeOptions() {
    return getGradeOptions(state.scale, state.customGrades);
  }

  function syncTopControls() {
    root.querySelectorAll('[data-mode]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.mode === state.mode));
    });
    scaleSelect.value = state.scale;
    customPanel.hidden = state.scale !== 'custom';
    cumulativePanel.hidden = state.mode !== 'cumulative';
    prevGpaInput.value = state.previousGpa;
    prevCreditsInput.value = state.previousCredits;
  }

  function renderScaleInfo() {
    const scale = GRADE_SCALES[state.scale] || GRADE_SCALES.standard;
    const grades = getScaleGrades(state.scale, state.customGrades);
    const chips = grades
      .filter((g) => String(g.label || '').trim() !== '')
      .map((g) => `<span class="scale-chip">${escapeHtml(g.label)} <b>${Number.isFinite(toNumber(g.points)) ? toNumber(g.points).toFixed(1) : '—'}</b></span>`)
      .join('');
    scaleInfo.innerHTML = `${icon('info')}<span>${escapeHtml(scale.description)} Grading scales vary by school — confirm yours before relying on a result.</span><span class="scale-legend">${chips}</span>`;
  }

  function renderCustomScale() {
    customGrid.innerHTML = state.customGrades
      .map(
        (grade, index) => `
        <div class="custom-scale-row" data-custom-index="${index}">
          <input class="input" type="text" data-custom-field="label" value="${escapeHtml(grade.label)}" aria-label="Custom grade ${index + 1} label" maxlength="6" />
          <input class="input" type="number" data-custom-field="points" value="${escapeHtml(grade.points)}" aria-label="Custom grade ${index + 1} point value" min="0" max="20" step="0.05" inputmode="decimal" />
          <button type="button" class="icon-btn" data-action="remove-grade" data-index="${index}" aria-label="Remove custom grade ${escapeHtml(grade.label)}" ${state.customGrades.length <= 1 ? 'disabled' : ''}>${icon('trash')}</button>
        </div>`
      )
      .join('');
  }

  function gradeSelectHtml(course) {
    const options = currentGradeOptions();
    const isExcluded = Boolean(course.excludedGrade);
    return options
      .map((option) => {
        const value = option.excluded ? `${EXCLUDED_PREFIX}${option.label}` : option.label;
        const selected = isExcluded ? option.excluded && option.label === course.grade : !option.excluded && option.label === course.grade;
        const text = option.excluded ? `${option.label} — ${option.name}` : `${option.label} — ${Number.isFinite(option.points) ? option.points.toFixed(1) : '—'}`;
        return `<option value="${escapeHtml(value)}" ${selected ? 'selected' : ''}>${escapeHtml(text)}</option>`;
      })
      .join('');
  }

  function courseRowHtml(course, index) {
    const nameLabel = course.name.trim() || `Course ${index + 1}`;
    const disabled = !course.included || course.excludedGrade;
    return `
      <div class="course-row" data-course-id="${course.id}">
        <div class="course-field course-field--name">
          <label class="course-field__label" for="gpa-name-${course.id}">Course</label>
          <input class="input" id="gpa-name-${course.id}" data-field="name" type="text" value="${escapeHtml(course.name)}" placeholder="e.g., Mathematics" aria-label="Course name" autocomplete="off" />
        </div>
        <div class="course-field">
          <label class="course-field__label" for="gpa-grade-${course.id}">Grade</label>
          <select class="select" id="gpa-grade-${course.id}" data-field="grade" aria-label="Letter grade">${gradeSelectHtml(course)}</select>
        </div>
        <div class="course-field">
          <label class="course-field__label" for="gpa-credits-${course.id}">Credits</label>
          <input class="input" id="gpa-credits-${course.id}" data-field="credits" type="number" inputmode="decimal" min="0" step="0.5" value="${escapeHtml(course.credits)}" placeholder="3" aria-label="Credit hours" />
        </div>
        <div class="course-field">
          <label class="course-field__label" for="gpa-points-${course.id}">Grade points</label>
          <input class="input" id="gpa-points-${course.id}" data-field="points" type="number" inputmode="decimal" min="0" max="20" step="0.1" value="${escapeHtml(course.points)}" aria-label="Grade point value" ${disabled ? 'disabled' : ''} />
        </div>
        <div class="course-field">
          <label class="course-include" title="Uncheck to leave this course out of the GPA">
            <input type="checkbox" data-field="included" ${course.included ? 'checked' : ''} ${course.excludedGrade ? 'disabled' : ''} aria-label="Count ${escapeHtml(nameLabel)} in GPA" />
            <span>Count</span>
          </label>
        </div>
        <button type="button" class="icon-btn course-remove" data-action="remove-course" data-course-id="${course.id}" aria-label="Remove ${escapeHtml(nameLabel)}" ${state.courses.length <= 1 ? 'disabled' : ''}>${icon('trash')}</button>
      </div>`;
  }

  function renderCourses() {
    coursesRegion.innerHTML = state.courses.map((course, index) => courseRowHtml(course, index)).join('');
  }

  function renderErrors(result) {
    if (!result || result.ok) {
      errorsEl.innerHTML = '';
      return;
    }
    errorsEl.innerHTML = `<div class="alert alert--danger">${icon('alert-circle')}<div><strong>Please check your entries:</strong><ul>${result.errors
      .map((message) => `<li>${escapeHtml(message)}</li>`)
      .join('')}</ul></div></div>`;
  }

  function placeholderHtml(title, text) {
    return `<div class="tool-panel tool-panel--result"><div class="result-placeholder"><span class="result-placeholder__icon">${icon('chart')}</span><strong>${escapeHtml(title)}</strong><p>${escapeHtml(text)}</p></div></div>`;
  }

  function renderResult() {
    const result = state.lastResult;
    if (!result) {
      resultRegion.innerHTML = placeholderHtml(
        'Your GPA summary will appear here',
        'Add your courses, credit hours, and grades, then select Calculate GPA. Everything stays on this device.'
      );
      return;
    }
    if (!result.ok) {
      resultRegion.innerHTML = placeholderHtml('GPA not calculated yet', 'Fix the highlighted entries above, then select Calculate GPA again.');
      return;
    }

    const modeLabel = state.mode === 'cumulative' ? 'New coursework GPA' : 'Semester GPA';
    const includedCount = result.breakdown.length;
    const breakdownRows = result.breakdown
      .map(
        (course) => `
        <tr>
          <td>${escapeHtml(course.name)}</td>
          <td>${escapeHtml(course.grade || '—')}</td>
          <td class="num">${formatCredits(course.credits)}</td>
          <td class="num">${formatQualityPoints(course.points)}</td>
          <td class="num">${formatQualityPoints(course.qualityPoints)}</td>
        </tr>`
      )
      .join('');

    const excludedText = result.excluded.length
      ? `<div class="alert alert--info">${icon('info')}<div><strong>Excluded from this GPA:</strong> ${result.excluded
          .map((course) => `${escapeHtml(course.name)} (${escapeHtml(course.grade || 'no grade')}, ${course.credits === null ? '—' : formatCredits(course.credits)} credits — ${escapeHtml(course.reason.toLowerCase())})`)
          .join('; ')}.</div></div>`
      : '';

    const warningsText = result.warnings.length
      ? `<div class="alert alert--warning">${icon('alert-triangle')}<div><ul>${result.warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul></div></div>`
      : '';

    let cumulativeHtml = '';
    if (state.mode === 'cumulative' && result.cumulative) {
      const c = result.cumulative;
      const prevWidth = c.previousGpa !== null ? Math.max(4, Math.min(100, (c.previousGpa / result.scaleMax) * 100)) : 0;
      const updatedWidth = Math.max(4, Math.min(100, (c.updatedGpa / result.scaleMax) * 100));
      cumulativeHtml = `
        <div class="cumulative-card">
          <div class="cumulative-card__top">
            <div>
              <span class="result-caption">Updated cumulative GPA</span>
              <div class="cumulative-card__value">${formatGpa(c.updatedGpa)}</div>
            </div>
            <span class="badge badge--teal">${formatCredits(c.totalCredits)} total credits</span>
          </div>
          <div class="compare-bars" aria-hidden="true">
            <div class="compare-bar__row">
              <span>Previous GPA</span>
              <div class="compare-bar__track"><div class="compare-bar__fill" style="width:${prevWidth.toFixed(1)}%"></div></div>
              <span class="compare-bar__value">${c.previousGpa !== null ? formatGpa(c.previousGpa) : '—'}</span>
            </div>
            <div class="compare-bar__row">
              <span>Updated GPA</span>
              <div class="compare-bar__track"><div class="compare-bar__fill compare-bar__fill--new" style="width:${updatedWidth.toFixed(1)}%"></div></div>
              <span class="compare-bar__value">${formatGpa(c.updatedGpa)}</span>
            </div>
          </div>
          <div class="mini-stats">
            <div class="mini-stat"><span>Previous quality points</span><strong>${formatQualityPoints(c.previousQualityPoints)}</strong><small>${c.previousGpa !== null ? `${formatGpa(c.previousGpa)} GPA × ${formatCredits(c.previousCredits)} credits` : 'No previous credits'}</small></div>
            <div class="mini-stat"><span>Combined quality points</span><strong>${formatQualityPoints(c.totalQualityPoints)}</strong><small>÷ ${formatCredits(c.totalCredits)} total credits</small></div>
          </div>
          <p class="fg-assumption">Estimate only: schools often round previous GPAs and may use a different scale or repeat policy. For the closest result, use your unrounded previous GPA and the same scale.</p>
        </div>`;
    }

    resultRegion.innerHTML = `
      <div class="tool-panel tool-panel--result">
        <div class="gpa-result-summary">
          <div class="gpa-result-main">
            <span class="result-caption">${modeLabel}</span>
            <div class="result-value" data-gpa-value>${formatGpa(result.gpa)}</div>
            <div class="gpa-result-main__foot">
              <span class="badge badge--blue">${escapeHtml(getScaleLabel(state.scale))}</span>
              <span>out of ${result.scaleMax.toFixed(2)} · ${includedCount} course${includedCount === 1 ? '' : 's'} included</span>
            </div>
          </div>
          <div class="gpa-result-stats mini-stats">
            <div class="mini-stat"><span>Total credits</span><strong>${formatCredits(result.totalCredits)}</strong><small>Included in GPA</small></div>
            <div class="mini-stat"><span>Total quality points</span><strong>${formatQualityPoints(result.totalQualityPoints)}</strong><small>Grade points × credits</small></div>
            <div class="mini-stat"><span>Courses included</span><strong>${includedCount}</strong><small>${result.excluded.length} excluded</small></div>
            <div class="mini-stat"><span>Scale maximum</span><strong>${result.scaleMax.toFixed(2)}</strong><small>${escapeHtml(getScaleLabel(state.scale))}</small></div>
          </div>
        </div>
        ${cumulativeHtml}
        <div class="result-breakdown">
          <h3>Course breakdown</h3>
          <div class="table-wrap">
            <table class="data-table">
              <caption class="sr-only">GPA course breakdown with credits, grade points, and quality points</caption>
              <thead><tr><th scope="col">Course</th><th scope="col">Grade</th><th scope="col" class="num">Credits</th><th scope="col" class="num">Grade points</th><th scope="col" class="num">Quality points</th></tr></thead>
              <tbody>${breakdownRows}</tbody>
              <tfoot><tr><td colspan="2">Total</td><td class="num">${formatCredits(result.totalCredits)}</td><td class="num">—</td><td class="num">${formatQualityPoints(result.totalQualityPoints)}</td></tr></tfoot>
            </table>
          </div>
        </div>
        <div class="result-notes">${excludedText}${warningsText}</div>
      </div>`;
  }

  function buildPayload() {
    return {
      mode: state.mode,
      scale: state.scale,
      customGrades: state.customGrades.map((grade) => ({ label: grade.label, points: toNumber(grade.points) })),
      courses: state.courses.map((course) => ({
        name: course.name,
        grade: course.grade,
        points: toNumber(course.points),
        credits: course.credits,
        included: course.included && !course.excludedGrade,
      })),
      previousGpa: state.previousGpa,
      previousCredits: state.previousCredits,
    };
  }

  function calculate(announce = true) {
    const result = calculateGPA(buildPayload());
    state.lastResult = result;
    state.hasCalculated = true;
    renderErrors(result);
    renderResult();
    if (announce) {
      if (result.ok) {
        const extra = state.mode === 'cumulative' && result.cumulative ? ` Updated cumulative GPA: ${formatGpa(result.cumulative.updatedGpa)}.` : '';
        setStatus(`GPA calculated: ${formatGpa(result.gpa)}.${extra}`);
      } else {
        setStatus(`Please fix ${result.errors.length} issue${result.errors.length === 1 ? '' : 's'} before calculating.`, true);
      }
    }
    return result;
  }

  function maybeRecalculate() {
    if (state.hasCalculated) {
      const result = calculate(false);
      if (result.ok) {
        statusEl.textContent = 'Result updated.';
        statusEl.classList.remove('status-text--error');
      }
    }
  }

  function findCourse(id) {
    return state.courses.find((course) => course.id === id);
  }

  function resetAll(message = 'Calculator reset.') {
    state = createInitialState();
    syncTopControls();
    renderScaleInfo();
    renderCustomScale();
    renderCourses();
    renderErrors(null);
    renderResult();
    setStatus(message);
  }

  function applyExample() {
    state.mode = 'semester';
    state.scale = 'standard';
    state.customGrades = createDefaultCustomScale();
    state.previousGpa = '';
    state.previousCredits = '';
    state.courses = GPA_EXAMPLE.courses.map((course) => createCourse({ ...course }));
    state.hasCalculated = true;
    syncTopControls();
    renderScaleInfo();
    renderCustomScale();
    renderCourses();
    calculate(false);
    setStatus('Example loaded: Mathematics (A, 3 credits) and English (B, 4 credits) give a GPA of 3.43.');
  }

  function saveCalculation() {
    const payload = {
      version: 1,
      savedAt: new Date().toISOString(),
      mode: state.mode,
      scale: state.scale,
      customGrades: state.customGrades.map((grade) => ({ ...grade })),
      courses: state.courses.map(({ id, ...rest }) => rest),
      previousGpa: state.previousGpa,
      previousCredits: state.previousCredits,
    };
    const ok = storageSet(GPA_STORAGE_KEY, payload);
    setStatus(ok ? `Saved on this device (${formatSavedTime(payload.savedAt)}).` : 'Could not save — browser storage is unavailable or full.', !ok);
  }

  function loadCalculation() {
    const saved = storageGet(GPA_STORAGE_KEY, null);
    if (!saved || typeof saved !== 'object' || !Array.isArray(saved.courses)) {
      setStatus('No saved GPA calculation was found on this device.', true);
      return;
    }
    const customGrades = Array.isArray(saved.customGrades) && saved.customGrades.length
      ? saved.customGrades.map((grade) => ({ label: String(grade.label ?? ''), points: grade.points ?? '' }))
      : createDefaultCustomScale();
    const courses = saved.courses.length
      ? saved.courses.map((course) =>
          createCourse({
            name: String(course.name ?? ''),
            grade: String(course.grade ?? 'A'),
            excludedGrade: Boolean(course.excludedGrade),
            points: course.points ?? '',
            credits: course.credits ?? '',
            included: course.included !== false,
            customPoints: Boolean(course.customPoints),
          })
        )
      : [createCourse(), createCourse()];

    state = {
      mode: saved.mode === 'cumulative' ? 'cumulative' : 'semester',
      scale: ['standard', 'plusminus', 'custom'].includes(saved.scale) ? saved.scale : 'standard',
      customGrades,
      courses,
      previousGpa: saved.previousGpa ?? '',
      previousCredits: saved.previousCredits ?? '',
      hasCalculated: true,
      lastResult: null,
    };
    syncTopControls();
    renderScaleInfo();
    renderCustomScale();
    renderCourses();
    calculate(false);
    const when = formatSavedTime(saved.savedAt);
    setStatus(`Saved calculation loaded${when ? ` (saved ${when})` : ''}.`);
  }

  function clearSaved() {
    const ok = storageRemove(GPA_STORAGE_KEY);
    setStatus(ok ? 'Saved GPA data cleared from this browser.' : 'Could not access browser storage.', !ok);
  }

  // Mode buttons
  root.addEventListener('click', (event) => {
    const modeBtn = event.target.closest('[data-mode]');
    if (modeBtn) {
      state.mode = modeBtn.dataset.mode === 'cumulative' ? 'cumulative' : 'semester';
      syncTopControls();
      maybeRecalculate();
      return;
    }

    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.dataset.action;

    if (action === 'add-course') {
      state.courses.push(createCourse({ points: pointsForGrade(state.scale, state.customGrades, 'A') }));
      renderCourses();
      maybeRecalculate();
      const lastInput = coursesRegion.querySelector('.course-row:last-child [data-field="name"]');
      if (lastInput) lastInput.focus();
      setStatus('Course added.');
    } else if (action === 'remove-course') {
      if (state.courses.length <= 1) return;
      const id = actionBtn.dataset.courseId;
      state.courses = state.courses.filter((course) => course.id !== id);
      renderCourses();
      maybeRecalculate();
      setStatus('Course removed.');
    } else if (action === 'remove-grade') {
      if (state.customGrades.length <= 1) return;
      const index = Number(actionBtn.dataset.index);
      const removed = state.customGrades[index];
      state.customGrades.splice(index, 1);
      const fallback = state.customGrades[0];
      state.courses.forEach((course) => {
        if (!course.excludedGrade && course.grade === removed?.label) {
          course.grade = fallback.label;
          course.points = toNumber(fallback.points);
          course.customPoints = false;
        }
      });
      renderCustomScale();
      renderScaleInfo();
      renderCourses();
      maybeRecalculate();
    } else if (action === 'add-grade') {
      const existing = new Set(state.customGrades.map((grade) => String(grade.label).trim().toLowerCase()));
      const candidates = ['A+', 'B+', 'C+', 'D+', 'A', 'B', 'C', 'D', 'F'];
      let label = candidates.find((candidate) => !existing.has(candidate.toLowerCase()));
      if (!label) {
        let n = state.customGrades.length + 1;
        while (existing.has(`grade ${n}`)) n += 1;
        label = `Grade ${n}`;
      }
      state.customGrades.push({ label, points: 4.0 });
      renderCustomScale();
      renderScaleInfo();
      renderCourses();
      maybeRecalculate();
      const inputs = customGrid.querySelectorAll('[data-custom-field="label"]');
      if (inputs.length) inputs[inputs.length - 1].focus();
    } else if (action === 'calculate') {
      calculate(true);
    } else if (action === 'reset') {
      resetAll();
    } else if (action === 'example') {
      applyExample();
    } else if (action === 'save') {
      saveCalculation();
    } else if (action === 'load') {
      loadCalculation();
    } else if (action === 'clear-saved') {
      clearSaved();
    }
  });

  // Scale select
  scaleSelect.addEventListener('change', () => {
    state.scale = ['standard', 'plusminus', 'custom'].includes(scaleSelect.value) ? scaleSelect.value : 'standard';
    // Re-sync every non-excluded course to the newly chosen scale.
    state.courses.forEach((course) => {
      if (course.excludedGrade) return;
      const options = getScaleGrades(state.scale, state.customGrades);
      let match = options.find((grade) => String(grade.label).trim() === course.grade);
      if (!match) {
        match = options.find((grade) => Number.isFinite(toNumber(grade.points)) && String(grade.label).trim() !== '');
        if (match) course.grade = String(match.label).trim();
      }
      if (match) {
        course.points = toNumber(match.points);
        course.customPoints = false;
      }
    });
    syncTopControls();
    renderScaleInfo();
    renderCustomScale();
    renderCourses();
    maybeRecalculate();
    setStatus(`Grading scale changed to ${getScaleLabel(state.scale)}.`);
  });

  // Course field input/change
  coursesRegion.addEventListener('input', (event) => {
    const row = event.target.closest('[data-course-id]');
    if (!row) return;
    const course = findCourse(row.dataset.courseId);
    if (!course) return;
    const field = event.target.dataset.field;
    if (field === 'name' || field === 'credits') {
      course[field] = event.target.value;
      if (field === 'credits') event.target.removeAttribute('aria-invalid');
    } else if (field === 'points') {
      course.points = event.target.value;
      course.customPoints = true;
    }
    maybeRecalculate();
  });

  coursesRegion.addEventListener('change', (event) => {
    const row = event.target.closest('[data-course-id]');
    if (!row) return;
    const course = findCourse(row.dataset.courseId);
    if (!course) return;
    const field = event.target.dataset.field;
    if (field === 'grade') {
      const value = event.target.value;
      if (value.startsWith(EXCLUDED_PREFIX)) {
        course.grade = value.slice(EXCLUDED_PREFIX.length);
        course.excludedGrade = true;
        course.included = false;
        course.points = '';
        course.customPoints = false;
      } else {
        course.grade = value;
        course.excludedGrade = false;
        course.included = true;
        course.points = pointsForGrade(state.scale, state.customGrades, value);
        course.customPoints = false;
      }
      // Update this row's dependent controls without rebuilding the whole list.
      const pointsInput = row.querySelector('[data-field="points"]');
      const includeInput = row.querySelector('[data-field="included"]');
      if (pointsInput) {
        pointsInput.value = course.points;
        pointsInput.disabled = !course.included || course.excludedGrade;
      }
      if (includeInput) {
        includeInput.checked = course.included;
        includeInput.disabled = course.excludedGrade;
      }
      maybeRecalculate();
    } else if (field === 'included') {
      course.included = event.target.checked;
      const pointsInput = row.querySelector('[data-field="points"]');
      if (pointsInput) pointsInput.disabled = !course.included;
      maybeRecalculate();
    }
  });

  // Custom scale inputs
  customGrid.addEventListener('input', (event) => {
    const row = event.target.closest('[data-custom-index]');
    if (!row) return;
    const index = Number(row.dataset.customIndex);
    const grade = state.customGrades[index];
    if (!grade) return;
    const field = event.target.dataset.customField;
    if (field === 'label') {
      const oldLabel = grade.label;
      grade.label = event.target.value;
      state.courses.forEach((course) => {
        if (!course.excludedGrade && course.grade === oldLabel) course.grade = grade.label;
      });
      renderCourses();
    } else if (field === 'points') {
      grade.points = event.target.value;
      state.courses.forEach((course) => {
        if (!course.excludedGrade && !course.customPoints && course.grade === grade.label) {
          course.points = grade.points;
        }
      });
      // Update matching points inputs in place.
      state.courses.forEach((course) => {
        if (!course.excludedGrade && !course.customPoints && course.grade === grade.label) {
          const input = coursesRegion.querySelector(`[data-course-id="${course.id}"] [data-field="points"]`);
          if (input) input.value = course.points;
        }
      });
    }
    renderScaleInfo();
    maybeRecalculate();
  });

  // Cumulative fields
  prevGpaInput.addEventListener('input', () => {
    state.previousGpa = prevGpaInput.value;
    maybeRecalculate();
  });
  prevCreditsInput.addEventListener('input', () => {
    state.previousCredits = prevCreditsInput.value;
    maybeRecalculate();
  });

  // Initial paint
  syncTopControls();
  renderScaleInfo();
  renderCustomScale();
  renderCourses();
  renderResult();

  return { getState: () => state, calculate, resetAll, applyExample, saveCalculation, loadCalculation };
}
