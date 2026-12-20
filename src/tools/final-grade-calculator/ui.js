import {
  analyzeFinalExam,
  calculateFinalGrade,
  calculatePointsGrade,
  calculateWeightedGrade,
  FINAL_EXAM_EXAMPLE,
  formatPercent,
  formatPoints,
  POINTS_EXAMPLE,
  WEIGHTED_EXAMPLE,
} from './logic.js';
import { icon } from '../../utilities/icons.js';
import { escapeHtml } from '../../utilities/dom.js';

const STATUS_BADGE = {
  achievable: { label: 'Achievable', cls: 'badge--green', color: '' },
  impossible: { label: 'Not achievable', cls: 'badge--danger', color: 'result-value--danger' },
  secured: { label: 'Already secured', cls: 'badge--teal', color: 'result-value--teal' },
};

function statusInfo(status) {
  return STATUS_BADGE[status] || { label: 'Result', cls: 'badge--blue', color: '' };
}

let categorySeq = 0;
function nextCategoryId() {
  categorySeq += 1;
  return `category-${categorySeq}`;
}

function createCategory(overrides = {}) {
  return { id: nextCategoryId(), name: '', weight: '', score: '', ...overrides };
}

function emptyCategory() {
  return [createCategory()];
}

function exampleCategories() {
  return WEIGHTED_EXAMPLE.categories.map((category) => createCategory({ ...category }));
}

function createInitialState() {
  return {
    activeTab: 'final',
    final: {
      currentGrade: String(FINAL_EXAM_EXAMPLE.currentGrade),
      desiredGrade: String(FINAL_EXAM_EXAMPLE.desiredGrade),
      finalWeight: String(FINAL_EXAM_EXAMPLE.finalWeight),
      passThreshold: String(FINAL_EXAM_EXAMPLE.passThreshold),
      hasCalculated: true,
      result: null,
    },
    weighted: {
      target: String(WEIGHTED_EXAMPLE.target),
      categories: exampleCategories(),
      hasCalculated: true,
      result: null,
    },
    points: {
      pointsEarned: String(POINTS_EXAMPLE.pointsEarned),
      pointsPossible: String(POINTS_EXAMPLE.pointsPossible),
      finalPointsPossible: String(POINTS_EXAMPLE.finalPointsPossible),
      target: String(POINTS_EXAMPLE.target),
      hasCalculated: true,
      result: null,
    },
  };
}

function placeholderHtml(title, text, iconName = 'target') {
  return `<div class="result-placeholder"><span class="result-placeholder__icon">${icon(iconName)}</span><strong>${escapeHtml(title)}</strong><p>${escapeHtml(text)}</p></div>`;
}

function errorAlertHtml(errors) {
  return `<div class="alert alert--danger" role="alert">${icon('alert-circle')}<div><strong>Please check your entries:</strong><ul>${errors
    .map((error) => `<li>${escapeHtml(typeof error === 'string' ? error : error.message)}</li>`)
    .join('')}</ul></div></div>`;
}

function gaugeHtml(percent, label, tone = '') {
  if (!Number.isFinite(percent)) return '';
  const width = Math.max(0, Math.min(100, percent));
  return `
    <div class="score-gauge" aria-hidden="true">
      <div class="score-gauge__head"><span>0%</span><span>${escapeHtml(label)}</span><span>100%</span></div>
      <div class="score-gauge__track"><div class="score-gauge__fill ${tone}" style="width:${width.toFixed(1)}%"></div></div>
    </div>`;
}

function comparisonSummary(analysis) {
  if (!analysis || !analysis.ok) return null;
  const info = statusInfo(analysis.status);
  let value;
  if (analysis.special === 'zero-weight') {
    value = analysis.status === 'secured' ? 'Already secured' : 'Not achievable';
  } else if (analysis.status === 'secured') {
    value = 'Already secured';
  } else if (analysis.status === 'impossible') {
    value = formatPercent(analysis.requiredRounded);
  } else {
    value = formatPercent(analysis.requiredRounded);
  }
  return {
    value,
    badge: info.label,
    badgeClass: info.cls,
    sub: analysis.status === 'achievable' ? 'needed on the final exam' : analysis.special === 'zero-weight' ? 'final exam has 0% weight' : analysis.status === 'secured' ? 'even a 0% keeps your target' : 'above the 100% maximum',
  };
}

export function initFinalGradeCalculator(root = document.querySelector('#final-grade-app')) {
  if (!root) return null;
  let state = createInitialState();

  root.innerHTML = `
    <div class="tool-shell">
      <div class="tool-shell__bar">
        <span class="tool-shell__id">${icon('target')} Final Grade Calculator</span>
        <span class="tool-shell__privacy">${icon('lock')} Works in your browser · nothing is uploaded</span>
      </div>
      <div class="tool-shell__body">
        <div class="fg-tabs segmented" role="tablist" aria-label="Final grade calculators">
          <button type="button" class="segmented__btn" role="tab" id="fg-tab-final" aria-controls="fg-panel-final" aria-selected="true" data-tab="final">${icon('target')} Final exam grade</button>
          <button type="button" class="segmented__btn" role="tab" id="fg-tab-weighted" aria-controls="fg-panel-weighted" aria-selected="false" tabindex="-1" data-tab="weighted">${icon('layers')} Weighted assignments</button>
          <button type="button" class="segmented__btn" role="tab" id="fg-tab-points" aria-controls="fg-panel-points" aria-selected="false" tabindex="-1" data-tab="points">${icon('calculator')} Points-based</button>
        </div>

        <!-- Final exam panel -->
        <section id="fg-panel-final" role="tabpanel" aria-labelledby="fg-tab-final" data-panel="final">
          <div class="tool-grid-2">
            <form class="tool-panel" data-form="final" novalidate>
              <div class="panel-heading"><h2>What grade do you need on the final?</h2></div>
              <p class="panel-subtitle">Enter your grade so far, the final exam weight, and the overall grade you want.</p>
              <div class="form-grid">
                <div class="field">
                  <label class="field__label" for="fg-current">Current grade (%)</label>
                  <input class="input" id="fg-current" data-fg="currentGrade" type="number" inputmode="decimal" min="0" max="100" step="0.01" placeholder="e.g., 80" />
                  <span class="field__hint">Your average on all work completed so far.</span>
                </div>
                <div class="field">
                  <label class="field__label" for="fg-desired">Desired overall grade (%)</label>
                  <input class="input" id="fg-desired" data-fg="desiredGrade" type="number" inputmode="decimal" min="0" max="100" step="0.01" placeholder="e.g., 85" />
                  <span class="field__hint">The final course grade you are aiming for.</span>
                </div>
                <div class="field">
                  <label class="field__label" for="fg-weight">Final exam weight (%)</label>
                  <input class="input" id="fg-weight" data-fg="finalWeight" type="number" inputmode="decimal" min="0" max="100" step="0.01" placeholder="e.g., 30" />
                  <span class="field__hint">How much the final counts toward the course grade.</span>
                </div>
                <div class="field">
                  <label class="field__label" for="fg-pass">Passing threshold (%) <span class="optional">optional</span></label>
                  <input class="input" id="fg-pass" data-fg="passThreshold" type="number" inputmode="decimal" min="0" max="100" step="0.01" placeholder="e.g., 60" />
                  <span class="field__hint">Used to compare what you need just to pass.</span>
                </div>
              </div>
              <div class="fg-form-actions">
                <button type="submit" class="btn btn--primary">${icon('calculator')} Calculate final grade</button>
                <button type="button" class="btn btn--secondary" data-action="example-final">${icon('sparkles')} Try example</button>
                <button type="button" class="btn btn--ghost" data-action="reset-final">${icon('rotate-ccw')} Reset</button>
              </div>
              <p class="status-text mt-2" data-status="final" role="status" aria-live="polite"></p>
            </form>
            <div class="tool-panel tool-panel--result" data-result="final" aria-live="polite"></div>
          </div>
        </section>

        <!-- Weighted assignments panel -->
        <section id="fg-panel-weighted" role="tabpanel" aria-labelledby="fg-tab-weighted" data-panel="weighted" hidden>
          <div class="tool-grid-2">
            <form class="tool-panel" data-form="weighted" novalidate>
              <div class="panel-heading"><h2>Weighted assignment calculator</h2></div>
              <p class="panel-subtitle">Add each category, its weight, and its score. Leave a score blank if that work is not graded yet.</p>
              <div class="field mb-3" style="max-width:240px">
                <label class="field__label" for="fg-target-weighted">Target overall grade (%) <span class="optional">optional</span></label>
                <input class="input" id="fg-target-weighted" data-fg="weightedTarget" type="number" inputmode="decimal" min="0" max="100" step="0.01" placeholder="e.g., 85" />
              </div>
              <div data-categories-region></div>
              <div class="mt-2">
                <button type="button" class="btn btn--secondary btn--sm" data-action="add-category">${icon('plus')} Add category</button>
              </div>
              <div class="fg-form-actions">
                <button type="submit" class="btn btn--primary">${icon('calculator')} Calculate weighted grade</button>
                <button type="button" class="btn btn--secondary" data-action="example-weighted">${icon('sparkles')} Try example</button>
                <button type="button" class="btn btn--ghost" data-action="reset-weighted">${icon('rotate-ccw')} Reset</button>
              </div>
              <p class="status-text mt-2" data-status="weighted" role="status" aria-live="polite"></p>
            </form>
            <div class="tool-panel tool-panel--result" data-result="weighted" aria-live="polite"></div>
          </div>
        </section>

        <!-- Points-based panel -->
        <section id="fg-panel-points" role="tabpanel" aria-labelledby="fg-tab-points" data-panel="points" hidden>
          <div class="tool-grid-2">
            <form class="tool-panel" data-form="points" novalidate>
              <div class="panel-heading"><h2>Points-based grade calculator</h2></div>
              <p class="panel-subtitle">Use this when your course is graded on total points instead of percentages.</p>
              <div class="form-grid">
                <div class="field">
                  <label class="field__label" for="fg-points-earned">Points earned so far</label>
                  <input class="input" id="fg-points-earned" data-fg="pointsEarned" type="number" inputmode="decimal" min="0" step="0.01" placeholder="e.g., 680" />
                </div>
                <div class="field">
                  <label class="field__label" for="fg-points-possible">Points possible so far</label>
                  <input class="input" id="fg-points-possible" data-fg="pointsPossible" type="number" inputmode="decimal" min="0" step="0.01" placeholder="e.g., 800" />
                </div>
                <div class="field">
                  <label class="field__label" for="fg-final-points">Final exam points possible</label>
                  <input class="input" id="fg-final-points" data-fg="finalPointsPossible" type="number" inputmode="decimal" min="0" step="0.01" placeholder="e.g., 200" />
                </div>
                <div class="field">
                  <label class="field__label" for="fg-points-target">Desired overall grade (%)</label>
                  <input class="input" id="fg-points-target" data-fg="pointsTarget" type="number" inputmode="decimal" min="0" max="100" step="0.01" placeholder="e.g., 85" />
                </div>
              </div>
              <div class="fg-form-actions">
                <button type="submit" class="btn btn--primary">${icon('calculator')} Calculate points needed</button>
                <button type="button" class="btn btn--secondary" data-action="example-points">${icon('sparkles')} Try example</button>
                <button type="button" class="btn btn--ghost" data-action="reset-points">${icon('rotate-ccw')} Reset</button>
              </div>
              <p class="status-text mt-2" data-status="points" role="status" aria-live="polite"></p>
            </form>
            <div class="tool-panel tool-panel--result" data-result="points" aria-live="polite"></div>
          </div>
        </section>
      </div>
    </div>
  `;

  const q = (selector) => root.querySelector(selector);
  const panels = Array.from(root.querySelectorAll('[data-panel]'));
  const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
  const categoriesRegion = q('[data-categories-region]');

  function setStatus(tab, message, isError = false) {
    const el = q(`[data-status="${tab}"]`);
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('status-text--error', isError);
  }

  /* ---------------- Final exam ---------------- */

  function renderFinalResult() {
    const container = q('[data-result="final"]');
    const r = state.final.result;
    if (!r) {
      container.innerHTML = placeholderHtml('Your final exam target will appear here', 'Enter your current grade, target grade, and final exam weight, then calculate.', 'target');
      return;
    }
    if (!r.ok) {
      container.innerHTML = errorAlertHtml(r.errors) + placeholderHtml('Result unavailable', 'Fix the entries on the left to calculate the score you need.', 'target');
      return;
    }
    const target = r.target;
    const info = statusInfo(target.status);
    let valueText;
    let valueClass = '';
    let caption = 'Final exam score needed';
    if (target.special === 'zero-weight') {
      caption = 'Final exam weight is 0%';
      valueText = target.status === 'secured' ? 'Secured' : 'Not possible';
      valueClass = target.status === 'secured' ? 'fg-score--teal' : 'fg-score--danger';
    } else if (target.status === 'secured') {
      caption = 'Target status';
      valueText = 'Secured';
      valueClass = 'fg-score--teal';
    } else if (target.status === 'impossible') {
      caption = 'Score needed (above 100%)';
      valueText = formatPercent(target.requiredRounded);
      valueClass = 'fg-score--danger';
    } else {
      caption = 'Final exam score needed';
      valueText = formatPercent(target.requiredRounded);
      valueClass = target.special === 'full-weight' ? 'fg-score--indigo' : '';
    }

    const gaugeTone = target.status === 'secured' ? 'score-gauge__fill--teal' : target.status === 'impossible' ? 'score-gauge__fill--danger' : '';
    const gauge =
      target.required !== null
        ? gaugeHtml(target.requiredRounded, `Needed: ${formatPercent(target.requiredRounded)}`, gaugeTone)
        : '';

    const targetSummary = comparisonSummary(target);
    const passSummary = comparisonSummary(r.pass);
    const compareCards = `
      <div class="fg-compare">
        <div class="compare-card">
          <div class="compare-card__head"><span>Your target</span><span class="badge ${targetSummary.badgeClass}">${escapeHtml(targetSummary.badge)}</span></div>
          <strong>${escapeHtml(targetSummary.value)}</strong>
          <p>${escapeHtml(targetSummary.sub)}${target.desiredGrade !== null ? ` · target ${formatPercent(target.desiredGrade)}` : ''}</p>
        </div>
        ${
          passSummary && r.pass
            ? `<div class="compare-card">
                <div class="compare-card__head"><span>Pass threshold</span><span class="badge ${passSummary.badgeClass}">${escapeHtml(passSummary.badge)}</span></div>
                <strong>${escapeHtml(passSummary.value)}</strong>
                <p>${escapeHtml(passSummary.sub)}${r.pass.desiredGrade !== null ? ` · passing at ${formatPercent(r.pass.desiredGrade)}` : ''}</p>
              </div>`
            : ''
        }
      </div>`;

    container.innerHTML = `
      <div class="fg-result-main">
        <span class="result-caption">${caption}</span>
        <div class="fg-score-row">
          <p class="fg-score ${valueClass}">${escapeHtml(valueText)}</p>
          <span class="badge ${info.cls}">${escapeHtml(info.label)}</span>
        </div>
        <p class="fg-message">${escapeHtml(target.message)}</p>
        ${gauge}
        <div class="mini-stats mini-stats--2">
          <div class="mini-stat"><span>Best possible overall grade</span><strong>${formatPercent(target.highestPossible)}</strong><small>If you score 100% on the final</small></div>
          <div class="mini-stat"><span>Lowest possible overall grade</span><strong>${formatPercent(target.lowestPossible)}</strong><small>If you score 0% on the final</small></div>
        </div>
        ${compareCards}
        <p class="fg-assumption">${escapeHtml(target.assumption)}</p>
      </div>`;
  }

  function calculateFinal(announce = false) {
    const f = state.final;
    const result = calculateFinalGrade({
      currentGrade: f.currentGrade,
      desiredGrade: f.desiredGrade,
      finalWeight: f.finalWeight,
      passThreshold: f.passThreshold,
    });
    f.result = result;
    f.hasCalculated = true;
    renderFinalResult();
    if (announce) {
      if (result.ok) {
        const t = result.target;
        const msg = t.status === 'achievable' ? `You need ${formatPercent(t.requiredRounded)} on the final.` : t.message;
        setStatus('final', msg);
      } else {
        setStatus('final', `Please fix ${result.errors.length} issue${result.errors.length === 1 ? '' : 's'}.`, true);
      }
    }
    return result;
  }

  function syncFinalInputs() {
    const map = { currentGrade: 'currentGrade', desiredGrade: 'desiredGrade', finalWeight: 'finalWeight', passThreshold: 'passThreshold' };
    Object.entries(map).forEach(([key, stateKey]) => {
      const input = q(`[data-fg="${key}"]`);
      if (input) input.value = state.final[stateKey];
    });
  }

  /* ---------------- Weighted assignments ---------------- */

  function categoryRowHtml(category) {
    return `
      <div class="category-row" data-category-id="${category.id}">
        <div class="field category-row__name">
          <label class="field__label" for="cat-name-${category.id}">Category</label>
          <input class="input" id="cat-name-${category.id}" data-cat-field="name" type="text" value="${escapeHtml(category.name)}" placeholder="e.g., Homework" autocomplete="off" />
        </div>
        <div class="field">
          <label class="field__label" for="cat-weight-${category.id}">Weight (%)</label>
          <input class="input" id="cat-weight-${category.id}" data-cat-field="weight" type="number" inputmode="decimal" min="0" max="100" step="0.01" value="${escapeHtml(category.weight)}" placeholder="20" />
        </div>
        <div class="field">
          <label class="field__label" for="cat-score-${category.id}">Score (%)</label>
          <input class="input" id="cat-score-${category.id}" data-cat-field="score" type="number" inputmode="decimal" min="0" max="100" step="0.01" value="${escapeHtml(category.score)}" placeholder="blank if ungraded" />
        </div>
        <button type="button" class="icon-btn icon-btn--danger" data-action="remove-category" data-category-id="${category.id}" aria-label="Remove category ${escapeHtml(category.name || 'unnamed')}" ${state.weighted.categories.length <= 1 ? 'disabled' : ''}>${icon('trash')}</button>
      </div>`;
  }

  function renderCategories() {
    categoriesRegion.innerHTML = state.weighted.categories.map(categoryRowHtml).join('');
  }

  function renderWeightedResult() {
    const container = q('[data-result="weighted"]');
    const r = state.weighted.result;
    if (!r) {
      container.innerHTML = placeholderHtml('Your weighted grade will appear here', 'Add categories with weights that total 100%. Scores can be left blank for work that is not graded yet.', 'layers');
      return;
    }
    if (!r.ok) {
      container.innerHTML = errorAlertHtml(r.errors) + placeholderHtml('Result unavailable', 'Fix the category entries on the left to continue.', 'layers');
      return;
    }

    const stats = `
      <div class="mini-stats">
        <div class="mini-stat"><span>Points earned so far</span><strong>${formatPoints(r.earnedPointsRounded)} / 100</strong><small>Weighted course points</small></div>
        <div class="mini-stat"><span>Graded weight</span><strong>${formatPercent(r.gradedWeight, 2).replace('.00', '')}</strong><small>Categories with scores</small></div>
        <div class="mini-stat"><span>Remaining weight</span><strong>${formatPercent(r.remainingWeight, 2).replace('.00', '')}</strong><small>Not graded yet</small></div>
        <div class="mini-stat"><span>Total category weight</span><strong>${formatPercent(r.totalWeight, 2).replace('.00', '')}</strong><small>${r.weightsValid ? 'Adds up to 100%' : 'Should equal 100%'}</small></div>
      </div>`;

    const weightWarning = !r.weightsValid
      ? `<div class="alert alert--warning mt-3">${icon('alert-triangle')}<div><strong>Weights do not total 100%.</strong> ${escapeHtml(r.warnings[0] || '')} Your current points are shown, but the target comparison is paused until the weights add up to 100%.</div></div>`
      : '';

    const currentValue = r.completedAverageRounded !== null ? `${formatPoints(r.completedAverageRounded)}%` : '—';
    const targetBlock =
      r.weightsValid && r.target
        ? (() => {
            const info = statusInfo(r.target.status);
            let targetValue;
            if (r.target.status === 'secured') targetValue = r.target.requiredOnRemainingRounded === null ? 'Met' : 'Already secured';
            else if (r.target.status === 'impossible') targetValue = r.target.requiredOnRemainingRounded === null ? 'Not met' : `${formatPoints(r.target.requiredOnRemainingRounded)}%`;
            else if (r.target.requiredOnRemainingRounded !== null) targetValue = `${formatPoints(r.target.requiredOnRemainingRounded)}%`;
            else targetValue = '—';
            return `
              <div class="cumulative-card">
                <div class="cumulative-card__top">
                  <div>
                    <span class="result-caption">Needed on remaining work${r.target.target !== null ? ` to reach ${formatPercent(r.target.target)}` : ''}</span>
                    <div class="cumulative-card__value" style="color:${r.target.status === 'impossible' ? 'var(--danger-text)' : r.target.status === 'secured' ? 'var(--accent-text)' : 'var(--primary-text)'}">${escapeHtml(targetValue)}</div>
                  </div>
                  ${info.label !== 'Result' ? `<span class="badge ${info.cls}">${escapeHtml(info.label)}</span>` : ''}
                </div>
                <p class="fg-message">${escapeHtml(r.target.message)}</p>
                <p class="fg-assumption">Incomplete grading: only categories with scores count toward your current average. Categories with a blank score are treated as remaining work worth ${formatPercent(r.remainingWeight, 2).replace('.00', '')} of the course.</p>
              </div>`;
          })()
        : '';

    container.innerHTML = `
      <div class="weighted-result-head">
        <div>
          <span class="result-caption">Current grade on graded work</span>
          <div class="result-value">${escapeHtml(currentValue)}</div>
        </div>
        <span class="badge ${r.weightsValid ? 'badge--green' : 'badge--amber'}">${r.weightsValid ? 'Weights total 100%' : 'Check weights'}</span>
      </div>
      ${stats}
      ${weightWarning}
      ${targetBlock}
      ${!targetBlock && r.weightsValid && r.target === null ? '<p class="fg-assumption">Enter a target overall grade to see what you need on the remaining work.</p>' : ''}
    `;
  }

  function calculateWeighted(announce = false) {
    const w = state.weighted;
    const result = calculateWeightedGrade({
      target: w.target,
      categories: w.categories.map((category) => ({ name: category.name, weight: category.weight, score: category.score })),
    });
    w.result = result;
    w.hasCalculated = true;
    renderWeightedResult();
    if (announce) {
      if (result.ok) {
        const base = result.completedAverageRounded !== null ? `Current grade on graded work: ${formatPoints(result.completedAverageRounded)}%.` : 'No graded categories yet.';
        const extra = result.target && result.target.requiredOnRemainingRounded !== null ? ` You need ${formatPoints(result.target.requiredOnRemainingRounded)}% on remaining work.` : '';
        setStatus('weighted', `${base}${extra}`);
      } else {
        setStatus('weighted', `Please fix ${result.errors.length} issue${result.errors.length === 1 ? '' : 's'}.`, true);
      }
    }
    return result;
  }

  function syncWeightedInputs() {
    const targetInput = q('[data-fg="weightedTarget"]');
    if (targetInput) targetInput.value = state.weighted.target;
  }

  /* ---------------- Points-based ---------------- */

  function renderPointsResult() {
    const container = q('[data-result="points"]');
    const r = state.points.result;
    if (!r) {
      container.innerHTML = placeholderHtml('Your points target will appear here', 'Enter the points you have earned, the points possible so far, and what the final is worth.', 'calculator');
      return;
    }
    if (!r.ok) {
      container.innerHTML = errorAlertHtml(r.errors) + placeholderHtml('Result unavailable', 'Fix the entries on the left to calculate the points you need.', 'calculator');
      return;
    }
    const info = statusInfo(r.status);
    let valueText = `${formatPoints(r.requiredPointsRounded)} pts`;
    let valueClass = '';
    let caption = 'Points needed on the final';
    if (r.status === 'secured') {
      valueText = 'Secured';
      valueClass = 'fg-score--teal';
      caption = 'Target status';
    } else if (r.status === 'impossible') {
      valueClass = 'fg-score--danger';
      caption = 'Points needed (not achievable)';
    }
    const tone = r.status === 'secured' ? 'score-gauge__fill--teal' : r.status === 'impossible' ? 'score-gauge__fill--danger' : '';
    const gauge = r.status === 'secured' ? '' : gaugeHtml(r.requiredPercentRounded, `Needed: ${formatPercent(r.requiredPercentRounded)}`);

    container.innerHTML = `
      <div class="fg-result-main">
        <span class="result-caption">${caption}</span>
        <div class="fg-score-row">
          <p class="fg-score ${valueClass}">${escapeHtml(valueText)}</p>
          <span class="badge ${info.cls}">${escapeHtml(info.label)}</span>
        </div>
        <p class="fg-message">${escapeHtml(r.message)}</p>
        ${gauge}
        <div class="mini-stats">
          <div class="mini-stat"><span>Current grade</span><strong>${formatPoints(r.currentGradeRounded)}%</strong><small>${formatPoints(r.pointsEarned)} of ${formatPoints(r.pointsPossible)} points</small></div>
          <div class="mini-stat"><span>Final exam weight</span><strong>${formatPercent(r.finalWeight, 2).replace('.00', '')}</strong><small>${formatPoints(r.finalPointsPossible)} of ${formatPoints(r.totalPointsPossible)} points</small></div>
          <div class="mini-stat"><span>Best possible overall</span><strong>${formatPercent(r.highestPossible)}</strong><small>If you earn all final points</small></div>
          <div class="mini-stat"><span>Lowest possible overall</span><strong>${formatPercent(r.lowestPossible)}</strong><small>If you earn 0 final points</small></div>
        </div>
        <p class="fg-assumption">${escapeHtml(r.assumption)}</p>
      </div>`;
  }

  function calculatePoints(announce = false) {
    const p = state.points;
    const result = calculatePointsGrade({
      pointsEarned: p.pointsEarned,
      pointsPossible: p.pointsPossible,
      finalPointsPossible: p.finalPointsPossible,
      target: p.target,
    });
    p.result = result;
    p.hasCalculated = true;
    renderPointsResult();
    if (announce) {
      if (result.ok) {
        setStatus('points', result.status === 'achievable' ? `You need ${formatPoints(result.requiredPointsRounded)} of ${formatPoints(result.finalPointsPossible)} points on the final (${formatPercent(result.requiredPercentRounded)}).` : result.message);
      } else {
        setStatus('points', `Please fix ${result.errors.length} issue${result.errors.length === 1 ? '' : 's'}.`, true);
      }
    }
    return result;
  }

  function syncPointsInputs() {
    const map = { pointsEarned: 'pointsEarned', pointsPossible: 'pointsPossible', finalPointsPossible: 'finalPointsPossible', pointsTarget: 'target' };
    Object.entries(map).forEach(([key, stateKey]) => {
      const input = q(`[data-fg="${key}"]`);
      if (input) input.value = state.points[stateKey];
    });
  }

  /* ---------------- Tabs ---------------- */

  function activateTab(tabName, focusTab = false) {
    state.activeTab = ['final', 'weighted', 'points'].includes(tabName) ? tabName : 'final';
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === state.activeTab;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== state.activeTab;
    });
  }

  root.querySelector('[role="tablist"]').addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const order = ['final', 'weighted', 'points'];
    const current = order.indexOf(state.activeTab);
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % order.length;
    if (event.key === 'ArrowLeft') next = (current - 1 + order.length) % order.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = order.length - 1;
    activateTab(order[next], true);
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.tab));
  });

  /* ---------------- Events ---------------- */

  root.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-form]');
    if (!form) return;
    event.preventDefault();
    const formName = form.dataset.form;
    if (formName === 'final') calculateFinal(true);
    else if (formName === 'weighted') calculateWeighted(true);
    else if (formName === 'points') calculatePoints(true);
  });

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;

    if (action === 'example-final') {
      state.final = { ...FINAL_EXAM_EXAMPLE, currentGrade: String(FINAL_EXAM_EXAMPLE.currentGrade), desiredGrade: String(FINAL_EXAM_EXAMPLE.desiredGrade), finalWeight: String(FINAL_EXAM_EXAMPLE.finalWeight), passThreshold: String(FINAL_EXAM_EXAMPLE.passThreshold), hasCalculated: true, result: null };
      syncFinalInputs();
      calculateFinal(true);
    } else if (action === 'reset-final') {
      state.final = { currentGrade: '', desiredGrade: '', finalWeight: '', passThreshold: '60', hasCalculated: false, result: null };
      syncFinalInputs();
      renderFinalResult();
      setStatus('final', 'Calculator reset.');
    } else if (action === 'add-category') {
      state.weighted.categories.push(createCategory());
      renderCategories();
      const inputs = categoriesRegion.querySelectorAll('[data-cat-field="name"]');
      if (inputs.length) inputs[inputs.length - 1].focus();
      setStatus('weighted', 'Category added. Enter its weight and score.');
    } else if (action === 'remove-category') {
      if (state.weighted.categories.length <= 1) return;
      state.weighted.categories = state.weighted.categories.filter((category) => category.id !== button.dataset.categoryId);
      renderCategories();
      if (state.weighted.hasCalculated) calculateWeighted(false);
      setStatus('weighted', 'Category removed.');
    } else if (action === 'example-weighted') {
      state.weighted = { target: String(WEIGHTED_EXAMPLE.target), categories: exampleCategories(), hasCalculated: true, result: null };
      syncWeightedInputs();
      renderCategories();
      calculateWeighted(true);
    } else if (action === 'reset-weighted') {
      state.weighted = { target: '', categories: emptyCategory(), hasCalculated: false, result: null };
      syncWeightedInputs();
      renderCategories();
      renderWeightedResult();
      setStatus('weighted', 'Calculator reset.');
    } else if (action === 'example-points') {
      state.points = { pointsEarned: String(POINTS_EXAMPLE.pointsEarned), pointsPossible: String(POINTS_EXAMPLE.pointsPossible), finalPointsPossible: String(POINTS_EXAMPLE.finalPointsPossible), target: String(POINTS_EXAMPLE.target), hasCalculated: true, result: null };
      syncPointsInputs();
      calculatePoints(true);
    } else if (action === 'reset-points') {
      state.points = { pointsEarned: '', pointsPossible: '', finalPointsPossible: '', target: '', hasCalculated: false, result: null };
      syncPointsInputs();
      renderPointsResult();
      setStatus('points', 'Calculator reset.');
    }
  });

  // Inputs: final exam
  const finalForm = q('[data-form="final"]');
  finalForm.addEventListener('input', (event) => {
    const key = event.target.dataset.fg;
    if (!key || !(key in state.final)) return;
    state.final[key] = event.target.value;
    if (state.final.hasCalculated) calculateFinal(false);
  });

  // Inputs: weighted
  const weightedForm = q('[data-form="weighted"]');
  weightedForm.addEventListener('input', (event) => {
    if (event.target.dataset.fg === 'weightedTarget') {
      state.weighted.target = event.target.value;
      if (state.weighted.hasCalculated) calculateWeighted(false);
      return;
    }
    const row = event.target.closest('[data-category-id]');
    if (!row) return;
    const category = state.weighted.categories.find((c) => c.id === row.dataset.categoryId);
    if (!category) return;
    const field = event.target.dataset.catField;
    if (field) category[field] = event.target.value;
    if (state.weighted.hasCalculated) calculateWeighted(false);
  });

  // Inputs: points
  const pointsForm = q('[data-form="points"]');
  pointsForm.addEventListener('input', (event) => {
    const key = event.target.dataset.fg;
    const map = { pointsEarned: 'pointsEarned', pointsPossible: 'pointsPossible', finalPointsPossible: 'finalPointsPossible', pointsTarget: 'target' };
    if (!key || !map[key]) return;
    state.points[map[key]] = event.target.value;
    if (state.points.hasCalculated) calculatePoints(false);
  });

  // Initial paint + pre-calculated examples
  syncFinalInputs();
  syncWeightedInputs();
  syncPointsInputs();
  renderCategories();
  calculateFinal(false);
  calculateWeighted(false);
  calculatePoints(false);
  activateTab('final');

  return { getState: () => state, activateTab, calculateFinal, calculateWeighted, calculatePoints };
}
