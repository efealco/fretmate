import { useEffect } from 'react';

import { useLanguage } from './useLanguage';

/** Keeps `<html lang>` correct so screen readers and browser translation use the right language. */
export function useDocumentLanguage(): void {
  const language = useLanguage();
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
}
