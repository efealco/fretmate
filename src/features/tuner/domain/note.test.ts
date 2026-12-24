import { centsBetween, formatNote, nearestNote } from './note';

describe('centsBetween', () => {
  it.each([
    [880, 440, 1200],
    [220, 440, -1200],
    [440, 440, 0],
    [466.164, 440, 100],
  ])('measures from %f to %f Hz', (frequency, reference, expected) => {
    expect(centsBetween(frequency, reference)).toBeCloseTo(expected, 1);
  });
});

describe('nearestNote', () => {
  it.each([
    [440, 'A4'],
    [82.41, 'E2'],
    [77.78, 'D#2'],
    [261.63, 'C4'],
    [246.94, 'B3'],
    [453, 'A#4'],
  ])('names %f Hz', (frequency, expected) => {
    expect(formatNote(nearestNote(frequency, 'sharps'))).toBe(expected);
  });

  it('writes the notes between two letters the way the tuning does', () => {
    expect(formatNote(nearestNote(77.78, 'flats'))).toBe('Eb2');
    expect(formatNote(nearestNote(233.08, 'flats'))).toBe('Bb3');
  });
});
