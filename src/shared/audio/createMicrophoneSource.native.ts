import { AudioManager, AudioRecorder, type SystemOptions } from 'react-native-audio-api';

import { captureMicrophoneSource } from './captureMicrophoneSource';
import { MicrophoneError } from './MicrophoneError';
import type { FrameListener, MicrophoneSource } from './types';

const CAPTURE_FORMAT = { sampleRate: 48000, bufferLength: 4096, channelCount: 1 };

/** 'measurement' turns off iOS signal processing; 'playAndRecord' keeps a metronome audible. */
const RECORDING_SESSION: SystemOptions = {
  ios: {
    category: 'playAndRecord',
    mode: 'measurement',
    options: ['defaultToSpeaker', 'allowBluetoothA2DP'],
  },
};

const PLAYBACK_SESSION: SystemOptions = { ios: { category: 'playback', mode: 'default' } };

async function requirePermission(): Promise<void> {
  const status = await AudioManager.requestRecordingPermissions();
  if (status !== 'Granted') throw new MicrophoneError('permission-denied');
}

async function startRecorder(recorder: AudioRecorder, onFrame: FrameListener): Promise<void> {
  const subscription = recorder.onAudioReady(CAPTURE_FORMAT, ({ buffer }) =>
    onFrame(buffer.getChannelData(0), buffer.sampleRate),
  );
  const result = subscription.status === 'success' ? await recorder.start() : subscription;
  if (result.status === 'error') throw new Error(result.message);
}

function closeRecorder(recorder: AudioRecorder): void {
  recorder.clearOnAudioReady();
  void recorder.stop();
  AudioManager.setSystemOptions(PLAYBACK_SESSION);
}

async function openCapture(onFrame: FrameListener): Promise<() => void> {
  await requirePermission();
  AudioManager.setSystemOptions(RECORDING_SESSION);
  const recorder = new AudioRecorder();
  try {
    await startRecorder(recorder, onFrame);
  } catch (error) {
    closeRecorder(recorder);
    throw new MicrophoneError('unavailable', { cause: error });
  }
  return () => closeRecorder(recorder);
}

export function createMicrophoneSource(): MicrophoneSource {
  return captureMicrophoneSource(openCapture);
}
