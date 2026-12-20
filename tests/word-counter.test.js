import { describe, expect, it } from 'vitest';
import {
  analyzeText,
  cleanText,
  computeGoal,
  countParagraphs,
  countSentences,
  countWords,
  formatDuration,
} from '../src/tools/word-counter/logic.js';

describe('Word Counter logic', () => {
  it('returns zeroed statistics for empty and whitespace-only text', () => {
    for (const text of ['', '   ', '\n\n\t  ']) {
      const stats = analyzeText(text);
      expect(stats.words).toBe(0);
      expect(stats.sentences).toBe(0);
      expect(stats.paragraphs).toBe(0);
      expect(stats.readingSeconds).toBe(0);
      expect(stats.speakingSeconds).toBe(0);
    }
    expect(analyzeText('').characters).toBe(0);
    expect(analyzeText('   ').characters).toBe(3);
  });

  it('ignores multiple spaces and line breaks between words', () => {
    expect(countWords('Hello     world')).toBe(2);
    expect(countWords('one\ntwo\tthree')).toBe(3);
    expect(countWords('   leading and trailing   ')).toBe(3);
  });

  it('handles punctuation, contractions, hyphenated words, and numbers', () => {
    expect(countWords("Hello, world! It's 2026.")).toBe(4);
    expect(countWords("Don't stop—it's well-known.")).toBe(4);
    expect(countWords('3.14 is pi; 2 + 2 = 4.')).toBe(6);
    expect(countWords('!!! ... ???')).toBe(0);
  });

  it('handles Unicode text in multiple languages and ignores emoji as words', () => {
    expect(countWords('Café résumé naïve')).toBe(3);
    expect(countWords('你好 世界')).toBe(2);
    expect(countWords('Привет мир')).toBe(2);
    expect(countWords('¿Cómo estás? ¡Muy bien!')).toBe(4);
    expect(countWords('Great job 🎉👏')).toBe(2);
    const stats = analyzeText('Café 😀');
    expect(stats.words).toBe(1);
    expect(stats.characters).toBe(6); // C a f é space emoji (code points)
    expect(stats.charactersNoSpaces).toBe(5);
  });

  it('counts sentences robustly', () => {
    expect(countSentences('Hello world. How are you? Great!')).toBe(3);
    expect(countSentences('One sentence without a full stop')).toBe(1);
    expect(countSentences('Dr. Smith went home. He slept.')).toBe(2);
    expect(countSentences('3.14 is pi.')).toBe(1);
    expect(countSentences('')).toBe(0);
  });

  it('counts multiple paragraphs separated by line breaks', () => {
    const text = 'First paragraph.\n\nSecond paragraph.\n\n\nThird paragraph.';
    expect(countParagraphs(text)).toBe(3);
    expect(countParagraphs('Line one\nLine two')).toBe(2);
    expect(countParagraphs('  \n  \n')).toBe(0);
  });

  it('estimates reading and speaking time at default and adjustable speeds', () => {
    const defaultStats = analyzeText('word '.repeat(500));
    expect(defaultStats.words).toBe(500);
    // 500 / 225 × 60 = 133.33 → 133 seconds = 2 min 13 sec
    expect(defaultStats.readingSeconds).toBe(133);
    expect(formatDuration(defaultStats.readingSeconds)).toBe('2 min 13 sec');
    // 500 / 130 × 60 = 230.77 → 231 seconds = 3 min 51 sec
    expect(defaultStats.speakingSeconds).toBe(231);
    expect(formatDuration(defaultStats.speakingSeconds)).toBe('3 min 51 sec');

    const fast = analyzeText('word '.repeat(500), { readingWpm: 500, speakingWpm: 250 });
    expect(fast.readingSeconds).toBe(60);
    expect(fast.speakingSeconds).toBe(120);
    expect(formatDuration(fast.readingSeconds)).toBe('1 min');
    expect(formatDuration(fast.speakingSeconds)).toBe('2 min');
    expect(formatDuration(0)).toBe('0 sec');
    expect(formatDuration(45)).toBe('45 sec');
  });

  it('tracks word-goal progress, including over-target text', () => {
    const halfway = computeGoal(250, 500);
    expect(halfway).toMatchObject({ hasGoal: true, remaining: 250, over: 0, percentRounded: 50, reached: false });
    expect(halfway.percentCapped).toBe(50);

    const done = computeGoal(600, 500);
    expect(done).toMatchObject({ hasGoal: true, remaining: 0, over: 100, percentRounded: 120, percentCapped: 100, reached: true });

    const none = computeGoal(100, 0);
    expect(none.hasGoal).toBe(false);
    expect(computeGoal(100, 'abc').hasGoal).toBe(false);
  });

  it('removes extra spaces, trims lines, and collapses excess blank lines', () => {
    const messy = '  Hello    world  \r\n\r\n\r\n\r\n  Second\t\tline  \n\n\nThird.  ';
    expect(cleanText(messy)).toBe('Hello world\n\nSecond line\n\nThird.');
    expect(cleanText('   ')).toBe('');
  });
});
