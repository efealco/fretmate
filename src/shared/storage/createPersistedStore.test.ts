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

  describe('when storage fails', () => {
    const deny = () => Promise.reject(new Error('Storage is blocked or full'));

    it('starts from the initial state when it cannot read', async () => {
      jest.mocked(AsyncStorage.getItem).mockImplementationOnce(deny);
      const useCounter = createCounterStore('unreadable');

      await waitFor(() => expect(useCounter.persist.hasHydrated()).toBe(true));
      expect(useCounter.getState().count).toBe(0);
    });

    it('keeps a change that it cannot write, also after a reload', async () => {
      await writeCount('unwritable', 7);
      const useCounter = createCounterStore('unwritable');
      await waitFor(() => expect(useCounter.getState().count).toBe(7));
      jest.mocked(AsyncStorage.setItem).mockImplementationOnce(deny);

      // The persist middleware returns the promise of the write, whatever the zustand types say.
      await expect(useCounter.setState({ count: 8 })).resolves.toBeUndefined();
      await useCounter.persist.rehydrate();

      expect(useCounter.getState().count).toBe(8);
    });

    it('reads from storage again once a write succeeds', async () => {
      const useCounter = createCounterStore('recovers');
      jest.mocked(AsyncStorage.setItem).mockImplementationOnce(deny);
      await useCounter.setState({ count: 1 });
      await useCounter.setState({ count: 2 });
      await writeCount('recovers', 42);

      await useCounter.persist.rehydrate();

      expect(useCounter.getState().count).toBe(42);
    });
  });
});
