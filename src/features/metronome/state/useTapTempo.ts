import { useRef } from 'react';

import { addTap, getTappedTempo } from '../domain/tapTempo';
import { useMetronomeSettings } from './useMetronomeSettings';

const MS_PER_SECOND = 1000;

/** Returns the function to call on every tap. */
export function useTapTempo(): () => void {
  const setTempo = useMetronomeSettings((settings) => settings.setTempo);
  const recentTaps = useRef<readonly number[]>([]);

  return () => {
    recentTaps.current = addTap(recentTaps.current, performance.now() / MS_PER_SECOND);
    const tappedTempo = getTappedTempo(recentTaps.current);
    if (tappedTempo !== null) setTempo(tappedTempo);
  };
}
