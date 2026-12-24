import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import { isRunning, type PracticeTimer } from '../domain/timer';
import type { FinishResult } from '../state/practiceActions';
import { usePracticeTranslation, type TranslatePractice } from '../strings';
import { formatDuration } from './formatDuration';
import { UndoIcon } from './practiceIcons';

export type TimerEnding = FinishResult | { outcome: 'discarded'; timer: PracticeTimer };

interface TimerStatusProps {
  timer: PracticeTimer | null;
  /** How the last timer of this screen ended; shown until another one starts. */
  lastEnding: TimerEnding | null;
  onRestore: (timer: PracticeTimer) => void;
}

function describeEnding(t: TranslatePractice, ending: TimerEnding | null): string {
  switch (ending?.outcome) {
    case 'saved':
      return t('timerSaved', { duration: formatDuration(t, ending.durationMs) });
    case 'tooShort':
      return t('timerTooShort');
    case 'discarded':
      return t('timerDiscarded');
    default:
      return t('timerIdle');
  }
}

function describeTimer(t: TranslatePractice, timer: PracticeTimer): string {
  return t(isRunning(timer) ? 'timerRunning' : 'timerPaused');
}

export function TimerStatus({ timer, lastEnding, onRestore }: TimerStatusProps) {
  const t = usePracticeTranslation();
  const discardedTimer = !timer && lastEnding?.outcome === 'discarded' ? lastEnding.timer : null;
  return (
    <View style={styles.status}>
      <Text variant="label" color="inkSoft" aria-live="polite" style={styles.message}>
        {timer ? describeTimer(t, timer) : describeEnding(t, lastEnding)}
      </Text>
      {discardedTimer && (
        <Button
          label={t('undo')}
          variant="secondary"
          icon={UndoIcon}
          onPress={() => onRestore(discardedTimer)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  status: { alignItems: 'center', gap: theme.spacing.sm },
  message: { textAlign: 'center' },
});
