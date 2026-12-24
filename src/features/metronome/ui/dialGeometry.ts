import type { Point } from '@/shared/motion';

import { TEMPO_PER_TURN, toDialAngle } from '../domain/dialTurn';
import { MIN_TEMPO } from '../domain/tempo';

/** All shapes are drawn around the centre of the dial at 0, 0. Angles run clockwise from the top. */

const MAJOR_TICK_TEMPO = 10;
/** Degrees between two beats, measured in the middle of the rounded ends. */
const BEAT_GAP = 9;

interface TickRing {
  outerRadius: number;
  length: number;
}

function format(value: number): string {
  return value.toFixed(2);
}

function polar(radius: number, angle: number): Point {
  const radians = (angle * Math.PI) / 180;
  return { x: radius * Math.sin(radians), y: -radius * Math.cos(radians) };
}

function pointAt(radius: number, angle: number): string {
  const { x, y } = polar(radius, angle);
  return `${format(x)} ${format(y)}`;
}

/** Middle of a beat on the dial. The first one sits at the top. */
export function getBeatAngle(indexInBar: number, beatsPerBar: number): number {
  return (indexInBar / beatsPerBar) * 360;
}

/** A beat as a thick arc with round ends. */
export function beatPath(
  indexInBar: number,
  beatsPerBar: number,
  { radius, thickness }: { radius: number; thickness: number },
): string {
  const middle = getBeatAngle(indexInBar, beatsPerBar);
  const halfSpan = (360 / beatsPerBar - BEAT_GAP) / 2;
  const [start, end] = [middle - halfSpan, middle + halfSpan];
  const [outer, inner, cap] = [radius + thickness / 2, radius - thickness / 2, thickness / 2].map(
    (length) => Math.max(0, length),
  ) as [number, number, number];
  const arc = (arcRadius: number, sweep: 0 | 1, angle: number, pointRadius: number) =>
    `A${format(arcRadius)} ${format(arcRadius)} 0 0 ${sweep} ${pointAt(pointRadius, angle)}`;
  return [
    `M${pointAt(outer, start)}`,
    arc(outer, 1, end, outer),
    arc(cap, 1, end, inner),
    arc(inner, 0, start, inner),
    arc(cap, 1, start, outer),
    'Z',
  ].join('');
}

/** One tick per beat per minute, longer at every tenth. */
function tickPath(tempos: readonly number[], { outerRadius, length }: TickRing): string {
  return tempos
    .map((tempo) => {
      const angle = toDialAngle(tempo);
      const tickLength = tempo % MAJOR_TICK_TEMPO === 0 ? length : length / 2;
      return `M${pointAt(outerRadius, angle)}L${pointAt(outerRadius - tickLength, angle)}`;
    })
    .join('');
}

export function scalePath(ring: TickRing): string {
  return tickPath(
    Array.from({ length: TEMPO_PER_TURN }, (_, tempo) => tempo),
    ring,
  );
}

/**
 * The ticks the handle has passed since the slowest tempo, at most one turn of them, in
 * `bandCount` paths: the freshest first.
 */
export function trailPaths(tempo: number, bandCount: number, ring: TickRing): string[] {
  const bandLength = TEMPO_PER_TURN / bandCount;
  return Array.from({ length: bandCount }, (_, band) => {
    const last = Math.floor(tempo - band * bandLength);
    const first = Math.max(MIN_TEMPO, Math.floor(tempo - (band + 1) * bandLength) + 1);
    const tickCount = Math.max(0, last - first + 1);
    return tickPath(
      Array.from({ length: tickCount }, (_tick, index) => first + index),
      ring,
    );
  });
}

/** Curves of a plectrum of size 1: across and outwards from its middle, starting at the tip. */
const PLECTRUM_TIP: Point = { x: 0, y: -0.68 };
const PLECTRUM_CURVES: readonly (readonly [Point, Point, Point])[] = [
  [
    { x: 0.09, y: -0.68 },
    { x: 0.43, y: 0.08 },
    { x: 0.43, y: 0.26 },
  ],
  [
    { x: 0.43, y: 0.42 },
    { x: 0.2, y: 0.45 },
    { x: 0, y: 0.45 },
  ],
  [
    { x: -0.2, y: 0.45 },
    { x: -0.43, y: 0.42 },
    { x: -0.43, y: 0.26 },
  ],
  [
    { x: -0.43, y: 0.08 },
    { x: -0.09, y: -0.68 },
    { x: 0, y: -0.68 },
  ],
];

/** The handle: a plectrum that points at the centre. */
export function plectrumPath(tempo: number, radius: number, size: number): string {
  const angle = toDialAngle(tempo);
  const outwards = polar(1, angle);
  const across = polar(1, angle + 90);
  const place = ({ x, y }: Point) => {
    const distance = radius + y * size;
    const placedX = outwards.x * distance + across.x * x * size;
    const placedY = outwards.y * distance + across.y * x * size;
    return `${format(placedX)} ${format(placedY)}`;
  };
  const curves = PLECTRUM_CURVES.map((points) => `C${points.map(place).join(' ')}`);
  return `M${place(PLECTRUM_TIP)}${curves.join('')}Z`;
}
