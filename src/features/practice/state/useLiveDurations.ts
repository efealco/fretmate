import { useMemo } from 'react';

import { sumByDay, type DurationByDay } from '../domain/durationByDay';
import { timedDurationByDay } from '../domain/session';
import { isRunning } from '../domain/timer';
import { usePracticeLog } from './practiceStore';
import { useNow } from './useClock';
import { useDurationByDay } from './useDurationByDay';

/** Practice time per day, counting the practice that is under way. */
export function useLiveDurations(): DurationByDay {
  const saved = useDurationByDay();
  const timer = usePracticeLog((log) => log.timer);
  const now = useNow(timer !== null && isRunning(timer));
  return useMemo(
    () => (timer ? sumByDay([saved, timedDurationByDay(timer, now)]) : saved),
    [saved, timer, now],
  );
}
