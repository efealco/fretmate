import type { Language } from './language';
import { useLanguage } from './useLanguage';

type TranslationParams = Readonly<Record<string, string | number>>;

/** Returns the text for `key`, replacing each `{name}` placeholder with `params.name`. */
export type Translate<Key extends string> = (key: Key, params?: TranslationParams) => string;

const PLACEHOLDER = /\{(\w+)\}/g;

function interpolate(text: string, params: TranslationParams): string {
  return text.replace(PLACEHOLDER, (placeholder, name: string) =>
    String(params[name] ?? placeholder),
  );
}

function createTranslate<Key extends string>(texts: Record<Key, string>): Translate<Key> {
  return (key, params = {}) => interpolate(texts[key], params);
}

/** Creates a `useTranslation` hook. A key missing from either language is a type error. */
export function createTranslator<Key extends string>(
  strings: Record<Language, Record<Key, string>>,
): () => Translate<Key> {
  const translators: Record<Language, Translate<Key>> = {
    tr: createTranslate(strings.tr),
    en: createTranslate(strings.en),
  };
  return function useTranslation() {
    return translators[useLanguage()];
  };
}
