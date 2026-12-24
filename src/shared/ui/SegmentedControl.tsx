import { Pressable, StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';

import { Text } from './Text';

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
}

export function SegmentedControl<Value extends string | number>({
  accessibilityLabel,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  return (
    <View role="radiogroup" aria-label={accessibilityLabel} style={styles.track}>
      {options.map((option) => (
        <Segment
          key={option.value}
          option={option}
          isSelected={option.value === value}
          onSelect={onChange}
        />
      ))}
    </View>
  );
}

interface SegmentProps<Value extends string | number> {
  option: SegmentOption<Value>;
  isSelected: boolean;
  onSelect: (value: Value) => void;
}

function Segment<Value extends string | number>({
  option,
  isSelected,
  onSelect,
}: SegmentProps<Value>) {
  return (
    <Pressable
      role="radio"
      aria-checked={isSelected}
      aria-label={option.accessibilityLabel}
      onPress={() => onSelect(option.value)}
      style={[styles.segment, isSelected && styles.selectedSegment]}
    >
      <Text variant="label" color={isSelected ? 'paper' : 'inkSoft'}>
        {option.label}
      </Text>
    </Pressable>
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
  segment: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: theme.minTouchTarget,
    minHeight: theme.minTouchTarget,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radii.pill,
  },
  selectedSegment: { backgroundColor: theme.colors.ink },
});
