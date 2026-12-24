import { centsBetween, frequencyOfMidiNumber, noteOfMidiNumber, type Note } from './note';

export interface GuitarString {
  /** Players count strings from the thinnest (1) to the thickest (6). */
  number: number;
  note: Note;
  frequency: number;
}

function createGuitarString(number: number, midiNumber: number): GuitarString {
  return {
    number,
    note: noteOfMidiNumber(midiNumber),
    frequency: frequencyOfMidiNumber(midiNumber),
  };
}

/** E2 A2 D3 G3 B3 E4, thickest string first. */
export const STANDARD_TUNING: readonly GuitarString[] = [
  createGuitarString(6, 40),
  createGuitarString(5, 45),
  createGuitarString(4, 50),
  createGuitarString(3, 55),
  createGuitarString(2, 59),
  createGuitarString(1, 64),
];

function distanceInCents(string: GuitarString, frequency: number): number {
  return Math.abs(centsBetween(frequency, string.frequency));
}

export function nearestString(frequency: number): GuitarString {
  return STANDARD_TUNING.reduce((nearest, string) =>
    distanceInCents(string, frequency) < distanceInCents(nearest, frequency) ? string : nearest,
  );
}
