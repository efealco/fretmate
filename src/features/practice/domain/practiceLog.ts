import { DEFAULT_GOAL_MINUTES } from './dailyGoal';
import {
  createTimedSession,
  isLongEnoughToSave,
  type PracticeFocus,
  type PracticeSession,
} from './session';
import { elapsedTime, pauseTimer, resumeTimer, startTimer, type PracticeTimer } from './timer';

export interface PracticeLog {
  /** Newest first. */
  sessions: readonly PracticeSession[];
  /** Null while no practice is under way. */
  timer: PracticeTimer | null;
  focus: PracticeFocus;
  goalMinutes: number;
}

export const EMPTY_PRACTICE_LOG: PracticeLog = {
  sessions: [],
  timer: null,
  focus: 'chords',
  goalMinutes: DEFAULT_GOAL_MINUTES,
};

/** Adding a session that is already in the log changes nothing. */
export function addSession(log: PracticeLog, session: PracticeSession): PracticeLog {
  if (log.sessions.some(({ id }) => id === session.id)) return log;
  const sessions = [session, ...log.sessions].sort((a, b) => b.savedAt - a.savedAt);
  return { ...log, sessions };
}

export function removeSession(log: PracticeLog, sessionId: string): PracticeLog {
  return { ...log, sessions: log.sessions.filter(({ id }) => id !== sessionId) };
}

/** Keeps a timer that another frame has already started. */
export function startPractice(log: PracticeLog, timerId: string, now: number): PracticeLog {
  return log.timer ? log : { ...log, timer: startTimer(timerId, now) };
}

export function pausePractice(log: PracticeLog, now: number): PracticeLog {
  return log.timer ? { ...log, timer: pauseTimer(log.timer, now) } : log;
}

export function resumePractice(log: PracticeLog, now: number): PracticeLog {
  return log.timer ? { ...log, timer: resumeTimer(log.timer, now) } : log;
}

export function discardPractice(log: PracticeLog): PracticeLog {
  return { ...log, timer: null };
}

/** Brings a discarded timer back, unless a new one has been started since. */
export function restorePractice(log: PracticeLog, timer: PracticeTimer): PracticeLog {
  return log.timer ? log : { ...log, timer };
}

/** Ends the timer and saves its session, unless that is too short to keep. */
export function finishPractice(log: PracticeLog, now: number): PracticeLog {
  const { timer, focus } = log;
  if (!timer) return log;

  const withoutTimer = discardPractice(log);
  return isLongEnoughToSave(elapsedTime(timer, now))
    ? addSession(withoutTimer, createTimedSession(timer, focus, now))
    : withoutTimer;
}
