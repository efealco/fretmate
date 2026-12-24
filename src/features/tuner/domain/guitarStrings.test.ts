import { nearestString, STANDARD_TUNING } from './guitarStrings';
import { formatNote } from './note';

describe('STANDARD_TUNING', () => {
  it('runs from the thickest to the thinnest string', () => {
    expect(STANDARD_TUNING.map(({ note }) => formatNote(note))).toEqual([
      'E2',
      'A2',
      'D3',
      'G3',
      'B3',
      'E4',
    ]);
    expect(STANDARD_TUNING.map(({ frequency }) => frequency.toFixed(2))).toEqual([
      '82.41',
      '110.00',
      '146.83',
      '196.00',
      '246.94',
      '329.63',
    ]);
  });
});

describe('nearestString', () => {
  it.each([
    [70, 6],
    [94, 6],
    // Closer to E2 in hertz than in pitch: the midpoint is geometric.
    [96, 5],
    [150, 4],
    [400, 1],
  ])('matches %f Hz to string %i', (frequency, expectedNumber) => {
    expect(nearestString(frequency).number).toBe(expectedNumber);
  });
});
