import { toTempo } from './tempo';

/** Longer than a beat at the slowest tempo, so a gap this long means a new count has begun. */
const MAX_TAP_GAP_S = 2;
/** Enough to even out unsteady fingers, few enough to follow a change of mind. */
const MAX_REMEMBERED_TAPS = 6;

/** Adds a tap, in seconds on any steady clock, to the recent ones. A pause starts a new count. */
export function addTap(recentTaps: readonly number[], tapTime: number): readonly number[] {
  const lastTap = recentTaps.at(-1);
  const isNewCount = lastTap === undefined || tapTime - lastTap > MAX_TAP_GAP_S;
  return isNewCount ? [tapTime] : [...recentTaps, tapTime].slice(-MAX_REMEMBERED_TAPS);
}

/** Tempo of the average gap between the taps, or null while there is no gap to measure. */
export function getTappedTempo(taps: readonly number[]): number | null {
  const [firstTap, ...laterTaps] = taps;
  const lastTap = laterTaps.at(-1);
  if (firstTap === undefined || lastTap === undefined) return null;
  return toTempo((lastTap - firstTap) / laterTaps.length);
}
