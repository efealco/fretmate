import {
  addSession,
  discardPractice,
  EMPTY_PRACTICE_LOG,
  finishPractice,
  pausePractice,
  removeSession,
  restorePractice,
  resumePractice,
  startPractice,
} from './practiceLog';
import { createLoggedSession, sessionDuration } from './session';
import { minutes } from './testing';

const NOW = Date.parse('2026-05-04T18:00:00Z');
const running = startPractice({ ...EMPTY_PRACTICE_LOG, focus: 'scales' }, 'timer', NOW);

const loggedAt = (id: string, savedAt: number) => createLoggedSession(id, 'chords', 10, savedAt);

describe('timer in the practice log', () => {
  it('saves the timed session with the chosen focus and clears the timer', () => {
    const finished = finishPractice(running, NOW + minutes(12));

    expect(finished.timer).toBeNull();
    expect(finished.sessions).toEqual([expect.objectContaining({ id: 'timer', focus: 'scales' })]);
    expect(finished.sessions.map(sessionDuration)).toEqual([minutes(12)]);
  });

  it('saves nothing under a minute', () => {
    expect(finishPractice(running, NOW + minutes(1) - 1)).toEqual({ ...running, timer: null });
    expect(finishPractice(running, NOW + minutes(1)).sessions).toHaveLength(1);
  });

  it('cannot save one timer twice', () => {
    const finished = finishPractice(running, NOW + minutes(12));
    expect(finishPractice(finished, NOW + minutes(13))).toBe(finished);

    const withStaleTimer = { ...finished, timer: running.timer };
    expect(finishPractice(withStaleTimer, NOW + minutes(13)).sessions).toEqual(finished.sessions);
  });

  it('keeps the timer that is already under way', () => {
    expect(startPractice(running, 'other', NOW + minutes(1))).toBe(running);
  });

  it('does nothing to a missing timer', () => {
    expect(pausePractice(EMPTY_PRACTICE_LOG, NOW)).toBe(EMPTY_PRACTICE_LOG);
    expect(resumePractice(EMPTY_PRACTICE_LOG, NOW)).toBe(EMPTY_PRACTICE_LOG);
  });

  it('restores a discarded timer unless another has started', () => {
    const [timer, otherLog] = [running.timer!, startPractice(EMPTY_PRACTICE_LOG, 'other', NOW)];
    expect(restorePractice(discardPractice(running), timer)).toEqual(running);
    expect(restorePractice(otherLog, timer)).toBe(otherLog);
  });
});

describe('sessions in the practice log', () => {
  it('stay newest first, also after undoing a deletion', () => {
    const [older, newer] = [loggedAt('older', NOW), loggedAt('newer', NOW + 1)];
    const log = addSession(addSession(EMPTY_PRACTICE_LOG, older), newer);
    expect(log.sessions).toEqual([newer, older]);
    expect(addSession(removeSession(log, 'older'), older)).toEqual(log);
  });

  it('are added only once', () => {
    const log = addSession(EMPTY_PRACTICE_LOG, loggedAt('same', NOW));
    expect(addSession(log, loggedAt('same', NOW + 1))).toBe(log);
  });
});
