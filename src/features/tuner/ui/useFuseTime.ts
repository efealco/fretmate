import { useLayoutEffect, useRef, type RefObject } from 'react';

import { readFrameClock } from '@/shared/motion';

/** A string that hovers at the edge of being in tune would otherwise set off one burst after another. */
const MIN_PAUSE_SECONDS = 2.5;

/** Clock time at which the string last came in tune. */
export function useFuseTime(isInTune: boolean): RefObject<number> {
  const fusedAt = useRef(-Infinity);
  useLayoutEffect(() => {
    const now = readFrameClock();
    if (isInTune && now - fusedAt.current > MIN_PAUSE_SECONDS) fusedAt.current = now;
  }, [isInTune]);
  return fusedAt;
}
