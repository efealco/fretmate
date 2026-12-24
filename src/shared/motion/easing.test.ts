import { approach, smoothStep } from './easing';

describe('smoothStep', () => {
  it('stays within 0 and 1 and passes the middle half way', () => {
    expect(smoothStep(1, 2, 4)).toBe(0);
    expect(smoothStep(3, 2, 4)).toBe(0.5);
    expect(smoothStep(5, 2, 4)).toBe(1);
  });
});

describe('approach', () => {
  it('reaches the same place in one long frame as in two short ones', () => {
    const inTwoFrames = approach(approach(0, 10, 0.1, 0.2), 10, 0.1, 0.2);

    expect(approach(0, 10, 0.2, 0.2)).toBeCloseTo(inTwoFrames);
  });

  it('ends at the target', () => {
    expect(approach(0, 10, 5, 0.1)).toBeCloseTo(10);
  });
});
