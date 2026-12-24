import { durationOn, type DurationByDay } from './durationByDay';
import { addDays, type LocalDay } from './localDay';

/** Consecutive days with practice. A day that is not over yet cannot break the streak. */
export function currentStreak(durations: DurationByDay, today: LocalDay): number {
  const hasPractisedOn = (day: LocalDay) => durationOn(day, durations) > 0;

  let streak = 0;
  let day = hasPractisedOn(today) ? today : addDays(today, -1);
  while (hasPractisedOn(day)) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}
