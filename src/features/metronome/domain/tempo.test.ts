import { clampTempo, MAX_TEMPO, MIN_TEMPO, toSecondsPerBeat, toTempo } from './tempo';

describe('clampTempo', () => {
  it.each([
    [MIN_TEMPO - 1, MIN_TEMPO],
    [MIN_TEMPO, MIN_TEMPO],
    [120.4, 120],
    [MAX_TEMPO, MAX_TEMPO],
    [MAX_TEMPO + 1, MAX_TEMPO],
  ])('turns %d into %d', (tempo, expectedTempo) => {
    expect(clampTempo(tempo)).toBe(expectedTempo);
  });
});

describe('tempo conversion', () => {
  it('converts between tempo and beat length', () => {
    expect(toSecondsPerBeat(120)).toBe(0.5);
    expect(toTempo(0.5)).toBe(120);
  });

  it('keeps a converted tempo playable', () => {
    expect(toTempo(0)).toBe(MAX_TEMPO);
    expect(toTempo(10)).toBe(MIN_TEMPO);
  });
});
