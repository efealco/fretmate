import { MS_PER_MINUTE } from './duration';

export const DEFAULT_GOAL_MINUTES = 20;
export const MIN_GOAL_MINUTES = 5;
export const MAX_GOAL_MINUTES = 120;

const GOAL_STEP_MINUTES = 5;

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
