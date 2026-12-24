import {
  centsBetween,
  frequencyOfMidiNumber,
  noteOfMidiNumber,
  type Accidentals,
  type Note,
} from './note';

export interface GuitarString {
  /** Players count strings from the thinnest (1) to the thickest (6). */
  number: number;
  note: Note;
  frequency: number;
}

export function createGuitarString(
  number: number,
  midiNumber: number,
  accidentals: Accidentals,
): GuitarString {
  return {
    number,
    note: noteOfMidiNumber(midiNumber, accidentals),
    frequency: frequencyOfMidiNumber(midiNumber),
  };
}

function distanceInCents(string: GuitarString, frequency: number): number {
  return Math.abs(centsBetween(frequency, string.frequency));
}

/** Compares pitches, not note names, which some tunings use for up to three strings. */
export function nearestString(strings: readonly GuitarString[], frequency: number): GuitarString {
  return strings.reduce((nearest, string) =>
    distanceInCents(string, frequency) < distanceInCents(nearest, frequency) ? string : nearest,
  );
}
