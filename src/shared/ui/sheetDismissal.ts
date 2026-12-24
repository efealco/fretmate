export type SheetAxis = 'x' | 'y';

/** Movement along the axis of a sheet; positive towards the edge it came from. */
export interface SheetDrag {
  distance: number;
  /** Points per millisecond. */
  velocity: number;
}

const DISMISS_DISTANCE = 90;
const DISMISS_VELOCITY = 0.5;

/** Whether letting go now sends the sheet away: it was pulled far enough or flicked. */
export function isDismissal({ distance, velocity }: SheetDrag): boolean {
  if (distance <= 0) return false;
  return distance > DISMISS_DISTANCE || velocity > DISMISS_VELOCITY;
}
