import type { FrameListener, MicrophoneSource } from './types';

type CloseCapture = () => void;
export type OpenCapture = (onFrame: FrameListener) => Promise<CloseCapture>;

/**
 * Turns a platform's `openCapture` into a `MicrophoneSource`. Opening can take as long as the
 * permission prompt stays up, so a capture that was stopped meanwhile is closed on arrival.
 */
export function captureMicrophoneSource(openCapture: OpenCapture): MicrophoneSource {
  let currentSession = 0;
  let closeCapture: CloseCapture | null = null;

  function stop(): void {
    currentSession += 1;
    closeCapture?.();
    closeCapture = null;
  }

  async function start(onFrame: FrameListener): Promise<void> {
    stop();
    const session = currentSession;
    const isCurrent = () => session === currentSession;

    const close = await openCapture((samples, sampleRate) => {
      if (isCurrent()) onFrame(samples, sampleRate);
    });
    if (isCurrent()) closeCapture = close;
    else close();
  }

  return { start, stop };
}
