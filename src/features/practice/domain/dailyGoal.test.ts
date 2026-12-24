import {
  dayStringLength,
  goalProgress,
  GOAL_STRING_LENGTH,
  lowerGoal,
  raiseGoal,
} from './dailyGoal';
import { hours, minutes } from './testing';

describe('daily goal', () => {
  it('moves in steps of five within 5 to 120 minutes', () => {
    expect(raiseGoal(20)).toBe(25);
    expect(lowerGoal(20)).toBe(15);
    expect(raiseGoal(120)).toBe(120);
    expect(lowerGoal(5)).toBe(5);
  });

  it.each([
    [0, 0],
    [5, 0.25],
    [20, 1],
    [45, 1],
  ])('is reached to a share for %i of 20 minutes', (practised, expectedProgress) => {
    expect(goalProgress(minutes(practised), 20)).toBe(expectedProgress);
  });
});

describe('string of a day', () => {
  it('has no length without practice and a visible one after a minute', () => {
    expect(dayStringLength(0, 120)).toBe(0);
    expect(dayStringLength(minutes(1), 120)).toBeGreaterThan(0.05);
  });

  it('grows evenly up to the goal', () => {
    expect(dayStringLength(minutes(10), 20)).toBeCloseTo(GOAL_STRING_LENGTH / 2);
    expect(dayStringLength(minutes(20), 20)).toBeCloseTo(GOAL_STRING_LENGTH);
  });

  it('keeps growing beyond the goal without ever leaving the picture', () => {
    const lengths = [minutes(20), minutes(40), hours(3), hours(24)].map((duration) =>
      dayStringLength(duration, 20),
    );
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b));
    expect(new Set(lengths).size).toBe(lengths.length);
    expect(Math.max(...lengths)).toBeLessThan(1);
  });
});
