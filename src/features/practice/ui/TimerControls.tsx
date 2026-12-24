import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Button, IconButton } from '@/shared/ui';

import { isRunning, type PracticeTimer } from '../domain/timer';
import { pausePractice, resumePractice } from '../state/practiceActions';
import { usePracticeTranslation } from '../strings';
import { CheckIcon, PauseIcon, PlayIcon, TrashIcon } from './practiceIcons';

interface TimerControlsProps {
  timer: PracticeTimer | null;
  onStart: () => void;
  onFinish: () => void;
  onDiscard: () => void;
}

export function TimerControls({ timer, onStart, onFinish, onDiscard }: TimerControlsProps) {
  const t = usePracticeTranslation();
  if (!timer) return <Button label={t('start')} icon={PlayIcon} onPress={onStart} />;

  return (
    <View style={styles.controls}>
      <Button label={t('finish')} icon={CheckIcon} onPress={onFinish} />
      <View style={styles.secondaryControls}>
        <View style={styles.pauseOrResume}>
          <PauseOrResumeButton isTimerRunning={isRunning(timer)} />
        </View>
        <IconButton icon={TrashIcon} accessibilityLabel={t('discard')} onPress={onDiscard} />
      </View>
    </View>
  );
}

function PauseOrResumeButton({ isTimerRunning }: { isTimerRunning: boolean }) {
  const t = usePracticeTranslation();
  return isTimerRunning ? (
    <Button label={t('pause')} variant="secondary" icon={PauseIcon} onPress={pausePractice} />
  ) : (
    <Button label={t('resume')} variant="secondary" icon={PlayIcon} onPress={resumePractice} />
  );
}

const styles = StyleSheet.create({
  controls: { gap: theme.spacing.sm },
  secondaryControls: { flexDirection: 'row', gap: theme.spacing.sm },
  pauseOrResume: { flex: 1 },
});
