import { getLocales } from 'expo-localization';
import { useSyncExternalStore } from 'react';

import { resolveDeviceLanguage, STATIC_HTML_LANGUAGE, type Language } from './language';
import { useSavedLanguage } from './savedLanguage';

const subscribeToNothing = () => () => {};

const readDeviceLanguage = () =>
  resolveDeviceLanguage(getLocales().map((locale) => locale.languageCode));

/** The saved choice, or the device language until there is one. */
export function useLanguage(): Language {
  const savedLanguage = useSavedLanguage();
  const deviceLanguage = useSyncExternalStore(
    subscribeToNothing,
    readDeviceLanguage,
    () => STATIC_HTML_LANGUAGE,
  );
  return savedLanguage ?? deviceLanguage;
}
