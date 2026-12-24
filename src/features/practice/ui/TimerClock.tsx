import { StyleSheet } from 'react-native';

import { Text } from '@/shared/ui';

import { formatClock } from '../domain/duration';
import { elapsedTime, isRunning, type PracticeTimer } from '../domain/timer';
import { useNow } from '../state/useClock';
import { usePracticeTranslation } from '../strings';

export function TimerClock({ timer }: { timer: PracticeTimer | null }) {
  const t = usePracticeTranslation();
  const now = useNow(timer !== null && isRunning(timer));
  const clock = formatClock(timer ? elapsedTime(timer, now) : 0);
  return (
    <Text
      variant="number"
      role="timer"
      aria-label={t('elapsedTime', { clock })}
      color={timer ? 'cream' : 'muted'}
      style={styles.clock}
    >
      {clock}
    </Text>
  );
}

const styles = StyleSheet.create({
  clock: { fontSize: 48, lineHeight: 60, textAlign: 'center' },
});
