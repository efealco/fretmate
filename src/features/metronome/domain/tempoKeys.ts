import { clampTempo, MAX_TEMPO, MIN_TEMPO } from './tempo';

const LARGE_STEP = 10;

const KEY_STEPS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: LARGE_STEP,
  PageDown: -LARGE_STEP,
  Home: MIN_TEMPO - MAX_TEMPO,
  End: MAX_TEMPO - MIN_TEMPO,
};

/** The tempo that a key selects on a slider, or null when the key means nothing to it. */
export function getTempoForKey(key: string, tempo: number): number | null {
  const step = KEY_STEPS[key];
  return step === undefined ? null : clampTempo(tempo + step);
}
