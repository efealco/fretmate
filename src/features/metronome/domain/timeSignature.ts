export const TIME_SIGNATURES = ['2/4', '3/4', '4/4', '6/8'] as const;

export type TimeSignature = (typeof TIME_SIGNATURES)[number];

export type BeatUnit = 'quarter' | 'eighth';

interface Meter {
  readonly beatsPerBar: number;
  readonly beatUnit: BeatUnit;
}

/**
 * A beat is always the note named by the lower number, and the tempo counts those notes. A 6/8 bar
 * is therefore six clicks, one per eighth note, not two dotted-quarter pulses: a learner hears
 * every note of the bar, and the tempo keeps one meaning in every signature.
 */
const METERS: Record<TimeSignature, Meter> = {
  '2/4': { beatsPerBar: 2, beatUnit: 'quarter' },
  '3/4': { beatsPerBar: 3, beatUnit: 'quarter' },
  '4/4': { beatsPerBar: 4, beatUnit: 'quarter' },
  '6/8': { beatsPerBar: 6, beatUnit: 'eighth' },
};

export function getMeter(timeSignature: TimeSignature): Meter {
  return METERS[timeSignature];
}

/** Only the first beat of a bar is accented. */
export function isAccented(indexInBar: number): boolean {
  return indexInBar === 0;
}
