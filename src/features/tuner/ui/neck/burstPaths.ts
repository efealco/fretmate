import { smoothStep, type Point } from '@/shared/motion';

import { getFretY, getStringX, magnificationAt } from './neckGeometry';

export const BURST_SECONDS = 1.3;

const LIT_FRETS = [0, 1, 2, 3, 4, 5, 6, 7].map(getFretY);
/** Length of the light's tail as a share of the neck. */
const TAIL = 0.75;
const COMET_HALF_WIDTH = 3.6;
/** How far along the neck the light reaches a fret, and how far to either side. */
const FRET_REACH = 0.22;
const FRET_HALF_WIDTH = 34;

/** Runs a little past the neck, so that the tail leaves it as well. */
function getHeadPosition(elapsedSeconds: number, length: number): number {
  return smoothStep(elapsedSeconds, 0, BURST_SECONDS) * length * (1 + TAIL);
}

/** A drop of light that runs down the string from the nut, with a tail behind it. */
export function getCometPath(index: number, elapsedSeconds: number, length: number): string {
  if (elapsedSeconds >= BURST_SECONDS) return '';
  const head = getHeadPosition(elapsedSeconds, length);
  const tail = Math.max(0, head - TAIL * length);
  // Widest close to the head, like a drop.
  const waist = tail + 0.8 * (head - tail);
  const halfWidth = COMET_HALF_WIDTH * magnificationAt(waist);
  const tailPoint = `${getStringX(index, tail)} ${tail}`;
  const waistX = getStringX(index, waist);
  return (
    `M${tailPoint}Q${waistX - halfWidth} ${waist} ${getStringX(index, head)} ${head}` +
    `Q${waistX + halfWidth} ${waist} ${tailPoint}Z`
  );
}

const RING_COUNT = 3;
const RING_SECONDS = 0.8;
const RING_REACH = 46;

/** Rings that spread from the post of the string, one after the other. */
export function getRingPath({ x, y }: Point, elapsedSeconds: number): string {
  return Array.from({ length: RING_COUNT }, (_, ring) => {
    const progress = elapsedSeconds / RING_SECONDS - 0.25 * ring;
    if (progress <= 0 || progress >= 1) return '';
    const radius = 9 + RING_REACH * (1 - (1 - progress) ** 2);
    return `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0`;
  }).join('');
}

/** Every fret flashes on both sides of the string while the light passes it. */
export function getFretFlashPath(index: number, elapsedSeconds: number, length: number): string {
  if (elapsedSeconds >= BURST_SECONDS) return '';
  const head = getHeadPosition(elapsedSeconds, length);
  return LIT_FRETS.filter((y) => y < length)
    .map((y) => {
      const closeness = 1 - Math.min(1, Math.abs(head - y) / (FRET_REACH * length));
      const reach = FRET_HALF_WIDTH * closeness * magnificationAt(y);
      const x = getStringX(index, y);
      return reach > 0 ? `M${x - reach} ${y}L${x + reach} ${y}` : '';
    })
    .join('');
}
