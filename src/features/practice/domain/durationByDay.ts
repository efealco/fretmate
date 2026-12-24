import { startOfNextLocalDay, toLocalDay, type LocalDay } from './localDay';

/** Practised milliseconds per day. Days without practice are absent. */
export type DurationByDay = Readonly<Partial<Record<LocalDay, number>>>;

export interface TimeSpan {
  startedAt: number;
  endedAt: number;
}

export function durationOn(day: LocalDay, durations: DurationByDay): number {
  return durations[day] ?? 0;
}

/** Splits a span at each local midnight it crosses. */
export function splitByDay({ startedAt, endedAt }: TimeSpan): DurationByDay {
  const durations: Partial<Record<LocalDay, number>> = {};
  let partStart = startedAt;
  while (partStart < endedAt) {
    const partEnd = Math.min(startOfNextLocalDay(partStart), endedAt);
    durations[toLocalDay(partStart)] = partEnd - partStart;
    partStart = partEnd;
  }
  return durations;
}

export function sumByDay(durationsToSum: readonly DurationByDay[]): DurationByDay {
  const totals: Partial<Record<LocalDay, number>> = {};
  for (const durations of durationsToSum) {
    for (const day of Object.keys(durations)) {
      totals[day] = durationOn(day, totals) + durationOn(day, durations);
    }
  }
  return totals;
}

export function totalDuration(durations: DurationByDay): number {
  return Object.keys(durations).reduce((total, day) => total + durationOn(day, durations), 0);
}
