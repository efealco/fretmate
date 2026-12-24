import type { TimeSpan } from './durationByDay';

/** Holds timestamps, not a count, so it stays right through reloads and throttled background tabs. */
export interface PracticeTimer {
  /** Becomes the id of the saved session, which is how one timer can never be saved twice. */
  id: string;
  finishedSpans: readonly TimeSpan[];
  /** Null while paused. */
  runningSince: number | null;
}

export function startTimer(id: string, now: number): PracticeTimer {
  return { id, finishedSpans: [], runningSince: now };
}

export function isRunning(timer: PracticeTimer): boolean {
  return timer.runningSince !== null;
}

export function pauseTimer(timer: PracticeTimer, now: number): PracticeTimer {
  return { ...timer, finishedSpans: practisedSpans(timer, now), runningSince: null };
}

export function resumeTimer(timer: PracticeTimer, now: number): PracticeTimer {
  return isRunning(timer) ? timer : { ...timer, runningSince: now };
}

/** Every stretch between a start and a pause, the current one included. */
export function practisedSpans(timer: PracticeTimer, now: number): readonly TimeSpan[] {
  const { finishedSpans, runningSince } = timer;
  if (runningSince === null) return finishedSpans;
  // The device clock can be set back while the timer runs.
  const endedAt = Math.max(runningSince, now);
  return [...finishedSpans, { startedAt: runningSince, endedAt }];
}

export function elapsedTime(timer: PracticeTimer, now: number): number {
  return practisedSpans(timer, now).reduce(
    (total, { startedAt, endedAt }) => total + endedAt - startedAt,
    0,
  );
}
