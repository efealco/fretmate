import { EMPTY_PITCH_TRACK, HOLD_DURATION_MS, stableFrequency, trackPitch } from './pitchTrack';

const FRAME_INTERVAL_MS = 50;

/** Feeds one detection per frame, starting at time 0. */
const trackAll = (detections: readonly (number | null)[]) =>
  detections.reduce(
    (track, frequency, index) => trackPitch(track, frequency, index * FRAME_INTERVAL_MS),
    EMPTY_PITCH_TRACK,
  );

describe('pitch track', () => {
  it('waits for a few detections before trusting them', () => {
    expect(stableFrequency(trackAll([110, 110]))).toBeNull();
    expect(stableFrequency(trackAll([110, 110, 110]))).toBe(110);
  });

  it('ignores a single wrong detection', () => {
    expect(stableFrequency(trackAll([110, 110.1, 220, 109.9, 110]))).toBe(110);
  });

  it('switches to a new string without passing through pitches in between', () => {
    const steady = [110, 110, 110, 110, 110];
    expect(stableFrequency(trackAll([...steady, 147, 147]))).toBe(110);
    expect(stableFrequency(trackAll([...steady, 147, 147, 147]))).toBe(147);
  });

  it('holds the last pitch briefly, then forgets it', () => {
    const track = trackAll([110, 110, 110]);
    const { lastHeardAt } = track;

    const heldTrack = trackPitch(track, null, lastHeardAt + HOLD_DURATION_MS);
    expect(stableFrequency(heldTrack)).toBe(110);

    const expiredTrack = trackPitch(heldTrack, null, lastHeardAt + HOLD_DURATION_MS + 1);
    expect(stableFrequency(expiredTrack)).toBeNull();
  });
});
