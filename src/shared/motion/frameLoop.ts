/**
 * Called once per frame with the time in seconds and the time since the previous frame.
 * Return false once the motion has settled; the listener is then not called again.
 */
export type FrameListener = (seconds: number, deltaSeconds: number) => boolean | void;

export interface FrameScheduler {
  request(callback: (milliseconds: number) => void): number;
  cancel(handle: number): void;
}

const MS_PER_SECOND = 1000;

/** After a pause, such as a hidden tab, motion carries on instead of jumping ahead. */
const MAX_DELTA_SECONDS = 0.1;

/** Runs all listeners in one animation frame, and requests no frames while there are none. */
export function createFrameLoop(scheduler: FrameScheduler) {
  const listeners = new Set<FrameListener>();
  let handle: number | null = null;
  let previousSeconds: number | null = null;

  function runFrame(milliseconds: number): void {
    const seconds = milliseconds / MS_PER_SECOND;
    const delta = previousSeconds === null ? 0 : seconds - previousSeconds;
    const deltaSeconds = Math.min(MAX_DELTA_SECONDS, Math.max(0, delta));
    previousSeconds = seconds;
    for (const listener of [...listeners]) {
      if (listener(seconds, deltaSeconds) === false) listeners.delete(listener);
    }
    handle = null;
    requestNextFrame();
  }

  function requestNextFrame(): void {
    if (handle !== null) return;
    if (listeners.size > 0) handle = scheduler.request(runFrame);
    else previousSeconds = null;
  }

  function unsubscribe(listener: FrameListener): void {
    listeners.delete(listener);
    if (listeners.size > 0 || handle === null) return;
    scheduler.cancel(handle);
    handle = null;
    previousSeconds = null;
  }

  return {
    /** Returns the function that removes the listener. */
    subscribe(listener: FrameListener): () => void {
      listeners.add(listener);
      requestNextFrame();
      return () => unsubscribe(listener);
    },
  };
}

/**
 * The only frame loop of the app. Browsers and native displays send no animation frames to hidden
 * tabs, frames outside the window and apps in the background, so it pauses there by itself.
 */
export const frameLoop = createFrameLoop({
  request: (callback) => requestAnimationFrame(callback),
  cancel: (handle) => cancelAnimationFrame(handle),
});

/** The current time on the clock that listeners receive. */
export function readFrameClock(): number {
  return performance.now() / MS_PER_SECOND;
}
