/**
 * Word Counter — pure text analysis logic (no DOM).
 * Everything here runs locally in the browser or test runner.
 */

export const DEFAULT_READING_WPM = 225;
export const DEFAULT_SPEAKING_WPM = 130;
export const READING_SPEED_RANGE = Object.freeze({ min: 100, max: 600 });
export const SPEAKING_SPEED_RANGE = Object.freeze({ min: 80, max: 300 });
export const WORD_GOAL_PRESETS = Object.freeze([500, 1000, 2000]);

const FALLBACK_WORD_RE = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;
const HAS_WORD_RE = /[\p{L}\p{N}]/u;

function getWordSegmenter() {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    try {
      return new Intl.Segmenter(undefined, { granularity: 'word' });
    } catch {
      return null;
    }
  }
  return null;
}

function getSentenceSegmenter() {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    try {
      return new Intl.Segmenter(undefined, { granularity: 'sentence' });
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Count words using Intl.Segmenter where available, with a Unicode-aware
 * regular-expression fallback. Numbers count as words; punctuation does not.
 */
export function countWords(text) {
  const value = String(text ?? '');
  if (!value.trim()) return 0;
  const segmenter = getWordSegmenter();
  if (segmenter) {
    let count = 0;
    let previousWasWord = false;
    let hyphenJoiner = false;
    for (const segment of segmenter.segment(value)) {
      if (segment.isWordLike) {
        // Treat a hyphenated compound such as "well-known" as one word, matching
        // the Unicode-aware fallback below and common word processors.
        if (!(previousWasWord && hyphenJoiner)) count += 1;
        previousWasWord = true;
        hyphenJoiner = false;
      } else if (previousWasWord && /^[\-‐‑]$/.test(segment.segment)) {
        hyphenJoiner = true;
      } else {
        previousWasWord = false;
        hyphenJoiner = false;
      }
    }
    return count;
  }
  const matches = value.match(FALLBACK_WORD_RE);
  return matches ? matches.length : 0;
}

const ABBREVIATION_END_RE =
  /(?:\b(?:dr|mr|mrs|ms|prof|sr|jr|st|vs|etc|fig|no|vol|pp|ed|eds|al|inc|ltd|co|univ|dept|approx|est)\.|(?:\b[A-Za-z]\.){2,})\s*$/i;

/** Count sentences that contain at least one letter or number. */
export function countSentences(text) {
  const value = String(text ?? '');
  if (!value.trim()) return 0;
  const segmenter = getSentenceSegmenter();
  if (segmenter) {
    const pieces = [];
    let buffer = '';
    for (const segment of segmenter.segment(value)) {
      buffer += segment.segment;
      // Do not start a new sentence after a common abbreviation or initial.
      if (ABBREVIATION_END_RE.test(buffer)) continue;
      pieces.push(buffer);
      buffer = '';
    }
    if (buffer) pieces.push(buffer);
    return pieces.filter((piece) => HAS_WORD_RE.test(piece)).length;
  }
  const parts = value.split(/[.!?…]+(?=\s|$)/);
  return parts.filter((part) => HAS_WORD_RE.test(part)).length;
}

/** Paragraphs are non-empty lines/blocks separated by line breaks. */
export function countParagraphs(text) {
  const value = String(text ?? '');
  if (!value.trim()) return 0;
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0).length;
}

function normalizeSpeed(value, fallback, range) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(range.max, Math.max(range.min, Math.round(n)));
}

/**
 * Analyze text and return live statistics.
 * @param {string} text
 * @param {{readingWpm?: number, speakingWpm?: number}} options
 */
export function analyzeText(text, options = {}) {
  const value = String(text ?? '');
  const readingWpm = normalizeSpeed(options.readingWpm, DEFAULT_READING_WPM, READING_SPEED_RANGE);
  const speakingWpm = normalizeSpeed(options.speakingWpm, DEFAULT_SPEAKING_WPM, SPEAKING_SPEED_RANGE);

  const words = countWords(value);
  const codePoints = Array.from(value);
  const characters = codePoints.length;
  const charactersNoSpaces = codePoints.filter((ch) => !/\s/u.test(ch)).length;
  const sentences = countSentences(value);
  const paragraphs = countParagraphs(value);

  const readingSeconds = words > 0 ? Math.max(1, Math.round((words / readingWpm) * 60)) : 0;
  const speakingSeconds = words > 0 ? Math.max(1, Math.round((words / speakingWpm) * 60)) : 0;

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingSeconds,
    speakingSeconds,
    readingWpm,
    speakingWpm,
  };
}

export function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.round(Number(totalSeconds) || 0));
  if (seconds < 60) return `${seconds} sec`;
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return remainder ? `${minutes} min ${remainder} sec` : `${minutes} min`;
}

/**
 * Word-goal progress. Percent can exceed 100; the bar uses percentCapped.
 */
export function computeGoal(words, target) {
  const current = Math.max(0, Number(words) || 0);
  const targetNumber = Number(target);
  if (!Number.isFinite(targetNumber) || targetNumber <= 0) {
    return {
      hasGoal: false,
      target: 0,
      current,
      remaining: 0,
      over: 0,
      percent: 0,
      percentRounded: 0,
      percentCapped: 0,
      reached: false,
    };
  }
  const percent = (current / targetNumber) * 100;
  return {
    hasGoal: true,
    target: targetNumber,
    current,
    remaining: Math.max(0, Math.ceil(targetNumber - current)),
    over: Math.max(0, Math.ceil(current - targetNumber)),
    percent,
    percentRounded: Math.round(percent),
    percentCapped: Math.min(100, Math.max(0, percent)),
    reached: current >= targetNumber,
  };
}

/**
 * Clean pasted text: normalize line endings, collapse runs of spaces/tabs,
 * trim each line, and reduce 3+ line breaks to a single blank line.
 */
export function cleanText(text) {
  return String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t\u00a0]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
