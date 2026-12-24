import type { LocalDay } from './localDay';
import { currentStreak } from './streak';
import { inTimeZone, minutes } from './testing';

const TODAY = '2026-03-09';

const practiceOn = (...days: LocalDay[]) =>
  Object.fromEntries(days.map((day) => [day, minutes(10)]));

describe('currentStreak', () => {
  it.each([
    ['nothing yet', [], 0],
    ['only today', ['2026-03-09'], 1],
    ['up to today', ['2026-03-07', '2026-03-08', '2026-03-09'], 3],
    ['up to yesterday, today still open', ['2026-03-07', '2026-03-08'], 2],
    ['a gap yesterday', ['2026-03-07', '2026-03-09'], 1],
    ['last practice two days ago', ['2026-03-06', '2026-03-07'], 0],
  ])('%s', (_name, days, expectedStreak) => {
    expect(currentStreak(practiceOn(...days), TODAY)).toBe(expectedStreak);
  });

  it('continues across a daylight saving change', () => {
    inTimeZone('America/New_York', () => {
      const durations = practiceOn('2026-03-07', '2026-03-08', '2026-03-09');
      expect(currentStreak(durations, TODAY)).toBe(3);
    });
  });
});
