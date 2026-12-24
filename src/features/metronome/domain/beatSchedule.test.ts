import { applyTempo, createFirstBeat, planBeats, type Beat, type Rhythm } from './beatSchedule';
import { toSecondsPerBeat } from './tempo';

const FOUR_BEATS_AT_120: Rhythm = { secondsPerBeat: 0.5, beatsPerBar: 4 };

const getTimes = (beats: Beat[]) => beats.map((beat) => beat.time);
const getIndexes = (beats: Beat[]) => beats.map((beat) => beat.indexInBar);

describe('planBeats', () => {
  const firstBeat = createFirstBeat(1, FOUR_BEATS_AT_120);

  it('returns nothing until the next beat enters the window', () => {
    expect(planBeats(firstBeat, FOUR_BEATS_AT_120, { now: 1.2, end: 1.4 })).toEqual([]);
  });

  it('returns every beat in the window and wraps around the bar', () => {
    const beats = planBeats(firstBeat, FOUR_BEATS_AT_120, { now: 1, end: 3.6 });

    expect(getTimes(beats)).toEqual([1.5, 2, 2.5, 3, 3.5]);
    expect(getIndexes(beats)).toEqual([1, 2, 3, 0, 1]);
  });

  it('skips late beats instead of bursting, and keeps the count', () => {
    const beats = planBeats(firstBeat, FOUR_BEATS_AT_120, { now: 4.1, end: 4.6 });

    expect(getTimes(beats)).toEqual([4.5]);
    expect(getIndexes(beats)).toEqual([3]);
  });

  it('fits the count into a shorter bar', () => {
    const lastOfSix: Beat = { time: 1, indexInBar: 5, duration: 0.5 };
    const twoBeats: Rhythm = { ...FOUR_BEATS_AT_120, beatsPerBar: 2 };

    expect(getIndexes(planBeats(lastOfSix, twoBeats, { now: 1, end: 2.6 }))).toEqual([0, 1, 0]);
  });
});

describe('applyTempo', () => {
  const beat = createFirstBeat(1, FOUR_BEATS_AT_120);
  const faster: Rhythm = { ...FOUR_BEATS_AT_120, secondsPerBeat: 0.25 };

  it('changes the length of a beat that has not sounded', () => {
    expect(applyTempo(beat, faster, 0.9).duration).toBe(0.25);
  });

  it('leaves the beat that is sounding alone', () => {
    expect(applyTempo(beat, faster, 1)).toBe(beat);
  });

  it('spaces beats by the new tempo from the next beat on', () => {
    const soundingBeat = applyTempo(beat, faster, 1.4);

    expect(getTimes(planBeats(soundingBeat, faster, { now: 1.4, end: 2.1 }))).toEqual([
      1.5, 1.75, 2,
    ]);
  });
});

describe('a long run', () => {
  const RUN_LENGTH_S = 60 * 60;
  const LOOKAHEAD_S = 0.2;
  /** Uneven, like real timers. */
  const TICK_INTERVALS_S = [0.025, 0.031, 0.09, 0.026];

  function simulateRun(rhythm: Rhythm): Beat[] {
    const beats = [createFirstBeat(0, rhythm)];
    let now = 0;
    for (let tick = 0; now < RUN_LENGTH_S; tick += 1) {
      const lastBeat = beats.at(-1) as Beat;
      beats.push(...planBeats(lastBeat, rhythm, { now, end: now + LOOKAHEAD_S }));
      now += TICK_INTERVALS_S[tick % TICK_INTERVALS_S.length] ?? 0;
    }
    return beats;
  }

  it.each([40, 97, 133, 240])('does not drift at %d BPM', (tempo) => {
    const rhythm: Rhythm = { secondsPerBeat: toSecondsPerBeat(tempo), beatsPerBar: 4 };
    const beats = simulateRun(rhythm);

    const drifts = beats.map(({ time }, count) => Math.abs(time - count * rhythm.secondsPerBeat));
    const expectedBeatCount = RUN_LENGTH_S / rhythm.secondsPerBeat;

    expect(Math.max(...drifts)).toBeLessThan(1e-6);
    expect(Math.abs(beats.length - expectedBeatCount)).toBeLessThanOrEqual(1);
    expect(beats.every(({ indexInBar }, count) => indexInBar === count % 4)).toBe(true);
  });
});
