import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { IconButton, Text } from '@/shared/ui';

import { lowerGoal, MAX_GOAL_MINUTES, MIN_GOAL_MINUTES, raiseGoal } from '../domain/dailyGoal';
import { changeGoal } from '../state/practiceActions';
import { usePracticeTranslation } from '../strings';
import { MinusIcon, PlusIcon } from './practiceIcons';

export function GoalStepper({ goalMinutes }: { goalMinutes: number }) {
  const t = usePracticeTranslation();
  return (
    <View role="group" aria-label={t('goal')} style={styles.stepper}>
      <Text variant="label" style={styles.name}>
        {t('goal')}
      </Text>
      <IconButton
        icon={MinusIcon}
        accessibilityLabel={t('lowerGoal')}
        disabled={goalMinutes <= MIN_GOAL_MINUTES}
        onPress={() => changeGoal(lowerGoal)}
      />
      <Text variant="number" aria-live="polite" style={styles.value}>
        {t('minutes', { minutes: goalMinutes })}
      </Text>
      <IconButton
        icon={PlusIcon}
        accessibilityLabel={t('raiseGoal')}
        disabled={goalMinutes >= MAX_GOAL_MINUTES}
        onPress={() => changeGoal(raiseGoal)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  name: { flex: 1 },
  // Fits the widest value, so the buttons stay put under the finger.
  value: { minWidth: 72, textAlign: 'center' },
});
