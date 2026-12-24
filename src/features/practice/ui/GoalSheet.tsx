import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { BottomSheet, IconButton, Text } from '@/shared/ui';

import { lowerGoal, MAX_GOAL_MINUTES, MIN_GOAL_MINUTES, raiseGoal } from '../domain/dailyGoal';
import { changeGoal } from '../state/practiceActions';
import { usePracticeTranslation } from '../strings';
import { HorizontalString } from './HorizontalString';
import { MinusIcon, PlusIcon } from './practiceIcons';

interface GoalSheetProps {
  goalMinutes: number;
  isOpen: boolean;
  onClose: () => void;
}

export function GoalSheet({ goalMinutes, isOpen, onClose }: GoalSheetProps) {
  const t = usePracticeTranslation();
  return (
    <BottomSheet title={t('goal')} isOpen={isOpen} onClose={onClose}>
      <View style={styles.content}>
        <Text color="muted">{t('goalHint')}</Text>
        <View role="group" aria-label={t('goal')} style={styles.stepper}>
          <IconButton
            icon={MinusIcon}
            size={STEP_BUTTON_SIZE}
            accessibilityLabel={t('lowerGoal')}
            disabled={goalMinutes <= MIN_GOAL_MINUTES}
            onPress={() => changeGoal(lowerGoal)}
          />
          <Text variant="number" aria-live="polite" style={styles.value}>
            {t('minutes', { minutes: goalMinutes })}
          </Text>
          <IconButton
            icon={PlusIcon}
            size={STEP_BUTTON_SIZE}
            accessibilityLabel={t('raiseGoal')}
            disabled={goalMinutes >= MAX_GOAL_MINUTES}
            onPress={() => changeGoal(raiseGoal)}
          />
        </View>
        <HorizontalString pluckKey={goalMinutes} litShare={goalMinutes / MAX_GOAL_MINUTES} />
      </View>
    </BottomSheet>
  );
}

const STEP_BUTTON_SIZE = 56;

const styles = StyleSheet.create({
  content: { gap: theme.spacing.lg },
  // The value takes the space between the buttons, so they stay put under the finger.
  stepper: { flexDirection: 'row', alignItems: 'center' },
  value: { flex: 1, textAlign: 'center', fontSize: 44, lineHeight: 56, letterSpacing: -2 },
});
