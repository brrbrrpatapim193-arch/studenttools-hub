import {
  addDays,
  buildICS,
  buildWeeklyGroups,
  createDefaultInputs,
  createExampleInputs,
  DAY_OPTIONS,
  DAY_SHORT,
  DEADLINE_TYPES,
  DIFFICULTY,
  formatDateLong,
  formatDateMedium,
  formatDateShort,
  formatHours,
  formatMinutes,
  formatTime12,
  generateSchedule,
  getProgress,
  getWeekdayIndex,
  groupSessionsByDate,
  minutesToTimeString,
  parseDateKey,
  parseTimeToMinutes,
  PRIORITY,
  sortSessions,
  todayKey,
  validateScheduleInputs,
  validateSessionChange,
} from './logic.js';
import { icon } from '../../utilities/icons.js';
import { escapeHtml } from '../../utilities/dom.js';
import { downloadBlob } from '../../utilities/clipboard.js';
import { storageGet, storageHas, storageRemove, storageSet } from '../../utilities/storage.js';
import { printHtmlSection } from '../../utilities/print.js';

export const STUDY_SCHEDULE_KEY = 'studenttools-hub:study-schedule:v1';

let rowSeq = 0;
function nextRowId() {
  rowSeq += 1;
  return `row-${rowSeq}`;
}

function withRowIds(input) {
  return {
    availability: { ...input.availability, days: [...input.availability.days] },
    subjects: input.subjects.map((subject) => ({ ...subject, id: nextRowId() })),
  };
}

function cloneInput(input) {
  return {
    availability: { ...input.availability, days: [...input.availability.days] },
    subjects: input.subjects.map((subject) => ({ ...subject })),
  };
}

function normalizeSavedInput(raw) {
  const fallback = createDefaultInputs(todayKey());
  if (!raw || typeof raw !== 'object') return fallback;
  const availability = { ...fallback.availability, ...(raw.availability || {}) };
  availability.days = Array.isArray(raw.availability?.days)
    ? raw.availability.days.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
    : fallback.availability.days;
  const subjects = Array.isArray(raw.subjects) && raw.subjects.length
    ? raw.subjects.map((subject) => ({
        id: nextRowId(),
        name: String(subject.name ?? ''),
        deadline: String(subject.deadline ?? ''),
        deadlineType: ['exam', 'assignment', 'other'].includes(subject.deadlineType) ? subject.deadlineType : 'exam',
        difficulty: ['easy', 'medium', 'hard'].includes(subject.difficulty) ? subject.difficulty : 'medium',
        priority: ['low', 'medium', 'high'].includes(subject.priority) ? subject.priority : 'medium',
        estimatedHours: subject.estimatedHours ?? '',
      }))
    : fallback.subjects;
  return { availability, subjects };
}

function subjectColorClass(colorKey) {
  return `subject-${colorKey || 'blue'}`;
}

function typeLabel(deadlineType) {
  return (DEADLINE_TYPES[deadlineType] || DEADLINE_TYPES.other).sessionLabel;
}

function recalcScheduleStats(schedule) {
  if (!schedule || !Array.isArray(schedule.sessions)) return schedule;
  const bySubject = new Map(schedule.subjects.map((subject) => [subject.id, 0]));
  const countBySubject = new Map(schedule.subjects.map((subject) => [subject.id, 0]));
  schedule.sessions.forEach((session) => {
    if (bySubject.has(session.subjectId)) {
      bySubject.set(session.subjectId, bySubject.get(session.subjectId) + session.durationMinutes);
      countBySubject.set(session.subjectId, countBySubject.get(session.subjectId) + 1);
    }
  });
  schedule.subjects = schedule.subjects.map((subject) => {
    const scheduled = bySubject.get(subject.id) || 0;
    return {
      ...subject,
      scheduledMinutes: scheduled,
      sessionCount: countBySubject.get(subject.id) || 0,
      unscheduledMinutes: Math.max(0, subject.estimatedMinutes - scheduled),
    };
  });
  const totalScheduledMinutes = schedule.subjects.reduce((sum, subject) => sum + subject.scheduledMinutes, 0);
  const totalRequestedMinutes = schedule.subjects.reduce((sum, subject) => sum + subject.estimatedMinutes, 0);
  const totalUnscheduledMinutes = Math.max(0, totalRequestedMinutes - totalScheduledMinutes);
  const dayKeys = [...new Set(schedule.sessions.map((session) => session.date))].sort();
  schedule.unscheduled = schedule.subjects
    .filter((subject) => subject.unscheduledMinutes > 0)
    .map((subject) => ({
      subjectId: subject.id,
      subjectName: subject.name,
      deadline: subject.deadline,
      estimatedMinutes: subject.estimatedMinutes,
      scheduledMinutes: subject.scheduledMinutes,
      unscheduledMinutes: subject.unscheduledMinutes,
    }));
  schedule.summary = {
    ...schedule.summary,
    totalRequestedMinutes,
    totalScheduledMinutes,
    totalUnscheduledMinutes,
    requestedHours: Math.round((totalRequestedMinutes / 60) * 100) / 100,
    scheduledHours: Math.round((totalScheduledMinutes / 60) * 100) / 100,
    unscheduledHours: Math.round((totalUnscheduledMinutes / 60) * 100) / 100,
    sessionCount: schedule.sessions.length,
    subjectCount: schedule.subjects.length,
    scheduledDayCount: dayKeys.length,
    endDate: dayKeys.length ? dayKeys[dayKeys.length - 1] : '',
    capacityLimited: totalUnscheduledMinutes > 0,
  };
  return schedule;
}

export function initStudyScheduleGenerator(root = document.querySelector('#study-app')) {
  if (!root) return null;

  const initialInput = withRowIds(createExampleInputs(todayKey()));
  const state = {
    view: 'daily',
    input: initialInput,
    schedule: null,
    hasGenerated: false,
    isExample: true,
    formDirty: false,
    hasManualChanges: false,
    editingSessionId: null,
  };

  root.innerHTML = `
    <div class="tool-shell">
      <div class="tool-shell__bar">
        <span class="tool-shell__id">${icon('calendar-check')} Study Schedule Generator</span>
        <span class="tool-shell__privacy">${icon('lock')} Works in your browser · your schedule stays on this device</span>
      </div>
      <div class="tool-shell__body">
        <form class="study-setup" data-study-form novalidate>
          <div class="study-block">
            <div class="study-block__head">
              <h3>${icon('book-open')} Subjects and deadlines</h3>
              <p>Add each exam or assignment deadline separately. If one course has both an essay and a final, add it twice.</p>
            </div>
            <div data-subjects-region></div>
            <div class="subject-actions">
              <button type="button" class="btn btn--secondary btn--sm" data-action="add-subject">${icon('plus')} Add subject</button>
              <button type="button" class="btn btn--ghost btn--sm" data-action="load-example">${icon('sparkles')} Load sample student</button>
              <button type="button" class="btn btn--ghost btn--sm" data-action="clear-form">${icon('rotate-ccw')} Clear form</button>
            </div>
          </div>

          <div class="study-block" data-avail-region>
            <div class="study-block__head">
              <h3>${icon('clock')} Availability and study preferences</h3>
              <p>All dates and times use your device's local time zone.</p>
            </div>
            <div class="avail-grid">
              <div class="field">
                <label class="field__label" for="study-start-date">Plan start date</label>
                <input class="input" id="study-start-date" data-avail="startDate" data-field="startDate" type="date" />
              </div>
              <div class="field">
                <label class="field__label" for="study-start-time">Study window starts</label>
                <input class="input" id="study-start-time" data-avail="startTime" data-field="startTime" type="time" />
              </div>
              <div class="field">
                <label class="field__label" for="study-hours">Hours per day</label>
                <input class="input" id="study-hours" data-avail="hoursPerDay" data-field="hoursPerDay" type="number" inputmode="decimal" min="0.5" max="16" step="0.5" />
              </div>
              <div class="field">
                <label class="field__label" for="study-session-length">Session length (min)</label>
                <input class="input" id="study-session-length" data-avail="sessionLength" data-field="sessionLength" type="number" inputmode="numeric" min="15" max="180" step="5" />
              </div>
              <div class="field">
                <label class="field__label" for="study-break">Break between sessions (min)</label>
                <input class="input" id="study-break" data-avail="breakMinutes" data-field="breakMinutes" type="number" inputmode="numeric" min="0" max="60" step="5" />
              </div>
              <fieldset class="fieldset avail-days" data-field="days">
                <legend class="fieldset__legend">Available study days</legend>
                <div class="day-checks">
                  ${DAY_OPTIONS.map((day) => `<label class="day-check"><input type="checkbox" data-avail-day="${day.index}" value="${day.index}" aria-label="${day.label}" /><span>${day.short}</span></label>`).join('')}
                </div>
              </fieldset>
            </div>
            <p class="study-window-preview" data-window-preview></p>
          </div>

          <div class="study-form-actions">
            <button type="submit" class="btn btn--primary btn--lg" data-action="generate">${icon('sparkles')} Generate Schedule</button>
            <span class="status-text" data-study-status role="status" aria-live="polite"></span>
          </div>
          <p class="field__hint" data-study-saved-hint hidden></p>
        </form>

        <div class="study-errors" data-study-errors role="alert" aria-live="assertive"></div>
        <section class="study-result" data-study-result aria-live="polite"></section>
      </div>
    </div>

    <dialog class="session-dialog" data-session-dialog aria-labelledby="session-dialog-title">
      <form data-session-form novalidate>
        <div class="session-dialog__head">
          <h3 id="session-dialog-title" data-dialog-title>Edit session</h3>
          <button type="button" class="icon-btn" data-action="close-dialog" aria-label="Close dialog">${icon('close')}</button>
        </div>
        <div class="session-dialog__body">
          <div data-dialog-errors role="alert" aria-live="assertive"></div>
          <div class="field">
            <label class="field__label" for="sd-subject">Subject</label>
            <select class="select" id="sd-subject" data-dialog-field="subjectId"></select>
          </div>
          <div class="form-grid">
            <div class="field">
              <label class="field__label" for="sd-date">Date</label>
              <input class="input" id="sd-date" data-dialog-field="date" type="date" />
            </div>
            <div class="field">
              <label class="field__label" for="sd-start">Start time</label>
              <input class="input" id="sd-start" data-dialog-field="startTime" type="time" />
            </div>
            <div class="field">
              <label class="field__label" for="sd-duration">Duration (minutes)</label>
              <input class="input" id="sd-duration" data-dialog-field="durationMinutes" type="number" inputmode="numeric" min="5" max="480" step="5" />
            </div>
            <div class="field">
              <span class="field__label">Ends at</span>
              <div class="input" data-dialog-end style="display:flex;align-items:center;background:var(--surface-2)">—</div>
            </div>
          </div>
          <p class="field__hint">Manual sessions can sit outside your usual study window, but they cannot overlap another session and must be before the subject's deadline.</p>
        </div>
        <div class="session-dialog__foot">
          <button type="button" class="btn btn--ghost" data-action="close-dialog">Cancel</button>
          <button type="submit" class="btn btn--primary">${icon('save')} Save session</button>
        </div>
      </form>
    </dialog>
  `;

  const q = (selector) => root.querySelector(selector);
  const studyForm = q('[data-study-form]');
  const subjectsRegion = q('[data-subjects-region]');
  const availRegion = q('[data-avail-region]');
  const windowPreview = q('[data-window-preview]');
  const statusEl = q('[data-study-status]');
  const errorsEl = q('[data-study-errors]');
  const resultRegion = q('[data-study-result]');
  const savedHint = q('[data-study-saved-hint]');
  const dialog = q('[data-session-dialog]');
  const dialogForm = q('[data-session-form]');
  const dialogTitle = q('[data-dialog-title]');
  const dialogErrors = q('[data-dialog-errors]');
  const dialogEnd = q('[data-dialog-end]');

  function setStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.toggle('status-text--error', isError);
  }

  function updateSavedHint() {
    const hasSaved = storageHas(STUDY_SCHEDULE_KEY);
    savedHint.hidden = !hasSaved;
    savedHint.textContent = hasSaved ? 'A saved schedule was found on this device. Use Load saved in the plan toolbar to restore it.' : '';
  }

  function availability() {
    return state.input.availability;
  }

  /* ---------------- Setup rendering ---------------- */

  function subjectRowHtml(subject, index) {
    const minDate = addDays(availability().startDate || todayKey(), 1) || '';
    return `
      <div class="subject-row" data-subject-id="${subject.id}">
        <div class="field subject-row__name">
          <label class="field__label" for="subj-name-${subject.id}">Subject</label>
          <input class="input" id="subj-name-${subject.id}" data-subject-field="name" type="text" value="${escapeHtml(subject.name)}" placeholder="e.g., Mathematics" autocomplete="off" />
        </div>
        <div class="field">
          <label class="field__label" for="subj-deadline-${subject.id}">Deadline</label>
          <input class="input" id="subj-deadline-${subject.id}" data-subject-field="deadline" type="date" value="${escapeHtml(subject.deadline)}" min="${minDate}" />
        </div>
        <div class="field">
          <label class="field__label" for="subj-type-${subject.id}">Type</label>
          <select class="select" id="subj-type-${subject.id}" data-subject-field="deadlineType">
            ${Object.entries(DEADLINE_TYPES).map(([value, info]) => `<option value="${value}" ${subject.deadlineType === value ? 'selected' : ''}>${info.label}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="subj-difficulty-${subject.id}">Difficulty</label>
          <select class="select" id="subj-difficulty-${subject.id}" data-subject-field="difficulty">
            ${Object.entries(DIFFICULTY).map(([value, info]) => `<option value="${value}" ${subject.difficulty === value ? 'selected' : ''}>${info.label}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="subj-priority-${subject.id}">Priority</label>
          <select class="select" id="subj-priority-${subject.id}" data-subject-field="priority">
            ${Object.entries(PRIORITY).map(([value, info]) => `<option value="${value}" ${subject.priority === value ? 'selected' : ''}>${info.label}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="subj-hours-${subject.id}">Est. hours</label>
          <input class="input" id="subj-hours-${subject.id}" data-subject-field="estimatedHours" type="number" inputmode="decimal" min="0.5" max="100" step="0.5" value="${escapeHtml(subject.estimatedHours)}" />
        </div>
        <button type="button" class="icon-btn subject-row__remove" data-action="remove-subject" data-subject-id="${subject.id}" aria-label="Remove ${escapeHtml(subject.name || `subject ${index + 1}`)}" ${state.input.subjects.length <= 1 ? 'disabled' : ''}>${icon('trash')}</button>
      </div>`;
  }

  function renderSubjects() {
    subjectsRegion.innerHTML = state.input.subjects.map((subject, index) => subjectRowHtml(subject, index)).join('');
  }

  function syncAvailabilityInputs() {
    const a = availability();
    const map = { startDate: 'startDate', startTime: 'startTime', hoursPerDay: 'hoursPerDay', sessionLength: 'sessionLength', breakMinutes: 'breakMinutes' };
    Object.entries(map).forEach(([key, availKey]) => {
      const input = availRegion.querySelector(`[data-avail="${key}"]`);
      if (input) input.value = a[availKey] ?? '';
    });
    availRegion.querySelectorAll('[data-avail-day]').forEach((checkbox) => {
      checkbox.checked = a.days.includes(Number(checkbox.dataset.availDay));
    });
    updateWindowPreview();
  }

  function updateWindowPreview() {
    const a = availability();
    const days = DAY_OPTIONS.filter((day) => a.days.includes(day.index)).map((day) => day.short);
    const startMinutes = parseTimeToMinutes(a.startTime);
    const hours = Number(a.hoursPerDay);
    const sessionLength = Number(a.sessionLength);
    const breakMinutes = Number(a.breakMinutes);
    if (Number.isNaN(startMinutes) || !Number.isFinite(hours) || hours <= 0 || !Number.isFinite(sessionLength) || sessionLength <= 0) {
      windowPreview.innerHTML = `${icon('info')}<span>Choose a valid start time, hours per day, and session length to preview your daily study window.</span>`;
      return;
    }
    const windowMinutes = Math.round(hours * 60);
    const endMinutes = startMinutes + windowMinutes;
    const breaks = Math.max(0, Number.isFinite(breakMinutes) ? breakMinutes : 0);
    let sessionsFit = 0;
    if (sessionLength <= windowMinutes) sessionsFit = Math.floor((windowMinutes + breaks) / (sessionLength + breaks));
    const endLabel = endMinutes <= 1439 ? formatTime12(endMinutes) : 'after midnight (reduce hours or start earlier)';
    const dayLabel = days.length ? days.join(', ') : 'No days selected';
    windowPreview.innerHTML = `${icon('info')}<span><strong>${escapeHtml(dayLabel)}</strong> · ${escapeHtml(formatTime12(startMinutes))}–${escapeHtml(endLabel)} · up to <strong>${sessionsFit}</strong> session${sessionsFit === 1 ? '' : 's'} per day (${sessionLength} min each, ${breaks} min breaks).</span>`;
  }

  function clearErrors() {
    errorsEl.innerHTML = '';
    root.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
      if (el.closest('[data-study-form]')) el.removeAttribute('aria-invalid');
    });
    subjectsRegion.removeAttribute('aria-invalid');
  }

  function showErrors(errors) {
    clearErrors();
    if (!errors || errors.length === 0) return;
    errorsEl.innerHTML = `<div class="alert alert--danger">${icon('alert-circle')}<div><strong>Please fix these details:</strong><ul>${errors
      .map((error) => `<li>${escapeHtml(error.message)}</li>`)
      .join('')}</ul></div></div>`;
    errors.forEach((error) => {
      const fields = studyForm.querySelectorAll(`[data-field="${error.field}"]`);
      fields.forEach((el) => el.setAttribute('aria-invalid', 'true'));
      const subjectMatch = error.field.match(/^subjects\.(\d+)\.(\w+)$/);
      if (subjectMatch) {
        const row = subjectsRegion.querySelectorAll('.subject-row')[Number(subjectMatch[1])];
        const input = row ? row.querySelector(`[data-subject-field="${subjectMatch[2]}"]`) : null;
        if (input) input.setAttribute('aria-invalid', 'true');
      }
      if (error.field === 'subjects') subjectsRegion.setAttribute('aria-invalid', 'true');
    });
  }

  function renderSetup() {
    renderSubjects();
    syncAvailabilityInputs();
    clearErrors();
    updateSavedHint();
  }

  /* ---------------- Session cards & schedule rendering ---------------- */

  function sessionCardHtml(session, { compact = false } = {}) {
    const startLabel = formatTime12(session.startMinutes);
    const endLabel = formatTime12(session.endMinutes);
    const dateLabel = formatDateMedium(session.date);
    const label = `${session.subjectName} session on ${dateLabel} from ${startLabel} to ${endLabel}`;
    return `
      <article class="session-card ${subjectColorClass(session.colorKey)} ${session.completed ? 'is-completed' : ''} ${compact ? 'session-card--compact' : ''}" data-session-id="${escapeHtml(session.id)}">
        <div class="session-card__top">
          <span class="session-card__time">${escapeHtml(startLabel)} – ${escapeHtml(endLabel)}</span>
          <span class="session-card__duration">${session.durationMinutes} min</span>
        </div>
        <div class="session-card__subject"><span class="session-card__dot"></span>${escapeHtml(session.subjectName)}</div>
        <div class="session-card__meta">${escapeHtml(typeLabel(session.deadlineType))}</div>
        <div class="session-card__actions">
          <label class="session-done">
            <input type="checkbox" data-action="toggle-session" data-session-id="${escapeHtml(session.id)}" ${session.completed ? 'checked' : ''} aria-label="Mark ${escapeHtml(label)} complete" />
            <span>Done</span>
          </label>
          <span class="session-card__btns">
            <button type="button" class="icon-btn icon-btn--xs" data-action="edit-session" data-session-id="${escapeHtml(session.id)}" aria-label="Edit ${escapeHtml(label)}" title="Edit session">${icon('edit')}</button>
            <button type="button" class="icon-btn icon-btn--xs icon-btn--danger" data-action="remove-session" data-session-id="${escapeHtml(session.id)}" aria-label="Remove ${escapeHtml(label)}" title="Remove session">${icon('trash')}</button>
          </span>
        </div>
      </article>`;
  }

  function renderDailyView(schedule) {
    const days = groupSessionsByDate(schedule.sessions);
    return `<div class="daily-view">${days
      .map((day) => {
        const total = day.sessions.reduce((sum, session) => sum + session.durationMinutes, 0);
        const items = day.sessions
          .map((session, index) => {
            const next = day.sessions[index + 1];
            let gapHtml = '';
            if (next) {
              const gap = next.startMinutes - session.endMinutes;
              if (gap > 0) gapHtml = `<div class="session-break">${gap === schedule.summary.breakMinutes ? `${gap} min break` : `${gap} min gap`}</div>`;
            }
            return `${sessionCardHtml(session)}${gapHtml}`;
          })
          .join('');
        return `
          <div class="day-group">
            <div class="day-group__head">
              <h4>${escapeHtml(formatDateLong(day.dateKey))}</h4>
              <span>${day.sessions.length} session${day.sessions.length === 1 ? '' : 's'} · ${escapeHtml(formatMinutes(total))}</span>
            </div>
            <div class="day-sessions">${items}</div>
          </div>`;
      })
      .join('')}</div>`;
  }

  function renderWeeklyView(schedule) {
    const weeks = buildWeeklyGroups(schedule.sessions);
    return `<div class="weekly-view">${weeks
      .map((week) => {
        const weekSessions = week.days.flatMap((day) => day.sessions);
        const total = weekSessions.reduce((sum, session) => sum + session.durationMinutes, 0);
        const cells = week.days
          .map((day) => {
            const date = parseDateKey(day.dateKey);
            const dayNumber = date ? date.getDate() : '';
            const isEmpty = day.sessions.length === 0;
            return `
              <div class="week-day ${isEmpty ? 'week-day--empty' : ''}">
                <div class="week-day__head">${DAY_SHORT[day.weekdayIndex]} <span>${dayNumber}</span></div>
                <div class="week-day__sessions">
                  ${isEmpty ? '<span class="week-day__none">No sessions</span>' : day.sessions.map((session) => sessionCardHtml(session, { compact: true })).join('')}
                </div>
              </div>`;
          })
          .join('');
        return `
          <div class="week-group">
            <div class="week-group__head">
              <h4>Week of ${escapeHtml(formatDateShort(week.weekStart))} – ${escapeHtml(formatDateShort(week.weekEnd))}</h4>
              <span>${weekSessions.length} session${weekSessions.length === 1 ? '' : 's'} · ${escapeHtml(formatMinutes(total))}</span>
            </div>
            <div class="week-grid">${cells}</div>
          </div>`;
      })
      .join('')}</div>`;
  }

  function scheduleEmptyHtml(title, text, iconName = 'calendar') {
    return `<div class="schedule-empty"><span class="schedule-empty__icon">${icon(iconName)}</span><strong>${escapeHtml(title)}</strong><p>${escapeHtml(text)}</p></div>`;
  }

  function renderSchedule() {
    const schedule = state.schedule;
    if (!state.hasGenerated || !schedule || !schedule.ok) {
      resultRegion.innerHTML = scheduleEmptyHtml(
        'Your personalized study plan will appear here',
        'Add your subjects and deadlines, set your available study time, and select Generate Schedule. The sample plan loads automatically so you can explore first.',
        'calendar-check'
      );
      return;
    }

    const summary = schedule.summary;
    const progress = getProgress(schedule.sessions);
    const view = state.view === 'weekly' ? 'weekly' : 'daily';
    const days = summary.days || [];
    const dayNames = DAY_OPTIONS.filter((d) => days.includes(d.index)).map((d) => d.short).join(', ');

    const unscheduledHtml = schedule.unscheduled.length
      ? `<div class="alert alert--warning unscheduled-alert">${icon('alert-triangle')}<div><strong>Some study time could not fit before the deadlines.</strong> Add more available days or hours, lower estimated hours, or move a deadline earlier in your plan.<ul>${schedule.unscheduled
          .map(
            (item) =>
              `<li><strong>${escapeHtml(item.subjectName)}</strong>: ${formatHours(item.unscheduledMinutes)} unscheduled (${formatHours(item.scheduledMinutes)} of ${formatHours(item.estimatedMinutes)} planned before ${escapeHtml(formatDateShort(item.deadline))}).</li>`
          )
          .join('')}</ul></div></div>`
      : '';

    const legendHtml = schedule.subjects.length
      ? `<div class="schedule-legend" aria-label="Subjects in this plan">${schedule.subjects
          .map(
            (subject) =>
              `<span class="legend-chip ${subjectColorClass(subject.colorKey)}" title="${escapeHtml(`${DIFFICULTY[subject.difficulty]?.label || subject.difficulty} difficulty · ${PRIORITY[subject.priority]?.label || subject.priority} priority · due ${formatDateMedium(subject.deadline)}`)}"><span class="legend-chip__dot"></span><strong>${escapeHtml(subject.name)}</strong> ${escapeHtml(formatHours(subject.scheduledMinutes))} of ${escapeHtml(formatHours(subject.estimatedMinutes))}${subject.unscheduledMinutes > 0 ? ` · <span class="badge badge--amber">${escapeHtml(formatHours(subject.unscheduledMinutes))} short</span>` : ''}</span>`
          )
          .join('')}</div>`
      : '';

    const viewHtml = schedule.sessions.length
      ? view === 'weekly'
        ? renderWeeklyView(schedule)
        : renderDailyView(schedule)
      : scheduleEmptyHtml(
          'No study sessions could be scheduled',
          'None of your selected study days fall before your deadlines, or your daily window is too short. Adjust your availability or deadlines, then regenerate.',
          'calendar'
        );

    const dirtyNotice = state.formDirty
      ? `<div class="alert alert--info mb-2">${icon('info')}<div><strong>Your form has changed.</strong> Select Regenerate or Generate Schedule to refresh this plan with your new subjects, hours, or availability.</div></div>`
      : '';

    resultRegion.innerHTML = `
      <div class="schedule-head">
        <div>
          <h3>Your study plan ${state.isExample ? '<span class="badge badge--violet">Sample student</span>' : ''}</h3>
          <p>Plan from ${escapeHtml(formatDateLong(summary.startDate || availability().startDate))} · ${escapeHtml(dayNames || 'no study days')} · ${summary.availableDayCount} available day${summary.availableDayCount === 1 ? '' : 's'} before the last deadline</p>
        </div>
        <div class="schedule-toolbar">
          <div class="segmented" role="group" aria-label="Schedule view">
            <button type="button" class="segmented__btn" data-action="set-view" data-view="daily" aria-pressed="${view === 'daily'}">${icon('list')} Daily</button>
            <button type="button" class="segmented__btn" data-action="set-view" data-view="weekly" aria-pressed="${view === 'weekly'}">${icon('grid')} Weekly</button>
          </div>
          <button type="button" class="btn btn--secondary" data-action="add-session">${icon('plus')} Add session</button>
          <button type="button" class="btn btn--secondary" data-action="regenerate">${icon('refresh')} Regenerate</button>
          <button type="button" class="btn btn--secondary" data-action="print-schedule">${icon('print')} Print</button>
          <button type="button" class="btn btn--primary" data-action="download-ics">${icon('download')} Download .ics</button>
          <button type="button" class="btn btn--secondary" data-action="save-schedule">${icon('save')} Save locally</button>
          <button type="button" class="btn btn--secondary" data-action="load-schedule">${icon('folder-open')} Load saved</button>
          <button type="button" class="btn btn--ghost" data-action="clear-saved-schedule">${icon('trash')} Clear saved</button>
        </div>
      </div>

      ${dirtyNotice}

      <div class="schedule-summary">
        <div class="mini-stat"><span>Scheduled</span><strong>${escapeHtml(formatHours(summary.totalScheduledMinutes))}</strong><small>${summary.sessionCount} session${summary.sessionCount === 1 ? '' : 's'}</small></div>
        <div class="mini-stat"><span>Requested</span><strong>${escapeHtml(formatHours(summary.totalRequestedMinutes))}</strong><small>${summary.subjectCount} subject${summary.subjectCount === 1 ? '' : 's'}</small></div>
        <div class="mini-stat"><span>Unscheduled</span><strong>${escapeHtml(formatHours(summary.totalUnscheduledMinutes))}</strong><small>${summary.capacityLimited ? 'Could not fit before deadlines' : 'Everything fits'}</small></div>
        <div class="mini-stat"><span>Completed</span><strong>${progress.completed} / ${progress.total}</strong><small>${progress.percent}% of sessions</small></div>
      </div>

      <div class="schedule-progress-card">
        <div class="schedule-progress-card__top"><span>Completion progress</span><span>${progress.completed} of ${progress.total} sessions complete · ${progress.percent}%</span></div>
        <div class="schedule-progress-track" role="progressbar" aria-label="Study schedule completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percent}"><div class="schedule-progress-fill" style="width:${progress.percent}%"></div></div>
      </div>

      ${unscheduledHtml}
      ${legendHtml}
      <div class="schedule-body">${viewHtml}</div>
    `;
  }

  /* ---------------- Generation, saving, loading ---------------- */

  function hasProtectedChanges() {
    return Boolean(state.hasManualChanges || state.schedule?.sessions?.some((session) => session.completed));
  }

  function generateFromForm({ confirmReplace = false, announce = true } = {}) {
    const validation = validateScheduleInputs(state.input);
    if (!validation.ok) {
      showErrors(validation.errors);
      setStatus(`Please fix ${validation.errors.length} issue${validation.errors.length === 1 ? '' : 's'} before generating your schedule.`, true);
      return null;
    }
    if (confirmReplace && state.schedule?.sessions?.length && hasProtectedChanges()) {
      const confirmed = typeof window.confirm === 'function' ? window.confirm('Replace the current schedule? Completed checkmarks and manual edits will be cleared.') : true;
      if (!confirmed) return null;
    }
    const schedule = generateSchedule(state.input);
    if (!schedule.ok) {
      showErrors(schedule.errors);
      setStatus(`Please fix ${schedule.errors.length} issue${schedule.errors.length === 1 ? '' : 's'} before generating your schedule.`, true);
      return null;
    }
    clearErrors();
    state.schedule = schedule;
    state.hasGenerated = true;
    state.isExample = false;
    state.formDirty = false;
    state.hasManualChanges = false;
    renderSchedule();
    if (announce) {
      if (schedule.sessions.length === 0) {
        setStatus('No sessions could fit before your deadlines. Check your study days and hours, then try again.', true);
      } else {
        const extra = schedule.summary.capacityLimited ? ` ${formatHours(schedule.summary.totalUnscheduledMinutes)} could not fit before the deadlines — see the notes in your plan.` : ' Everything fits before the deadlines.';
        setStatus(`Schedule generated: ${schedule.sessions.length} sessions across ${schedule.summary.scheduledDayCount} day${schedule.summary.scheduledDayCount === 1 ? '' : 's'} (${formatHours(schedule.summary.totalScheduledMinutes)}).${extra}`);
      }
    }
    return schedule;
  }

  function loadExample() {
    state.input = withRowIds(createExampleInputs(todayKey()));
    state.view = 'daily';
    state.formDirty = false;
    state.hasManualChanges = false;
    state.isExample = true;
    state.editingSessionId = null;
    renderSetup();
    const schedule = generateFromForm({ confirmReplace: false, announce: false });
    if (schedule) {
      state.isExample = true;
      renderSchedule();
      const days = createExampleInputs(todayKey()).subjects.map((s) => s.name);
      setStatus(`Sample student loaded (${days.join(', ')}). Deadlines are counted from today in your local time zone.`);
    }
  }

  function clearForm() {
    if (state.schedule?.sessions?.length) {
      const confirmed = typeof window.confirm === 'function' ? window.confirm('Clear the form and the current schedule?') : true;
      if (!confirmed) return;
    }
    state.input = createDefaultInputs(todayKey());
    state.input.subjects = state.input.subjects.map((subject) => ({ ...subject, id: nextRowId() }));
    state.schedule = null;
    state.hasGenerated = false;
    state.isExample = false;
    state.formDirty = false;
    state.hasManualChanges = false;
    state.editingSessionId = null;
    renderSetup();
    renderSchedule();
    setStatus('Form and schedule cleared.');
  }

  function saveSchedule() {
    if (!state.schedule || !state.hasGenerated) {
      setStatus('Generate a schedule before saving it.', true);
      return;
    }
    const payload = {
      version: 1,
      savedAt: new Date().toISOString(),
      input: cloneInput(state.input),
      schedule: state.schedule,
      view: state.view,
    };
    const ok = storageSet(STUDY_SCHEDULE_KEY, payload);
    updateSavedHint();
    setStatus(ok ? 'Schedule saved on this device. It stays in this browser until you clear it.' : 'Could not save — browser storage is unavailable or full.', !ok);
  }

  function loadSchedule() {
    const saved = storageGet(STUDY_SCHEDULE_KEY, null);
    if (!saved || typeof saved !== 'object' || !saved.schedule || !Array.isArray(saved.schedule.sessions) || !Array.isArray(saved.schedule.subjects)) {
      updateSavedHint();
      setStatus('No saved schedule was found on this device.', true);
      return;
    }
    state.input = normalizeSavedInput(saved.input);
    state.schedule = recalcScheduleStats(saved.schedule);
    state.hasGenerated = true;
    state.isExample = false;
    state.formDirty = false;
    state.hasManualChanges = false;
    state.view = saved.view === 'weekly' ? 'weekly' : 'daily';
    state.editingSessionId = null;
    renderSetup();
    renderSchedule();
    setStatus(`Saved schedule loaded (${state.schedule.sessions.length} session${state.schedule.sessions.length === 1 ? '' : 's'}).`);
  }

  function clearSavedSchedule() {
    const ok = storageRemove(STUDY_SCHEDULE_KEY);
    updateSavedHint();
    setStatus(ok ? 'Saved schedule cleared from this browser. Your current plan was not changed.' : 'Could not access browser storage.', !ok);
  }

  /* ---------------- Session editing dialog ---------------- */

  function openDialog() {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function closeDialog() {
    if (typeof dialog.close === 'function') dialog.close();
    else {
      dialog.removeAttribute('open');
      state.editingSessionId = null;
    }
  }

  function updateDialogEndPreview() {
    const start = parseTimeToMinutes(dialogForm.querySelector('[data-dialog-field="startTime"]').value);
    const duration = Number(dialogForm.querySelector('[data-dialog-field="durationMinutes"]').value);
    if (Number.isNaN(start) || !Number.isFinite(duration) || duration <= 0) {
      dialogEnd.textContent = '—';
      return;
    }
    const end = start + Math.round(duration);
    dialogEnd.textContent = end <= 1439 ? formatTime12(end) : 'After 11:59 PM';
  }

  function openSessionDialog(sessionId = null) {
    if (!state.schedule || !state.schedule.subjects.length) {
      setStatus('Generate a schedule before adding or editing sessions.', true);
      return;
    }
    const subjects = state.schedule.subjects;
    const select = dialogForm.querySelector('[data-dialog-field="subjectId"]');
    select.innerHTML = subjects.map((subject) => `<option value="${escapeHtml(subject.id)}">${escapeHtml(subject.name)}</option>`).join('');

    const editing = sessionId ? state.schedule.sessions.find((session) => session.id === sessionId) : null;
    state.editingSessionId = editing ? editing.id : null;
    dialogTitle.textContent = editing ? 'Edit session' : 'Add session';
    dialogErrors.innerHTML = '';
    dialogForm.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute('aria-invalid'));

    const a = availability();
    let defaults;
    if (editing) {
      defaults = {
        subjectId: editing.subjectId,
        date: editing.date,
        startTime: editing.start,
        durationMinutes: editing.durationMinutes,
      };
    } else {
      const firstSubject = subjects[0];
      const availableDay = (state.schedule.days || []).find((day) => day.dateKey < firstSubject.deadline);
      const startMinutes = parseTimeToMinutes(a.startTime);
      defaults = {
        subjectId: firstSubject.id,
        date: availableDay ? availableDay.dateKey : state.schedule.summary.firstDay || a.startDate || todayKey(),
        startTime: minutesToTimeString(Number.isNaN(startMinutes) ? 17 * 60 : startMinutes),
        durationMinutes: Number.isFinite(Number(a.sessionLength)) ? Number(a.sessionLength) : 45,
      };
    }

    select.value = defaults.subjectId;
    dialogForm.querySelector('[data-dialog-field="date"]').value = defaults.date;
    dialogForm.querySelector('[data-dialog-field="date"]').min = a.startDate || '';
    dialogForm.querySelector('[data-dialog-field="startTime"]').value = defaults.startTime;
    dialogForm.querySelector('[data-dialog-field="durationMinutes"]').value = defaults.durationMinutes;
    updateDialogEndPreview();
    openDialog();
    const dateInput = dialogForm.querySelector('[data-dialog-field="date"]');
    if (dateInput && typeof dateInput.focus === 'function') dateInput.focus();
  }

  function saveDialogSession() {
    const editing = state.editingSessionId ? state.schedule.sessions.find((session) => session.id === state.editingSessionId) : null;
    const candidate = {
      id: editing ? editing.id : undefined,
      subjectId: dialogForm.querySelector('[data-dialog-field="subjectId"]').value,
      date: dialogForm.querySelector('[data-dialog-field="date"]').value,
      startTime: dialogForm.querySelector('[data-dialog-field="startTime"]').value,
      durationMinutes: dialogForm.querySelector('[data-dialog-field="durationMinutes"]').value,
      completed: editing ? Boolean(editing.completed) : false,
    };
    const result = validateSessionChange({
      sessions: state.schedule.sessions,
      candidate,
      subjects: state.schedule.subjects,
      startDate: state.schedule.summary.startDate || availability().startDate,
    });

    dialogForm.querySelectorAll('[data-dialog-field]').forEach((el) => el.removeAttribute('aria-invalid'));
    if (!result.ok) {
      dialogErrors.innerHTML = `<div class="alert alert--danger">${icon('alert-circle')}<div><strong>This session could not be saved:</strong><ul>${result.errors
        .map((error) => `<li>${escapeHtml(error.message)}</li>`)
        .join('')}</ul></div></div>`;
      const firstField = result.errors[0]?.field;
      const target = firstField && firstField !== 'overlap' ? dialogForm.querySelector(`[data-dialog-field="${firstField}"]`) : null;
      if (target) {
        target.setAttribute('aria-invalid', 'true');
        target.focus();
      }
      return;
    }

    let saved = result.session;
    if (editing) {
      state.schedule.sessions = state.schedule.sessions.map((session) => (session.id === editing.id ? saved : session));
    } else {
      if (state.schedule.sessions.some((session) => session.id === saved.id)) saved = { ...saved, id: `${saved.id}-${Date.now()}` };
      state.schedule.sessions.push(saved);
    }
    state.schedule.sessions = sortSessions(state.schedule.sessions);
    recalcScheduleStats(state.schedule);
    state.hasManualChanges = true;
    state.isExample = false;
    state.formDirty = false;
    renderSchedule();
    closeDialog();
    setStatus(editing ? 'Session updated.' : 'Session added to your schedule.');
    const focusTarget = resultRegion.querySelector(`[data-session-id="${saved.id}"] [data-action="edit-session"]`);
    if (focusTarget) focusTarget.focus();
  }

  function removeSession(sessionId) {
    const session = state.schedule?.sessions?.find((item) => item.id === sessionId);
    if (!session) return;
    const confirmed = typeof window.confirm === 'function' ? window.confirm(`Remove the ${session.subjectName} session on ${formatDateMedium(session.date)} from ${formatTime12(session.startMinutes)} to ${formatTime12(session.endMinutes)}?`) : true;
    if (!confirmed) return;
    state.schedule.sessions = state.schedule.sessions.filter((item) => item.id !== sessionId);
    recalcScheduleStats(state.schedule);
    state.hasManualChanges = true;
    state.isExample = false;
    state.formDirty = false;
    renderSchedule();
    setStatus('Session removed. The subject now shows any study time that no longer fits before its deadline.');
  }

  function toggleSession(sessionId, completed) {
    const session = state.schedule?.sessions?.find((item) => item.id === sessionId);
    if (!session) return;
    session.completed = Boolean(completed);
    state.hasManualChanges = true;
    state.isExample = false;
    renderSchedule();
    const progress = getProgress(state.schedule.sessions);
    setStatus(`${session.subjectName} session marked ${session.completed ? 'complete' : 'not complete'}. ${progress.completed} of ${progress.total} sessions complete.`);
    const checkbox = resultRegion.querySelector(`[data-session-id="${sessionId}"] [data-action="toggle-session"]`);
    if (checkbox) checkbox.focus();
  }

  /* ---------------- Export ---------------- */

  function printSchedule() {
    const schedule = state.schedule;
    if (!schedule || schedule.sessions.length === 0) {
      setStatus('There are no sessions to print yet.', true);
      return;
    }
    const days = groupSessionsByDate(schedule.sessions);
    const legend = schedule.subjects.map((subject) => `${subject.name}: ${formatHours(subject.scheduledMinutes)} of ${formatHours(subject.estimatedMinutes)}`).join(' · ');
    const unscheduled = schedule.unscheduled.length
      ? `<p class="print-schedule__legend"><strong>Could not fit:</strong> ${schedule.unscheduled.map((item) => `${escapeHtml(item.subjectName)} (${formatHours(item.unscheduledMinutes)})`).join(', ')}</p>`
      : '';
    const dayHtml = days
      .map((day) => {
        const rows = day.sessions
          .map(
            (session) =>
              `<tr><th scope="row">${escapeHtml(formatTime12(session.startMinutes))}–${escapeHtml(formatTime12(session.endMinutes))}</th><td>${escapeHtml(session.subjectName)}</td><td>${escapeHtml(typeLabel(session.deadlineType))}</td><td>${session.durationMinutes} min</td></tr>`
          )
          .join('');
        return `<section class="print-schedule__day"><h2>${escapeHtml(formatDateLong(day.dateKey))}</h2><table><tbody>${rows}</tbody></table></section>`;
      })
      .join('');
    const html = `<div class="print-schedule"><h1>Study Schedule</h1><p class="print-schedule__meta">Plan from ${escapeHtml(formatDateLong(schedule.summary.startDate))} · ${schedule.summary.sessionCount} sessions · ${escapeHtml(formatHours(schedule.summary.totalScheduledMinutes))} scheduled · Created with StudentTools Hub</p>${dayHtml}<p class="print-schedule__legend">${escapeHtml(legend)}</p>${unscheduled}</div>`;
    const ok = printHtmlSection('print-schedule', html);
    if (ok) setStatus('Opening the print dialog for your study schedule.');
  }

  function downloadICS() {
    const schedule = state.schedule;
    if (!schedule || schedule.sessions.length === 0) {
      setStatus('Add or generate at least one session before downloading a calendar file.', true);
      return;
    }
    downloadBlob('study-schedule.ics', buildICS(schedule), 'text/calendar;charset=utf-8');
    setStatus('Calendar file downloaded. Open study-schedule.ics in your calendar app to import the sessions.');
  }

  /* ---------------- Events ---------------- */

  studyForm.addEventListener('submit', (event) => {
    event.preventDefault();
    generateFromForm({ confirmReplace: true, announce: true });
  });

  function markDirty() {
    state.formDirty = true;
  }

  function handleSubjectEdit(event) {
    const row = event.target.closest('[data-subject-id]');
    if (!row) return;
    const subject = state.input.subjects.find((item) => item.id === row.dataset.subjectId);
    if (!subject) return;
    const field = event.target.dataset.subjectField;
    if (!field) return;
    subject[field] = event.target.value;
    event.target.removeAttribute('aria-invalid');
    markDirty();
    if (state.hasGenerated) renderSchedule();
  }
  subjectsRegion.addEventListener('input', handleSubjectEdit);
  subjectsRegion.addEventListener('change', (event) => {
    if (event.target.dataset.subjectField) handleSubjectEdit(event);
  });

  availRegion.addEventListener('input', (event) => {
    const target = event.target;
    if (target.dataset.avail) {
      availability()[target.dataset.avail] = target.value;
      target.removeAttribute('aria-invalid');
      markDirty();
      if (target.dataset.avail === 'startDate') {
        const minDate = addDays(target.value || todayKey(), 1) || '';
        subjectsRegion.querySelectorAll('[data-subject-field="deadline"]').forEach((input) => {
          input.min = minDate;
        });
      }
    } else if (target.dataset.availDay !== undefined) {
      const day = Number(target.dataset.availDay);
      const days = new Set(availability().days);
      if (target.checked) days.add(day);
      else days.delete(day);
      availability().days = [...days];
      markDirty();
    } else {
      return;
    }
    updateWindowPreview();
    if (state.hasGenerated) renderSchedule();
  });

  availRegion.addEventListener('change', (event) => {
    if (event.target.dataset.availDay !== undefined) {
      availRegion.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  // Avoid double-handling checkbox change: the change listener above dispatches a synthetic
  // input event only for day checkboxes, which already ran through the input handler.
  // (Native checkbox toggles fire both input and change; the extra dispatch is harmless
  // because the set-based update is idempotent.)

  dialogForm.addEventListener('input', (event) => {
    if (event.target.dataset.dialogField === 'startTime' || event.target.dataset.dialogField === 'durationMinutes') {
      updateDialogEndPreview();
    }
  });

  dialogForm.addEventListener('submit', (event) => {
    event.preventDefault();
    saveDialogSession();
  });

  dialog.addEventListener('close', () => {
    state.editingSessionId = null;
  });

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;

    if (action === 'add-subject') {
      const startDate = availability().startDate || todayKey();
      state.input.subjects.push({
        id: nextRowId(),
        name: '',
        deadline: addDays(startDate, 7),
        deadlineType: 'exam',
        difficulty: 'medium',
        priority: 'medium',
        estimatedHours: 3,
      });
      renderSubjects();
      markDirty();
      if (state.hasGenerated) renderSchedule();
      const inputs = subjectsRegion.querySelectorAll('[data-subject-field="name"]');
      if (inputs.length) inputs[inputs.length - 1].focus();
      setStatus('Subject added. Fill in its details, then generate the schedule.');
    } else if (action === 'remove-subject') {
      if (state.input.subjects.length <= 1) return;
      state.input.subjects = state.input.subjects.filter((subject) => subject.id !== button.dataset.subjectId);
      renderSubjects();
      markDirty();
      if (state.hasGenerated) renderSchedule();
      setStatus('Subject removed from the form. Regenerate to refresh the plan.');
    } else if (action === 'load-example') {
      loadExample();
    } else if (action === 'clear-form') {
      clearForm();
    } else if (action === 'set-view') {
      state.view = button.dataset.view === 'weekly' ? 'weekly' : 'daily';
      renderSchedule();
      const active = resultRegion.querySelector(`[data-action="set-view"][data-view="${state.view}"]`);
      if (active) active.focus();
      setStatus(`${state.view === 'weekly' ? 'Weekly' : 'Daily'} view selected.`);
    } else if (action === 'add-session') {
      openSessionDialog(null);
    } else if (action === 'regenerate') {
      generateFromForm({ confirmReplace: true, announce: true });
    } else if (action === 'print-schedule') {
      printSchedule();
    } else if (action === 'download-ics') {
      downloadICS();
    } else if (action === 'save-schedule') {
      saveSchedule();
    } else if (action === 'load-schedule') {
      loadSchedule();
    } else if (action === 'clear-saved-schedule') {
      clearSavedSchedule();
    } else if (action === 'edit-session') {
      openSessionDialog(button.dataset.sessionId);
    } else if (action === 'remove-session') {
      removeSession(button.dataset.sessionId);
    } else if (action === 'close-dialog') {
      closeDialog();
    }
  });

  root.addEventListener('change', (event) => {
    const checkbox = event.target.closest('[data-action="toggle-session"]');
    if (checkbox) toggleSession(checkbox.dataset.sessionId, checkbox.checked);
  });

  // Initial paint: load sample student and generate a demonstration schedule.
  renderSetup();
  const initialSchedule = generateFromForm({ confirmReplace: false, announce: false });
  if (initialSchedule) {
    state.isExample = true;
    renderSchedule();
  }

  return {
    getState: () => state,
    generateFromForm,
    loadExample,
    saveSchedule,
    loadSchedule,
    openSessionDialog,
  };
}
