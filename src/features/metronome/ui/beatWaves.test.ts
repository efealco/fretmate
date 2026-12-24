import {
  FIELD_REACH,
  stringFieldPaths,
  WAVE_SECONDS,
  type BeatWave,
  type StringFieldShape,
} from './beatWaves';

const SHAPE: StringFieldShape = { dialRadius: 100, top: 200, bottom: 200, side: 200 };
const REGULAR: BeatWave = { startedAt: 0, isAccented: false, angle: 90 };
const ACCENT: BeatWave = { startedAt: 0, isAccented: true, angle: 0 };

const atRest = stringFieldPaths(SHAPE, [], 0);

function readDistances(path: string): number[] {
  const numbers = (path.match(/-?[\d.]+/g) ?? []).map(Number);
  return numbers.flatMap((x, index) =>
    index % 2 === 0 ? [Math.hypot(x, numbers[index + 1] ?? 0)] : [],
  );
}

const getOutermost = (path: string) => Math.max(...readDistances(path));

describe('stringFieldPaths', () => {
  it('draws only still strings without a beat', () => {
    expect(atRest.accents).toBe('');
    expect(stringFieldPaths(SHAPE, [], 5)).toEqual(atRest);
  });

  it('comes to rest again after a beat', () => {
    expect(stringFieldPaths(SHAPE, [ACCENT, REGULAR], WAVE_SECONDS)).toEqual(atRest);
  });

  it('runs outwards', () => {
    const early = stringFieldPaths(SHAPE, [ACCENT], 0.06).accents;
    const later = stringFieldPaths(SHAPE, [ACCENT], 0.4).accents;

    expect(getOutermost(early)).toBeLessThan(getOutermost(later));
    expect(getOutermost(later)).toBeLessThan(FIELD_REACH * SHAPE.dialRadius);
  });

  it('lights the accent layer for accents only', () => {
    expect(stringFieldPaths(SHAPE, [REGULAR], 0.1).accents).toBe('');
    expect(stringFieldPaths(SHAPE, [REGULAR], 0.1).strings).not.toBe(atRest.strings);
  });
});
