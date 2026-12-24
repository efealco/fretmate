export const LANGUAGES = ['tr', 'en'] as const;

export type Language = (typeof LANGUAGES)[number];

/** Static HTML is rendered before the visitor is known, in the main language of efealco.tech. */
export const STATIC_HTML_LANGUAGE: Language = 'tr';

const LANGUAGE_FOR_OTHER_LOCALES: Language = 'en';

export function isLanguage(value: string | null): value is Language {
  return LANGUAGES.some((language) => language === value);
}

/** Picks the first supported language from the device's language codes, most preferred first. */
export function resolveDeviceLanguage(languageCodes: readonly (string | null)[]): Language {
  return languageCodes.find(isLanguage) ?? LANGUAGE_FOR_OTHER_LOCALES;
}
