import * as practiceLog from '../domain/practiceLog';
import {
  createLoggedSession,
  isLongEnoughToSave,
  type PracticeFocus,
  type PracticeSession,
} from '../domain/session';
import { elapsedTime, pauseTimer, type PracticeTimer } from '../domain/timer';
import { changePracticeLog } from './practiceStore';

export type FinishResult =
  { outcome: 'saved'; durationMs: number } | { outcome: 'tooShort' } | { outcome: 'alreadyEnded' };

const RANDOM_ID_RADIX = 36;

function createId(now: number): string {
  // The time alone could repeat when two frames act at once.
  return `${now}-${Math.random().toString(RANDOM_ID_RADIX).slice(2)}`;
}

export function chooseFocus(focus: PracticeFocus): void {
  void changePracticeLog((log) => ({ ...log, focus }));
}

export function changeGoal(adjust: (goalMinutes: number) => number): void {
  void changePracticeLog((log) => ({ ...log, goalMinutes: adjust(log.goalMinutes) }));
}

export function startPractice(): void {
  const now = Date.now();
  void changePracticeLog((log) => practiceLog.startPractice(log, createId(now), now));
}

export function pausePractice(): void {
  const now = Date.now();
  void changePracticeLog((log) => practiceLog.pausePractice(log, now));
}

export function resumePractice(): void {
  const now = Date.now();
  void changePracticeLog((log) => practiceLog.resumePractice(log, now));
}

export async function finishPractice(): Promise<FinishResult> {
  const now = Date.now();
  const { timer } = await changePracticeLog((log) => practiceLog.finishPractice(log, now));
  if (!timer) return { outcome: 'alreadyEnded' };

  const durationMs = elapsedTime(timer, now);
  return isLongEnoughToSave(durationMs)
    ? { outcome: 'saved', durationMs }
    : { outcome: 'tooShort' };
}

/** Resolves with the discarded timer, paused, so that it can be restored. */
export async function discardPractice(): Promise<PracticeTimer | null> {
  const now = Date.now();
  const { timer } = await changePracticeLog(practiceLog.discardPractice);
  return timer && pauseTimer(timer, now);
}

export function restorePractice(timer: PracticeTimer): void {
  void changePracticeLog((log) => practiceLog.restorePractice(log, timer));
}

export async function logSession(minutes: number): Promise<void> {
  const now = Date.now();
  await changePracticeLog((log) =>
    practiceLog.addSession(log, createLoggedSession(createId(now), log.focus, minutes, now)),
  );
}

export function deleteSession(sessionId: string): void {
  void changePracticeLog((log) => practiceLog.removeSession(log, sessionId));
}

export function restoreSession(session: PracticeSession): void {
  void changePracticeLog((log) => practiceLog.addSession(log, session));
}
