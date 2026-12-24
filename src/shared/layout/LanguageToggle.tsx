import { LANGUAGES, setLanguage, useLanguage, type Language } from '@/shared/i18n';
import { SegmentedControl, type SegmentOption } from '@/shared/ui';

import { useLayoutTranslation } from './strings';

/** Each language is named in itself, so people can find theirs whatever is selected. */
const LANGUAGE_NAMES: Record<Language, string> = { tr: 'Türkçe', en: 'English' };

const languageOptions: SegmentOption<Language>[] = LANGUAGES.map((language) => ({
  value: language,
  label: language.toUpperCase(),
  accessibilityLabel: LANGUAGE_NAMES[language],
}));

export function LanguageToggle() {
  const t = useLayoutTranslation();
  return (
    <SegmentedControl
      accessibilityLabel={t('language')}
      options={languageOptions}
      value={useLanguage()}
      onChange={setLanguage}
    />
  );
}
