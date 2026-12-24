import AsyncStorage from '@react-native-async-storage/async-storage';
import { create, type StateCreator } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createResilientStorage } from './resilientStorage';
import { subscribeToExternalChanges } from './subscribeToExternalChanges';

/** The web app shares its origin, and so its localStorage, with the rest of efealco.tech. */
const STORAGE_KEY_PREFIX = 'fretmate:';

const resilientStorage = createResilientStorage(AsyncStorage);

/**
 * Creates a zustand hook whose state survives restarts and, on the web, stays in sync with the
 * same store in other same-origin frames. Functions are not persisted, so actions are safe to
 * keep in the state. When storage is blocked or full, the state lives in memory only.
 */
export function createPersistedStore<T>(
  name: string,
  version: number,
  initializer: StateCreator<T, [['zustand/persist', unknown]], []>,
) {
  const storageKey = STORAGE_KEY_PREFIX + name;
  const useStore = create<T>()(
    persist(initializer, {
      name: storageKey,
      version,
      storage: createJSONStorage(() => resilientStorage),
    }),
  );
  subscribeToExternalChanges(storageKey, () => void useStore.persist.rehydrate());
  return useStore;
}
