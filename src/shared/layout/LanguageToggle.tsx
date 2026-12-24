import { StyleSheet, View } from 'react-native';

import { LANGUAGES, setLanguage, useLanguage, type Language } from '@/shared/i18n';
import { theme } from '@/shared/theme';
import { Radio, RadioGroup, Text } from '@/shared/ui';

import { useLayoutTranslation } from './strings';

/** Each language is named in itself, so people can find theirs whatever is selected. */
const LANGUAGE_NAMES: Record<Language, string> = { tr: 'Türkçe', en: 'English' };

/** Quiet on purpose: people set it once. */
export function LanguageToggle() {
  const t = useLayoutTranslation();
  const currentLanguage = useLanguage();
  return (
    <RadioGroup accessibilityLabel={t('language')} style={styles.toggle}>
      {LANGUAGES.map((language) => {
        const isSelected = language === currentLanguage;
        return (
          <Radio
            key={language}
            isSelected={isSelected}
            accessibilityLabel={LANGUAGE_NAMES[language]}
            onSelect={() => setLanguage(language)}
            style={styles.choice}
          >
            <Text variant="caption" color={isSelected ? 'cream' : 'muted'} style={styles.code}>
              {language.toUpperCase()}
            </Text>
            <View style={[styles.mark, isSelected && styles.selectedMark]} />
          </Radio>
        );
      })}
    </RadioGroup>
  );
}

const styles = StyleSheet.create({
  toggle: { flexDirection: 'row' },
  choice: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    width: 40,
    height: theme.minTouchTarget,
    borderRadius: theme.radii.sm,
  },
  code: { fontFamily: theme.fonts.strong, letterSpacing: 0.6 },
  mark: { width: 14, height: 2, borderRadius: theme.radii.pill },
  selectedMark: { backgroundColor: theme.colors.amber },
});
