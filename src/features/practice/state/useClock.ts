import { useEffect, useState } from 'react';

import { MS_PER_SECOND } from '../domain/duration';
import { toLocalDay, type LocalDay } from '../domain/localDay';

/** The current time, updated every second while `isTicking`. Not for the first static render. */
export function useNow(isTicking: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!isTicking) return;
    const interval = setInterval(() => setNow(Date.now()), MS_PER_SECOND);
    return () => clearInterval(interval);
  }, [isTicking]);
  return now;
}

/** Today's date, which also changes when midnight passes. Not for the first static render. */
export function useToday(): LocalDay {
  const [today, setToday] = useState(() => toLocalDay(Date.now()));
  useEffect(() => {
    const interval = setInterval(() => setToday(toLocalDay(Date.now())), MS_PER_SECOND);
    return () => clearInterval(interval);
  }, []);
  return today;
}
