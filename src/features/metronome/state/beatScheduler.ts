import type { ClickPlayer } from '@/shared/audio';

import {
  applyTempo,
  createFirstBeat,
  planBeats,
  type Beat,
  type Rhythm,
} from '../domain/beatSchedule';
import { isAccented } from '../domain/timeSignature';

interface BeatSchedulerOptions {
  player: ClickPlayer;
  /** Read on every tick, so changes apply while playing. */
  readRhythm: () => Rhythm;
  /** Called when a beat becomes audible, not when it is scheduled. */
  onBeat: (indexInBar: number) => void;
}

export interface BeatScheduler {
  /** Call it from a user gesture. */
  start(): void;
  stop(): void;
}

const TICK_INTERVAL_MS = 25;
/** Rides out short stalls of the JavaScript thread; the clicks themselves run on the audio clock. */
const LOOKAHEAD_S = 0.2;
/** Leaves time to schedule the first click before it is due. */
const START_DELAY_S = 0.05;

/**
 * One coarse timer hands the audio clock the few beats that are about to come, so timer jitter
 * never reaches the sound.
 */
export function createBeatScheduler({
  player,
  readRhythm,
  onBeat,
}: BeatSchedulerOptions): BeatScheduler {
  let timer: ReturnType<typeof setInterval> | undefined;
  let lastBeat: Beat;
  let upcomingBeats: Beat[] = [];

  function schedule(beat: Beat): void {
    player.schedule(beat.time, isAccented(beat.indexInBar));
    upcomingBeats.push(beat);
    lastBeat = beat;
  }

  function scheduleDueBeats(now: number): void {
    const rhythm = readRhythm();
    lastBeat = applyTempo(lastBeat, rhythm, now);
    planBeats(lastBeat, rhythm, { now, end: now + LOOKAHEAD_S }).forEach(schedule);
  }

  function reportSoundingBeat(now: number): void {
    const soundingBeat = upcomingBeats.filter((beat) => beat.time <= now).at(-1);
    if (!soundingBeat) return;
    upcomingBeats = upcomingBeats.filter((beat) => beat.time > now);
    onBeat(soundingBeat.indexInBar);
  }

  function tick(): void {
    const now = player.currentTime;
    scheduleDueBeats(now);
    reportSoundingBeat(now);
  }

  function stop(): void {
    clearInterval(timer);
    player.cancelScheduled();
    player.suspend();
    upcomingBeats = [];
  }

  function start(): void {
    stop();
    // No need to wait: the clock stands still until audio runs, and the beats wait with it.
    void player.resume();
    schedule(createFirstBeat(player.currentTime + START_DELAY_S, readRhythm()));
    timer = setInterval(tick, TICK_INTERVAL_MS);
  }

  return { start, stop };
}
