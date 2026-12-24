export interface Point {
  x: number;
  y: number;
}

/** SVG path data for a smooth curve through the middle of each pair of neighbouring points. */
export function smoothPath(points: readonly Point[]): string {
  function format({ x, y }: Point): string {
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  }

  return points.reduce((path, point, index) => {
    if (index === 0) return `M${format(point)}`;
    const next = points[index + 1];
    if (!next) return `${path}L${format(point)}`;
    const middle = { x: (point.x + next.x) / 2, y: (point.y + next.y) / 2 };
    return `${path}Q${format(point)} ${format(middle)}`;
  }, '');
}

/**
 * Path from one point to another. `offsetAt` receives the progress along the way, 0 to 1, and
 * returns the distance to the right of the direct line as seen by someone walking it (downwards
 * for a path that runs from left to right).
 */
export function pathAlong(
  from: Point,
  to: Point,
  offsetAt: (progress: number) => number,
  segmentCount: number,
): string {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const normal = { x: (from.y - to.y) / length, y: (to.x - from.x) / length };
  const points = Array.from({ length: segmentCount + 1 }, (_, index) => {
    const progress = index / segmentCount;
    const offset = offsetAt(progress);
    return {
      x: from.x + (to.x - from.x) * progress + normal.x * offset,
      y: from.y + (to.y - from.y) * progress + normal.y * offset,
    };
  });
  return smoothPath(points);
}

export interface WaveShape {
  from: Point;
  to: Point;
  /** Greatest distance from the direct line; the wave fades to nothing at both ends. */
  amplitude: number;
  /** Full waves between the two ends. */
  cycles: number;
  /** Radians. A growing phase makes the wave travel from `from` to `to`. */
  phase: number;
}

const WAVE_SEGMENTS_PER_CYCLE = 14;
const MIN_WAVE_SEGMENTS = 24;

/** A travelling wave on a string that is fixed at both ends. */
export function wavePath({ from, to, amplitude, cycles, phase }: WaveShape): string {
  const segmentCount = Math.max(MIN_WAVE_SEGMENTS, Math.ceil(cycles * WAVE_SEGMENTS_PER_CYCLE));
  const offsetAt = (progress: number) =>
    amplitude * Math.sin(Math.PI * progress) * Math.sin(2 * Math.PI * cycles * progress - phase);
  return pathAlong(from, to, offsetAt, segmentCount);
}

const STRING_SEGMENTS = 16;

/** A string caught in one instant of its swing, `displacement` away from rest in the middle. */
export function stringPath(from: Point, to: Point, displacement: number): string {
  const offsetAt = (progress: number) => displacement * Math.sin(Math.PI * progress);
  return pathAlong(from, to, offsetAt, STRING_SEGMENTS);
}

/** The closed area a vibrating string sweeps, which the eye sees as a blur. */
export function stringBlurPath(from: Point, to: Point, displacement: number): string {
  const thereSide = stringPath(from, to, displacement);
  const backSide = stringPath(to, from, displacement);
  return `${thereSide}${backSide.replace('M', 'L')}Z`;
}
