import { createPersistedStore } from '@/shared/storage';

import type { Language } from './language';

interface SavedLanguageState {
  savedLanguage: Language | null;
}

const useSavedLanguageStore = createPersistedStore<SavedLanguageState>('language', 1, () => ({
  savedLanguage: null,
}));

/** Null until the user picks a language. */
export function useSavedLanguage(): Language | null {
  return useSavedLanguageStore((state) => state.savedLanguage);
}

export function setLanguage(language: Language): void {
  useSavedLanguageStore.setState({ savedLanguage: language });
}
