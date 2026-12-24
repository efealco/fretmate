import { pathAlong } from '@/shared/motion';

/** A guitar pick, drawn point down. */
export const PICK_PATH =
  'M50 98C41 98 6 56 6 28C6 11 25 4 50 4C75 4 94 11 94 28C94 56 59 98 50 98Z';

export const LOGO_BOX = { x: -10, y: -8, width: 120, height: 112 } as const;

/** The string runs across the pick and cuts a gap into it on either side of itself. */
export const LOGO_STROKES = { string: 5.5, gap: 15 } as const;

const STRING_Y = 42;
const STRING_SWING = 26;
const STRING_CYCLES = 2.5;
const STRING_SEGMENTS = 48;
/** Above 1, the ends of the string lie flatter than those of a plain wave. */
const STRING_TAPER = 1.6;

/** Every wave of the brand is a string that has just been struck; so is this one. */
export const LOGO_STRING_PATH = pathAlong(
  { x: -8, y: STRING_Y },
  { x: 108, y: STRING_Y },
  (progress) =>
    STRING_SWING *
    Math.sin(Math.PI * progress) ** STRING_TAPER *
    Math.sin(2 * Math.PI * STRING_CYCLES * progress),
  STRING_SEGMENTS,
);
