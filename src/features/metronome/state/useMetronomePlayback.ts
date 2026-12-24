import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { createClickPlayer } from '@/shared/audio';

import type { Rhythm } from '../domain/beatSchedule';
import { toSecondsPerBeat } from '../domain/tempo';
import { getMeter } from '../domain/timeSignature';
import { createBeatScheduler } from './beatScheduler';
import { useMetronomeSettings } from './useMetronomeSettings';

interface MetronomePlayback {
  isPlaying: boolean;
  /** Position in the bar of the beat that is sounding, or null before the first one. */
  currentBeat: number | null;
  toggle: () => void;
}

function readRhythm(): Rhythm {
  const { tempo, timeSignature } = useMetronomeSettings.getState();
  return {
    secondsPerBeat: toSecondsPerBeat(tempo),
    beatsPerBar: getMeter(timeSignature).beatsPerBar,
  };
}

/** Plays the saved tempo and signature. Playing itself is not saved: each screen has its own. */
export function useMetronomePlayback(): MetronomePlayback {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState<number | null>(null);
  const [scheduler] = useState(() =>
    createBeatScheduler({ player: createClickPlayer(), readRhythm, onBeat: setCurrentBeat }),
  );

  const start = () => {
    scheduler.start();
    setIsPlaying(true);
  };

  const stop = useCallback(() => {
    scheduler.stop();
    setIsPlaying(false);
    setCurrentBeat(null);
  }, [scheduler]);

  // Tabs stay mounted, so leaving one must stop the sound. The cleanup also runs on unmount.
  useFocusEffect(useCallback(() => stop, [stop]));

  return { isPlaying, currentBeat, toggle: isPlaying ? stop : start };
}
