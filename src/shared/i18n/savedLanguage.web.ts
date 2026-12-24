import { create } from 'zustand';

import { subscribeToExternalChanges } from '@/shared/storage';

import { isLanguage, type Language } from './language';

/** efealco.tech, the showcase and this app share one origin and keep the choice in one entry. */
const SHARED_LANGUAGE_KEY = 'lang';

interface SavedLanguageState {
  savedLanguage: Language | null;
}

// Starts empty and is filled below: hydration compares static HTML with the initial state.
const useSavedLanguageStore = create<SavedLanguageState>(() => ({ savedLanguage: null }));

function readSavedLanguage(): Language | null {
  try {
    const value = window.localStorage.getItem(SHARED_LANGUAGE_KEY);
    return isLanguage(value) ? value : null;
  } catch {
    // Browsers throw when the visitor blocks site data, and server rendering has no window.
    return null;
  }
}

function writeSavedLanguage(language: Language): void {
  try {
    window.localStorage.setItem(SHARED_LANGUAGE_KEY, language);
  } catch {
    // Site data is blocked; the choice still holds until the page closes.
  }
}

function syncWithStorage(): void {
  useSavedLanguageStore.setState({ savedLanguage: readSavedLanguage() });
}

syncWithStorage();
subscribeToExternalChanges(SHARED_LANGUAGE_KEY, syncWithStorage);

export function useSavedLanguage(): Language | null {
  return useSavedLanguageStore((state) => state.savedLanguage);
}

export function setLanguage(language: Language): void {
  useSavedLanguageStore.setState({ savedLanguage: language });
  writeSavedLanguage(language);
}
