import { StyleSheet, View } from 'react-native';

import { useLanguage } from '@/shared/i18n';
import { Panel, Text } from '@/shared/ui';

import { MS_PER_MINUTE } from '../domain/duration';
import { durationOn } from '../domain/durationByDay';
import { weekOf } from '../domain/localDay';
import { usePracticeLog } from '../state/practiceStore';
import { useToday } from '../state/useClock';
import { useDurationByDay } from '../state/useDurationByDay';
import { usePracticeTranslation } from '../strings';
import { DayBar } from './DayBar';
import { formatWeekday } from './formatDay';
import { formatDuration } from './formatDuration';

export function WeekCard() {
  const t = usePracticeTranslation();
  const language = useLanguage();
  const today = useToday();
  const durations = useDurationByDay();
  const goalMs = usePracticeLog((log) => log.goalMinutes) * MS_PER_MINUTE;

  const week = weekOf(today).map((day) => ({ day, durationMs: durationOn(day, durations) }));
  const weekTotal = week.reduce((total, { durationMs }) => total + durationMs, 0);
  // Never scaled below the goal, so a few minutes do not look like a full day.
  const fullBarMs = Math.max(goalMs, ...week.map(({ durationMs }) => durationMs));
  const spokenDays = week
    .map(
      ({ day, durationMs }) =>
        `${formatWeekday(day, language, 'long')}: ${formatDuration(t, durationMs)}`,
    )
    .join(', ');

  return (
    <Panel>
      <View style={styles.header}>
        <Text variant="heading">{t('weekHeading')}</Text>
        <Text variant="number">{formatDuration(t, weekTotal)}</Text>
      </View>
      <View
        accessible
        role="img"
        aria-label={t('weekSummary', { days: spokenDays })}
        style={styles.chart}
      >
        {week.map(({ day, durationMs }) => (
          <DayBar
            key={day}
            weekday={formatWeekday(day, language, 'short')}
            durationMs={durationMs}
            fullBarMs={fullBarMs}
            isToday={day === today}
          />
        ))}
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  chart: { flexDirection: 'row' },
});
