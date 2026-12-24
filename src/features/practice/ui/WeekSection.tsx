import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useLanguage } from '@/shared/i18n';
import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { MS_PER_MINUTE, toWholeMinutes } from '../domain/duration';
import { durationOn } from '../domain/durationByDay';
import { weekOf, type LocalDay } from '../domain/localDay';
import { currentStreak } from '../domain/streak';
import { usePracticeLog } from '../state/practiceStore';
import { useToday } from '../state/useClock';
import { useDurationByDay } from '../state/useDurationByDay';
import { useLiveDurations } from '../state/useLiveDurations';
import { usePracticeTranslation } from '../strings';
import { formatWeekday } from './formatDay';
import { formatDuration } from './formatDuration';
import { GoalSheet } from './GoalSheet';
import { FlameIcon, GoalLineIcon } from './practiceIcons';
import { QuietButton } from './QuietButton';
import { WeekStrings } from './WeekStrings';

export function WeekSection({ saveCount }: { saveCount: number }) {
  const t = usePracticeTranslation();
  const language = useLanguage();
  const today = useToday();
  const goalMinutes = usePracticeLog((log) => log.goalMinutes);
  const durations = useLiveDurations();
  // Only saved practice counts: one that is under way can still be discarded.
  const streak = currentStreak(useDurationByDay(), today);
  const [chosenDay, setChosenDay] = useState<LocalDay | null>(null);
  const [isGoalSheetOpen, setIsGoalSheetOpen] = useState(false);

  // In whole minutes, so the strings move once a minute instead of every second.
  const week = weekOf(today).map((day) => ({
    day,
    durationMs: toWholeMinutes(durationOn(day, durations)) * MS_PER_MINUTE,
  }));
  const weekTotal = week.reduce((total, { durationMs }) => total + durationMs, 0);
  // The chosen day belongs to a past week once Monday comes.
  const selected =
    week.find(({ day }) => day === chosenDay) ?? week.find(({ day }) => day === today);
  const goal = formatDuration(t, goalMinutes * MS_PER_MINUTE);

  return (
    <View style={styles.section}>
      <View style={styles.row}>
        <Text variant="heading">{t('weekHeading')}</Text>
        <QuietButton
          icon={GoalLineIcon}
          label={t('goalValue', { goal })}
          accessibilityLabel={t('changeGoal', { goal })}
          onPress={() => setIsGoalSheetOpen(true)}
        />
      </View>
      {selected && (
        <View style={styles.row}>
          <View style={styles.selected} aria-hidden>
            <Text variant="number" style={styles.minutes}>
              {formatDuration(t, selected.durationMs)}
            </Text>
            <Text variant="label" color="muted">
              {selected.day === today ? t('today') : formatWeekday(selected.day, language, 'long')}
            </Text>
          </View>
          <Text variant="label" color="muted">
            {t('weekTotal', { duration: formatDuration(t, weekTotal) })}
          </Text>
        </View>
      )}
      <WeekStrings
        week={week}
        goalMinutes={goalMinutes}
        today={today}
        selectedDay={selected?.day ?? today}
        onSelect={setChosenDay}
        saveCount={saveCount}
      />
      <Streak days={streak} />
      <GoalSheet
        goalMinutes={goalMinutes}
        isOpen={isGoalSheetOpen}
        onClose={() => setIsGoalSheetOpen(false)}
      />
    </View>
  );
}

function Streak({ days }: { days: number }) {
  const t = usePracticeTranslation();
  const hasStreak = days > 0;
  return (
    <View style={styles.streak}>
      <FlameIcon size={20} color={hasStreak ? 'amber' : 'muted'} />
      <Text variant="label" color={hasStreak ? 'cream' : 'muted'} style={styles.streakText}>
        {hasStreak ? t('streak', { days }) : t('noStreak')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: theme.spacing.sm },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: theme.spacing.md,
  },
  selected: { flexDirection: 'row', alignItems: 'baseline', gap: theme.spacing.sm },
  minutes: { fontSize: theme.fontSizes.lg, lineHeight: 30 },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.xs,
  },
  streakText: { flexShrink: 1 },
});
