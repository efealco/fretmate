import { StyleSheet, View } from 'react-native';

import { useLanguage, type Language } from '@/shared/i18n';
import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { formatNote } from '../domain/note';
import type { TuningReading } from '../domain/tuningReading';
import { useTunerTranslation } from '../strings';
import { formatCents } from './formatCents';

const NO_VALUE = '–';
const FREQUENCY_FORMAT = { minimumFractionDigits: 1, maximumFractionDigits: 1 };

function formatFrequency(frequency: number, language: Language): string {
  return `${frequency.toLocaleString(language, FREQUENCY_FORMAT)} Hz`;
}

export function ReadingDetails({ reading }: { reading: TuningReading | null }) {
  const t = useTunerTranslation();
  const language = useLanguage();
  return (
    <View style={styles.details}>
      <Detail label={t('heardNote')} value={reading && formatNote(reading.heardNote)} />
      <Detail
        label={t('frequency')}
        value={reading && formatFrequency(reading.frequency, language)}
      />
      <Detail label={t('cents')} value={reading && formatCents(reading.cents)} />
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <View style={styles.detail}>
      <Text variant="caption" color="inkSoft">
        {label}
      </Text>
      <Text variant="number">{value ?? NO_VALUE}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  details: {
    flexDirection: 'row',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
  },
  // Equal columns keep the numbers in place while they change.
  detail: { flex: 1, alignItems: 'center', gap: theme.spacing.xs },
});
