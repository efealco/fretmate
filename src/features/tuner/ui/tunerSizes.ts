import type { LayoutMode } from '@/shared/layout';

interface ReadoutSizes {
  noteSize: number;
  waveHeight: number;
}

/** What a small phone leaves between the bars; there, every part is as small as it can be. */
const MIN_TABS_HEIGHT = 440;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** On narrow screens the note and the waves leave most of the height to the guitar below them. */
export function getReadoutSizes(layoutMode: LayoutMode, screenHeight: number): ReadoutSizes {
  if (layoutMode === 'sidebar') {
    return {
      noteSize: clamp(0.3 * screenHeight, 120, 176),
      waveHeight: clamp(0.3 * screenHeight, 120, 190),
    };
  }
  const spareHeight = screenHeight - MIN_TABS_HEIGHT;
  return {
    noteSize: clamp(46 + 0.26 * spareHeight, 46, 120),
    waveHeight: clamp(40 + 0.3 * spareHeight, 40, 130),
  };
}
