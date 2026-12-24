import { MS_PER_MINUTE } from './duration';

export const DEFAULT_GOAL_MINUTES = 20;
export const MIN_GOAL_MINUTES = 5;
export const MAX_GOAL_MINUTES = 120;

export const GOAL_STEP_MINUTES = 5;

export function raiseGoal(goalMinutes: number): number {
  return Math.min(goalMinutes + GOAL_STEP_MINUTES, MAX_GOAL_MINUTES);
}

export function lowerGoal(goalMinutes: number): number {
  return Math.max(goalMinutes - GOAL_STEP_MINUTES, MIN_GOAL_MINUTES);
}

/** From 0 (nothing yet) to 1 (goal reached or passed). */
export function goalProgress(practisedMs: number, goalMinutes: number): number {
  return Math.min(practisedMs / (goalMinutes * MS_PER_MINUTE), 1);
}

/** Where the goal stands on a string of length 1. The same for every goal and every week. */
export const GOAL_STRING_LENGTH = 0.62;

const SHORTEST_STRING_LENGTH = 0.08;

/**
 * Length, 0 to 1, of the string that stands for one day. It grows evenly up to the goal and ever
 * more slowly beyond it, so that a day of many hours neither leaves the picture nor flattens the
 * other days.
 */
export function dayStringLength(practisedMs: number, goalMinutes: number): number {
  if (practisedMs <= 0) return 0;
  const goalShare = practisedMs / (goalMinutes * MS_PER_MINUTE);
  if (goalShare <= 1) return Math.max(SHORTEST_STRING_LENGTH, goalShare * GOAL_STRING_LENGTH);
  return 1 - (1 - GOAL_STRING_LENGTH) / goalShare;
}
