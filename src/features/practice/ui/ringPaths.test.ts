import { burstPath, pointOnRing, ringOffset, ringPath } from './ringPaths';

const ring = { center: 100, radius: 80 };
const wave = { amplitude: 10, phase: 1, swellAt: 0.25 };

describe('ring of string', () => {
  it('starts at the top and runs clockwise', () => {
    expect(pointOnRing(ring, 0)).toEqual({ x: 100, y: 20 });
    expect(pointOnRing(ring, 0.25).x).toBeCloseTo(180);
  });

  it('closes without a seam', () => {
    expect(ringOffset(1, wave)).toBeCloseTo(ringOffset(0, wave));
  });

  it('never swings further than its amplitude', () => {
    const offsets = Array.from({ length: 500 }, (_, index) => ringOffset(index / 500, wave));
    expect(Math.max(...offsets.map(Math.abs))).toBeLessThanOrEqual(wave.amplitude);
  });

  it('is empty without progress', () => {
    expect(ringPath(ring, 0, wave)).toBe('');
    expect(ringPath(ring, 0.01, wave)).toMatch(/^M/);
  });
});

describe('burst', () => {
  it('leaves nothing behind', () => {
    expect(burstPath(ring, -Infinity, 40)).toBe('');
    expect(burstPath(ring, 0.3, 40)).toMatch(/^M/);
    expect(burstPath(ring, 5, 40)).toBe('');
  });
});
