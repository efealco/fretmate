import { MS_PER_MINUTE } from './duration';
import { splitByDay, sumByDay, totalDuration, type DurationByDay } from './durationByDay';
import { toLocalDay, type LocalDay } from './localDay';
import { practisedSpans, type PracticeTimer } from './timer';

export const PRACTICE_FOCUSES = [
  'chords',
  'scales',
  'technique',
  'songs',
  'improvisation',
] as const;

export type PracticeFocus = (typeof PRACTICE_FOCUSES)[number];

export const QUICK_LOG_MINUTES = [5, 10, 15, 30, 45, 60] as const;

const MIN_SESSION_DURATION = MS_PER_MINUTE;

export interface PracticeSession {
  id: string;
  focus: PracticeFocus;
  savedAt: number;
  /** Fixed when the session is saved, so travelling to another time zone does not move it. */
  durationByDay: DurationByDay;
}

export function timedDurationByDay(timer: PracticeTimer, now: number): DurationByDay {
  return sumByDay(practisedSpans(timer, now).map(splitByDay));
}

export function createTimedSession(
  timer: PracticeTimer,
  focus: PracticeFocus,
  now: number,
): PracticeSession {
  return { id: timer.id, focus, savedAt: now, durationByDay: timedDurationByDay(timer, now) };
}

/** Counts fully towards today, even when it is logged just after midnight. */
export function createLoggedSession(
  id: string,
  focus: PracticeFocus,
  minutes: number,
  now: number,
): PracticeSession {
  return { id, focus, savedAt: now, durationByDay: { [toLocalDay(now)]: minutes * MS_PER_MINUTE } };
}

export function sessionDuration(session: PracticeSession): number {
  return totalDuration(session.durationByDay);
}

export function isLongEnoughToSave(durationMs: number): boolean {
  return durationMs >= MIN_SESSION_DURATION;
}

/** The day the session began. */
export function sessionDay(session: PracticeSession): LocalDay {
  const [firstDay] = Object.keys(session.durationByDay).sort();
  return firstDay ?? toLocalDay(session.savedAt);
}
