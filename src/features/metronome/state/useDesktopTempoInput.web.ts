import { useEffect, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

import { getTempoForKey } from '../domain/tempoKeys';
import { useMetronomeSettings } from './useMetronomeSettings';

/** Half a notch of a common mouse wheel. */
const PIXELS_PER_STEP = 50;
const PIXELS_PER_LINE = 25;

function changeTempoByKey(event: KeyboardEvent): void {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const { tempo, setTempo } = useMetronomeSettings.getState();
  const nextTempo = getTempoForKey(event.key, tempo);
  if (nextTempo === null) return;
  event.preventDefault();
  setTempo(nextTempo);
}

function createWheelHandler(): (event: WheelEvent) => void {
  let remainder = 0;
  return (event) => {
    // The browser reports a pinch on a trackpad as Ctrl + wheel; that has to keep zooming.
    if (event.ctrlKey) return;
    event.preventDefault();
    const isInLines = event.deltaMode === WheelEvent.DOM_DELTA_LINE;
    remainder -= event.deltaY * (isInLines ? PIXELS_PER_LINE : 1);
    const steps = Math.trunc(remainder / PIXELS_PER_STEP);
    if (steps === 0) return;
    remainder -= steps * PIXELS_PER_STEP;
    useMetronomeSettings.getState().adjustTempo(steps);
  };
}

/**
 * Lets the mouse wheel and the keyboard turn the dial. Attached to the element itself, because
 * React's own wheel events cannot keep the page from scrolling.
 */
export function useDesktopTempoInput(dial: RefObject<ComponentRef<typeof View> | null>): void {
  useEffect(() => {
    const element = dial.current as unknown as HTMLElement | null;
    if (!element) return;
    const turnByWheel = createWheelHandler();
    element.addEventListener('wheel', turnByWheel, { passive: false });
    element.addEventListener('keydown', changeTempoByKey);
    return () => {
      element.removeEventListener('wheel', turnByWheel);
      element.removeEventListener('keydown', changeTempoByKey);
    };
  }, [dial]);
}
