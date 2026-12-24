export const MIN_TEMPO = 40;
export const MAX_TEMPO = 240;
export const DEFAULT_TEMPO = 100;

const SECONDS_PER_MINUTE = 60;

/** Keeps a tempo in range without rounding it. */
export function limitTempo(tempo: number): number {
  return Math.min(MAX_TEMPO, Math.max(MIN_TEMPO, tempo));
}

/** Nearest whole tempo the metronome can play, in beats per minute. */
export function clampTempo(tempo: number): number {
  return Math.round(limitTempo(tempo));
}

export function toSecondsPerBeat(tempo: number): number {
  return SECONDS_PER_MINUTE / tempo;
}

export function toTempo(secondsPerBeat: number): number {
  return clampTempo(SECONDS_PER_MINUTE / secondsPerBeat);
}
