import { StyleSheet } from 'react-native';

import { theme } from '@/shared/theme';

import { Radio, type RadioProps } from './Radio';
import { Text } from './Text';

export interface RadioPillProps extends RadioProps {
  label: string;
}

/** A `Radio` with a text label that fills with ink when selected. */
export function RadioPill({ label, isSelected, style, ...props }: RadioPillProps) {
  return (
    <Radio
      {...props}
      isSelected={isSelected}
      style={[styles.pill, style, isSelected && styles.selectedPill]}
    >
      <Text variant="label" color={isSelected ? 'paper' : 'inkSoft'}>
        {label}
      </Text>
    </Radio>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: theme.minTouchTarget,
    minHeight: theme.minTouchTarget,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radii.pill,
  },
  selectedPill: { backgroundColor: theme.colors.ink },
});
