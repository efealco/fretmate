import { MS_PER_MINUTE } from './duration';

/** A calendar day where the player is, as `YYYY-MM-DD`. Sorts chronologically as text. */
export type LocalDay = string;

const MS_PER_DAY = 24 * 60 * MS_PER_MINUTE;
const DAYS_PER_WEEK = 7;
const ISO_DAY_LENGTH = 'YYYY-MM-DD'.length;

/**
 * Calendar arithmetic happens at UTC midnight, where every day has 24 hours. Local days do not:
 * they last 23 or 25 hours when daylight saving time changes.
 */
export function toUtcMidnight(day: LocalDay): Date {
  return new Date(`${day}T00:00:00Z`);
}

const fromUtcTime = (utcTime: number): LocalDay =>
  new Date(utcTime).toISOString().slice(0, ISO_DAY_LENGTH);

export function toLocalDay(timestamp: number): LocalDay {
  const date = new Date(timestamp);
  return fromUtcTime(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

export function startOfNextLocalDay(timestamp: number): number {
  const date = new Date(timestamp);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
}

export function addDays(day: LocalDay, count: number): LocalDay {
  return fromUtcTime(toUtcMidnight(day).getTime() + count * MS_PER_DAY);
}

/** The seven days of the week that contains `day`, Monday first. */
export function weekOf(day: LocalDay): LocalDay[] {
  const daysSinceMonday = (toUtcMidnight(day).getUTCDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  const monday = addDays(day, -daysSinceMonday);
  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(monday, index));
}
