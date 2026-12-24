import { pathAlong, smoothPath, stringBlurPath, stringPath, wavePath } from './paths';

const LEFT = { x: 0, y: 50 };
const RIGHT = { x: 100, y: 50 };

/** Every coordinate pair in the path data, in order. */
function readPoints(path: string) {
  const numbers = (path.match(/-?\d+\.\d+/g) ?? []).map(Number);
  return Array.from({ length: numbers.length / 2 }, (_, index) => ({
    x: numbers[2 * index] ?? 0,
    y: numbers[2 * index + 1] ?? 0,
  }));
}

const readHeights = (path: string) => readPoints(path).map(({ y }) => y);

describe('smoothPath', () => {
  it('starts at the first point, curves past the middle ones and ends at the last', () => {
    const path = smoothPath([
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 0 },
    ]);

    expect(path).toBe('M0.00 0.00Q10.00 10.00 15.00 5.00L20.00 0.00');
  });
});

describe('pathAlong', () => {
  it('moves a path to the right downwards and a path downwards to the left', () => {
    expect(pathAlong(LEFT, RIGHT, () => 5, 1)).toBe('M0.00 55.00L100.00 55.00');
    expect(pathAlong({ x: 50, y: 0 }, { x: 50, y: 100 }, () => 5, 1)).toBe(
      'M45.00 0.00L45.00 100.00',
    );
  });
});

describe('wavePath', () => {
  const wave = { from: LEFT, to: RIGHT, amplitude: 20, cycles: 2, phase: 0 };

  it('is fixed at both ends and swings both ways in between', () => {
    const points = readPoints(wavePath(wave));
    const heights = points.map(({ y }) => y);

    expect(points[0]).toEqual(LEFT);
    expect(points.at(-1)).toEqual(RIGHT);
    expect(Math.min(...heights)).toBeLessThan(40);
    expect(Math.max(...heights)).toBeGreaterThan(60);
  });

  it('repeats after a full turn of the phase', () => {
    expect(wavePath({ ...wave, phase: 1 + 2 * Math.PI })).toBe(wavePath({ ...wave, phase: 1 }));
  });

  it('is a straight line without amplitude', () => {
    expect(new Set(readHeights(wavePath({ ...wave, amplitude: 0 })))).toEqual(new Set([50]));
  });
});

describe('stringPath', () => {
  it('bends most in the middle', () => {
    expect(Math.max(...readHeights(stringPath(LEFT, RIGHT, 8)))).toBe(58);
  });
});

describe('stringBlurPath', () => {
  it('encloses both sides of the swing', () => {
    const path = stringBlurPath(LEFT, RIGHT, 8);

    expect(path.endsWith('Z')).toBe(true);
    expect(Math.min(...readHeights(path))).toBe(42);
    expect(Math.max(...readHeights(path))).toBe(58);
  });
});
