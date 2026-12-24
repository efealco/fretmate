import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Panel, Text } from '@/shared/ui';

import { goalProgress } from '../domain/dailyGoal';
import { MS_PER_MINUTE } from '../domain/duration';
import { durationOn } from '../domain/durationByDay';
import { currentStreak } from '../domain/streak';
import { useToday } from '../state/useClock';
import { useDurationByDay } from '../state/useDurationByDay';
import { usePracticeLog } from '../state/practiceStore';
import { usePracticeTranslation } from '../strings';
import { formatDuration } from './formatDuration';
import { GoalProgressBar } from './GoalProgressBar';
import { GoalStepper } from './GoalStepper';
import { StreakLine } from './StreakLine';

export function TodayCard() {
  const t = usePracticeTranslation();
  const today = useToday();
  const durations = useDurationByDay();
  const goalMinutes = usePracticeLog((log) => log.goalMinutes);

  const practisedMs = durationOn(today, durations);
  const practised = formatDuration(t, practisedMs);
  const goal = formatDuration(t, goalMinutes * MS_PER_MINUTE);
  const progress = goalProgress(practisedMs, goalMinutes);

  return (
    <Panel>
      <Text variant="heading">{t('todayHeading')}</Text>
      <View style={styles.total}>
        <Text variant="number" style={styles.practised}>
          {practised}
        </Text>
        <Text variant="number" color="muted">
          {t('goalOf', { goal })}
        </Text>
      </View>
      <GoalProgressBar
        progress={progress}
        valueText={t('goalProgressValue', { practised, goal })}
      />
      {progress === 1 && <Text variant="label">{t('goalReached')}</Text>}
      <StreakLine days={currentStreak(durations, today)} />
      <GoalStepper goalMinutes={goalMinutes} />
    </Panel>
  );
}

const styles = StyleSheet.create({
  total: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: theme.spacing.sm,
  },
  practised: { fontSize: theme.fontSizes.xxl, lineHeight: 42 },
});
