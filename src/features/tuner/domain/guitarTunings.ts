import { createGuitarString, type GuitarString } from './guitarStrings';
import type { Accidentals } from './note';

export type TuningId =
  'standard' | 'dropD' | 'doubleDropD' | 'dadgad' | 'openD' | 'openG' | 'halfStepDown';

export interface GuitarTuning {
  id: TuningId;
  accidentals: Accidentals;
  /** Semitones between each string and its standard pitch, thickest string first. */
  shifts: readonly number[];
  /** Thickest string first. */
  strings: readonly GuitarString[];
}

/** E2 A2 D3 G3 B3 E4, thickest string first. */
const STANDARD_MIDI_NUMBERS = [40, 45, 50, 55, 59, 64] as const;
const STRING_COUNT = STANDARD_MIDI_NUMBERS.length;

function createTuning(
  id: TuningId,
  shifts: readonly number[],
  accidentals: Accidentals = 'sharps',
): GuitarTuning {
  const strings = STANDARD_MIDI_NUMBERS.map((standardMidiNumber, index) =>
    createGuitarString(STRING_COUNT - index, standardMidiNumber + shifts[index]!, accidentals),
  );
  return { id, accidentals, shifts, strings };
}

export const STANDARD_TUNING = createTuning('standard', [0, 0, 0, 0, 0, 0]);

export const GUITAR_TUNINGS: readonly GuitarTuning[] = [
  STANDARD_TUNING,
  createTuning('dropD', [-2, 0, 0, 0, 0, 0]),
  createTuning('doubleDropD', [-2, 0, 0, 0, 0, -2]),
  createTuning('dadgad', [-2, 0, 0, 0, -2, -2]),
  createTuning('openD', [-2, 0, 0, -1, -2, -2]),
  createTuning('openG', [-2, -2, 0, 0, 0, -2]),
  createTuning('halfStepDown', [-1, -1, -1, -1, -1, -1], 'flats'),
];

/** Standard for an id that a different version of the app has stored. */
export function findTuning(id: string): GuitarTuning {
  return GUITAR_TUNINGS.find((tuning) => tuning.id === id) ?? STANDARD_TUNING;
}

/** "D A D F# A D" */
export function formatStringLetters({ strings }: GuitarTuning): string {
  return strings.map(({ note }) => note.letter).join(' ');
}
