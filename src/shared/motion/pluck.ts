export interface PluckTiming {
  /** Time until the string is fully displaced. */
  attackSeconds: number;
  /** Time after which the ringing has faded to a hundredth. */
  ringSeconds: number;
}

export const STRING_PLUCK: PluckTiming = { attackSeconds: 0.03, ringSeconds: 1.4 };

/** Strength of a plucked string, 0 to 1: a fast attack, then a long exponential decay. */
export function pluckEnvelope(
  elapsedSeconds: number,
  { attackSeconds, ringSeconds }: PluckTiming,
): number {
  if (elapsedSeconds <= 0) return 0;
  if (elapsedSeconds < attackSeconds) return elapsedSeconds / attackSeconds;
  return Math.pow(0.01, (elapsedSeconds - attackSeconds) / ringSeconds);
}
