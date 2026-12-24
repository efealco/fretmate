import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  createMicrophoneSource,
  MicrophoneError,
  type MicrophoneErrorReason,
} from '@/shared/audio';

import { detectPitch } from '../domain/detectPitch';
import { nearestString, type GuitarString } from '../domain/guitarStrings';
import { EMPTY_PITCH_TRACK, stableFrequency, trackPitch } from '../domain/pitchTrack';
import { readTuning, type TuningReading } from '../domain/tuningReading';

export type TunerStatus = 'idle' | 'starting' | 'listening' | MicrophoneErrorReason;

export interface Tuner {
  status: TunerStatus;
  /** Null while no string is heard. */
  reading: TuningReading | null;
  /** Null when the string nearest to the pitch is picked automatically. */
  lockedString: GuitarString | null;
  lockString: (string: GuitarString | null) => void;
  start: () => void;
  stop: () => void;
}

function reasonOf(error: unknown): MicrophoneErrorReason {
  return error instanceof MicrophoneError ? error.reason : 'unavailable';
}

export function useTuner(): Tuner {
  const [microphone] = useState(createMicrophoneSource);
  const [status, setStatus] = useState<TunerStatus>('idle');
  const [track, setTrack] = useState(EMPTY_PITCH_TRACK);
  const [lockedString, lockString] = useState<GuitarString | null>(null);

  const start = useCallback(() => {
    setStatus('starting');
    microphone
      .start((samples, sampleRate) => {
        // Set here because `start` also resolves when it was stopped while the prompt was open.
        setStatus('listening');
        const frequency = detectPitch(samples, sampleRate);
        const now = performance.now();
        setTrack((current) => trackPitch(current, frequency, now));
      })
      .catch((error: unknown) => {
        // A prompt answered after the user left the screen is no longer of interest.
        setStatus((current) => (current === 'starting' ? reasonOf(error) : current));
      });
  }, [microphone]);

  const stop = useCallback(() => {
    microphone.stop();
    setStatus('idle');
    setTrack(EMPTY_PITCH_TRACK);
  }, [microphone]);

  // Tabs stay mounted, so leaving the screen has to release the microphone. The cleanup also runs
  // on unmount.
  useFocusEffect(useCallback(() => stop, [stop]));

  const frequency = stableFrequency(track);
  const reading =
    frequency === null ? null : readTuning(frequency, lockedString ?? nearestString(frequency));

  return { status, reading, lockedString, lockString, start, stop };
}
