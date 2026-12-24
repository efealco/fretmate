import { StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { useLanguage } from '@/shared/i18n';
import { theme, withAlpha } from '@/shared/theme';
import { Radio, RadioGroup, Text } from '@/shared/ui';

import { dayStringLength, GOAL_STRING_LENGTH, goalProgress } from '../domain/dailyGoal';
import type { LocalDay } from '../domain/localDay';
import { usePracticeTranslation } from '../strings';
import { DAY_STRING_EDGE, DayString } from './DayString';
import { formatWeekday } from './formatDay';
import { formatDuration } from './formatDuration';

export interface PractisedDay {
  day: LocalDay;
  durationMs: number;
}

interface WeekStringsProps {
  week: readonly PractisedDay[];
  goalMinutes: number;
  today: LocalDay;
  selectedDay: LocalDay;
  onSelect: (day: LocalDay) => void;
  /** Plucks today's string whenever it changes. */
  saveCount: number;
}

const STRING_HEIGHT = 148;
const GOAL_LINE_TOP =
  DAY_STRING_EDGE + (STRING_HEIGHT - 2 * DAY_STRING_EDGE) * (1 - GOAL_STRING_LENGTH);

export function WeekStrings({
  week,
  goalMinutes,
  today,
  selectedDay,
  onSelect,
  saveCount,
}: WeekStringsProps) {
  const t = usePracticeTranslation();
  const language = useLanguage();
  return (
    <RadioGroup accessibilityLabel={t('weekDays')} style={styles.week}>
      <View style={styles.goalLine} aria-hidden>
        <Svg width="100%" height={2}>
          <Line
            x1={0}
            y1={1}
            x2="100%"
            y2={1}
            stroke={theme.colors.muted}
            strokeWidth={1.5}
            strokeDasharray="4 6"
          />
        </Svg>
      </View>
      {week.map(({ day, durationMs }) => {
        const isSelected = day === selectedDay;
        const isToday = day === today;
        const weekday = formatWeekday(day, language, 'long');
        return (
          <Radio
            key={day}
            isSelected={isSelected}
            onSelect={() => onSelect(day)}
            accessibilityLabel={t('dayPractice', {
              day: isToday ? t('todayNamed', { day: weekday }) : weekday,
              duration: formatDuration(t, durationMs),
            })}
            style={[styles.day, isSelected && styles.selectedDay]}
          >
            <DayString
              height={STRING_HEIGHT}
              length={dayStringLength(durationMs, goalMinutes)}
              isGoalReached={goalProgress(durationMs, goalMinutes) === 1}
              pluckKey={`${isSelected}-${isToday ? saveCount : ''}`}
            />
            <Text
              variant="caption"
              color={isSelected || isToday ? 'cream' : 'muted'}
              style={styles.weekday}
            >
              {formatWeekday(day, language, 'short')}
            </Text>
            <View style={[styles.todayMark, !isToday && styles.hidden]} />
          </Radio>
        );
      })}
    </RadioGroup>
  );
}

const styles = StyleSheet.create({
  // Wider than the text column: seven comfortable targets on a narrow phone.
  week: { flexDirection: 'row', marginHorizontal: -theme.spacing.sm },
  goalLine: { position: 'absolute', left: 0, right: 0, top: GOAL_LINE_TOP - 1 },
  day: {
    flex: 1,
    alignItems: 'center',
    paddingBottom: theme.spacing.sm,
    borderRadius: theme.radii.md,
  },
  selectedDay: { backgroundColor: withAlpha('cream', 0.07) },
  weekday: { fontFamily: theme.fonts.strong },
  todayMark: {
    width: 14,
    height: 3,
    marginTop: theme.spacing.xs,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.amber,
  },
  hidden: { opacity: 0 },
});
