import { useMemo } from 'react';

import { sumByDay, type DurationByDay } from '../domain/durationByDay';
import { usePracticeLog } from './practiceStore';

/** Practice time of all saved sessions, per day. */
export function useDurationByDay(): DurationByDay {
  const sessions = usePracticeLog((log) => log.sessions);
  return useMemo(() => sumByDay(sessions.map((session) => session.durationByDay)), [sessions]);
}
