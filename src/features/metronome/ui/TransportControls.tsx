import { StyleSheet, View, type ViewStyle } from 'react-native';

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
}

const SMALL_STEP = 1;
const LARGE_STEP = 5;
const PLAY_BUTTON_SIZE = 72;

export function TransportControls({ isPlaying, onToggle }: TransportControlsProps) {
  const t = useMetronomeTranslation();
  return (
    <View style={styles.row}>
      <View style={styles.slowerSteps}>
        <TempoStepButton step={-LARGE_STEP} icon={MinusFiveIcon} />
        <TempoStepButton step={-SMALL_STEP} icon={MinusIcon} />
      </View>
      <IconButton
        variant="primary"
        size={PLAY_BUTTON_SIZE}
        icon={isPlaying ? StopIcon : PlayIcon}
        accessibilityLabel={t(isPlaying ? 'stop' : 'start')}
        onPress={onToggle}
      />
      <View style={styles.fasterSteps}>
        <TempoStepButton step={SMALL_STEP} icon={PlusIcon} />
        <TempoStepButton step={LARGE_STEP} icon={PlusFiveIcon} />
      </View>
    </View>
  );
}

const MAX_ROW_WIDTH = 320;

/** Shrinks when the card is narrow; its two buttons then stack. */
const stepsStyle: ViewStyle = {
  flexDirection: 'row',
  flexShrink: 1,
  justifyContent: 'center',
  gap: theme.spacing.sm,
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'center',
    width: '100%',
    maxWidth: MAX_ROW_WIDTH,
    gap: theme.spacing.xs,
  },
  slowerSteps: { ...stepsStyle, flexWrap: 'wrap' },
  // Reversed, so that the large steps end up side by side in the stacked form too.
  fasterSteps: { ...stepsStyle, flexWrap: 'wrap-reverse' },
});
