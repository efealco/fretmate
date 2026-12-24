import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { IconButton } from '@/shared/ui';

import { useMetronomeTranslation } from '../strings';
import {
  MinusFiveIcon,
  MinusIcon,
  PlayIcon,
  PlusFiveIcon,
  PlusIcon,
  StopIcon,
} from './metronomeIcons';
import { TempoStepButton } from './TempoStepButton';

interface TransportControlsProps {
  isPlaying: boolean;
  onToggle: () => void;
  isLarge: boolean;
}

const SMALL_STEP = 1;
const LARGE_STEP = 5;
const PLAY_BUTTON_SIZE = 72;
const LARGE_PLAY_BUTTON_SIZE = 104;

/** The light is on the button until the metronome runs; then it moves to the dial. */
export function TransportControls({ isPlaying, onToggle, isLarge }: TransportControlsProps) {
  const t = useMetronomeTranslation();
  return (
    <View style={styles.row}>
      <TempoStepButton step={-LARGE_STEP} icon={MinusFiveIcon} />
      <TempoStepButton step={-SMALL_STEP} icon={MinusIcon} />
      <IconButton
        variant={isPlaying ? 'secondary' : 'primary'}
        size={isLarge ? LARGE_PLAY_BUTTON_SIZE : PLAY_BUTTON_SIZE}
        icon={isPlaying ? StopIcon : PlayIcon}
        accessibilityLabel={t(isPlaying ? 'stop' : 'start')}
        onPress={onToggle}
      />
      <TempoStepButton step={SMALL_STEP} icon={PlusIcon} />
      <TempoStepButton step={LARGE_STEP} icon={PlusFiveIcon} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.xs,
  },
});
