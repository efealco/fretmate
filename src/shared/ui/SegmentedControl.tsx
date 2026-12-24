import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useSettleAnimation } from '@/shared/motion';
import { theme } from '@/shared/theme';

import { Radio } from './Radio';
import { RadioGroup } from './RadioGroup';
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
  /** For placing the control; it sits at the start of its container by default. */
  style?: StyleProp<ViewStyle>;
}

/** Equally wide choices with a thumb that slides to the selected one. */
export function SegmentedControl<Value extends string | number>({
  accessibilityLabel,
  options,
  value,
  onChange,
  style,
}: SegmentedControlProps<Value>) {
  const selectedIndex = options.findIndex((option) => option.value === value);
  return (
    <RadioGroup accessibilityLabel={accessibilityLabel} style={[styles.track, style]}>
      <View style={styles.segments}>
        <Thumb index={selectedIndex} segmentCount={options.length} />
        {options.map((option) => (
          <Radio
            key={option.value}
            isSelected={option.value === value}
            accessibilityLabel={option.accessibilityLabel}
            onSelect={() => onChange(option.value)}
            style={styles.segment}
          >
            <Text variant="label" color={option.value === value ? 'night' : 'muted'}>
              {option.label}
            </Text>
          </Radio>
        ))}
      </View>
    </RadioGroup>
  );
}

function Thumb({ index, segmentCount }: { index: number; segmentCount: number }) {
  const position = useSettleAnimation(index);
  const translateX = position.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <Animated.View
      style={[styles.thumb, { width: `${100 / segmentCount}%`, transform: [{ translateX }] }]}
    />
  );
}

const TRACK_PADDING = 3;
const MIN_SEGMENT_WIDTH = 56;

const styles = StyleSheet.create({
  track: {
    alignSelf: 'flex-start',
    padding: TRACK_PADDING,
    borderRadius: theme.radii.pill,
    borderWidth: 1,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.raised,
  },
  segments: { flexDirection: 'row' },
  segment: {
    flexGrow: 1,
    flexBasis: 0,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: MIN_SEGMENT_WIDTH,
    minHeight: theme.minTouchTarget,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radii.pill,
  },
  thumb: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.cream,
  },
});
