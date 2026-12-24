import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';

import { usePracticeTranslation } from '../strings';

interface GoalProgressBarProps {
  /** From 0 to 1. */
  progress: number;
  valueText: string;
}

export function GoalProgressBar({ progress, valueText }: GoalProgressBarProps) {
  const t = usePracticeTranslation();
  const percent = Math.round(progress * 100);
  return (
    <View
      accessible
      role="progressbar"
      aria-label={t('goalProgress')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={valueText}
      style={styles.track}
    >
      <View style={[styles.fill, { width: `${percent}%` }]} />
    </View>
  );
}

const BAR_HEIGHT = 10;

const styles = StyleSheet.create({
  track: {
    height: BAR_HEIGHT,
    overflow: 'hidden',
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.raised,
  },
  fill: { height: '100%', borderRadius: theme.radii.pill, backgroundColor: theme.colors.amber },
});
