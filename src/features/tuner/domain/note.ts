export interface Note {
  letter: string;
  octave: number;
}

/** Whether the notes between two letters are written as the lower one raised or the upper one lowered. */
export type Accidentals = 'sharps' | 'flats';

const NOTE_LETTERS: Record<Accidentals, readonly string[]> = {
  sharps: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
  flats: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'],
};
const SEMITONES_PER_OCTAVE = 12;
const CENTS_PER_OCTAVE = 1200;

const CONCERT_A_FREQUENCY = 440;
const CONCERT_A_MIDI_NUMBER = 69;
/** MIDI number 0 is C-1. */
const LOWEST_MIDI_OCTAVE = -1;

function octavesBetween(frequency: number, reference: number): number {
  return Math.log2(frequency / reference);
}

/** Positive when `frequency` is higher than `reference`. */
export function centsBetween(frequency: number, reference: number): number {
  return CENTS_PER_OCTAVE * octavesBetween(frequency, reference);
}

/** Equal temperament, A4 = 440 Hz. */
export function frequencyOfMidiNumber(midiNumber: number): number {
  return CONCERT_A_FREQUENCY * 2 ** ((midiNumber - CONCERT_A_MIDI_NUMBER) / SEMITONES_PER_OCTAVE);
}

export function noteOfMidiNumber(midiNumber: number, accidentals: Accidentals): Note {
  return {
    letter: NOTE_LETTERS[accidentals][midiNumber % SEMITONES_PER_OCTAVE]!,
    octave: Math.floor(midiNumber / SEMITONES_PER_OCTAVE) + LOWEST_MIDI_OCTAVE,
  };
}

export function nearestNote(frequency: number, accidentals: Accidentals): Note {
  const semitonesFromConcertA =
    SEMITONES_PER_OCTAVE * octavesBetween(frequency, CONCERT_A_FREQUENCY);
  return noteOfMidiNumber(CONCERT_A_MIDI_NUMBER + Math.round(semitonesFromConcertA), accidentals);
}

export function formatNote({ letter, octave }: Note): string {
  return `${letter}${octave}`;
}
