export const GAUGE_WIDTH = 320;
export const GAUGE_HEIGHT = 184;
/** Radius of the scale line. */
export const GAUGE_RADIUS = 136;
export const GAUGE_CENTER = { x: GAUGE_WIDTH / 2, y: 152 } as const;

export const GAUGE_RANGE_CENTS = 50;
const MAX_ANGLE_DEGREES = 72;

const DEGREES_PER_HALF_TURN = 180;

/** Angle from the top of the gauge, clockwise. Pitches off the scale rest at its end. */
export function centsToAngle(cents: number): number {
  const centsOnScale = Math.min(GAUGE_RANGE_CENTS, Math.max(-GAUGE_RANGE_CENTS, cents));
  return (centsOnScale / GAUGE_RANGE_CENTS) * MAX_ANGLE_DEGREES;
}

export function pointOnGauge(cents: number, radius: number): { x: number; y: number } {
  const angle = (centsToAngle(cents) * Math.PI) / DEGREES_PER_HALF_TURN;
  return {
    x: GAUGE_CENTER.x + radius * Math.sin(angle),
    y: GAUGE_CENTER.y - radius * Math.cos(angle),
  };
}

/** SVG path along the scale line. */
export function scaleArc(fromCents: number, toCents: number): string {
  const start = pointOnGauge(fromCents, GAUGE_RADIUS);
  const end = pointOnGauge(toCents, GAUGE_RADIUS);
  return `M${start.x} ${start.y}A${GAUGE_RADIUS} ${GAUGE_RADIUS} 0 0 1 ${end.x} ${end.y}`;
}
