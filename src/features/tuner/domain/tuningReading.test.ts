import type { GuitarString } from './guitarStrings';
import { STANDARD_TUNING } from './guitarTunings';
import { formatNote } from './note';
import { readTuning } from './tuningReading';

const [lowE, aString] = STANDARD_TUNING.strings as [GuitarString, GuitarString];

const offsetByCents = (frequency: number, cents: number) => frequency * 2 ** (cents / 1200);

describe('readTuning', () => {
  it.each([
    [-30, 'flat'],
    [-6, 'flat'],
    [-5, 'in-tune'],
    [0, 'in-tune'],
    [5, 'in-tune'],
    [6, 'sharp'],
  ])('judges %i cents as %s', (cents, tuning) => {
    const reading = readTuning(offsetByCents(aString.frequency, cents), aString, 'sharps');
    expect(reading).toMatchObject({ cents, tuning });
  });

  it('judges the cents that are shown, not hidden decimals', () => {
    const reading = readTuning(offsetByCents(aString.frequency, 5.4), aString, 'sharps');
    expect(reading).toMatchObject({ cents: 5, tuning: 'in-tune' });
  });

  it('measures a distant pitch against the given string', () => {
    const reading = readTuning(aString.frequency, lowE, 'sharps');
    expect(reading).toMatchObject({ cents: 500, tuning: 'sharp' });
    expect(formatNote(reading.heardNote)).toBe('A2');
  });
});
