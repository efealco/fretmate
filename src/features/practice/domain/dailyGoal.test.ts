import { goalProgress, lowerGoal, raiseGoal } from './dailyGoal';
import { minutes } from './testing';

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
