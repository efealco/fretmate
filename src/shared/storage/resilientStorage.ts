import type { StateStorage } from 'zustand/middleware';

/**
 * Storage that never rejects. Writes fail when the visitor blocks site data or the disk is full;
 * reads then return the entry that could not be saved, so a store that reloads keeps its state.
 */
export function createResilientStorage(storage: StateStorage): StateStorage<Promise<void>> {
  const unsavedEntries = new Map<string, string>();

  async function getItem(key: string): Promise<string | null> {
    const unsavedEntry = unsavedEntries.get(key);
    if (unsavedEntry !== undefined) return unsavedEntry;
    try {
      return await storage.getItem(key);
    } catch {
      return null;
    }
  }

  async function setItem(key: string, entry: string): Promise<void> {
    unsavedEntries.set(key, entry);
    try {
      await storage.setItem(key, entry);
    } catch {
      return;
    }
    const isLatestEntry = unsavedEntries.get(key) === entry;
    if (isLatestEntry) unsavedEntries.delete(key);
  }

  async function removeItem(key: string): Promise<void> {
    unsavedEntries.delete(key);
    try {
      await storage.removeItem(key);
    } catch {
      // Nothing can be read from a blocked storage either.
    }
  }

  return { getItem, setItem, removeItem };
}
