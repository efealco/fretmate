import { loudnessOf } from './signal';

describe('loudnessOf', () => {
  it.each([
    [0, 0],
    [0.001, 0],
    [0.02, 0.5],
    [0.2, 1],
    [1, 1],
  ])('hears a level of %f as %f', (level, expected) => {
    expect(loudnessOf(level)).toBe(expected);
  });
});
