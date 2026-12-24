import { smoothPath, type Point } from '@/shared/motion';

export interface StringRibbon {
  from: Point;
  to: Point;
  /** The string looks thicker the closer it is to the viewer. */
  widthFrom: number;
  widthTo: number;
}

const SEGMENTS = 14;

/**
 * Outline of a string that runs down the screen and is fixed at both ends. Its left and right edge
 * swing by `leftSwing` and `rightSwing` in the middle: equal values bend the string, opposite ones
 * spread it into the blur of a whole vibration.
 */
export function getRibbonPath(
  { from, to, widthFrom, widthTo }: StringRibbon,
  leftSwing: number,
  rightSwing: number,
): string {
  const getEdge = (side: -1 | 1, swing: number) =>
    Array.from({ length: SEGMENTS + 1 }, (_, index) => {
      const progress = index / SEGMENTS;
      const halfWidth = (widthFrom + (widthTo - widthFrom) * progress) / 2;
      return {
        x:
          from.x +
          (to.x - from.x) * progress +
          side * halfWidth +
          swing * Math.sin(Math.PI * progress),
        y: from.y + (to.y - from.y) * progress,
      };
    });
  const downwards = smoothPath(getEdge(-1, leftSwing));
  const upwards = smoothPath(getEdge(1, rightSwing).reverse());
  return `${downwards}${upwards.replace('M', 'L')}Z`;
}
