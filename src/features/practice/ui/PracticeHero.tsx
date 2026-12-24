import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/shared/ui';

import { GOAL_STEP_MINUTES, goalProgress } from '../domain/dailyGoal';
import { MS_PER_MINUTE } from '../domain/duration';
import { durationOn } from '../domain/durationByDay';
import { elapsedTime, isRunning, type PracticeTimer } from '../domain/timer';
import { usePracticeLog } from '../state/practiceStore';
import { useToday } from '../state/useClock';
import { useLiveDurations } from '../state/useLiveDurations';
import type { PracticeNotice, PracticeSessionControls } from '../state/usePracticeSession';
import { usePracticeTranslation, type TranslatePractice } from '../strings';
import { FocusPicker } from './FocusPicker';
import { formatDuration } from './formatDuration';
import { HeroFrame } from './HeroFrame';
import { RingReadout } from './RingReadout';
import { StringRing } from './StringRing';
import { Transport } from './Transport';

function describeNotice(t: TranslatePractice, notice: PracticeNotice | null): string {
  switch (notice?.outcome) {
    case 'saved':
      return t('timerSaved', { duration: formatDuration(t, notice.durationMs) });
    case 'logged':
      return t('quickLogged', { duration: formatDuration(t, notice.durationMs) });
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

/** The practice under way: ring, clock, focus and controls. */
export function PracticeHero({ session }: { session: PracticeSessionControls }) {
  const t = usePracticeTranslation();
  const timer = usePracticeLog((log) => log.timer);
  const goalMinutes = usePracticeLog((log) => log.goalMinutes);
  const practisedMs = durationOn(useToday(), useLiveDurations());
  const progress = goalProgress(practisedMs, goalMinutes);
  const getElapsedMs = useCallback(() => (timer ? elapsedTime(timer, Date.now()) : 0), [timer]);

  const practised = formatDuration(t, practisedMs);
  const goal = formatDuration(t, goalMinutes * MS_PER_MINUTE);

  return (
    <HeroFrame
      ring={(size) => (
        <>
          <View
            accessible
            role="progressbar"
            aria-label={t('goalProgress')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.floor(progress * 100)}
            aria-valuetext={t('goalProgressValue', { practised, goal })}
            style={StyleSheet.absoluteFill}
          >
            <StringRing
              size={size}
              progress={progress}
              fretCount={goalMinutes / GOAL_STEP_MINUTES}
              isSounding={timer !== null && isRunning(timer)}
              pluckKey={session.saveCount}
              getElapsedMs={getElapsedMs}
            />
          </View>
          <RingReadout
            ringSize={size}
            timer={timer}
            practised={practised}
            goal={goal}
            isGoalReached={progress === 1}
          />
        </>
      )}
      status={
        <Text variant="label" color="muted" aria-live="polite" numberOfLines={1}>
          {timer ? describeTimer(t, timer) : describeNotice(t, session.notice)}
        </Text>
      }
      focusPicker={<FocusPicker />}
      transport={<Transport timer={timer} session={session} />}
    />
  );
}
