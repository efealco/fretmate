import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { theme } from '@/shared/theme';

import { RadioGroup } from './RadioGroup';
import { RadioPill } from './RadioPill';

export interface SegmentOption<Value extends string | number> {
  value: Value;
  label: string;
  /** Spoken name when the visible label is too short to stand alone. */
  accessibilityLabel?: string;
}

export interface SegmentedControlProps<Value extends string | number> {
  accessibilityLabel: string;
  options: readonly SegmentOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  /** For placing the control; it sits at the start of its container by default. */
  style?: StyleProp<ViewStyle>;
}

export function SegmentedControl<Value extends string | number>({
  accessibilityLabel,
  options,
  value,
  onChange,
  style,
}: SegmentedControlProps<Value>) {
  return (
    <RadioGroup accessibilityLabel={accessibilityLabel} style={[styles.track, style]}>
      {options.map((option) => (
        <RadioPill
          key={option.value}
          label={option.label}
          accessibilityLabel={option.accessibilityLabel}
          isSelected={option.value === value}
          onSelect={() => onChange(option.value)}
        />
      ))}
    </RadioGroup>
  );
}

const TRACK_PADDING = 3;

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    padding: TRACK_PADDING,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.sand,
  },
});
