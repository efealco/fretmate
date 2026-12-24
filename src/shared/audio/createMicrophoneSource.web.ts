import { captureMicrophoneSource } from './captureMicrophoneSource';
import { MicrophoneError, type MicrophoneErrorReason } from './MicrophoneError';
import type { FrameListener, MicrophoneSource } from './types';

/** Long enough to hold several periods of the lowest guitar string at common sample rates. */
const FRAME_LENGTH = 4096;
const FRAME_INTERVAL_MS = 50;

/** Voice processing distorts sustained notes, so the raw signal is requested. */
const MICROPHONE_CONSTRAINTS: MediaStreamConstraints = {
  audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
};

const PERMISSION_ERROR_NAMES = ['NotAllowedError', 'SecurityError'];

function toErrorReason(error: unknown): MicrophoneErrorReason {
  const isPermissionError = error instanceof Error && PERMISSION_ERROR_NAMES.includes(error.name);
  return isPermissionError ? 'permission-denied' : 'unavailable';
}

async function requestStream(): Promise<MediaStream> {
  try {
    // `mediaDevices` is missing on insecure pages; that TypeError maps to 'unavailable'.
    return await navigator.mediaDevices.getUserMedia(MICROPHONE_CONSTRAINTS);
  } catch (error) {
    throw new MicrophoneError(toErrorReason(error), { cause: error });
  }
}

function createStreamAnalyser(context: AudioContext, stream: MediaStream): AnalyserNode {
  const analyser = context.createAnalyser();
  analyser.fftSize = FRAME_LENGTH;
  context.createMediaStreamSource(stream).connect(analyser);
  return analyser;
}

async function openCapture(onFrame: FrameListener): Promise<() => void> {
  const stream = await requestStream();
  const context = new AudioContext();
  const analyser = createStreamAnalyser(context, stream);

  const frameTimer = setInterval(() => {
    const samples = new Float32Array(FRAME_LENGTH);
    analyser.getFloatTimeDomainData(samples);
    onFrame(samples, context.sampleRate);
  }, FRAME_INTERVAL_MS);

  return () => {
    clearInterval(frameTimer);
    stream.getTracks().forEach((track) => track.stop());
    void context.close();
  };
}

export function createMicrophoneSource(): MicrophoneSource {
  return captureMicrophoneSource(openCapture);
}
