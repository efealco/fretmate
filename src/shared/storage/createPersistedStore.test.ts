import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';

import { createPersistedStore } from './createPersistedStore';
import { subscribeToExternalChanges } from './subscribeToExternalChanges';

jest.mock('./subscribeToExternalChanges');

interface CounterState {
  count: number;
  increment: () => void;
}

const VERSION = 1;

function createCounterStore(name: string) {
  return createPersistedStore<CounterState>(name, VERSION, (set) => ({
    count: 0,
    increment: () => set((state) => ({ count: state.count + 1 })),
  }));
}

function writeCount(name: string, count: number) {
  const entry = JSON.stringify({ state: { count }, version: VERSION });
  return AsyncStorage.setItem(`fretmate:${name}`, entry);
}

describe('createPersistedStore', () => {
  it('saves changes under a prefixed key', async () => {
    const useCounter = createCounterStore('saves');
    await waitFor(() => expect(useCounter.persist.hasHydrated()).toBe(true));

    useCounter.getState().increment();

    await waitFor(async () => {
      const entry = await AsyncStorage.getItem('fretmate:saves');
      expect(JSON.parse(entry ?? '{}')).toEqual({ state: { count: 1 }, version: VERSION });
    });
  });

  it('restores saved state and keeps the actions', async () => {
    await writeCount('restores', 7);
    const useCounter = createCounterStore('restores');
    await waitFor(() => expect(useCounter.getState().count).toBe(7));

    useCounter.getState().increment();
    expect(useCounter.getState().count).toBe(8);
  });

  it('reloads when another frame changes the storage, without writing back', async () => {
    const useCounter = createCounterStore('syncs');
    const notifyExternalChange = jest.mocked(subscribeToExternalChanges).mock.lastCall?.[1];
    await writeCount('syncs', 42);
    jest.mocked(AsyncStorage.setItem).mockClear();

    notifyExternalChange?.();

    await waitFor(() => expect(useCounter.getState().count).toBe(42));
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });
});
