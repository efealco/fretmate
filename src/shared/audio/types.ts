export type FrameListener = (samples: Float32Array, sampleRate: number) => void;

export interface MicrophoneSource {
  /**
   * Asks for permission if needed, then delivers mono frames until `stop`. Frame length and rate
   * differ per platform. Rejects with a `MicrophoneError`.
   */
  start(onFrame: FrameListener): Promise<void>;
  /** Releases the microphone. Safe to call at any time, also while `start` is pending. */
  stop(): void;
}

export interface ClickPlayer {
  /** Audio clock in seconds. It stands still until `resume` and while suspended. */
  readonly currentTime: number;
  /** Unlocks audio output, or continues after `suspend`; call it from a user gesture. */
  resume(): Promise<void>;
  /** Plays one click at `atTime` on the audio clock, or at once when that time has passed. */
  schedule(atTime: number, accent: boolean): void;
  /** Drops the clicks that have not started yet. */
  cancelScheduled(): void;
  /** Releases audio output once a click that is sounding has ended. `resume` takes it back. */
  suspend(): void;
}
