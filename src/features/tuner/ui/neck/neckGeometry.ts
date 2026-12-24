import type { Point } from '@/shared/motion';

/**
 * The guitar stands upright and faces the viewer, who looks up its neck: the headstock is far away
 * and the neck widens towards the viewer. Units are those of the drawing; the middle of the nut is
 * the origin, y grows down the neck.
 */
export const NUT_HALF_WIDTH = 52;
/** From the nut to the top of the headstock, with room for its light. */
export const HEADSTOCK_HEIGHT = 213;
/** From the middle to the outer edge of the note next to a peg. */
export const HALF_WIDTH = 160;

/** Wood that shows beside the fretboard, as a share of its width. */
export const NECK_EDGE = 0.1;
/** Growth of half the neck's width per unit down the neck. */
const FLARE = 0.55;
/** Share of the neck's width that the strings take up. */
const STRING_SPREAD = 0.84;
/** Distance from the nut to the viewer as a share of the string length. */
const VIEWER_DISTANCE = 0.415;
const SEMITONES_PER_OCTAVE = 12;

/** From the thickest string to the thinnest. */
export const STRING_INDEXES = [0, 1, 2, 3, 4, 5] as const;
const STRING_COUNT = STRING_INDEXES.length;
const PEGS_PER_SIDE = STRING_COUNT / 2;

/** How much larger things look at `y` than at the nut. */
export function magnificationAt(y: number): number {
  return 1 + (y * FLARE) / NUT_HALF_WIDTH;
}

export function neckHalfWidthAt(y: number): number {
  return NUT_HALF_WIDTH * magnificationAt(y);
}

/** Where a fret is seen: frets get closer to each other, but also closer to the viewer. */
export function getFretY(fret: number): number {
  const distance = 1 - 2 ** (-fret / SEMITONES_PER_OCTAVE);
  const magnification = VIEWER_DISTANCE / (VIEWER_DISTANCE - distance);
  return ((magnification - 1) * NUT_HALF_WIDTH) / FLARE;
}

/** `index` counts from the thickest string, which is on the left when the guitar faces you. */
export function getStringX(index: number, y: number): number {
  const position = (2 * index) / (STRING_COUNT - 1) - 1;
  return position * STRING_SPREAD * neckHalfWidthAt(y);
}

export function findStringIndexAt({ x, y }: Point): number {
  const spacing = getStringX(1, y) - getStringX(0, y);
  const index = Math.round((x - getStringX(0, y)) / spacing);
  return Math.min(STRING_COUNT - 1, Math.max(0, index));
}

export type PegSide = 'left' | 'right';

export interface Peg {
  side: PegSide;
  /** Middle of the post that the string is wound around. */
  post: Point;
}

/** From the pegs next to the nut to those at the top. */
const LEFT_POSTS: readonly Point[] = [
  { x: -49, y: -40 },
  { x: -47, y: -85 },
  { x: -44, y: -130 },
];

/**
 * Three pegs on either side. The outer strings use the pegs next to the nut and the middle strings
 * the ones at the top, so no string crosses another: E A D upwards on the left, E B G on the right.
 */
export function getPeg(index: number): Peg {
  if (index < PEGS_PER_SIDE) return { side: 'left', post: LEFT_POSTS[index]! };
  const { x, y } = LEFT_POSTS[STRING_COUNT - 1 - index]!;
  return { side: 'right', post: { x: -x, y } };
}

export interface NeckFit {
  /** Points per unit. */
  scale: number;
  /** Place of the nut's middle, in points. */
  origin: Point;
  /** Visible part of the neck, in units: down to the lower edge, or until it is as wide as the view. */
  neckLength: number;
  /** Height of the whole drawing, in units. */
  height: number;
}

/** Below this, the pegs would be closer to each other than a finger is wide. */
const MIN_SCALE = 0.98;
const MAX_SCALE = 1.75;
const MAX_HEADSTOCK_SHARE = 0.65;

/** Fits the headstock into the given size; the neck takes the rest of the height. */
export function fitNeck(width: number, height: number): NeckFit {
  const largestScale = Math.min(
    width / (2 * HALF_WIDTH),
    (height * MAX_HEADSTOCK_SHARE) / HEADSTOCK_HEIGHT,
  );
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, largestScale));
  const origin = { x: width / 2, y: HEADSTOCK_HEIGHT * scale };
  const lengthInHeight = (height - origin.y) / scale;
  const lengthInWidth = (width / 2 / scale / (1 + NECK_EDGE) - NUT_HALF_WIDTH) / FLARE;
  return {
    scale,
    origin,
    height: height / scale,
    neckLength: Math.min(lengthInHeight, lengthInWidth),
  };
}
