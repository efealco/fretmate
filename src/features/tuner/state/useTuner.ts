import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  createMicrophoneSource,
  MicrophoneError,
  type MicrophoneErrorReason,
} from '@/shared/audio';

import { detectPitch } from '../domain/detectPitch';
import { nearestString, type GuitarString } from '../domain/guitarStrings';
import type { GuitarTuning } from '../domain/guitarTunings';
import { EMPTY_PITCH_TRACK, stableFrequency, trackPitch } from '../domain/pitchTrack';
import { loudnessOf, signalLevel } from '../domain/signal';
import { readTuning, type TuningReading } from '../domain/tuningReading';

export type TunerStatus = 'idle' | 'starting' | 'listening' | MicrophoneErrorReason;

export interface Tuner {
  status: TunerStatus;
  /** Null while no string is heard. */
  reading: TuningReading | null;
  /** How strongly the string sounds right now, 0 to 1. */
  loudness: number;
  /** Null when the string nearest to the pitch is picked automatically. */
  lockedString: GuitarString | null;
  lockString: (stringNumber: number | null) => void;
  start: () => void;
  stop: () => void;
}

function reasonOf(error: unknown): MicrophoneErrorReason {
  return error instanceof MicrophoneError ? error.reason : 'unavailable';
}

export function useTuner({ strings, accidentals }: GuitarTuning): Tuner {
  const [microphone] = useState(createMicrophoneSource);
  const [status, setStatus] = useState<TunerStatus>('idle');
  const [track, setTrack] = useState(EMPTY_PITCH_TRACK);
  const [loudness, setLoudness] = useState(0);
  // The number, because the same string has another note in another tuning.
  const [lockedNumber, lockString] = useState<number | null>(null);

  const start = useCallback(() => {
    setStatus('starting');
    microphone
      .start((samples, sampleRate) => {
        // Set here because `start` also resolves when it was stopped while the prompt was open.
        setStatus('listening');
        const frequency = detectPitch(samples, sampleRate);
        const now = performance.now();
        setTrack((current) => trackPitch(current, frequency, now));
        setLoudness(frequency === null ? 0 : loudnessOf(signalLevel(samples)));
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
    setLoudness(0);
  }, [microphone]);

  // Tabs stay mounted, so leaving the screen has to release the microphone. The cleanup also runs
  // on unmount.
  useFocusEffect(useCallback(() => stop, [stop]));

  const lockedString = strings.find(({ number }) => number === lockedNumber) ?? null;
  const frequency = stableFrequency(track);
  const reading =
    frequency === null
      ? null
      : readTuning(frequency, lockedString ?? nearestString(strings, frequency), accidentals);

  return { status, reading, loudness, lockedString, lockString, start, stop };
}
