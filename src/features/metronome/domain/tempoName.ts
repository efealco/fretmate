interface TempoRange {
  readonly name: string;
  /** Slowest tempo of the range; it lasts until the next range begins. */
  readonly from: number;
}

/** Traditional metronome markings, fastest first. Musicians use the Italian names everywhere. */
const TEMPO_RANGES: readonly TempoRange[] = [
  { name: 'Prestissimo', from: 200 },
  { name: 'Presto', from: 168 },
  { name: 'Allegro', from: 120 },
  { name: 'Moderato', from: 108 },
  { name: 'Andante', from: 76 },
  { name: 'Adagio', from: 66 },
  { name: 'Larghetto', from: 60 },
];

const SLOWEST_TEMPO_NAME = 'Largo';

export function getTempoName(tempo: number): string {
  return TEMPO_RANGES.find(({ from }) => tempo >= from)?.name ?? SLOWEST_TEMPO_NAME;
}
