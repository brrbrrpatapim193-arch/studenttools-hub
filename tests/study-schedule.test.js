import { describe, expect, it } from 'vitest';
import {
  addDays,
  buildICS,
  buildWeeklyGroups,
  calculatePriorityScore,
  createExampleInputs,
  diffDays,
  foldIcsLine,
  formatDateLong,
  formatMinutes,
  generateSchedule,
  getProgress,
  groupSessionsByDate,
  hasOverlap,
  parseDateKey,
  splitIntoChunks,
  startOfWeekMonday,
  todayKey,
  validateScheduleInputs,
  validateSessionChange,
} from '../src/tools/study-schedule-generator/logic.js';

const START = '2026-01-05'; // Monday

function baseInput(overrides = {}) {
  return {
    availability: {
      startDate: START,
      days: [1, 2, 3, 4, 5],
      hoursPerDay: 3,
      startTime: '17:00',
      sessionLength: 45,
      breakMinutes: 10,
      ...(overrides.availability || {}),
    },
    subjects: overrides.subjects || [
      { name: 'Mathematics', deadline: '2026-01-15', deadlineType: 'exam', difficulty: 'hard', priority: 'high', estimatedHours: 6 },
      { name: 'Biology', deadline: '2026-01-19', deadlineType: 'exam', difficulty: 'medium', priority: 'medium', estimatedHours: 5 },
      { name: 'History Essay', deadline: '2026-01-12', deadlineType: 'assignment', difficulty: 'medium', priority: 'high', estimatedHours: 4 },
    ],
  };
}

describe('Study Schedule Generator — example and core algorithm', () => {
  it('generates the sample student schedule (Math in 10 days, Biology in 14, History essay in 7)', () => {
    const example = createExampleInputs(START);
    expect(example.subjects.map((s) => s.name)).toEqual(['Mathematics', 'Biology', 'History Essay']);
    expect(diffDays(START, example.subjects[0].deadline)).toBe(10);
    expect(diffDays(START, example.subjects[1].deadline)).toBe(14);
    expect(diffDays(START, example.subjects[2].deadline)).toBe(7);
    expect(example.subjects[2].deadlineType).toBe('assignment');

    const schedule = generateSchedule(example);
    expect(schedule.ok).toBe(true);
    expect(schedule.sessions.length).toBeGreaterThan(0);
    expect(schedule.summary.subjectCount).toBe(3);
    // With 3 h/day on weekdays there is enough room for all 15 estimated hours.
    expect(schedule.summary.totalScheduledMinutes).toBe(15 * 60);
    expect(schedule.summary.totalUnscheduledMinutes).toBe(0);
    expect(schedule.unscheduled).toEqual([]);
    expect(schedule.subjects.every((s) => s.scheduledMinutes === s.estimatedMinutes)).toBe(true);
    // Subject colors are distinct palette keys.
    expect(new Set(schedule.subjects.map((s) => s.colorKey)).size).toBe(3);
  });

  it('spreads sessions across available days and includes breaks', () => {
    const schedule = generateSchedule(baseInput());
    expect(schedule.ok).toBe(true);
    const days = groupSessionsByDate(schedule.sessions);
    expect(days.length).toBeGreaterThan(1);
    expect(days[0].dateKey).toBe(START);
    // Every generated day stays inside 5:00–8:00 PM.
    for (const day of days) {
      expect(day.sessions[0].startMinutes).toBeGreaterThanOrEqual(17 * 60);
      for (const session of day.sessions) {
        expect(session.endMinutes).toBeLessThanOrEqual(20 * 60);
      }
      for (let i = 1; i < day.sessions.length; i += 1) {
        expect(day.sessions[i].startMinutes - day.sessions[i - 1].endMinutes).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it('never overlaps sessions and keeps every session before its deadline', () => {
    const input = baseInput({
      availability: { hoursPerDay: 5, startTime: '15:00', sessionLength: 40, breakMinutes: 5, days: [0, 1, 2, 3, 4, 5, 6] },
    });
    const schedule = generateSchedule(input);
    expect(schedule.ok).toBe(true);
    expect(hasOverlap(schedule.sessions)).toBe(false);
    const deadlineById = new Map(schedule.subjects.map((s) => [s.id, s.deadline]));
    for (const session of schedule.sessions) {
      expect(session.date < deadlineById.get(session.subjectId)).toBe(true);
    }
  });

  it('prioritizes urgent subjects with earlier sessions', () => {
    const input = baseInput({
      availability: { hoursPerDay: 1, startTime: '17:00', sessionLength: 30, breakMinutes: 10, days: [1, 2, 3, 4, 5, 6, 0] },
      subjects: [
        { name: 'Later Exam', deadline: addDays(START, 10), deadlineType: 'exam', difficulty: 'medium', priority: 'medium', estimatedHours: 3 },
        { name: 'Urgent Essay', deadline: addDays(START, 2), deadlineType: 'assignment', difficulty: 'medium', priority: 'medium', estimatedHours: 1 },
      ],
    });
    const schedule = generateSchedule(input);
    expect(schedule.ok).toBe(true);
    const urgent = schedule.subjects.find((s) => s.name === 'Urgent Essay');
    const later = schedule.subjects.find((s) => s.name === 'Later Exam');
    expect(urgent.priorityScore).toBeGreaterThan(later.priorityScore);
    const urgentSessions = schedule.sessions.filter((s) => s.subjectId === urgent.id);
    const laterSessions = schedule.sessions.filter((s) => s.subjectId === later.id);
    expect(urgentSessions.length).toBe(2); // 1 hour = two 30-minute sessions
    expect(urgentSessions.map((s) => s.date).sort().at(-1) < laterSessions.map((s) => s.date).sort()[0]).toBe(true);
    expect(urgent.unscheduledMinutes).toBe(0);
  });

  it('allocates more time to difficult, high-priority subjects when capacity is limited', () => {
    const input = baseInput({
      availability: { hoursPerDay: 0.5, startTime: '17:00', sessionLength: 30, breakMinutes: 0, days: [1, 2, 3, 4, 5, 6, 0] },
      subjects: [
        { name: 'Hard Course', deadline: addDays(START, 6), deadlineType: 'exam', difficulty: 'hard', priority: 'high', estimatedHours: 4 },
        { name: 'Easy Course', deadline: addDays(START, 6), deadlineType: 'exam', difficulty: 'easy', priority: 'low', estimatedHours: 4 },
      ],
    });
    const schedule = generateSchedule(input);
    expect(schedule.ok).toBe(true);
    const hard = schedule.subjects.find((s) => s.name === 'Hard Course');
    const easy = schedule.subjects.find((s) => s.name === 'Easy Course');
    expect(hard.priorityScore).toBeGreaterThan(easy.priorityScore);
    expect(hard.scheduledMinutes).toBeGreaterThan(easy.scheduledMinutes);
    // Capacity is 6 days × 30 min = 180 min; 8 hours were requested.
    expect(schedule.summary.totalScheduledMinutes).toBe(180);
    expect(schedule.summary.totalUnscheduledMinutes).toBe(8 * 60 - 180);
    expect(schedule.unscheduled.length).toBe(2);
  });

  it('reports work that cannot fit into the available time', () => {
    const input = baseInput({
      availability: { hoursPerDay: 1, startTime: '17:00', sessionLength: 30, breakMinutes: 10, days: [1] },
      subjects: [
        { name: 'Big Exam', deadline: addDays(START, 3), deadlineType: 'exam', difficulty: 'medium', priority: 'medium', estimatedHours: 3 },
      ],
    });
    const schedule = generateSchedule(input);
    expect(schedule.ok).toBe(true);
    // Only Monday is available before the Thursday deadline; one 30-min session fits.
    expect(schedule.summary.availableDayCount).toBe(1);
    expect(schedule.sessions).toHaveLength(1);
    expect(schedule.summary.totalScheduledMinutes).toBe(30);
    expect(schedule.summary.totalUnscheduledMinutes).toBe(150);
    expect(schedule.summary.capacityLimited).toBe(true);
    expect(schedule.unscheduled[0]).toMatchObject({ subjectName: 'Big Exam', unscheduledMinutes: 150, scheduledMinutes: 30 });
  });

  it('handles insufficient time when no selected study day falls before the deadline', () => {
    const input = baseInput({
      availability: { days: [2] }, // Tuesdays only
      subjects: [
        { name: 'Quick Quiz', deadline: addDays(START, 1), deadlineType: 'exam', difficulty: 'easy', priority: 'high', estimatedHours: 1 },
      ],
    });
    const schedule = generateSchedule(input);
    expect(schedule.ok).toBe(true);
    expect(schedule.sessions).toEqual([]);
    expect(schedule.summary.availableDayCount).toBe(0);
    expect(schedule.summary.totalUnscheduledMinutes).toBe(60);
    expect(schedule.unscheduled[0].unscheduledMinutes).toBe(60);
  });

  it('handles estimated hours smaller than one session and exact preferred-length blocks', () => {
    expect(splitIntoChunks(180, 45)).toEqual([45, 45, 45, 45]);
    expect(splitIntoChunks(240, 45)).toEqual([45, 45, 45, 45, 45, 15]);
    expect(splitIntoChunks(30, 45)).toEqual([30]);
    expect(splitIntoChunks(0, 45)).toEqual([]);

    const input = baseInput({
      availability: { hoursPerDay: 1, sessionLength: 45, breakMinutes: 10, days: [1, 2, 3, 4, 5] },
      subjects: [{ name: 'Short Reading', deadline: addDays(START, 3), deadlineType: 'other', difficulty: 'easy', priority: 'low', estimatedHours: 0.5 }],
    });
    const schedule = generateSchedule(input);
    expect(schedule.sessions).toHaveLength(1);
    expect(schedule.sessions[0].durationMinutes).toBe(30);
    expect(schedule.summary.totalScheduledMinutes).toBe(30);
  });

  it('uses the documented priority score formula', () => {
    const subject = { deadline: addDays(START, 8), difficulty: 'hard', priority: 'high' };
    // Urgency = 1 + 12 / (8 + 2) = 2.2; difficulty = 1.5; priority = 1.2
    expect(calculatePriorityScore(subject, START)).toBeCloseTo(2.2 * 1.5 * 1.2, 8);
  });
});

describe('Study Schedule Generator — validation', () => {
  it('accepts the example input', () => {
    expect(validateScheduleInputs(createExampleInputs(START))).toEqual({ ok: true, errors: [] });
  });

  it('rejects invalid availability and subjects with field-level messages', () => {
    const result = validateScheduleInputs({
      availability: {
        startDate: 'not-a-date',
        days: [],
        hoursPerDay: 20,
        startTime: '23:00',
        sessionLength: 10,
        breakMinutes: 90,
      },
      subjects: [
        { name: '', deadline: START, deadlineType: 'exam', difficulty: 'extreme', priority: 'urgent', estimatedHours: 0 },
      ],
    });
    expect(result.ok).toBe(false);
    const fields = result.errors.map((e) => e.field);
    expect(fields).toEqual(
      expect.arrayContaining([
        'startDate',
        'days',
        'hoursPerDay',
        'startTime',
        'sessionLength',
        'breakMinutes',
        'subjects.0.name',
        'subjects.0.difficulty',
        'subjects.0.priority',
        'subjects.0.estimatedHours',
      ])
    );
  });

  it('rejects session lengths longer than the daily window and empty subject lists', () => {
    const result = validateScheduleInputs({
      availability: { startDate: START, days: [1], hoursPerDay: 0.5, startTime: '17:00', sessionLength: 60, breakMinutes: 5 },
      subjects: [],
    });
    expect(result.ok).toBe(false);
    const messages = result.errors.map((e) => e.message).join(' ');
    expect(messages).toMatch(/fit inside your daily study window/);
    expect(messages).toMatch(/at least one subject/);
  });

  it('rejects deadlines that are not after the start date or are too far away', () => {
    const today = validateScheduleInputs(baseInput({ subjects: [{ name: 'Today', deadline: START, deadlineType: 'exam', difficulty: 'easy', priority: 'low', estimatedHours: 1 }] }));
    expect(today.ok).toBe(false);
    expect(today.errors[0].message).toMatch(/after the start date/);

    const past = validateScheduleInputs(baseInput({ subjects: [{ name: 'Past', deadline: '2026-01-01', deadlineType: 'exam', difficulty: 'easy', priority: 'low', estimatedHours: 1 }] }));
    expect(past.ok).toBe(false);

    const far = validateScheduleInputs(baseInput({ subjects: [{ name: 'Far', deadline: addDays(START, 400), deadlineType: 'exam', difficulty: 'easy', priority: 'low', estimatedHours: 1 }] }));
    expect(far.ok).toBe(false);
    expect(far.errors[0].message).toMatch(/within 365 days/);
  });

  it('returns a failed schedule with errors when input is invalid', () => {
    const schedule = generateSchedule({ availability: {}, subjects: [] });
    expect(schedule.ok).toBe(false);
    expect(schedule.sessions).toEqual([]);
    expect(schedule.errors.length).toBeGreaterThan(0);
  });
});

describe('Study Schedule Generator — local dates, editing, views, and progress', () => {
  it('handles local calendar arithmetic consistently, including across DST changes', () => {
    expect(addDays('2026-03-07', 2)).toBe('2026-03-09');
    expect(addDays('2026-10-31', 2)).toBe('2026-11-02');
    expect(diffDays('2026-03-07', '2026-03-09')).toBe(2);
    expect(diffDays('2026-12-31', '2027-01-01')).toBe(1);
    const date = parseDateKey('2026-01-05');
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(0);
    expect(date.getDate()).toBe(5);
    expect(formatDateLong('2026-01-05')).toBe('Monday, January 5, 2026');
    expect(todayKey(new Date(2026, 11, 20, 23, 59))).toBe('2026-12-20');
  });

  it('validates manual session edits: valid changes, overlaps, and deadlines', () => {
    const schedule = generateSchedule(baseInput());
    const subjects = schedule.subjects;
    const first = schedule.sessions[0];
    const second = schedule.sessions[1];

    const valid = validateSessionChange({
      sessions: schedule.sessions,
      subjects,
      startDate: START,
      candidate: { id: first.id, subjectId: first.subjectId, date: addDays(START, 3), startTime: '09:00', durationMinutes: 50, completed: first.completed },
    });
    expect(valid.ok).toBe(true);
    expect(valid.session).toMatchObject({ date: addDays(START, 3), start: '09:00', end: '09:50', durationMinutes: 50 });

    // Move the first session on top of the second session on the same day.
    const overlap = validateSessionChange({
      sessions: schedule.sessions,
      subjects,
      startDate: START,
      candidate: {
        id: first.id,
        subjectId: first.subjectId,
        date: second.date,
        startTime: second.start,
        durationMinutes: 45,
      },
    });
    expect(overlap.ok).toBe(false);
    expect(overlap.errors[0].field).toBe('overlap');
    expect(overlap.errors[0].message).toMatch(/overlaps with/);

    // A new session (no id) that overlaps is also rejected.
    const newOverlap = validateSessionChange({
      sessions: schedule.sessions,
      subjects,
      startDate: START,
      candidate: { subjectId: second.subjectId, date: second.date, startTime: second.start, durationMinutes: 30 },
    });
    expect(newOverlap.ok).toBe(false);

    // Session on or after the subject's deadline is rejected.
    const history = subjects.find((s) => s.name === 'History Essay');
    const deadline = validateSessionChange({
      sessions: schedule.sessions,
      subjects,
      startDate: START,
      candidate: { subjectId: history.id, date: history.deadline, startTime: '09:00', durationMinutes: 30 },
    });
    expect(deadline.ok).toBe(false);
    expect(deadline.errors[0].field).toBe('date');
    expect(deadline.errors[0].message).toMatch(/before the History Essay deadline/);

    // Invalid duration / end-of-day time.
    const tooLate = validateSessionChange({
      sessions: schedule.sessions,
      subjects,
      startDate: START,
      candidate: { subjectId: first.subjectId, date: addDays(START, 3), startTime: '23:45', durationMinutes: 30 },
    });
    expect(tooLate.ok).toBe(false);
    expect(tooLate.errors[0].field).toBe('durationMinutes');
  });

  it('groups sessions by day and by Monday–Sunday week', () => {
    const schedule = generateSchedule(baseInput());
    const byDay = groupSessionsByDate(schedule.sessions);
    expect(byDay.length).toBeGreaterThan(0);
    expect(byDay.map((d) => d.dateKey)).toEqual([...byDay.map((d) => d.dateKey)].sort());

    const weeks = buildWeeklyGroups(schedule.sessions);
    expect(weeks.length).toBeGreaterThan(0);
    expect(startOfWeekMonday(START)).toBe(START);
    for (const week of weeks) {
      expect(week.days).toHaveLength(7);
      expect(week.days[0].weekdayIndex).toBe(1); // Monday
      expect(week.days[6].weekdayIndex).toBe(0); // Sunday
      const total = week.days.reduce((sum, day) => sum + day.sessions.length, 0);
      expect(total).toBeGreaterThan(0);
    }
    const totalInWeeks = weeks.reduce((sum, week) => sum + week.days.reduce((n, day) => n + day.sessions.length, 0), 0);
    expect(totalInWeeks).toBe(schedule.sessions.length);
  });

  it('tracks completion progress', () => {
    const schedule = generateSchedule(baseInput());
    const sessions = schedule.sessions.map((session, index) => ({ ...session, completed: index < 2 }));
    const progress = getProgress(sessions);
    expect(progress.completed).toBe(2);
    expect(progress.total).toBe(schedule.sessions.length);
    expect(progress.percent).toBe(Math.round((2 / schedule.sessions.length) * 100));
    expect(getProgress([])).toEqual({ total: 0, completed: 0, remaining: 0, percent: 0 });
  });

  it('formats durations for display', () => {
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(60)).toBe('1 h');
    expect(formatMinutes(135)).toBe('2 h 15 min');
  });
});

describe('Study Schedule Generator — ICS calendar export', () => {
  it('exports every session as a local-time VEVENT with matching start and end', () => {
    const schedule = generateSchedule(createExampleInputs(START));
    const ics = buildICS(schedule, { now: new Date(Date.UTC(2026, 0, 4, 12, 0, 0)) });
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('PRODID:-//StudentTools Hub//Study Schedule Generator//EN');
    expect(ics).toContain('DTSTAMP:20260104T120000Z');
    const unfolded = ics.replace(/\r\n /g, '');
    const eventCount = (unfolded.match(/BEGIN:VEVENT/g) || []).length;
    expect(eventCount).toBe(schedule.sessions.length);
    expect((unfolded.match(/END:VEVENT/g) || []).length).toBe(eventCount);

    const first = schedule.sessions[0];
    const startStamp = `${first.date.replace(/-/g, '')}T${first.start.replace(':', '')}00`;
    const endStamp = `${first.date.replace(/-/g, '')}T${first.end.replace(':', '')}00`;
    expect(unfolded).toContain(`DTSTART:${startStamp}`);
    expect(unfolded).toContain(`DTEND:${endStamp}`);
    // Floating local times (no Z) are used for DTSTART/DTEND.
    expect(unfolded).not.toMatch(/DTSTART:\d{8}T\d{6}Z/);
    expect(unfolded).toContain('SUMMARY:Study: Mathematics');
    expect(unfolded).toContain('END:VCALENDAR');
  });

  it('escapes special characters and folds long lines to 75 octets', () => {
    const folded = foldIcsLine(`DESCRIPTION:${'A'.repeat(200)}`);
    const parts = folded.split('\r\n');
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) {
      expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    }
    expect(parts.slice(1).every((part) => part.startsWith(' '))).toBe(true);

    const ics = buildICS(
      {
        sessions: [
          {
            id: 'manual-1',
            subjectId: 'subject-1',
            subjectName: 'History, Essay; Part 1',
            colorKey: 'blue',
            date: START,
            start: '17:00',
            end: '17:45',
            startMinutes: 1020,
            endMinutes: 1065,
            durationMinutes: 45,
            deadlineType: 'assignment',
            completed: false,
          },
        ],
      },
      { now: new Date(Date.UTC(2026, 0, 4, 12, 0, 0)) }
    );
    const unfolded = ics.replace(/\r\n /g, '');
    expect(unfolded).toContain('SUMMARY:Study: History\\, Essay\\; Part 1');
    expect(unfolded).toContain('DESCRIPTION:Assignment session for History\\, Essay\\; Part 1. 45 minutes.');
  });

  it('exports an empty but valid calendar when there are no sessions', () => {
    const ics = buildICS({ sessions: [] });
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).not.toContain('BEGIN:VEVENT');
  });
});
