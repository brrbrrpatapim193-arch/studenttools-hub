/**
 * GPA Calculator — pure calculation logic (no DOM).
 *
 * GPA = total quality points / total included credits
 * Quality points for a course = grade point value * credit hours
 */

export const STANDARD_SCALE = Object.freeze([
  { label: 'A', points: 4.0 },
  { label: 'B', points: 3.0 },
  { label: 'C', points: 2.0 },
  { label: 'D', points: 1.0 },
  { label: 'F', points: 0.0 },
]);

export const PLUS_MINUS_SCALE = Object.freeze([
  { label: 'A', points: 4.0 },
  { label: 'A−', points: 3.7 },
  { label: 'B+', points: 3.3 },
  { label: 'B', points: 3.0 },
  { label: 'B−', points: 2.7 },
  { label: 'C+', points: 2.3 },
  { label: 'C', points: 2.0 },
  { label: 'C−', points: 1.7 },
  { label: 'D+', points: 1.3 },
  { label: 'D', points: 1.0 },
  { label: 'D−', points: 0.7 },
  { label: 'F', points: 0.0 },
]);

export const EXCLUDED_GRADES = Object.freeze([
  { label: 'P', name: 'Pass — excluded from GPA', excluded: true },
  { label: 'NP', name: 'No pass — excluded from GPA', excluded: true },
  { label: 'CR', name: 'Credit — excluded from GPA', excluded: true },
  { label: 'NC', name: 'No credit — excluded from GPA', excluded: true },
  { label: 'I', name: 'Incomplete — excluded from GPA', excluded: true },
  { label: 'W', name: 'Withdrawn — excluded from GPA', excluded: true },
  { label: 'AU', name: 'Audit — excluded from GPA', excluded: true },
]);

export const GRADE_SCALES = Object.freeze({
  standard: {
    id: 'standard',
    name: 'Standard 4.0',
    description: 'Whole-letter grades only: A = 4.0, B = 3.0, C = 2.0, D = 1.0, F = 0.0.',
    grades: STANDARD_SCALE,
  },
  plusminus: {
    id: 'plusminus',
    name: '4.0 with plus/minus',
    description: 'Adds +/- steps such as A− = 3.7, B+ = 3.3, and B− = 2.7.',
    grades: PLUS_MINUS_SCALE,
  },
  custom: {
    id: 'custom',
    name: 'Custom scale',
    description: 'Edit the letter labels and grade point values to match your school.',
    grades: PLUS_MINUS_SCALE,
  },
});

export const GPA_EXAMPLE = Object.freeze({
  mode: 'semester',
  scale: 'standard',
  courses: [
    { name: 'Mathematics', grade: 'A', points: 4.0, credits: 3, included: true },
    { name: 'English', grade: 'B', points: 3.0, credits: 4, included: true },
  ],
});

export function roundTo(value, decimals = 2) {
  if (!Number.isFinite(value)) return NaN;
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function toNumber(value) {
  if (value === null || value === undefined) return NaN;
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  const trimmed = String(value).trim();
  if (trimmed === '') return NaN;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : NaN;
}

export function createDefaultCustomScale() {
  return PLUS_MINUS_SCALE.map((grade) => ({ ...grade }));
}

export function getScaleGrades(scaleId, customGrades) {
  if (scaleId === 'custom') {
    return Array.isArray(customGrades) ? customGrades : createDefaultCustomScale();
  }
  const scale = GRADE_SCALES[scaleId] || GRADE_SCALES.standard;
  return scale.grades.map((grade) => ({ ...grade }));
}

/** Grade options for a <select>, including pass/fail and ungraded codes. */
export function getGradeOptions(scaleId, customGrades) {
  const active = getScaleGrades(scaleId, customGrades)
    .filter((grade) => grade && String(grade.label || '').trim() !== '')
    .map((grade) => ({ label: String(grade.label).trim(), points: toNumber(grade.points), excluded: false }));
  return [...active, ...EXCLUDED_GRADES.map((grade) => ({ ...grade }))];
}

export function validateCustomScale(customGrades) {
  const errors = [];
  const grades = Array.isArray(customGrades) ? customGrades : [];
  if (grades.length === 0) {
    errors.push('Add at least one grade to your custom scale.');
    return errors;
  }
  const seen = new Set();
  grades.forEach((grade, index) => {
    const label = String(grade?.label ?? '').trim();
    const points = toNumber(grade?.points);
    if (!label) errors.push(`Custom scale row ${index + 1}: enter a letter grade label.`);
    if (label && seen.has(label.toLowerCase())) {
      errors.push(`Custom scale: the grade label "${label}" appears more than once.`);
    }
    if (label) seen.add(label.toLowerCase());
    if (!Number.isFinite(points) || points < 0 || points > 20) {
      errors.push(`Custom scale "${label || `row ${index + 1}`}": grade points must be a number from 0 to 20.`);
    }
  });
  return errors;
}

export function getScaleMaxPoints(scaleId, customGrades) {
  const grades = getScaleGrades(scaleId, customGrades);
  const values = grades.map((grade) => toNumber(grade.points)).filter((n) => Number.isFinite(n) && n >= 0);
  return values.length ? Math.max(...values) : 4.0;
}

/**
 * Calculate semester GPA and, when requested, an updated cumulative GPA.
 * @param {object} input
 */
export function calculateGPA(input = {}) {
  const mode = input.mode === 'cumulative' ? 'cumulative' : 'semester';
  const scaleId = ['standard', 'plusminus', 'custom'].includes(input.scale) ? input.scale : 'standard';
  const customGrades = scaleId === 'custom' ? input.customGrades : undefined;
  const courses = Array.isArray(input.courses) ? input.courses : [];
  const errors = [];
  const warnings = [];
  const breakdown = [];
  const excluded = [];

  if (scaleId === 'custom') {
    errors.push(...validateCustomScale(customGrades));
  }

  if (courses.length === 0) {
    errors.push('Add at least one course before calculating your GPA.');
  }

  courses.forEach((course, index) => {
    const position = index + 1;
    const name = String(course?.name ?? '').trim() || `Course ${position}`;
    const grade = String(course?.grade ?? '').trim();
    const includedFlag = course?.included !== false;
    const credits = toNumber(course?.credits);
    const points = toNumber(course?.points);

    if (!includedFlag) {
      excluded.push({ index, name, grade, credits: Number.isFinite(credits) ? credits : null, reason: 'Not included in GPA' });
      return;
    }

    if (!Number.isFinite(credits) || credits < 0) {
      errors.push(`${name}: credit hours must be a number of 0 or more.`);
      return;
    }
    if (credits === 0) {
      excluded.push({ index, name, grade, credits: 0, reason: 'Zero credit hours' });
      warnings.push(`${name} has 0 credit hours, so it is excluded from the GPA calculation.`);
      return;
    }
    if (!Number.isFinite(points) || points < 0 || points > 20) {
      errors.push(`${name}: grade point value must be a number from 0 to 20.`);
      return;
    }

    const qualityPoints = points * credits;
    breakdown.push({
      index,
      name,
      grade,
      credits,
      points,
      qualityPoints,
      included: true,
    });
  });

  const totalCredits = breakdown.reduce((sum, course) => sum + course.credits, 0);
  const totalQualityPoints = breakdown.reduce((sum, course) => sum + course.qualityPoints, 0);

  if (breakdown.length === 0 && errors.length === 0) {
    errors.push('Add at least one included course with credit hours greater than zero.');
  }

  const scaleMax = getScaleMaxPoints(scaleId, customGrades);
  const gpa = totalCredits > 0 ? totalQualityPoints / totalCredits : NaN;

  let cumulative = null;
  if (mode === 'cumulative') {
    const previousGpa = input.previousGpa === '' || input.previousGpa === null || input.previousGpa === undefined ? NaN : toNumber(input.previousGpa);
    const previousCredits = input.previousCredits === '' || input.previousCredits === null || input.previousCredits === undefined ? NaN : toNumber(input.previousCredits);

    if (!Number.isFinite(previousCredits) || previousCredits < 0) {
      errors.push('Previous completed credits must be a number of 0 or more.');
    }
    if (previousCredits > 0) {
      if (!Number.isFinite(previousGpa)) {
        errors.push('Enter your previous cumulative GPA.');
      } else if (previousGpa < 0 || previousGpa > scaleMax) {
        errors.push(`Previous cumulative GPA must be between 0 and ${scaleMax.toFixed(1)} on this scale.`);
      }
    } else if (previousCredits === 0) {
      // No prior coursework: the updated cumulative GPA equals the new-course GPA.
      if (Number.isFinite(previousGpa) && (previousGpa < 0 || previousGpa > scaleMax)) {
        errors.push(`Previous cumulative GPA must be between 0 and ${scaleMax.toFixed(1)} on this scale.`);
      }
    }

    if (Number.isFinite(previousCredits) && previousCredits >= 0 && totalCredits > 0) {
      const usablePreviousGpa = previousCredits > 0 && Number.isFinite(previousGpa) ? previousGpa : 0;
      const previousQualityPoints = usablePreviousGpa * previousCredits;
      const combinedCredits = previousCredits + totalCredits;
      const combinedQualityPoints = previousQualityPoints + totalQualityPoints;
      const updatedGpa = combinedCredits > 0 ? combinedQualityPoints / combinedCredits : NaN;
      cumulative = {
        previousGpa: previousCredits > 0 ? previousGpa : null,
        previousCredits,
        previousQualityPoints,
        newGpa: gpa,
        newCredits: totalCredits,
        newQualityPoints: totalQualityPoints,
        updatedGpa,
        updatedGpaRounded: roundTo(updatedGpa, 2),
        totalCredits: combinedCredits,
        totalQualityPoints: combinedQualityPoints,
      };
    }
  }

  const ok = errors.length === 0;
  return {
    ok,
    mode,
    scaleId,
    errors,
    warnings,
    gpa: ok ? gpa : NaN,
    gpaRounded: ok ? roundTo(gpa, 2) : NaN,
    totalCredits: ok ? totalCredits : 0,
    totalQualityPoints: ok ? totalQualityPoints : 0,
    scaleMax,
    breakdown,
    excluded,
    cumulative: ok ? cumulative : null,
  };
}

export function formatGpa(value) {
  return Number.isFinite(value) ? value.toFixed(2) : '—';
}

export function formatCredits(value) {
  if (!Number.isFinite(value)) return '—';
  return Number.isInteger(value) ? String(value) : String(roundTo(value, 2));
}

export function formatQualityPoints(value) {
  if (!Number.isFinite(value)) return '—';
  return roundTo(value, 2).toFixed(2);
}
