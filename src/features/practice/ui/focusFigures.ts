import { smoothPath, stringPath, wavePath, type Point } from '@/shared/motion';

import type { PracticeFocus } from '../domain/session';

export const FIGURE_SIZE = { width: 48, height: 32 } as const;

interface FocusFigure {
  /** The strings, `swing` (-1 to 1) of the way through a pluck. */
  strings: (swing: number) => string;
  /** Fingers on the strings. */
  notes: readonly Point[];
}

const CHORD_STRINGS = [11, 19.5, 28, 36.5];
const CHORD_FRETS = 'M11 4H36.5M11 5H36.5M11 17H36.5';
const SCALE_STEPS = [0, 1, 2, 3].map((step) => ({ x: 5 + step * 9.5, y: 27 - step * 7.5 }));
const SONG_BARS = [7, 15, 24, 13, 27, 18, 8];

/** Each way of practising as a small figure made of strings. */
export const focusFigures: Record<PracticeFocus, FocusFigure> = {
  // A chord as songbooks draw it.
  chords: {
    strings: (swing) =>
      CHORD_FRETS +
      CHORD_STRINGS.map((x, index) =>
        stringPath({ x, y: 4 }, { x, y: 29 }, swing * (index % 2 === 0 ? 3 : -3)),
      ).join(''),
    notes: [
      { x: 28, y: 11 },
      { x: 19.5, y: 23 },
      { x: 36.5, y: 23 },
    ],
  },
  // Note by note up the strings.
  scales: {
    strings: (swing) =>
      SCALE_STEPS.map(({ x, y }) => stringPath({ x, y }, { x: x + 9.5, y }, swing * 4)).join(''),
    notes: SCALE_STEPS,
  },
  // One string, played fast and evenly.
  technique: {
    strings: (swing) =>
      wavePath({
        from: { x: 3, y: 16 },
        to: { x: 45, y: 16 },
        amplitude: 11 + swing * 4,
        cycles: 6,
        phase: 0,
      }),
    notes: [],
  },
  // A song as a recording shows it, quiet and loud parts.
  songs: {
    strings: (swing) =>
      SONG_BARS.map((height, index) => {
        const x = 6 + index * 6;
        const half = (height / 2) * (1 + swing * 0.2);
        return stringPath({ x, y: 16 - half }, { x, y: 16 + half }, swing * 2);
      }).join(''),
    notes: [],
  },
  // A line that finds its own way.
  improvisation: {
    strings: (swing) =>
      smoothPath([
        { x: 3, y: 22 },
        { x: 14, y: 4 - swing * 4 },
        { x: 30, y: 10 },
        { x: 26, y: 30 + swing * 4 },
        { x: 15, y: 22 },
        { x: 24, y: 6 },
        { x: 38, y: 6 + swing * 4 },
        { x: 45, y: 18 },
      ]),
    notes: [{ x: 45, y: 18 }],
  },
};
