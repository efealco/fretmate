import type { GuitarString } from './guitarStrings';
import { centsBetween, nearestNote, type Accidentals, type Note } from './note';

export type Tuning = 'flat' | 'in-tune' | 'sharp';

export interface TuningReading {
  string: GuitarString;
  heardNote: Note;
  frequency: number;
  /** Whole cents from the string's pitch; negative is flat. */
  cents: number;
  tuning: Tuning;
}

export const IN_TUNE_TOLERANCE_CENTS = 5;

function tuningOf(cents: number): Tuning {
  if (Math.abs(cents) <= IN_TUNE_TOLERANCE_CENTS) return 'in-tune';
  return cents < 0 ? 'flat' : 'sharp';
}

export function readTuning(
  frequency: number,
  string: GuitarString,
  accidentals: Accidentals,
): TuningReading {
  // Rounded before judging, so the number on screen never contradicts the verdict.
  const cents = Math.round(centsBetween(frequency, string.frequency));
  return {
    string,
    heardNote: nearestNote(frequency, accidentals),
    frequency,
    cents,
    tuning: tuningOf(cents),
  };
}
