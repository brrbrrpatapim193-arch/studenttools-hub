/**
 * Final Grade Calculator — pure calculation logic (no DOM).
 *
 * Required final exam grade =
 *   (Target grade − Current grade × Completed weight) ÷ Final exam weight
 * where weights are decimals (30% = 0.30).
 */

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

export function formatPercent(value, decimals = 2) {
  if (!Number.isFinite(value)) return '—';
  return `${roundTo(value, decimals).toFixed(decimals)}%`;
}

export function formatPoints(value, decimals = 2) {
  if (!Number.isFinite(value)) return '—';
  return roundTo(value, decimals).toFixed(decimals);
}

const EPS = 1e-9;

/**
 * Analyze the score needed on a final exam.
 * @param {{currentGrade: number|string, desiredGrade: number|string, finalWeight: number|string}} input
 */
export function analyzeFinalExam(input = {}) {
  const errors = [];
  const currentGrade = toNumber(input.currentGrade);
  const desiredGrade = toNumber(input.desiredGrade);
  const finalWeight = toNumber(input.finalWeight);

  if (!Number.isFinite(currentGrade)) {
    errors.push('Enter your current grade as a percentage.');
  } else if (currentGrade < 0 || currentGrade > 100) {
    errors.push('Current grade must be between 0% and 100%.');
  }

  if (!Number.isFinite(desiredGrade)) {
    errors.push('Enter your desired overall grade as a percentage.');
  } else if (desiredGrade < 0 || desiredGrade > 100) {
    errors.push('Desired overall grade must be between 0% and 100%.');
  }

  if (!Number.isFinite(finalWeight)) {
    errors.push('Enter the final exam weight as a percentage.');
  } else if (finalWeight < 0 || finalWeight > 100) {
    errors.push('Final exam weight must be between 0% and 100%.');
  }

  if (errors.length > 0) {
    return {
      ok: false,
      errors,
      status: 'invalid',
      special: null,
      currentGrade: Number.isFinite(currentGrade) ? currentGrade : null,
      desiredGrade: Number.isFinite(desiredGrade) ? desiredGrade : null,
      finalWeight: Number.isFinite(finalWeight) ? finalWeight : null,
      required: null,
      requiredRounded: null,
      highestPossible: null,
      lowestPossible: null,
      message: '',
      assumption: '',
    };
  }

  const completedWeight = 100 - finalWeight;
  const currentContribution = (currentGrade * completedWeight) / 100;
  const highestPossible = currentContribution + finalWeight;
  const lowestPossible = currentContribution;
  const displayCurrent = roundTo(currentGrade, 2);
  const displayDesired = roundTo(desiredGrade, 2);
  const displayWeight = roundTo(finalWeight, 2);

  // Final exam has zero weight: the overall grade is simply the current grade.
  if (finalWeight <= EPS) {
    const secured = currentGrade + EPS >= desiredGrade;
    return {
      ok: true,
      errors: [],
      status: secured ? 'secured' : 'impossible',
      special: 'zero-weight',
      currentGrade,
      desiredGrade,
      finalWeight,
      required: null,
      requiredRounded: null,
      highestPossible,
      lowestPossible,
      message: secured
        ? `Your final exam has 0% weight, so your overall grade stays at your current ${formatPercent(displayCurrent)}. That already meets your ${formatPercent(displayDesired)} target.`
        : `Your final exam has 0% weight, so your overall grade stays at your current ${formatPercent(displayCurrent)}. That is below your ${formatPercent(displayDesired)} target, and no final exam score can change it.`,
      assumption:
        'Assumes the final exam does not count toward your course grade and your current grade includes all graded work.',
    };
  }

  const required = (desiredGrade - currentContribution) / (finalWeight / 100);
  const requiredRounded = roundTo(required, 2);
  let status;
  let message;

  if (required <= EPS) {
    status = 'secured';
    if (finalWeight >= 100 - EPS && desiredGrade <= EPS) {
      message = 'Your target is 0%, so it is already secured regardless of your final exam score.';
    } else {
      message = `Your ${formatPercent(displayDesired)} target is already secured — even a 0% on the final leaves you at ${formatPercent(lowestPossible)} overall.`;
    }
  } else if (required > 100 + EPS) {
    status = 'impossible';
    const shortfall = roundTo(desiredGrade - highestPossible, 2);
    if (finalWeight >= 100 - EPS) {
      message = `Your final exam counts for 100% of your grade. Reaching ${formatPercent(displayDesired)} overall would require ${formatPercent(requiredRounded)}, which is above the 100% maximum.`;
    } else {
      message = `A ${formatPercent(displayDesired)} overall is not achievable with a ${formatPercent(displayWeight)} final exam. Even a 100% on the final gives you ${formatPercent(highestPossible)} — ${shortfall.toFixed(2)} percentage points short.`;
    }
  } else {
    status = 'achievable';
    message =
      finalWeight >= 100 - EPS
        ? `Your final exam counts for 100% of your grade, so you need at least ${formatPercent(requiredRounded)} on it to reach ${formatPercent(displayDesired)} overall.`
        : `You need at least ${formatPercent(requiredRounded)} on the final exam to reach ${formatPercent(displayDesired)} overall.`;
  }

  const special = finalWeight >= 100 - EPS ? 'full-weight' : null;
  const assumption =
    finalWeight >= 100 - EPS
      ? 'Assumes the final exam is the only graded component in the course. Scores are rounded only for display.'
      : 'Assumes your current grade covers all completed work and the final exam is the only remaining component. Scores are rounded only for display.';

  return {
    ok: true,
    errors: [],
    status,
    special,
    currentGrade,
    desiredGrade,
    finalWeight,
    completedWeight,
    currentContribution,
    highestPossible,
    lowestPossible,
    required,
    requiredRounded,
    message,
    assumption,
  };
}

/**
 * Target-grade analysis plus an optional pass/fail threshold comparison.
 */
export function calculateFinalGrade(input = {}) {
  const target = analyzeFinalExam(input);
  const errors = [...target.errors];
  let pass = null;

  const hasPass = input.passThreshold !== undefined && input.passThreshold !== null && String(input.passThreshold).trim() !== '';
  if (hasPass) {
    const passThreshold = toNumber(input.passThreshold);
    if (!Number.isFinite(passThreshold)) {
      errors.push('Pass threshold must be a percentage between 0% and 100%.');
    } else if (passThreshold < 0 || passThreshold > 100) {
      errors.push('Pass threshold must be between 0% and 100%.');
    } else {
      pass = analyzeFinalExam({
        currentGrade: input.currentGrade,
        desiredGrade: input.passThreshold,
        finalWeight: input.finalWeight,
      });
      if (!pass.ok) errors.push(...pass.errors.filter((e) => !errors.includes(e)));
    }
  }

  return {
    ok: errors.length === 0,
    errors: [...new Set(errors)],
    target,
    pass,
  };
}

/**
 * Weighted assignment categories. A blank score means "not graded yet".
 */
export function calculateWeightedGrade(input = {}) {
  const categoriesInput = Array.isArray(input.categories) ? input.categories : [];
  const targetValue = toNumber(input.target);
  const errors = [];
  const warnings = [];
  const categories = [];

  if (categoriesInput.length === 0) {
    errors.push('Add at least one assignment category.');
  }

  categoriesInput.forEach((category, index) => {
    const position = index + 1;
    const name = String(category?.name ?? '').trim() || `Category ${position}`;
    const weight = toNumber(category?.weight);
    const rawScore = category?.score;
    const scoreBlank = rawScore === null || rawScore === undefined || String(rawScore).trim() === '';
    const score = scoreBlank ? null : toNumber(rawScore);

    if (!Number.isFinite(weight) || weight < 0 || weight > 100) {
      errors.push(`${name}: category weight must be a number between 0% and 100%.`);
      return;
    }
    if (!scoreBlank && (!Number.isFinite(score) || score < 0 || score > 100)) {
      errors.push(`${name}: score must be blank or a number between 0% and 100%.`);
      return;
    }

    const graded = score !== null;
    categories.push({
      index,
      name,
      weight,
      score,
      graded,
      earnedPoints: graded ? (weight * score) / 100 : 0,
    });
  });

  if (input.target !== undefined && input.target !== null && String(input.target).trim() !== '') {
    if (!Number.isFinite(targetValue) || targetValue < 0 || targetValue > 100) {
      errors.push('Target grade must be a number between 0% and 100%.');
    }
  }

  const totalWeight = categories.reduce((sum, c) => sum + c.weight, 0);
  const gradedCategories = categories.filter((c) => c.graded);
  const gradedWeight = gradedCategories.reduce((sum, c) => sum + c.weight, 0);
  const remainingWeight = Math.max(0, totalWeight - gradedWeight);
  const earnedPoints = gradedCategories.reduce((sum, c) => sum + c.earnedPoints, 0);
  const completedAverage = gradedWeight > 0 ? (earnedPoints / gradedWeight) * 100 : null;

  if (categories.length > 0 && totalWeight <= EPS) {
    errors.push('At least one category needs a weight greater than zero.');
  }

  const weightsValid = categories.length > 0 && Math.abs(totalWeight - 100) < 0.005;
  if (categories.length > 0 && totalWeight > EPS && !weightsValid) {
    warnings.push(
      `Category weights add up to ${roundTo(totalWeight, 2)}%, not 100%. Adjust the weights before relying on the overall grade or target comparison.`
    );
  }

  const ok = errors.length === 0;
  let target = null;
  let highestPossible = null;
  let lowestPossible = null;

  if (ok && weightsValid) {
    highestPossible = earnedPoints + remainingWeight;
    lowestPossible = earnedPoints;
    const targetNumber = Number.isFinite(targetValue) ? targetValue : null;

    if (remainingWeight <= EPS) {
      const met = targetNumber === null ? null : earnedPoints + EPS >= targetNumber;
      target = {
        target: targetNumber,
        status: targetNumber === null ? null : met ? 'secured' : 'impossible',
        requiredOnRemaining: null,
        requiredOnRemainingRounded: null,
        message:
          targetNumber === null
            ? `All categories are graded. Your final grade is ${formatPercent(earnedPoints)}.`
            : met
              ? `All categories are graded. Your final grade is ${formatPercent(earnedPoints)}, which meets your ${formatPercent(targetNumber)} target.`
              : `All categories are graded. Your final grade is ${formatPercent(earnedPoints)}, which is below your ${formatPercent(targetNumber)} target. No ungraded work remains.`,
      };
    } else if (targetNumber !== null) {
      // (Target − earned weighted points) ÷ remaining weight × 100
      const requiredPercent = ((targetNumber - earnedPoints) / remainingWeight) * 100;
      const requiredRounded = roundTo(requiredPercent, 2);
      let status;
      let message;
      if (requiredPercent <= EPS) {
        status = 'secured';
        message = `Your ${formatPercent(targetNumber)} target is already secured. Even 0% on the remaining ${formatPercent(remainingWeight)} of the course leaves you at ${formatPercent(earnedPoints)} overall.`;
      } else if (requiredPercent > 100 + EPS) {
        status = 'impossible';
        message = `Reaching ${formatPercent(targetNumber)} overall is not possible from the remaining work. Even 100% on the remaining ${formatPercent(remainingWeight)} would give you ${formatPercent(highestPossible)} overall.`;
      } else {
        status = 'achievable';
        message = `You need at least ${formatPercent(requiredRounded)} on the remaining ${formatPercent(remainingWeight)} of the course to reach ${formatPercent(targetNumber)} overall.`;
      }
      target = {
        target: targetNumber,
        status,
        requiredOnRemaining: requiredPercent,
        requiredOnRemainingRounded: requiredRounded,
        message,
      };
    }
  }

  return {
    ok,
    errors,
    warnings,
    weightsValid,
    totalWeight: roundTo(totalWeight, 4),
    gradedWeight: roundTo(gradedWeight, 4),
    remainingWeight: roundTo(remainingWeight, 4),
    earnedPoints,
    earnedPointsRounded: roundTo(earnedPoints, 2),
    completedAverage,
    completedAverageRounded: Number.isFinite(completedAverage) ? roundTo(completedAverage, 2) : null,
    highestPossible,
    lowestPossible,
    target,
    categories,
  };
}

/**
 * Points-based grade calculator: current points, points possible, and final exam points.
 */
export function calculatePointsGrade(input = {}) {
  const errors = [];
  const pointsEarned = toNumber(input.pointsEarned);
  const pointsPossible = toNumber(input.pointsPossible);
  const finalPointsPossible = toNumber(input.finalPointsPossible);
  const target = toNumber(input.target);

  if (!Number.isFinite(pointsEarned) || pointsEarned < 0) {
    errors.push('Points earned so far must be a number of 0 or more.');
  }
  if (!Number.isFinite(pointsPossible) || pointsPossible <= 0) {
    errors.push('Points possible so far must be a number greater than 0.');
  }
  if (!Number.isFinite(finalPointsPossible) || finalPointsPossible <= 0) {
    errors.push('Final exam points possible must be a number greater than 0.');
  }
  if (!Number.isFinite(target) || target < 0 || target > 100) {
    errors.push('Desired overall grade must be a number between 0% and 100%.');
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const totalPointsPossible = pointsPossible + finalPointsPossible;
  const currentGrade = (pointsEarned / pointsPossible) * 100;
  const currentContribution = (pointsEarned / totalPointsPossible) * 100;
  const highestPossible = ((pointsEarned + finalPointsPossible) / totalPointsPossible) * 100;
  const lowestPossible = currentContribution;
  const targetTotalPoints = (target / 100) * totalPointsPossible;
  const requiredPoints = targetTotalPoints - pointsEarned;
  const requiredPercent = (requiredPoints / finalPointsPossible) * 100;
  const requiredPointsRounded = roundTo(requiredPoints, 2);
  const requiredPercentRounded = roundTo(requiredPercent, 2);

  let status;
  let message;
  if (requiredPoints <= EPS) {
    status = 'secured';
    message = `Your ${formatPercent(target)} target is already secured — even 0 points on the final leaves you at ${formatPercent(lowestPossible)} overall.`;
  } else if (requiredPercent > 100 + EPS) {
    status = 'impossible';
    message = `Reaching ${formatPercent(target)} overall is not possible. Even full points on the final (${formatPoints(finalPointsPossible)} points) gives you ${formatPercent(highestPossible)} overall.`;
  } else {
    status = 'achievable';
    message = `You need at least ${formatPoints(requiredPointsRounded)} out of ${formatPoints(finalPointsPossible)} points on the final (${formatPercent(requiredPercentRounded)}) to reach ${formatPercent(target)} overall.`;
  }

  return {
    ok: true,
    errors: [],
    status,
    currentGrade,
    currentGradeRounded: roundTo(currentGrade, 2),
    pointsEarned,
    pointsPossible,
    finalPointsPossible,
    totalPointsPossible,
    completedWeight: (pointsPossible / totalPointsPossible) * 100,
    finalWeight: (finalPointsPossible / totalPointsPossible) * 100,
    currentContribution,
    highestPossible,
    lowestPossible,
    target,
    requiredPoints,
    requiredPointsRounded,
    requiredPercent,
    requiredPercentRounded,
    message,
    assumption:
      'Assumes your points earned so far cover all completed work and the final exam is worth the points possible you entered.',
  };
}

export const FINAL_EXAM_EXAMPLE = Object.freeze({
  currentGrade: 80,
  desiredGrade: 85,
  finalWeight: 30,
  passThreshold: 60,
});

export const WEIGHTED_EXAMPLE = Object.freeze({
  target: 85,
  categories: [
    { name: 'Homework', weight: 20, score: 92 },
    { name: 'Quizzes', weight: 20, score: 84 },
    { name: 'Midterm', weight: 25, score: 78 },
    { name: 'Final Exam', weight: 35, score: '' },
  ],
});

export const POINTS_EXAMPLE = Object.freeze({
  pointsEarned: 680,
  pointsPossible: 800,
  finalPointsPossible: 200,
  target: 85,
});
