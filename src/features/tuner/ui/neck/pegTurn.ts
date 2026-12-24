import type { Tuning } from '../../domain/tuningReading';
import type { PegSide } from './neckGeometry';

/** As seen from the front of the guitar; 1 is clockwise. */
export type TurnDirection = 1 | -1;

/**
 * The way the post of a peg turns to bring the string in tune, or null when it is in tune.
 *
 * Every string runs up to the inner side of its post: the right side of the left posts and the left
 * side of the right ones. Tightening pulls it further up around the post, so that inner side has to
 * move up. On the left posts that is a counterclockwise turn, on the right posts, their mirror
 * image, a clockwise one. Loosening is the reverse.
 *
 * This is about the post on purpose. Which way its button goes depends on the gear inside, and that
 * differs between makers.
 */
export function getPostTurn(side: PegSide, tuning: Tuning): TurnDirection | null {
  if (tuning === 'in-tune') return null;
  const tightening = side === 'left' ? -1 : 1;
  const loosening = side === 'left' ? 1 : -1;
  return tuning === 'flat' ? tightening : loosening;
}
