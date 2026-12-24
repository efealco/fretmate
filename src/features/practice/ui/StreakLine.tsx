import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { usePracticeTranslation } from '../strings';
import { FlameIcon } from './practiceIcons';

export function StreakLine({ days }: { days: number }) {
  const t = usePracticeTranslation();
  const hasStreak = days > 0;
  return (
    <View style={styles.line}>
      <FlameIcon color={hasStreak ? 'terracotta' : 'inkSoft'} />
      <Text variant="label" color={hasStreak ? 'ink' : 'inkSoft'} style={styles.text}>
        {hasStreak ? t('streak', { days }) : t('noStreak')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  text: { flexShrink: 1 },
});
