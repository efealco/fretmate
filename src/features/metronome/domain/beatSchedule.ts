/** All times are seconds on one clock. */
export interface Beat {
  readonly time: number;
  /** Position in the bar, from 0. */
  readonly indexInBar: number;
  /** Time until the next beat. */
  readonly duration: number;
}

export interface Rhythm {
  readonly secondsPerBeat: number;
  readonly beatsPerBar: number;
}

interface TimeWindow {
  readonly now: number;
  readonly end: number;
}

export function createFirstBeat(time: number, rhythm: Rhythm): Beat {
  return { time, indexInBar: 0, duration: rhythm.secondsPerBeat };
}

/**
 * A new tempo changes the length of a beat only until that beat sounds. From then on the player is
 * waiting for the next one, and moving it would be heard as a stumble.
 */
export function applyTempo(beat: Beat, rhythm: Rhythm, now: number): Beat {
  const hasSounded = beat.time <= now;
  return hasSounded ? beat : { ...beat, duration: rhythm.secondsPerBeat };
}

function createNextBeat({ time, indexInBar, duration }: Beat, rhythm: Rhythm): Beat {
  return {
    time: time + duration,
    indexInBar: (indexInBar + 1) % rhythm.beatsPerBar,
    duration: rhythm.secondsPerBeat,
  };
}

/** Moves a beat that is already late to the first later beat that is not, keeping the count. */
function skipMissedBeats(beat: Beat, rhythm: Rhythm, now: number): Beat {
  const missedBeats = Math.max(0, Math.ceil((now - beat.time) / rhythm.secondsPerBeat));
  return {
    ...beat,
    time: beat.time + missedBeats * rhythm.secondsPerBeat,
    indexInBar: (beat.indexInBar + missedBeats) % rhythm.beatsPerBar,
  };
}

/** The beats after `lastBeat` that fall inside the window. Beats missed before it are dropped. */
export function planBeats(lastBeat: Beat, rhythm: Rhythm, { now, end }: TimeWindow): Beat[] {
  const beats: Beat[] = [];
  let beat = skipMissedBeats(createNextBeat(lastBeat, rhythm), rhythm, now);
  while (beat.time < end) {
    beats.push(beat);
    beat = createNextBeat(beat, rhythm);
  }
  return beats;
}
