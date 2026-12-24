import { createLoggedSession, createTimedSession, sessionDay, sessionDuration } from './session';
import { inTimeZone, minutes } from './testing';
import { pauseTimer, resumeTimer, startTimer } from './timer';

describe('createTimedSession', () => {
  it('gives each side of midnight its own share, without the pauses', () => {
    const at = (date: number, hour: number, minute: number) =>
      new Date(2026, 4, date, hour, minute).getTime();
    const paused = pauseTimer(startTimer('t', at(4, 23, 30)), at(4, 23, 40));
    const timer = resumeTimer(paused, at(4, 23, 55));

    const session = createTimedSession(timer, 'songs', at(5, 0, 15));

    expect(session.durationByDay).toEqual({ '2026-05-04': minutes(15), '2026-05-05': minutes(15) });
    expect(sessionDuration(session)).toBe(minutes(30));
    expect(sessionDay(session)).toBe('2026-05-04');
  });
});

describe('createLoggedSession', () => {
  it('counts fully towards today just after midnight', () => {
    const now = new Date(2026, 4, 5, 0, 5).getTime();
    const session = createLoggedSession('s', 'chords', 45, now);
    expect(session.durationByDay).toEqual({ '2026-05-05': minutes(45) });
  });

  it('stays on its day when the player travels', () => {
    const now = Date.parse('2026-05-04T21:30:00Z');
    let session = createLoggedSession('s', 'chords', 45, now);
    inTimeZone('Asia/Tokyo', () => {
      session = createLoggedSession('s', 'chords', 45, now);
    });
    inTimeZone('America/New_York', () => expect(sessionDay(session)).toBe('2026-05-05'));
  });
});
