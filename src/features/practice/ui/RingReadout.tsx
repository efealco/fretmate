import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { formatClock } from '../domain/duration';
import { elapsedTime, isRunning, type PracticeTimer } from '../domain/timer';
import { useNow } from '../state/useClock';
import { usePracticeTranslation } from '../strings';
import { CheckIcon } from './practiceIcons';

interface RingReadoutProps {
  ringSize: number;
  timer: PracticeTimer | null;
  /** Today's practice and the goal, in words. */
  practised: string;
  goal: string;
  isGoalReached: boolean;
}

const MAX_CLOCK_SIZE = 76;
/** Below this, long totals would touch the string. */
const ROOMY_RING_SIZE = 240;
/** Share of the ring that a line of text through its middle may take. */
const CLOCK_SHARE = 0.68;
/** Width of a digit of the monospaced font, tracking included. */
const DIGIT_WIDTH = 0.56;
const CLOCK_TRACKING = -0.04;

function getClockSize(clock: string, ringSize: number): number {
  return Math.min(MAX_CLOCK_SIZE, (ringSize * CLOCK_SHARE) / (clock.length * DIGIT_WIDTH));
}

export function RingReadout({ ringSize, timer, practised, goal, isGoalReached }: RingReadoutProps) {
  const t = usePracticeTranslation();
  const isTicking = timer !== null && isRunning(timer);
  const now = useNow(isTicking);
  const clock = formatClock(timer ? elapsedTime(timer, now) : 0);
  const clockSize = getClockSize(clock, ringSize);
  const smallText = ringSize < ROOMY_RING_SIZE && styles.smallText;

  return (
    <View style={styles.readout}>
      <Text variant="caption" color="muted" style={styles.today}>
        {t('today')}
      </Text>
      <Text variant="label" style={smallText}>
        {practised}
        <Text variant="label" color="muted" style={smallText}>
          {` ${t('goalOf', { goal })}`}
        </Text>
      </Text>
      <Text
        variant="number"
        role="timer"
        aria-label={t('elapsedTime', { clock })}
        color={isTicking ? 'cream' : 'muted'}
        style={{
          fontSize: clockSize,
          lineHeight: clockSize * 1.15,
          letterSpacing: clockSize * CLOCK_TRACKING,
        }}
      >
        {clock}
      </Text>
      <View aria-live="polite" style={styles.reached}>
        {isGoalReached && (
          <>
            <CheckIcon size={16} color="tuned" />
            <Text variant="label" color="tuned" style={smallText}>
              {t('goalReached')}
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const REACHED_HEIGHT = 20;

const styles = StyleSheet.create({
  readout: { alignItems: 'center' },
  today: { fontFamily: theme.fonts.strong },
  smallText: { fontSize: theme.fontSizes.xs },
  reached: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    height: REACHED_HEIGHT,
  },
});
