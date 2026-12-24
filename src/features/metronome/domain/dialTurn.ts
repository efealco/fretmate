import { limitTempo } from './tempo';

/** One turn covers a comfortable range, and at 3 degrees per beat every tempo is easy to hit. */
export const TEMPO_PER_TURN = 120;

const DEGREES_PER_TURN = 360;

/** So close to the centre, a tiny movement would swing the angle wildly. */
const DEAD_ZONE_SHARE = 0.18;

/** Position relative to the centre of the dial; y grows downwards. */
export interface DialOffset {
  readonly x: number;
  readonly y: number;
}

export interface DialDrag {
  /** Not rounded, so that slow turns add up. */
  readonly tempo: number;
  /** Where the pointer was, or null when it was too close to the centre to tell. */
  readonly angle: number | null;
}

/** Position of a tempo on the dial, in degrees clockwise from the top, 0 to 360. */
export function toDialAngle(tempo: number): number {
  return ((tempo % TEMPO_PER_TURN) / TEMPO_PER_TURN) * DEGREES_PER_TURN;
}

/** Shortest way from one angle to another: positive clockwise, also across the top. */
export function getTurn(fromAngle: number, toAngle: number): number {
  const turn = (toAngle - fromAngle) % DEGREES_PER_TURN;
  if (turn > DEGREES_PER_TURN / 2) return turn - DEGREES_PER_TURN;
  if (turn < -DEGREES_PER_TURN / 2) return turn + DEGREES_PER_TURN;
  return turn;
}

function readAngle({ x, y }: DialOffset, radius: number): number | null {
  if (Math.hypot(x, y) < radius * DEAD_ZONE_SHARE) return null;
  return (Math.atan2(x, -y) * DEGREES_PER_TURN) / (2 * Math.PI);
}

/** Takes hold of the dial without moving it, wherever the pointer is. */
export function grabDial(tempo: number, offset: DialOffset, radius: number): DialDrag {
  return { tempo, angle: readAngle(offset, radius) };
}

/**
 * Turns the dial along with the pointer. Turning past the end is not remembered, so the dial
 * follows at once when the pointer comes back.
 */
export function turnDial(drag: DialDrag, offset: DialOffset, radius: number): DialDrag {
  const angle = readAngle(offset, radius);
  if (angle === null || drag.angle === null) return { ...drag, angle };
  const turnedTempo = (getTurn(drag.angle, angle) / DEGREES_PER_TURN) * TEMPO_PER_TURN;
  return { tempo: limitTempo(drag.tempo + turnedTempo), angle };
}
