export const MS_PER_SECOND = 1000;
export const MS_PER_MINUTE = 60 * MS_PER_SECOND;

const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;

export interface HoursAndMinutes {
  hours: number;
  minutes: number;
}

export function toWholeMinutes(durationMs: number): number {
  return Math.floor(durationMs / MS_PER_MINUTE);
}

export function toHoursAndMinutes(durationMs: number): HoursAndMinutes {
  const totalMinutes = toWholeMinutes(durationMs);
  return {
    hours: Math.floor(totalMinutes / MINUTES_PER_HOUR),
    minutes: totalMinutes % MINUTES_PER_HOUR,
  };
}

const padToTwoDigits = (value: number) => String(value).padStart(2, '0');

/** Stopwatch text: `04:09`, or `1:04:09` from one hour on. */
export function formatClock(durationMs: number): string {
  const { hours, minutes } = toHoursAndMinutes(durationMs);
  const seconds = Math.floor(durationMs / MS_PER_SECOND) % SECONDS_PER_MINUTE;
  const minutesAndSeconds = `${padToTwoDigits(minutes)}:${padToTwoDigits(seconds)}`;
  return hours > 0 ? `${hours}:${minutesAndSeconds}` : minutesAndSeconds;
}
