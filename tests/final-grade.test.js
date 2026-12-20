import { describe, expect, it } from 'vitest';
import {
  analyzeFinalExam,
  calculateFinalGrade,
  calculatePointsGrade,
  calculateWeightedGrade,
  FINAL_EXAM_EXAMPLE,
  POINTS_EXAMPLE,
  WEIGHTED_EXAMPLE,
} from '../src/tools/final-grade-calculator/logic.js';

describe('Final Grade Calculator logic', () => {
  it('matches the documented example: 80% current, 30% final, 85% target → 96.67%', () => {
    const result = analyzeFinalExam(FINAL_EXAM_EXAMPLE);
    expect(result.ok).toBe(true);
    expect(result.status).toBe('achievable');
    expect(result.required).toBeCloseTo(96.6666667, 5);
    expect(result.requiredRounded).toBe(96.67);
    expect(result.highestPossible).toBeCloseTo(86, 6);
    expect(result.lowestPossible).toBeCloseTo(56, 6);
    expect(result.message).toContain('96.67%');
  });

  it('reports an achievable target', () => {
    const result = analyzeFinalExam({ currentGrade: 75, desiredGrade: 80, finalWeight: 40 });
    // (80 − 75×0.6) / 0.4 = (80 − 45) / 0.4 = 87.5
    expect(result.status).toBe('achievable');
    expect(result.requiredRounded).toBe(87.5);
  });

  it('reports an impossible target and shows the best possible overall grade', () => {
    const result = analyzeFinalExam({ currentGrade: 60, desiredGrade: 95, finalWeight: 30 });
    // (95 − 42) / 0.3 = 176.67
    expect(result.status).toBe('impossible');
    expect(result.requiredRounded).toBe(176.67);
    expect(result.highestPossible).toBeCloseTo(72, 6);
    expect(result.message).toMatch(/not achievable/);
    expect(result.message).toContain('72.00%');
  });

  it('handles a final exam with zero weight', () => {
    const secured = analyzeFinalExam({ currentGrade: 88, desiredGrade: 85, finalWeight: 0 });
    expect(secured.ok).toBe(true);
    expect(secured.status).toBe('secured');
    expect(secured.special).toBe('zero-weight');
    expect(secured.required).toBeNull();
    expect(secured.message).toMatch(/0% weight/);

    const impossible = analyzeFinalExam({ currentGrade: 70, desiredGrade: 75, finalWeight: 0 });
    expect(impossible.status).toBe('impossible');
    expect(impossible.special).toBe('zero-weight');
    expect(impossible.message).toMatch(/no final exam score can change it/);
  });

  it('handles a final exam worth 100% of the grade', () => {
    const result = analyzeFinalExam({ currentGrade: 40, desiredGrade: 85, finalWeight: 100 });
    expect(result.ok).toBe(true);
    expect(result.status).toBe('achievable');
    expect(result.special).toBe('full-weight');
    expect(result.requiredRounded).toBe(85);
    expect(result.highestPossible).toBeCloseTo(100, 6);
    expect(result.lowestPossible).toBeCloseTo(0, 6);
    expect(result.message).toMatch(/100% of your grade/);
  });

  it('reports a target that is already mathematically secured', () => {
    const result = analyzeFinalExam({ currentGrade: 90, desiredGrade: 85, finalWeight: 20 });
    // Lowest possible = 90 × 0.8 = 72, so 85 requires (−? ) (85−72)/0.2 = 65; wait, not secured.
    // Use a case where the current contribution alone clears the target.
    expect(result.status).toBe('achievable');
    const secured = analyzeFinalExam({ currentGrade: 90, desiredGrade: 80, finalWeight: 10 });
    // (80 − 90×0.9) / 0.1 = (80 − 81) / 0.1 = −10
    expect(secured.status).toBe('secured');
    expect(secured.required).toBeLessThan(0);
    expect(secured.message).toMatch(/already secured/);
    expect(secured.message).toContain('81.00%');
  });

  it('flags missing or invalid inputs', () => {
    const missing = analyzeFinalExam({ currentGrade: '', desiredGrade: 85, finalWeight: 30 });
    expect(missing.ok).toBe(false);
    expect(missing.status).toBe('invalid');
    expect(missing.errors.join(' ')).toMatch(/current grade/i);

    const over = analyzeFinalExam({ currentGrade: 101, desiredGrade: 85, finalWeight: 30 });
    expect(over.ok).toBe(false);
    expect(over.errors.join(' ')).toMatch(/between 0% and 100%/);

    const negativeWeight = analyzeFinalExam({ currentGrade: 80, desiredGrade: 85, finalWeight: -5 });
    expect(negativeWeight.ok).toBe(false);
    expect(negativeWeight.errors.join(' ')).toMatch(/Final exam weight/);

    const nan = analyzeFinalExam({ currentGrade: 'abc', desiredGrade: 'x', finalWeight: '' });
    expect(nan.ok).toBe(false);
    expect(nan.errors.length).toBe(3);
  });

  it('compares a target grade with a pass/fail threshold', () => {
    const result = calculateFinalGrade(FINAL_EXAM_EXAMPLE);
    expect(result.ok).toBe(true);
    expect(result.target.requiredRounded).toBe(96.67);
    // Passing at 60%: (60 − 56) / 0.3 = 13.33%
    expect(result.pass.requiredRounded).toBe(13.33);
    expect(result.pass.status).toBe('achievable');

    const passSecured = calculateFinalGrade({ currentGrade: 90, desiredGrade: 95, finalWeight: 20, passThreshold: 60 });
    expect(passSecured.pass.status).toBe('secured');
  });

  it('rejects an invalid pass threshold', () => {
    const result = calculateFinalGrade({ ...FINAL_EXAM_EXAMPLE, passThreshold: 120 });
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toMatch(/Pass threshold/);
  });

  it('calculates weighted assignment categories with ungraded work', () => {
    const result = calculateWeightedGrade(WEIGHTED_EXAMPLE);
    expect(result.ok).toBe(true);
    expect(result.weightsValid).toBe(true);
    expect(result.totalWeight).toBe(100);
    expect(result.gradedWeight).toBe(65);
    expect(result.remainingWeight).toBe(35);
    // 20×0.92 + 20×0.84 + 25×0.78 = 18.4 + 16.8 + 19.5 = 54.7
    expect(result.earnedPoints).toBeCloseTo(54.7, 8);
    expect(result.completedAverageRounded).toBe(84.15);
    expect(result.target.status).toBe('achievable');
    // (85 − 54.7) / 35 × 100 = 86.5714…
    expect(result.target.requiredOnRemainingRounded).toBe(86.57);
    expect(result.highestPossible).toBeCloseTo(89.7, 8);
  });

  it('handles weighted categories where the target is secured or impossible', () => {
    const secured = calculateWeightedGrade({
      target: 75,
      categories: [
        { name: 'Homework', weight: 80, score: 95 },
        { name: 'Final', weight: 20, score: '' },
      ],
    });
    expect(secured.target.status).toBe('secured');

    const impossible = calculateWeightedGrade({
      target: 95,
      categories: [
        { name: 'Homework', weight: 70, score: 70 },
        { name: 'Final', weight: 30, score: '' },
      ],
    });
    expect(impossible.target.status).toBe('impossible');
    expect(impossible.highestPossible).toBeCloseTo(79, 8);

    const allGraded = calculateWeightedGrade({
      target: 80,
      categories: [
        { name: 'Paper', weight: 50, score: 88 },
        { name: 'Exam', weight: 50, score: 76 },
      ],
    });
    expect(allGraded.target.status).toBe('secured');
    expect(allGraded.remainingWeight).toBe(0);
    expect(allGraded.earnedPointsRounded).toBe(82);
  });

  it('validates that category weights add up to 100%', () => {
    const result = calculateWeightedGrade({
      target: 85,
      categories: [
        { name: 'Homework', weight: 20, score: 90 },
        { name: 'Exam', weight: 50, score: '' },
      ],
    });
    expect(result.ok).toBe(true);
    expect(result.weightsValid).toBe(false);
    expect(result.totalWeight).toBe(70);
    expect(result.warnings.join(' ')).toMatch(/add up to 70%/);
    expect(result.target).toBeNull();

    const over = calculateWeightedGrade({
      categories: [
        { name: 'A', weight: 60, score: 80 },
        { name: 'B', weight: 60, score: 80 },
      ],
    });
    expect(over.weightsValid).toBe(false);
    expect(over.warnings.join(' ')).toMatch(/120%/);

    const zero = calculateWeightedGrade({
      categories: [{ name: 'Nothing', weight: 0, score: 80 }],
    });
    expect(zero.ok).toBe(false);
    expect(zero.errors.join(' ')).toMatch(/weight greater than zero/);
  });

  it('rejects invalid weighted scores and weights', () => {
    const result = calculateWeightedGrade({
      categories: [
        { name: 'Bad weight', weight: -10, score: 80 },
        { name: 'Bad score', weight: 50, score: 120 },
      ],
    });
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBe(2);
  });

  it('handles a course with no graded categories yet', () => {
    const result = calculateWeightedGrade({
      target: 85,
      categories: [
        { name: 'Homework', weight: 40, score: '' },
        { name: 'Final', weight: 60, score: '' },
      ],
    });
    expect(result.ok).toBe(true);
    expect(result.gradedWeight).toBe(0);
    expect(result.completedAverage).toBeNull();
    expect(result.target.status).toBe('achievable');
    expect(result.target.requiredOnRemainingRounded).toBe(85);
  });

  it('calculates the points needed on a points-based final exam', () => {
    const result = calculatePointsGrade(POINTS_EXAMPLE);
    expect(result.ok).toBe(true);
    // Current: 680/800 = 85%. Total points = 1000. Target 85% = 850 points.
    // Needed on final = 850 − 680 = 170 out of 200 = 85%.
    expect(result.currentGradeRounded).toBe(85);
    expect(result.requiredPointsRounded).toBe(170);
    expect(result.requiredPercentRounded).toBe(85);
    expect(result.status).toBe('achievable');
    expect(result.finalWeight).toBeCloseTo(20, 6);

    const impossible = calculatePointsGrade({ ...POINTS_EXAMPLE, target: 95 });
    expect(impossible.status).toBe('impossible');
    expect(impossible.highestPossible).toBeCloseTo(88, 6);

    const secured = calculatePointsGrade({ ...POINTS_EXAMPLE, target: 65 });
    expect(secured.status).toBe('secured');
  });

  it('validates points-based inputs', () => {
    const result = calculatePointsGrade({ pointsEarned: -1, pointsPossible: 0, finalPointsPossible: 0, target: 120 });
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBe(4);
  });
});
