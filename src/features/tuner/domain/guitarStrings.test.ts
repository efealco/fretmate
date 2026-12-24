import { nearestString } from './guitarStrings';
import { STANDARD_TUNING } from './guitarTunings';

describe('nearestString', () => {
  it.each([
    [70, 6],
    [94, 6],
    // Closer to E2 in hertz than in pitch: the midpoint is geometric.
    [96, 5],
    [150, 4],
    [400, 1],
  ])('matches %f Hz to string %i', (frequency, expectedNumber) => {
    expect(nearestString(STANDARD_TUNING.strings, frequency).number).toBe(expectedNumber);
  });
});
