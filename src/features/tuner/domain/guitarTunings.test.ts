import { nearestString } from './guitarStrings';
import { findTuning, formatStringLetters, GUITAR_TUNINGS, STANDARD_TUNING } from './guitarTunings';
import { formatNote } from './note';

const NOTES = {
  standard: 'E2 A2 D3 G3 B3 E4',
  dropD: 'D2 A2 D3 G3 B3 E4',
  doubleDropD: 'D2 A2 D3 G3 B3 D4',
  dadgad: 'D2 A2 D3 G3 A3 D4',
  openD: 'D2 A2 D3 F#3 A3 D4',
  openG: 'D2 G2 D3 G3 B3 D4',
  halfStepDown: 'Eb2 Ab2 Db3 Gb3 Bb3 Eb4',
};

const offsetByCents = (frequency: number, cents: number) => frequency * 2 ** (cents / 1200);

describe('GUITAR_TUNINGS', () => {
  it('offers every tuning once, standard first', () => {
    expect(GUITAR_TUNINGS.map(({ id }) => id)).toEqual(Object.keys(NOTES));
  });

  it.each(GUITAR_TUNINGS)('$id runs from string 6 to string 1 in its notes', ({ id, strings }) => {
    expect(strings.map(({ note }) => formatNote(note)).join(' ')).toBe(NOTES[id]);
    expect(strings.map(({ number }) => number)).toEqual([6, 5, 4, 3, 2, 1]);
  });

  it('derives the frequencies from concert pitch', () => {
    const frequenciesOf = (id: string) =>
      findTuning(id).strings.map(({ frequency }) => frequency.toFixed(2));
    expect(frequenciesOf('standard')).toEqual([
      '82.41',
      '110.00',
      '146.83',
      '196.00',
      '246.94',
      '329.63',
    ]);
    expect(frequenciesOf('openD')).toEqual([
      '73.42',
      '110.00',
      '146.83',
      '185.00',
      '220.00',
      '293.66',
    ]);
  });

  it.each(GUITAR_TUNINGS)('$id: each string is found, also half a semitone off', ({ strings }) => {
    for (const string of strings) {
      for (const cents of [-50, 0, 50]) {
        expect(nearestString(strings, offsetByCents(string.frequency, cents))).toBe(string);
      }
    }
  });
});

describe('findTuning', () => {
  it('falls back to standard for an unknown id', () => {
    expect(findTuning('nashville')).toBe(STANDARD_TUNING);
  });
});

describe('formatStringLetters', () => {
  it('lists the letters without octaves', () => {
    expect(formatStringLetters(findTuning('openD'))).toBe('D A D F# A D');
  });
});
