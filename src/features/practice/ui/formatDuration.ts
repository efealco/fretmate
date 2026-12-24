import { toHoursAndMinutes } from '../domain/duration';
import type { TranslatePractice } from '../strings';

/** Duration in words, such as `45 min`, `1 h` or `1 h 20 min`. */
export function formatDuration(t: TranslatePractice, durationMs: number): string {
  const { hours, minutes } = toHoursAndMinutes(durationMs);
  if (hours === 0) return t('minutes', { minutes });
  return minutes === 0 ? t('hours', { hours }) : t('hoursAndMinutes', { hours, minutes });
}
