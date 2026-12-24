import { createPersistedStore } from '@/shared/storage';

import { clampTempo, DEFAULT_TEMPO } from '../domain/tempo';
import type { TimeSignature } from '../domain/timeSignature';

interface MetronomeSettings {
  tempo: number;
  timeSignature: TimeSignature;
  setTempo: (tempo: number) => void;
  adjustTempo: (step: number) => void;
  setTimeSignature: (timeSignature: TimeSignature) => void;
}

const STORE_VERSION = 1;

export const useMetronomeSettings = createPersistedStore<MetronomeSettings>(
  'metronome',
  STORE_VERSION,
  (set) => ({
    tempo: DEFAULT_TEMPO,
    timeSignature: '4/4',
    setTempo: (tempo) => set({ tempo: clampTempo(tempo) }),
    adjustTempo: (step) => set(({ tempo }) => ({ tempo: clampTempo(tempo + step) })),
    setTimeSignature: (timeSignature) => set({ timeSignature }),
  }),
);
