import { getMeter, isAccented, TIME_SIGNATURES } from './timeSignature';

describe('getMeter', () => {
  it.each(TIME_SIGNATURES)('counts the notes that %s names', (timeSignature) => {
    const [beatsPerBar, noteValue] = timeSignature.split('/').map(Number);

    expect(getMeter(timeSignature)).toEqual({
      beatsPerBar,
      beatUnit: noteValue === 8 ? 'eighth' : 'quarter',
    });
  });
});

describe('isAccented', () => {
  it('accents only the first beat of the bar', () => {
    expect([0, 1, 2, 3].map(isAccented)).toEqual([true, false, false, false]);
  });
});
