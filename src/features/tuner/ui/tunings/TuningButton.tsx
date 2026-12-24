import { Pressable, StyleSheet } from 'react-native';

import { theme, withAlpha } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { formatStringLetters, type GuitarTuning } from '../../domain/guitarTunings';
import { useTunerTranslation } from '../../strings';
import { ChevronDownIcon } from '../tunerIcons';

interface TuningButtonProps {
  tuning: GuitarTuning;
  onPress: () => void;
}

/** Names the current tuning and opens the choice of others. */
export function TuningButton({ tuning, onPress }: TuningButtonProps) {
  const t = useTunerTranslation();
  const name = t(`tuningName.${tuning.id}`);
  const letters = formatStringLetters(tuning);
  return (
    <Pressable
      role="button"
      aria-label={t('changeTuning', { tuning: `${name}, ${letters}` })}
      aria-haspopup="dialog"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text variant="label">{name}</Text>
      <Text variant="number" color="muted" style={styles.letters}>
        {letters}
      </Text>
      <ChevronDownIcon size={16} color="amber" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minHeight: theme.minTouchTarget,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radii.pill,
    borderWidth: 1,
    borderColor: theme.colors.line,
    backgroundColor: withAlpha('raised', 0.6),
  },
  pressed: { backgroundColor: theme.colors.raised },
  letters: { fontSize: theme.fontSizes.sm, lineHeight: 20 },
});
