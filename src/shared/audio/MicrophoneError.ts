export type MicrophoneErrorReason = 'permission-denied' | 'unavailable';

export class MicrophoneError extends Error {
  readonly name = 'MicrophoneError';

  constructor(
    readonly reason: MicrophoneErrorReason,
    options?: ErrorOptions,
  ) {
    super(`Microphone error: ${reason}`, options);
  }
}
