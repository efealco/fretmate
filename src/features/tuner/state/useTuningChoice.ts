import { createPersistedStore } from '@/shared/storage';

import {
  findTuning,
  STANDARD_TUNING,
  type GuitarTuning,
  type TuningId,
} from '../domain/guitarTunings';

interface TuningChoice {
  tuningId: TuningId;
  chooseTuning: (tuningId: TuningId) => void;
}

const STORE_VERSION = 1;

const useTuningChoiceStore = createPersistedStore<TuningChoice>('tuner', STORE_VERSION, (set) => ({
  tuningId: STANDARD_TUNING.id,
  chooseTuning: (tuningId) => set({ tuningId }),
}));

/** The tuning the player has chosen, remembered between visits. */
export function useTuningChoice(): [GuitarTuning, TuningChoice['chooseTuning']] {
  const { tuningId, chooseTuning } = useTuningChoiceStore();
  return [findTuning(tuningId), chooseTuning];
}
