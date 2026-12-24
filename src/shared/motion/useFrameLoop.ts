import { useLayoutEffect } from 'react';

import { frameLoop, readFrameClock, type FrameListener } from './frameLoop';
import { useIsMotionScopeActive } from './MotionScope';
import { useReducedMotion } from './useReducedMotion';

/**
 * Calls `onFrame` before every frame while the screen is visible and motion is allowed. It starts
 * over whenever `onFrame` changes, also after `onFrame` returned false because it had settled.
 */
export function useFrameLoop(onFrame: FrameListener, isRunning = true): void {
  const isMotionReduced = useReducedMotion();
  const isScopeActive = useIsMotionScopeActive();
  const shouldRun = isRunning && isScopeActive && !isMotionReduced;

  // A layout effect with an immediate call: what React just rendered is never shown out of step.
  useLayoutEffect(() => {
    if (!shouldRun || onFrame(readFrameClock(), 0) === false) return;
    return frameLoop.subscribe(onFrame);
  }, [onFrame, shouldRun]);
}
