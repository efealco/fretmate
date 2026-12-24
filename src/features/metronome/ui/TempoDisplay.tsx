import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { getTempoName } from '../domain/tempoName';
import { useMetronomeTranslation } from '../strings';

interface TempoDisplayProps {
  tempo: number;
}

export function TempoDisplay({ tempo }: TempoDisplayProps) {
  const t = useMetronomeTranslation();
  const name = getTempoName(tempo);
  return (
    <View
      accessible
      role="group"
      aria-live="polite"
      aria-label={t('tempoValue', { tempo, name })}
      style={styles.display}
    >
      <View style={styles.value}>
        <Text style={styles.number}>{tempo}</Text>
        <Text variant="label" color="inkSoft">
          {t('bpm')}
        </Text>
      </View>
      <Text style={styles.name}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  display: { alignItems: 'center' },
  value: { flexDirection: 'row', alignItems: 'baseline', gap: theme.spacing.sm },
  number: { fontFamily: theme.fonts.mono, fontSize: theme.fontSizes.display, lineHeight: 80 },
  name: { fontFamily: theme.fonts.heading, fontSize: theme.fontSizes.lg, lineHeight: 28 },
});
