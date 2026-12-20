/**
 * Study Schedule Generator — pure scheduling logic (no DOM).
 *
 * All dates are local calendar dates stored as "YYYY-MM-DD" and all times are
 * local wall-clock minutes from midnight. Nothing is converted to UTC, so a
 * schedule created in one time zone stays consistent with local calendar days.
 */

export const DAY_NAMES = Object.freeze(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
export const DAY_SHORT = Object.freeze(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
export const DAY_OPTIONS = Object.freeze([
  { index: 1, short: 'Mon', label: 'Monday' },
  { index: 2, short: 'Tue', label: 'Tuesday' },
  { index: 3, short: 'Wed', label: 'Wednesday' },
  { index: 4, short: 'Thu', label: 'Thursday' },
  { index: 5, short: 'Fri', label: 'Friday' },
  { index: 6, short: 'Sat', label: 'Saturday' },
  { index: 0, short: 'Sun', label: 'Sunday' },
]);
const MONTH_SHORT = Object.freeze(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
const MONTH_LONG = Object.freeze([
  'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December',
]);

export const SUBJECT_COLOR_KEYS = Object.freeze(['blue', 'indigo', 'teal', 'amber', 'rose', 'violet', 'cyan', 'orange']);

export const DIFFICULTY = Object.freeze({
  easy: { label: 'Easy', factor: 1.0 },
  medium: { label: 'Medium', factor: 1.25 },
  hard: { label: 'Hard', factor: 1.5 },
});

export const PRIORITY = Object.freeze({
  low: { label: 'Low', factor: 0.85 },
  medium: { label: 'Medium', factor: 1.0 },
  high: { label: 'High', factor: 1.2 },
});

export const DEADLINE_TYPES = Object.freeze({
  exam: { label: 'Exam', sessionLabel: 'Exam prep' },
  assignment: { label: 'Assignment', sessionLabel: 'Assignment' },
  other: { label: 'Other', sessionLabel: 'Study' },
});

export const SCHEDULE_LIMITS = Object.freeze({
  maxHorizonDays: 365,
  minSessionLength: 15,
  maxSessionLength: 180,
  maxBreakMinutes: 60,
  maxHoursPerDay: 16,
  maxEstimatedHours: 100,
  manualMinDuration: 5,
  manualMaxDuration: 480,
});

/* ------------------------------------------------------------------ */
/* Local date & time helpers                                           */
/* ------------------------------------------------------------------ */

export function isValidDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function parseDateKey(key) {
  if (!isValidDateKey(key)) return null;
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey(now = new Date()) {
  return toDateKey(now);
}

export function addDays(dateKey, days) {
  const date = parseDateKey(dateKey);
  if (!date) return null;
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** Whole calendar days from fromKey to toKey (positive when toKey is later). */
export function diffDays(fromKey, toKey) {
  if (!isValidDateKey(fromKey) || !isValidDateKey(toKey)) return NaN;
  const [fy, fm, fd] = fromKey.split('-').map(Number);
  const [ty, tm, td] = toKey.split('-').map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86400000);
}

export function getWeekdayIndex(dateKey) {
  const date = parseDateKey(dateKey);
  return date ? date.getDay() : NaN;
}

export function formatDateLong(dateKey) {
  const date = parseDateKey(dateKey);
  if (!date) return '';
  return `${DAY_NAMES[date.getDay()]}, ${MONTH_LONG[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function formatDateMedium(dateKey) {
  const date = parseDateKey(dateKey);
  if (!date) return '';
  return `${DAY_SHORT[date.getDay()]}, ${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`;
}

export function formatDateShort(dateKey) {
  const date = parseDateKey(dateKey);
  if (!date) return '';
  return `${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`;
}

/** Monday-based week start for a local date key. */
export function startOfWeekMonday(dateKey) {
  const day = getWeekdayIndex(dateKey);
  if (Number.isNaN(day)) return null;
  const offset = (day + 6) % 7;
  return addDays(dateKey, -offset);
}

export function weekDates(mondayKey) {
  return Array.from({ length: 7 }, (_, i) => addDays(mondayKey, i));
}

export function parseTimeToMinutes(value) {
  if (typeof value !== 'string') return NaN;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return NaN;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return NaN;
  return h * 60 + m;
}

export function minutesToTimeString(totalMinutes) {
  const mins = Math.round(Number(totalMinutes));
  if (!Number.isFinite(mins) || mins < 0) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12(totalMinutes) {
  const mins = ((Math.round(Number(totalMinutes)) % 1440) + 1440) % 1440;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatMinutes(totalMinutes) {
  const mins = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

export function formatHours(minutes) {
  const hours = Math.round((Number(minutes) || 0) / 6) / 10;
  if (hours === 0) return '0 h';
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} h`;
}

/* ------------------------------------------------------------------ */
/* Defaults, examples, priority                                        */
/* ------------------------------------------------------------------ */

export function createDefaultAvailability(startDate = todayKey()) {
  return {
    startDate,
    days: [1, 2, 3, 4, 5],
    hoursPerDay: 3,
    startTime: '17:00',
    sessionLength: 45,
    breakMinutes: 10,
  };
}

export function createDefaultInputs(startDate = todayKey()) {
  return {
    availability: createDefaultAvailability(startDate),
    subjects: [
      {
        name: '',
        deadline: addDays(startDate, 7),
        deadlineType: 'exam',
        difficulty: 'medium',
        priority: 'medium',
        estimatedHours: 3,
      },
    ],
  };
}

/** Sample student: Mathematics exam in 10 days, Biology exam in 14 days, History essay due in 7 days. */
export function createExampleInputs(startDate = todayKey()) {
  return {
    availability: {
      startDate,
      days: [1, 2, 3, 4, 5],
      hoursPerDay: 3,
      startTime: '17:00',
      sessionLength: 45,
      breakMinutes: 10,
    },
    subjects: [
      {
        name: 'Mathematics',
        deadline: addDays(startDate, 10),
        deadlineType: 'exam',
        difficulty: 'hard',
        priority: 'high',
        estimatedHours: 6,
      },
      {
        name: 'Biology',
        deadline: addDays(startDate, 14),
        deadlineType: 'exam',
        difficulty: 'medium',
        priority: 'medium',
        estimatedHours: 5,
      },
      {
        name: 'History Essay',
        deadline: addDays(startDate, 7),
        deadlineType: 'assignment',
        difficulty: 'medium',
        priority: 'high',
        estimatedHours: 4,
      },
    ],
  };
}

function toNumber(value) {
  if (value === null || value === undefined) return NaN;
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  const trimmed = String(value).trim();
  if (trimmed === '') return NaN;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : NaN;
}

/**
 * Priority score = urgency × difficulty × priority.
 * Urgency rises as the deadline gets closer: 1 + 12 / (daysUntil + 2).
 */
export function calculatePriorityScore(subject, startDate) {
  const daysUntil = diffDays(startDate, subject.deadline);
  if (!Number.isFinite(daysUntil) || daysUntil <= 0) return 0;
  const urgency = 1 + 12 / (daysUntil + 2);
  const difficulty = (DIFFICULTY[subject.difficulty] || DIFFICULTY.medium).factor;
  const priority = (PRIORITY[subject.priority] || PRIORITY.medium).factor;
  return urgency * difficulty * priority;
}

/** Split estimated minutes into preferred-length blocks plus a shorter final block. */
export function splitIntoChunks(totalMinutes, preferredLength) {
  const total = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const length = Math.max(1, Math.round(Number(preferredLength) || 0));
  if (total === 0) return [];
  const full = Math.floor(total / length);
  const remainder = total % length;
  const chunks = Array.from({ length: full }, () => length);
  if (remainder > 0) chunks.push(remainder);
  return chunks;
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export function validateScheduleInputs(input = {}) {
  const errors = [];
  const availability = input.availability || {};
  const subjects = Array.isArray(input.subjects) ? input.subjects : [];

  if (!isValidDateKey(availability.startDate)) {
    errors.push({ field: 'startDate', message: 'Choose a valid start date for your plan.' });
  }

  const days = Array.isArray(availability.days) ? availability.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6) : [];
  if (days.length === 0) {
    errors.push({ field: 'days', message: 'Choose at least one available study day.' });
  }

  const hoursPerDay = toNumber(availability.hoursPerDay);
  if (!Number.isFinite(hoursPerDay) || hoursPerDay <= 0 || hoursPerDay > SCHEDULE_LIMITS.maxHoursPerDay) {
    errors.push({ field: 'hoursPerDay', message: `Available hours per day must be greater than 0 and no more than ${SCHEDULE_LIMITS.maxHoursPerDay}.` });
  }

  const startMinutes = parseTimeToMinutes(availability.startTime);
  if (Number.isNaN(startMinutes)) {
    errors.push({ field: 'startTime', message: 'Choose a valid start time for your study window.' });
  } else if (Number.isFinite(hoursPerDay) && hoursPerDay > 0) {
    const end = startMinutes + Math.round(hoursPerDay * 60);
    if (end > 1439) {
      errors.push({ field: 'startTime', message: 'Your study window must end by 11:59 PM. Start earlier or reduce hours per day.' });
    }
  }

  const sessionLength = toNumber(availability.sessionLength);
  if (
    !Number.isFinite(sessionLength) ||
    sessionLength < SCHEDULE_LIMITS.minSessionLength ||
    sessionLength > SCHEDULE_LIMITS.maxSessionLength
  ) {
    errors.push({
      field: 'sessionLength',
      message: `Preferred session length must be between ${SCHEDULE_LIMITS.minSessionLength} and ${SCHEDULE_LIMITS.maxSessionLength} minutes.`,
    });
  }

  const breakMinutes = toNumber(availability.breakMinutes);
  if (!Number.isFinite(breakMinutes) || breakMinutes < 0 || breakMinutes > SCHEDULE_LIMITS.maxBreakMinutes) {
    errors.push({ field: 'breakMinutes', message: `Break duration must be between 0 and ${SCHEDULE_LIMITS.maxBreakMinutes} minutes.` });
  }

  if (
    Number.isFinite(sessionLength) &&
    Number.isFinite(hoursPerDay) &&
    hoursPerDay > 0 &&
    sessionLength > Math.round(hoursPerDay * 60)
  ) {
    errors.push({ field: 'sessionLength', message: 'Preferred session length must fit inside your daily study window.' });
  }

  if (subjects.length === 0) {
    errors.push({ field: 'subjects', message: 'Add at least one subject or deadline.' });
  }

  subjects.forEach((subject, index) => {
    const position = index + 1;
    const name = String(subject?.name ?? '').trim();
    if (!name) errors.push({ field: `subjects.${index}.name`, message: `Subject ${position}: enter a subject name.` });

    if (!isValidDateKey(subject?.deadline)) {
      errors.push({ field: `subjects.${index}.deadline`, message: `${name || `Subject ${position}`}: enter a valid exam or deadline date.` });
    } else if (isValidDateKey(availability.startDate)) {
      const daysUntil = diffDays(availability.startDate, subject.deadline);
      if (daysUntil <= 0) {
        errors.push({
          field: `subjects.${index}.deadline`,
          message: `${name || `Subject ${position}`}: the deadline must be after the start date (tomorrow or later).`,
        });
      } else if (daysUntil > SCHEDULE_LIMITS.maxHorizonDays) {
        errors.push({
          field: `subjects.${index}.deadline`,
          message: `${name || `Subject ${position}`}: plan deadlines within ${SCHEDULE_LIMITS.maxHorizonDays} days of the start date.`,
        });
      }
    }

    if (subject?.deadlineType !== undefined && !DEADLINE_TYPES[subject.deadlineType]) {
      errors.push({ field: `subjects.${index}.deadlineType`, message: `${name || `Subject ${position}`}: choose Exam, Assignment, or Other.` });
    }
    if (!DIFFICULTY[subject?.difficulty]) {
      errors.push({ field: `subjects.${index}.difficulty`, message: `${name || `Subject ${position}`}: choose a difficulty level.` });
    }
    if (!PRIORITY[subject?.priority]) {
      errors.push({ field: `subjects.${index}.priority`, message: `${name || `Subject ${position}`}: choose a priority level.` });
    }

    const estimatedHours = toNumber(subject?.estimatedHours);
    if (!Number.isFinite(estimatedHours) || estimatedHours <= 0 || estimatedHours > SCHEDULE_LIMITS.maxEstimatedHours) {
      errors.push({
        field: `subjects.${index}.estimatedHours`,
        message: `${name || `Subject ${position}`}: estimated study hours must be greater than 0 and no more than ${SCHEDULE_LIMITS.maxEstimatedHours}.`,
      });
    }
  });

  return { ok: errors.length === 0, errors };
}

/* ------------------------------------------------------------------ */
/* Schedule generation                                                 */
/* ------------------------------------------------------------------ */

function emptySchedule(errors) {
  return {
    ok: false,
    errors,
    sessions: [],
    subjects: [],
    days: [],
    unscheduled: [],
    summary: {
      totalRequestedMinutes: 0,
      totalScheduledMinutes: 0,
      totalUnscheduledMinutes: 0,
      requestedHours: 0,
      scheduledHours: 0,
      unscheduledHours: 0,
      sessionCount: 0,
      subjectCount: 0,
      availableDayCount: 0,
      capacityLimited: false,
      startDate: '',
      endDate: '',
    },
  };
}

/**
 * Generate a study timetable using a priority-aware greedy scheduler.
 * Work is placed on the earliest available days, spread across subjects within
 * a day, never overlapping, and always before each subject's deadline.
 */
export function generateSchedule(rawInput = {}) {
  const validation = validateScheduleInputs(rawInput);
  if (!validation.ok) return emptySchedule(validation.errors);

  const availability = rawInput.availability;
  const startDate = availability.startDate;
  const daysSet = new Set(availability.days);
  const startMinutes = parseTimeToMinutes(availability.startTime);
  const hoursPerDay = toNumber(availability.hoursPerDay);
  const endMinutes = startMinutes + Math.round(hoursPerDay * 60);
  const sessionLength = Math.round(toNumber(availability.sessionLength));
  const breakMinutes = Math.round(toNumber(availability.breakMinutes));

  const subjects = rawInput.subjects.map((subject, index) => {
    const id = `subject-${index + 1}`;
    const estimatedMinutes = Math.round(toNumber(subject.estimatedHours) * 60);
    return {
      id,
      index,
      name: String(subject.name).trim(),
      deadline: subject.deadline,
      deadlineType: subject.deadlineType || 'other',
      difficulty: subject.difficulty,
      priority: subject.priority,
      estimatedHours: toNumber(subject.estimatedHours),
      estimatedMinutes,
      colorKey: SUBJECT_COLOR_KEYS[index % SUBJECT_COLOR_KEYS.length],
      score: calculatePriorityScore(subject, startDate),
      chunks: splitIntoChunks(estimatedMinutes, sessionLength),
      chunkIndex: 0,
      scheduledMinutes: 0,
      sessionCount: 0,
    };
  });

  const maxDeadline = subjects.reduce((latest, subject) => (subject.deadline > latest ? subject.deadline : latest), startDate);

  const dayWindows = [];
  let cursorDate = startDate;
  while (cursorDate < maxDeadline) {
    const weekday = getWeekdayIndex(cursorDate);
    if (daysSet.has(weekday)) {
      dayWindows.push({
        dateKey: cursorDate,
        weekdayIndex: weekday,
        startMinutes,
        endMinutes,
      });
    }
    cursorDate = addDays(cursorDate, 1);
  }

  const sessions = [];
  let sessionCounter = 0;

  for (const day of dayWindows) {
    let clock = day.startMinutes;

    // Fill this day's window using an earliest-deadline-first rule. Work for
    // the nearest deadline is placed first so urgent subjects are never starved
    // before their deadline. When subjects share a deadline, each slot goes to
    // the one with the lowest cumulative scheduled minutes per priority point,
    // so harder, higher-priority subjects receive more time when capacity is
    // tight while the others still receive slots as their ratio catches up.
    for (let guard = 0; guard < 200; guard += 1) {
      const candidates = subjects.filter((subject) => {
        if (subject.chunkIndex >= subject.chunks.length) return false;
        if (day.dateKey >= subject.deadline) return false;
        return clock + subject.chunks[subject.chunkIndex] <= day.endMinutes;
      });
      if (candidates.length === 0) break;

      candidates.sort((a, b) => {
        if (a.deadline !== b.deadline) return a.deadline < b.deadline ? -1 : 1;
        const loadA = a.scheduledMinutes / a.score;
        const loadB = b.scheduledMinutes / b.score;
        if (Math.abs(loadA - loadB) > 1e-9) return loadA - loadB;
        if (Math.abs(b.score - a.score) > 1e-9) return b.score - a.score;
        return a.index - b.index;
      });

      const chosen = candidates[0];
      const duration = chosen.chunks[chosen.chunkIndex];
      const start = clock;
      const end = start + duration;
      sessionCounter += 1;

      sessions.push({
        id: `session-${sessionCounter}`,
        subjectId: chosen.id,
        subjectName: chosen.name,
        colorKey: chosen.colorKey,
        date: day.dateKey,
        start: minutesToTimeString(start),
        end: minutesToTimeString(end),
        startMinutes: start,
        endMinutes: end,
        durationMinutes: duration,
        deadlineType: chosen.deadlineType,
        completed: false,
      });

      chosen.chunkIndex += 1;
      chosen.scheduledMinutes += duration;
      chosen.sessionCount += 1;
      clock = end + breakMinutes;
    }
  }

  sessions.sort((a, b) => (a.date === b.date ? a.startMinutes - b.startMinutes : a.date < b.date ? -1 : 1));

  const subjectSummaries = subjects.map((subject) => ({
    id: subject.id,
    index: subject.index,
    name: subject.name,
    deadline: subject.deadline,
    deadlineType: subject.deadlineType,
    difficulty: subject.difficulty,
    priority: subject.priority,
    estimatedHours: subject.estimatedHours,
    estimatedMinutes: subject.estimatedMinutes,
    scheduledMinutes: subject.scheduledMinutes,
    unscheduledMinutes: Math.max(0, subject.estimatedMinutes - subject.scheduledMinutes),
    sessionCount: subject.sessionCount,
    colorKey: subject.colorKey,
    priorityScore: Math.round(subject.score * 100) / 100,
    daysUntilDeadline: diffDays(startDate, subject.deadline),
  }));

  const unscheduled = subjectSummaries
    .filter((subject) => subject.unscheduledMinutes > 0)
    .map((subject) => ({
      subjectId: subject.id,
      subjectName: subject.name,
      deadline: subject.deadline,
      estimatedMinutes: subject.estimatedMinutes,
      scheduledMinutes: subject.scheduledMinutes,
      unscheduledMinutes: subject.unscheduledMinutes,
    }));

  const totalRequestedMinutes = subjectSummaries.reduce((sum, s) => sum + s.estimatedMinutes, 0);
  const totalScheduledMinutes = subjectSummaries.reduce((sum, s) => sum + s.scheduledMinutes, 0);
  const totalUnscheduledMinutes = totalRequestedMinutes - totalScheduledMinutes;
  const scheduledDayKeys = [...new Set(sessions.map((session) => session.date))].sort();

  return {
    ok: true,
    errors: [],
    sessions,
    subjects: subjectSummaries,
    days: dayWindows,
    unscheduled,
    summary: {
      totalRequestedMinutes,
      totalScheduledMinutes,
      totalUnscheduledMinutes,
      requestedHours: Math.round((totalRequestedMinutes / 60) * 100) / 100,
      scheduledHours: Math.round((totalScheduledMinutes / 60) * 100) / 100,
      unscheduledHours: Math.round((totalUnscheduledMinutes / 60) * 100) / 100,
      sessionCount: sessions.length,
      subjectCount: subjectSummaries.length,
      availableDayCount: dayWindows.length,
      scheduledDayCount: scheduledDayKeys.length,
      capacityLimited: totalUnscheduledMinutes > 0,
      startDate,
      endDate: scheduledDayKeys.length ? scheduledDayKeys[scheduledDayKeys.length - 1] : '',
      firstDay: dayWindows.length ? dayWindows[0].dateKey : '',
      lastAvailableDay: dayWindows.length ? dayWindows[dayWindows.length - 1].dateKey : '',
      startMinutes,
      endMinutes,
      sessionLength,
      breakMinutes,
      days: availability.days,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Editing, overlap checks, grouping, progress                         */
/* ------------------------------------------------------------------ */

export function hasOverlap(sessions) {
  const byDate = new Map();
  for (const session of sessions || []) {
    if (!byDate.has(session.date)) byDate.set(session.date, []);
    byDate.get(session.date).push(session);
  }
  for (const list of byDate.values()) {
    const sorted = [...list].sort((a, b) => a.startMinutes - b.startMinutes);
    for (let i = 1; i < sorted.length; i += 1) {
      if (sorted[i].startMinutes < sorted[i - 1].endMinutes) return true;
    }
  }
  return false;
}

/**
 * Validate a manually edited or added session.
 * @param {{sessions: object[], candidate: {id?: string, subjectId: string, date: string, startTime: string, durationMinutes: number}, subjects: object[], startDate: string}} params
 */
export function validateSessionChange({ sessions = [], candidate, subjects = [], startDate }) {
  const errors = [];
  const subject = subjects.find((s) => s.id === candidate?.subjectId);
  if (!subject) errors.push({ field: 'subjectId', message: 'Choose a subject for this session.' });

  const date = candidate?.date;
  if (!isValidDateKey(date)) {
    errors.push({ field: 'date', message: 'Choose a valid session date.' });
  } else {
    if (isValidDateKey(startDate) && date < startDate) {
      errors.push({ field: 'date', message: 'Session date cannot be before the plan start date.' });
    }
    if (subject && subject.deadline && date >= subject.deadline) {
      errors.push({
        field: 'date',
        message: `This session must be before the ${subject.name} deadline on ${formatDateMedium(subject.deadline)}.`,
      });
    }
  }

  const startMinutes = parseTimeToMinutes(candidate?.startTime);
  if (Number.isNaN(startMinutes)) {
    errors.push({ field: 'startTime', message: 'Choose a valid start time.' });
  }

  const duration = toNumber(candidate?.durationMinutes);
  if (
    !Number.isFinite(duration) ||
    duration < SCHEDULE_LIMITS.manualMinDuration ||
    duration > SCHEDULE_LIMITS.manualMaxDuration
  ) {
    errors.push({
      field: 'durationMinutes',
      message: `Duration must be between ${SCHEDULE_LIMITS.manualMinDuration} and ${SCHEDULE_LIMITS.manualMaxDuration} minutes.`,
    });
  }

  let endMinutes = NaN;
  if (!Number.isNaN(startMinutes) && Number.isFinite(duration)) {
    endMinutes = startMinutes + Math.round(duration);
    if (endMinutes > 1439) {
      errors.push({ field: 'durationMinutes', message: 'The session must end by 11:59 PM.' });
    }
  }

  if (errors.length === 0) {
    const start = startMinutes;
    const end = endMinutes;
    for (const other of sessions) {
      if (other.id === candidate.id) continue;
      if (other.date !== date) continue;
      const otherStart = Number.isFinite(other.startMinutes) ? other.startMinutes : parseTimeToMinutes(other.start);
      const otherEnd = Number.isFinite(other.endMinutes) ? other.endMinutes : parseTimeToMinutes(other.end);
      if (start < otherEnd && otherStart < end) {
        errors.push({
          field: 'overlap',
          message: `This session overlaps with ${other.subjectName} from ${formatTime12(otherStart)} to ${formatTime12(otherEnd)} on ${formatDateMedium(date)}. Choose another time or date.`,
        });
        break;
      }
    }
  }

  if (errors.length > 0) return { ok: false, errors, session: null };

  const normalized = {
    id: candidate.id || `manual-${Date.now()}`,
    subjectId: subject.id,
    subjectName: subject.name,
    colorKey: subject.colorKey,
    date,
    start: minutesToTimeString(startMinutes),
    end: minutesToTimeString(endMinutes),
    startMinutes,
    endMinutes,
    durationMinutes: Math.round(duration),
    deadlineType: subject.deadlineType,
    completed: Boolean(candidate.completed),
  };

  return { ok: true, errors: [], session: normalized };
}

export function sortSessions(sessions) {
  return [...(sessions || [])].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    const aStart = Number.isFinite(a.startMinutes) ? a.startMinutes : parseTimeToMinutes(a.start);
    const bStart = Number.isFinite(b.startMinutes) ? b.startMinutes : parseTimeToMinutes(b.start);
    if (aStart !== bStart) return aStart - bStart;
    return String(a.id).localeCompare(String(b.id));
  });
}

/** Group sessions by local date, returning chronologically sorted day groups. */
export function groupSessionsByDate(sessions) {
  const map = new Map();
  for (const session of sortSessions(sessions)) {
    if (!map.has(session.date)) map.set(session.date, []);
    map.get(session.date).push(session);
  }
  return [...map.entries()].map(([dateKey, daySessions]) => ({ dateKey, sessions: daySessions }));
}

/**
 * Weekly groups (Monday–Sunday) for every week that contains at least one session.
 * Empty days inside a shown week are included so the weekly view stays readable.
 */
export function buildWeeklyGroups(sessions) {
  const byWeek = new Map();
  for (const session of sortSessions(sessions)) {
    const monday = startOfWeekMonday(session.date);
    if (!monday) continue;
    if (!byWeek.has(monday)) byWeek.set(monday, new Map());
    const days = byWeek.get(monday);
    if (!days.has(session.date)) days.set(session.date, []);
    days.get(session.date).push(session);
  }
  return [...byWeek.keys()]
    .sort()
    .map((monday) => ({
      weekStart: monday,
      weekEnd: addDays(monday, 6),
      days: weekDates(monday).map((dateKey) => ({
        dateKey,
        weekdayIndex: getWeekdayIndex(dateKey),
        sessions: byWeek.get(monday).get(dateKey) || [],
      })),
    }));
}

export function getProgress(sessions) {
  const total = sessions?.length || 0;
  const completed = (sessions || []).filter((session) => session.completed).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, remaining: total - completed, percent };
}

/* ------------------------------------------------------------------ */
/* Calendar export (ICS)                                               */
/* ------------------------------------------------------------------ */

function icsEscape(text) {
  return String(text ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function icsDateStamp(dateKey) {
  return dateKey.replace(/-/g, '');
}

function icsLocalDateTime(dateKey, minutes) {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  return `${icsDateStamp(dateKey)}T${h}${m}00`;
}

function icsUtcStamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(
    date.getUTCMinutes()
  )}${pad(date.getUTCSeconds())}Z`;
}

/** Fold an ICS content line to at most 75 octets per line (RFC 5545). */
export function foldIcsLine(line) {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const chunks = [];
  let current = '';
  let currentBytes = 0;
  const limitFirst = 75;
  const limitNext = 74; // continuation lines start with a space (1 octet)
  for (const char of Array.from(line)) {
    const size = encoder.encode(char).length;
    const limit = chunks.length === 0 ? limitFirst : limitNext;
    if (currentBytes + size > limit) {
      chunks.push(current);
      current = char;
      currentBytes = size;
    } else {
      current += char;
      currentBytes += size;
    }
  }
  if (current) chunks.push(current);
  return chunks.map((chunk, index) => (index === 0 ? chunk : ` ${chunk}`)).join('\r\n');
}

/**
 * Build an RFC 5545 iCalendar file using floating local times (no Z suffix),
 * so calendar apps keep the sessions at the local wall-clock times entered.
 */
export function buildICS(schedule, options = {}) {
  const sessions = sortSessions(schedule?.sessions || []);
  const stamp = icsUtcStamp(options.now instanceof Date ? options.now : new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//StudentTools Hub//Study Schedule Generator//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Study Schedule - StudentTools Hub',
  ];

  sessions.forEach((session, index) => {
    const startMinutes = Number.isFinite(session.startMinutes) ? session.startMinutes : parseTimeToMinutes(session.start);
    const endMinutes = Number.isFinite(session.endMinutes) ? session.endMinutes : parseTimeToMinutes(session.end);
    if (!isValidDateKey(session.date) || Number.isNaN(startMinutes) || Number.isNaN(endMinutes)) return;
    const typeLabel = (DEADLINE_TYPES[session.deadlineType] || DEADLINE_TYPES.other).sessionLabel;
    const safeId = String(session.id || `session-${index + 1}`).replace(/[^A-Za-z0-9_-]/g, '-');
    const uid = `${safeId}-${icsDateStamp(session.date)}T${String(startMinutes).padStart(4, '0')}@studenttools-hub.local`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsLocalDateTime(session.date, startMinutes)}`,
      `DTEND:${icsLocalDateTime(session.date, endMinutes)}`,
      `SUMMARY:${icsEscape(`Study: ${session.subjectName}`)}`,
      `DESCRIPTION:${icsEscape(`${typeLabel} session for ${session.subjectName}. ${session.durationMinutes} minutes. Planned with StudentTools Hub.`)}`,
      'CATEGORIES:STUDY',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}
