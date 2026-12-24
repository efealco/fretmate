/** 0 before `start`, 1 after `end`, and a smooth rise in between. */
export function smoothStep(value: number, start: number, end: number): number {
  const progress = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return progress * progress * (3 - 2 * progress);
}

/**
 * Moves `current` towards `target` at a pace that does not depend on the frame rate. The gap
 * shrinks to about a third in `settleSeconds`.
 */
export function approach(
  current: number,
  target: number,
  deltaSeconds: number,
  settleSeconds: number,
): number {
  return target + (current - target) * Math.exp(-deltaSeconds / settleSeconds);
}
