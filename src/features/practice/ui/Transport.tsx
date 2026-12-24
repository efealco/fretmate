import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { IconButton, Text, type ButtonVariant, type IconProps } from '@/shared/ui';

import { isRunning, type PracticeTimer } from '../domain/timer';
import { pausePractice, resumePractice } from '../state/practiceActions';
import type { PracticeSessionControls } from '../state/usePracticeSession';
import { usePracticeTranslation } from '../strings';
import { CheckIcon, PauseIcon, PlayIcon, TrashIcon, UndoIcon } from './practiceIcons';

interface TransportProps {
  timer: PracticeTimer | null;
  session: PracticeSessionControls;
}

/** The big key stays where it is; what can end the practice appears to its sides. */
export function Transport({ timer, session }: TransportProps) {
  const t = usePracticeTranslation();
  const { notice } = session;
  const discardedTimer = !timer && notice?.outcome === 'discarded' ? notice.timer : null;

  return (
    <View style={styles.transport}>
      <View style={styles.side}>
        {timer && (
          <Key
            icon={TrashIcon}
            label={t('discardShort')}
            accessibilityLabel={t('discard')}
            onPress={session.discard}
          />
        )}
        {discardedTimer && (
          <Key icon={UndoIcon} label={t('undo')} onPress={() => session.restore(discardedTimer)} />
        )}
      </View>
      <MainKey timer={timer} onStart={session.start} />
      <View style={styles.side}>
        {timer && (
          <Key
            icon={CheckIcon}
            label={t('finishShort')}
            accessibilityLabel={t('finish')}
            onPress={session.finish}
          />
        )}
      </View>
    </View>
  );
}

function MainKey({ timer, onStart }: { timer: PracticeTimer | null; onStart: () => void }) {
  const t = usePracticeTranslation();
  const shared = { variant: 'primary', size: MAIN_KEY_SIZE } as const;
  if (!timer) return <Key {...shared} icon={PlayIcon} label={t('start')} onPress={onStart} />;
  return isRunning(timer) ? (
    <Key {...shared} icon={PauseIcon} label={t('pause')} onPress={pausePractice} />
  ) : (
    <Key {...shared} icon={PlayIcon} label={t('resume')} onPress={resumePractice} />
  );
}

interface KeyProps {
  icon: ComponentType<IconProps>;
  label: string;
  /** Spoken name when the visible label is too short to stand alone. */
  accessibilityLabel?: string;
  variant?: ButtonVariant;
  size?: number;
  onPress: () => void;
}

function Key({ label, accessibilityLabel = label, size = SIDE_KEY_SIZE, ...props }: KeyProps) {
  return (
    <View style={styles.key}>
      <IconButton {...props} size={size} accessibilityLabel={accessibilityLabel} />
      <Text variant="caption" color="muted" aria-hidden style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

const MAIN_KEY_SIZE = 68;
const SIDE_KEY_SIZE = 50;
const LABEL_HEIGHT = 16;

export const TRANSPORT_HEIGHT = MAIN_KEY_SIZE + theme.spacing.xs + LABEL_HEIGHT;

const styles = StyleSheet.create({
  transport: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: theme.spacing.lg,
    height: TRANSPORT_HEIGHT,
  },
  side: { width: SIDE_KEY_SIZE + theme.spacing.md },
  key: { alignItems: 'center', gap: theme.spacing.xs },
  label: { fontFamily: theme.fonts.strong, lineHeight: LABEL_HEIGHT },
});
