import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { toWholeMinutes } from '../domain/duration';

interface DayBarProps {
  weekday: string;
  durationMs: number;
  /** The duration that fills the whole height. */
  fullBarMs: number;
  isToday: boolean;
}

const CHART_HEIGHT = 88;
const BAR_WIDTH = 20;
const CORNER_RADIUS = 4;
const BASELINE_HEIGHT = 2;

/** A bar that stands on the baseline: rounded at the top, square at the bottom. */
function barPath(height: number): string {
  const top = CHART_HEIGHT - height;
  const radius = Math.min(CORNER_RADIUS, height);
  return [
    `M0 ${CHART_HEIGHT}V${top + radius}`,
    `Q0 ${top} ${radius} ${top}`,
    `H${BAR_WIDTH - radius}`,
    `Q${BAR_WIDTH} ${top} ${BAR_WIDTH} ${top + radius}`,
    `V${CHART_HEIGHT}Z`,
  ].join('');
}

/** One day of the week chart. The chart around it speaks for all seven. */
export function DayBar({ weekday, durationMs, fullBarMs, isToday }: DayBarProps) {
  const height = (durationMs / fullBarMs) * CHART_HEIGHT;
  const hasPractice = durationMs > 0;
  return (
    <View aria-hidden style={styles.day}>
      <Text variant="number" color="inkSoft" style={styles.minutes}>
        {hasPractice ? toWholeMinutes(durationMs) : ''}
      </Text>
      <Svg width={BAR_WIDTH} height={CHART_HEIGHT}>
        <Rect
          y={CHART_HEIGHT - BASELINE_HEIGHT}
          width={BAR_WIDTH}
          height={BASELINE_HEIGHT}
          fill={theme.colors.sand}
        />
        {hasPractice && <Path d={barPath(height)} fill={theme.colors.blue} />}
      </Svg>
      <Text
        variant="caption"
        color={isToday ? 'ink' : 'inkSoft'}
        style={isToday && styles.todayLabel}
      >
        {weekday}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  day: { flex: 1, alignItems: 'center', gap: theme.spacing.xs },
  // A fixed height keeps the bars on one baseline when a day has no number above it.
  minutes: { height: 16, fontSize: theme.fontSizes.xs, lineHeight: 16 },
  todayLabel: { fontFamily: theme.fonts.bodySemiBold },
});
