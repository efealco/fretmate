import { StyleSheet } from 'react-native';

import { theme } from '@/shared/theme';

import { Radio, type RadioProps } from './Radio';
import { Text } from './Text';

export interface RadioPillProps extends RadioProps {
  label: string;
}

/** A `Radio` with a text label that fills with light when selected. */
export function RadioPill({ label, isSelected, style, ...props }: RadioPillProps) {
  return (
    <Radio
      {...props}
      isSelected={isSelected}
      style={[styles.pill, style, isSelected && styles.selectedPill]}
    >
      <Text variant="label" color={isSelected ? 'night' : 'muted'}>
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
    borderWidth: 1,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.raised,
  },
  selectedPill: { borderColor: theme.colors.cream, backgroundColor: theme.colors.cream },
});
