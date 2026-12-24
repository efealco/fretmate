/** The latest detected frequencies, and when the last of them was heard. */
export interface PitchTrack {
  readonly frequencies: readonly number[];
  readonly lastHeardAt: number;
}

export const EMPTY_PITCH_TRACK: PitchTrack = { frequencies: [], lastHeardAt: 0 };

/** Odd, so that the median is always a frequency that was really heard. */
const TRACK_LENGTH = 5;
/** Fewer detections than this are more likely a knock or a voice than a string. */
const MIN_DETECTIONS = 3;
export const HOLD_DURATION_MS = 1500;

/** Adds one frame's result; `null` means no pitch was heard. The last pitch is held briefly. */
export function trackPitch(track: PitchTrack, frequency: number | null, now: number): PitchTrack {
  if (frequency !== null) {
    const frequencies = [...track.frequencies, frequency].slice(-TRACK_LENGTH);
    return { frequencies, lastHeardAt: now };
  }
  const isHeld = now - track.lastHeardAt <= HOLD_DURATION_MS;
  return isHeld ? track : EMPTY_PITCH_TRACK;
}

/**
 * The median ignores single wrong detections, yet follows a newly plucked string at once instead
 * of gliding there as an average would.
 */
export function stableFrequency({ frequencies }: PitchTrack): number | null {
  if (frequencies.length < MIN_DETECTIONS) return null;
  const ascending = [...frequencies].sort((a, b) => a - b);
  return ascending[Math.floor(ascending.length / 2)]!;
}
