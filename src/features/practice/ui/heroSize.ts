import type { LayoutMode } from '@/shared/device';
import { theme } from '@/shared/theme';

export interface WindowSize {
  width: number;
  height: number;
}

/** What the app shell and the padding of the screen take from the height of the window. */
const CHROME_HEIGHT: Record<LayoutMode, number> = { tabs: 156, sidebar: 2 * theme.spacing.lg };

/** On a phone the heading of the week looks out from below, a hint that there is more. */
const PEEK = 44;
const ROOMY_HEIGHT = 640;

const MIN_RING_SIZE = 184;
const MAX_RING_SIZE = 400;

/** Diameter of the ring that leaves everything needed for a practice in view. */
export function getRingSize(
  { width, height }: WindowSize,
  layoutMode: LayoutMode,
  heightBelowRing: number,
): number {
  const peek = layoutMode === 'tabs' && height >= ROOMY_HEIGHT ? PEEK : 0;
  const freeHeight = height - CHROME_HEIGHT[layoutMode] - heightBelowRing - peek;
  const freeWidth = width - 2 * theme.spacing.lg;
  const size = Math.min(freeHeight, freeWidth, MAX_RING_SIZE);
  return Math.round(Math.max(size, MIN_RING_SIZE));
}
