import { describe, expect, it } from 'vitest';
import {
  calculateGPA,
  createDefaultCustomScale,
  formatGpa,
  getGradeOptions,
  getScaleMaxPoints,
  validateCustomScale,
  GPA_EXAMPLE,
} from '../src/tools/gpa-calculator/logic.js';

describe('GPA Calculator logic', () => {
  it('calculates a single course', () => {
    const result = calculateGPA({
      scale: 'standard',
      courses: [{ name: 'Biology', grade: 'A', points: 4.0, credits: 4, included: true }],
    });
    expect(result.ok).toBe(true);
    expect(result.gpa).toBeCloseTo(4.0, 6);
    expect(result.totalCredits).toBe(4);
    expect(result.totalQualityPoints).toBe(16);
  });

  it('calculates multiple courses and matches the documented example (3.43)', () => {
    const result = calculateGPA(GPA_EXAMPLE);
    expect(result.ok).toBe(true);
    // Mathematics: 4.0 × 3 = 12.0; English: 3.0 × 4 = 12.0; 24 / 7 = 3.42857…
    expect(result.totalQualityPoints).toBe(24);
    expect(result.totalCredits).toBe(7);
    expect(formatGpa(result.gpa)).toBe('3.43');
    expect(result.breakdown).toHaveLength(2);
    expect(result.breakdown[0]).toMatchObject({ name: 'Mathematics', credits: 3, points: 4, qualityPoints: 12 });
    expect(result.breakdown[1]).toMatchObject({ name: 'English', credits: 4, points: 3, qualityPoints: 12 });
  });

  it('weights courses by different credit hours', () => {
    const result = calculateGPA({
      scale: 'plusminus',
      courses: [
        { name: 'Seminar', grade: 'A', points: 4.0, credits: 1, included: true },
        { name: 'Lecture', grade: 'C', points: 2.0, credits: 4, included: true },
      ],
    });
    expect(result.ok).toBe(true);
    // (4×1 + 2×4) / 5 = 12 / 5 = 2.4
    expect(result.gpa).toBeCloseTo(2.4, 6);
    expect(result.totalCredits).toBe(5);
    expect(result.totalQualityPoints).toBe(12);
  });

  it('supports plus/minus values and custom grading scales', () => {
    const plusMinus = calculateGPA({
      scale: 'plusminus',
      courses: [
        { name: 'A− course', grade: 'A−', points: 3.7, credits: 3, included: true },
        { name: 'B+ course', grade: 'B+', points: 3.3, credits: 3, included: true },
      ],
    });
    expect(plusMinus.gpa).toBeCloseTo(3.5, 6);

    const custom = createDefaultCustomScale().map((grade) => {
      if (grade.label === 'A') return { ...grade, points: 5.0 };
      if (grade.label === 'B') return { ...grade, points: 4.0 };
      return grade;
    });
    const result = calculateGPA({
      scale: 'custom',
      customGrades: custom,
      courses: [
        { name: 'Honors A', grade: 'A', points: 5.0, credits: 3, included: true },
        { name: 'Honors B', grade: 'B', points: 4.0, credits: 3, included: true },
      ],
    });
    expect(result.ok).toBe(true);
    expect(result.gpa).toBeCloseTo(4.5, 6);
    expect(result.scaleMax).toBe(5);
    expect(getScaleMaxPoints('custom', custom)).toBe(5);
  });

  it('rejects invalid custom scales', () => {
    const errors = validateCustomScale([
      { label: 'A', points: 4 },
      { label: 'A', points: -1 },
    ]);
    expect(errors.some((e) => e.includes('more than once'))).toBe(true);
    expect(errors.some((e) => e.includes('0 to 20'))).toBe(true);
    expect(validateCustomScale([])).toHaveLength(1);
  });

  it('calculates cumulative GPA from previous GPA, previous credits, and new courses', () => {
    const result = calculateGPA({
      mode: 'cumulative',
      scale: 'standard',
      previousGpa: 3.2,
      previousCredits: 60,
      courses: [
        { name: 'Mathematics', grade: 'A', points: 4.0, credits: 3, included: true },
        { name: 'English', grade: 'B', points: 3.0, credits: 4, included: true },
      ],
    });
    expect(result.ok).toBe(true);
    // Previous quality points = 3.2 × 60 = 192; new = 24; total = 216 / 67 = 3.22388…
    expect(result.cumulative.updatedGpa).toBeCloseTo(216 / 67, 8);
    expect(result.cumulative.updatedGpaRounded).toBe(3.22);
    expect(result.cumulative.totalCredits).toBe(67);
    expect(result.cumulative.totalQualityPoints).toBe(216);
  });

  it('uses the new-course GPA when there are zero previous credits', () => {
    const result = calculateGPA({
      mode: 'cumulative',
      scale: 'standard',
      previousGpa: '',
      previousCredits: 0,
      courses: GPA_EXAMPLE.courses,
    });
    expect(result.ok).toBe(true);
    expect(result.cumulative.updatedGpa).toBeCloseTo(24 / 7, 8);
    expect(result.cumulative.totalCredits).toBe(7);
  });

  it('excludes pass/fail and ungraded courses', () => {
    const result = calculateGPA({
      scale: 'standard',
      courses: [
        { name: 'Mathematics', grade: 'A', points: 4.0, credits: 3, included: true },
        { name: 'Yoga', grade: 'P', points: 4.0, credits: 2, included: false },
        { name: 'Research', grade: 'I', points: 0, credits: 3, included: false },
      ],
    });
    expect(result.ok).toBe(true);
    expect(result.gpa).toBeCloseTo(4.0, 6);
    expect(result.totalCredits).toBe(3);
    expect(result.breakdown).toHaveLength(1);
    expect(result.excluded).toHaveLength(2);
    expect(result.excluded[0].reason).toMatch(/Not included/);
  });

  it('excludes zero-credit courses with a warning', () => {
    const result = calculateGPA({
      scale: 'standard',
      courses: [
        { name: 'Math', grade: 'A', points: 4.0, credits: 3, included: true },
        { name: 'Orientation', grade: 'A', points: 4.0, credits: 0, included: true },
      ],
    });
    expect(result.ok).toBe(true);
    expect(result.totalCredits).toBe(3);
    expect(result.excluded).toEqual([{ index: 1, name: 'Orientation', grade: 'A', credits: 0, reason: 'Zero credit hours' }]);
    expect(result.warnings[0]).toMatch(/0 credit hours/);
  });

  it('reports invalid inputs instead of producing NaN or Infinity', () => {
    const negative = calculateGPA({
      scale: 'standard',
      courses: [{ name: 'Math', grade: 'A', points: 4.0, credits: -3, included: true }],
    });
    expect(negative.ok).toBe(false);
    expect(negative.gpa).toBeNaN();
    expect(negative.errors[0]).toMatch(/credit hours/);

    const badPoints = calculateGPA({
      scale: 'standard',
      courses: [{ name: 'Math', grade: 'A', points: 'abc', credits: 3, included: true }],
    });
    expect(badPoints.ok).toBe(false);
    expect(badPoints.errors[0]).toMatch(/grade point value/);

    const empty = calculateGPA({ scale: 'standard', courses: [] });
    expect(empty.ok).toBe(false);
    expect(empty.errors.length).toBeGreaterThan(0);

    const allExcluded = calculateGPA({
      scale: 'standard',
      courses: [{ name: 'Yoga', grade: 'P', points: 4, credits: 2, included: false }],
    });
    expect(allExcluded.ok).toBe(false);
    expect(allExcluded.errors.join(' ')).toMatch(/at least one included course/);
  });

  it('validates cumulative inputs', () => {
    const missingPrev = calculateGPA({
      mode: 'cumulative',
      scale: 'standard',
      previousGpa: '',
      previousCredits: 30,
      courses: GPA_EXAMPLE.courses,
    });
    expect(missingPrev.ok).toBe(false);
    expect(missingPrev.errors.join(' ')).toMatch(/previous cumulative GPA/i);

    const outOfRange = calculateGPA({
      mode: 'cumulative',
      scale: 'standard',
      previousGpa: 4.5,
      previousCredits: 30,
      courses: GPA_EXAMPLE.courses,
    });
    expect(outOfRange.ok).toBe(false);
    expect(outOfRange.errors.join(' ')).toMatch(/between 0 and 4.0/);

    const badCredits = calculateGPA({
      mode: 'cumulative',
      scale: 'standard',
      previousGpa: 3.5,
      previousCredits: -1,
      courses: GPA_EXAMPLE.courses,
    });
    expect(badCredits.ok).toBe(false);
    expect(badCredits.errors.join(' ')).toMatch(/Previous completed credits/);
  });

  it('offers excluded grade codes alongside scale grades', () => {
    const options = getGradeOptions('plusminus');
    expect(options.find((g) => g.label === 'A−')).toMatchObject({ points: 3.7, excluded: false });
    expect(options.find((g) => g.label === 'P')).toMatchObject({ excluded: true });
  });
});
