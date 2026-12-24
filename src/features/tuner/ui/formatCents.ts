const MINUS_SIGN = '\u2212';

/** Always shows the direction: "+3", "−3", and plain "0". */
export function formatCents(cents: number): string {
  if (cents === 0) return '0';
  return `${cents > 0 ? '+' : MINUS_SIGN}${Math.abs(cents)}`;
}
