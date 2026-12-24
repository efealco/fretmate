import { smoothPath, smoothStep, type Point } from '@/shared/motion';

export interface Ring {
  center: number;
  radius: number;
}

export interface RingWave {
  /** Greatest distance from the resting circle. */
  amplitude: number;
  /** Radians; a growing phase sends the wave clockwise. */
  phase: number;
  /** Where the string swings widest, in turns from the top. */
  swellAt: number;
}

/** Whole numbers, so the string closes without a seam. */
const WAVES_PER_TURN = 16;
const OVERTONES_PER_TURN = 7;
const OVERTONE_SHARE = 0.35;
const SEGMENTS_PER_TURN = 144;

const SWELL_WIDTH = 0.16;
const SWING_OUTSIDE_SWELL = 0.42;

/** The point `turn` turns clockwise from the top. */
export function pointOnRing({ center, radius }: Ring, turn: number): Point {
  const angle = 2 * Math.PI * turn;
  return { x: center + radius * Math.sin(angle), y: center - radius * Math.cos(angle) };
}

function swellStrength(turn: number, swellAt: number): number {
  const distance = Math.abs(((((turn - swellAt) % 1) + 1.5) % 1) - 0.5);
  return (
    SWING_OUTSIDE_SWELL + (1 - SWING_OUTSIDE_SWELL) * (1 - smoothStep(distance, 0, SWELL_WIDTH))
  );
}

/** Distance of the string from its resting circle. */
export function ringOffset(turn: number, { amplitude, phase, swellAt }: RingWave): number {
  if (amplitude === 0) return 0;
  const angle = 2 * Math.PI * turn;
  const wave = Math.sin(WAVES_PER_TURN * angle - phase);
  const overtone = Math.sin(OVERTONES_PER_TURN * angle + phase / 2);
  const swing = (wave + OVERTONE_SHARE * overtone) / (1 + OVERTONE_SHARE);
  return amplitude * swellStrength(turn, swellAt) * swing;
}

/** The string from the top clockwise to `turns`, 0 to 1. */
export function ringPath({ center, radius }: Ring, turns: number, wave: RingWave): string {
  if (turns <= 0) return '';
  const segmentCount = Math.max(2, Math.ceil(SEGMENTS_PER_TURN * turns));
  const points = Array.from({ length: segmentCount + 1 }, (_, index) => {
    const turn = (turns * index) / segmentCount;
    return pointOnRing({ center, radius: radius + ringOffset(turn, wave) }, turn);
  });
  return smoothPath(points);
}

/** Straight strokes that point away from the centre, one per turn in `turns`. */
export function radialStrokes(
  { center }: Ring,
  turns: readonly number[],
  span: (index: number) => { from: number; to: number },
): string {
  return turns
    .map((turn, index) => {
      const { from, to } = span(index);
      const start = pointOnRing({ center, radius: from }, turn);
      const end = pointOnRing({ center, radius: to }, turn);
      return `M${start.x.toFixed(1)} ${start.y.toFixed(1)}L${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    })
    .join('');
}

const SPARK_TURNS = Array.from({ length: 48 }, (_, index) => index / 48);
const BURST_SECONDS = 1.1;
/** Golden angle: neighbouring sparks differ and no pattern shows. */
const SPARK_VARIATION = 2.4;

/** Sparks that fly off the ring and burn out. Empty before and after the burst. */
export function burstPath(ring: Ring, elapsedSeconds: number, reach: number): string {
  const progress = elapsedSeconds / BURST_SECONDS;
  if (progress <= 0 || progress >= 1) return '';
  const flown = 1 - Math.pow(1 - progress, 3);
  return radialStrokes(ring, SPARK_TURNS, (index) => {
    const share = 0.45 + 0.55 * Math.abs(Math.sin(index * SPARK_VARIATION));
    const from = ring.radius + reach * share * flown;
    return { from, to: from + reach * 0.6 * share * (1 - progress) };
  });
}
